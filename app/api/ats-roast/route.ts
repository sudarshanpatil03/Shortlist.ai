import { NextResponse } from "next/server";
import { analyzeResumeHybrid } from "@/lib/ats-scorer";
import { AtsToneSchema } from "@/lib/schemas";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5MB

async function extractPdfText(buffer: Buffer): Promise<string> {
  const pdfParseModule = await import("pdf-parse/lib/pdf-parse.js");
  const pdfParse = pdfParseModule.default ?? pdfParseModule;
  const parsed = await pdfParse(buffer);
  return (parsed?.text ?? "").trim();
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const rate = checkRateLimit(`ats:${user.id}:${getClientIdentifier(req)}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Try again in ${rate.resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") ?? "";
    let resumeText = "";
    let fileName = "Resume.pdf";
    let jobTitle = "Software Engineer";
    let jobDescription = "";
    let toneRaw = "coach";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const textField = formData.get("resumeText");
      jobTitle = String(formData.get("jobTitle") || jobTitle).trim();
      jobDescription = String(formData.get("jobDescription") || "").trim();
      toneRaw = String(formData.get("tone") || "coach").trim();

      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_PDF_BYTES) {
          return NextResponse.json(
            { error: "PDF file exceeds the 5MB maximum limit." },
            { status: 400 }
          );
        }
        if (
          file.type !== "application/pdf" &&
          !file.name.toLowerCase().endsWith(".pdf")
        ) {
          return NextResponse.json(
            { error: "Only PDF files are supported for resume upload." },
            { status: 400 }
          );
        }

        fileName = file.name;
        const arrayBuf = await file.arrayBuffer();
        resumeText = await extractPdfText(Buffer.from(arrayBuf));
      } else if (typeof textField === "string") {
        resumeText = textField.trim();
        fileName = String(formData.get("fileName") || "Resume.txt");
      }
    } else {
      const body = (await req.json()) as {
        resumeText?: string;
        fileName?: string;
        jobTitle?: string;
        jobDescription?: string;
        tone?: string;
      };
      resumeText = (body.resumeText ?? "").trim();
      fileName = body.fileName || fileName;
      jobTitle = (body.jobTitle ?? jobTitle).trim();
      jobDescription = (body.jobDescription ?? "").trim();
      toneRaw = body.tone ?? "coach";
    }

    if (resumeText.length < 40) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough text from resume. Please upload a text-based PDF or paste your resume content.",
        },
        { status: 400 }
      );
    }

    if (jobDescription.length < 30) {
      return NextResponse.json(
        { error: "Please provide a complete Job Description (at least 30 characters)." },
        { status: 400 }
      );
    }

    const toneParsed = AtsToneSchema.safeParse(toneRaw);
    const tone = toneParsed.success ? toneParsed.data : "coach";

    const { analysis, source } = await analyzeResumeHybrid({
      resumeText,
      jobTitle,
      jobDescription,
      tone,
    });

    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        fileName,
        parsedText: resumeText,
      },
    });

    const scan = await prisma.atsScan.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        jobTitle,
        jobDescription,
        atsScore: analysis.atsScore,
        impactScore: analysis.impactScore,
        verdict: analysis.verdict,
        tone,
        missingKeywords: analysis.missingKeywords,
        lackingAreas: analysis.lackingAreas,
        recommendedAdditions: analysis.recommendedAdditions,
        analysisJson: analysis,
      },
    });

    return NextResponse.json({
      scanId: scan.id,
      resumeId: resume.id,
      fileName,
      resumeText,
      tone,
      source,
      analysis,
    });
  } catch (error) {
    console.error("[ATS Roast Error]", error);
    return NextResponse.json(
      { error: "Failed to parse or analyze resume." },
      { status: 500 }
    );
  }
}
