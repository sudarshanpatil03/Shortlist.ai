import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import type { ZodType } from "zod";

export type AiProvider = "gemini" | "openai" | "none";

export function getActiveAiProvider(): AiProvider {
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  return "none";
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

/**
 * Generates structured JSON using Gemini (`@google/genai`) or OpenAI (`openai`),
 * strictly validating the parsed result with a Zod schema.
 */
export async function generateStructuredJson<T>(params: {
  system: string;
  user: string;
  schema: ZodType<T>;
  temperature?: number;
}): Promise<T | null> {
  const provider = getActiveAiProvider();
  if (provider === "none") {
    return null;
  }

  try {
    let rawText = "";

    if (provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const response = await ai.models.generateContent({
        model,
        contents: params.user,
        config: {
          systemInstruction: params.system,
          temperature: params.temperature ?? 0.3,
          responseMimeType: "application/json",
        },
      });
      rawText = response.text ?? "";
    } else {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const completion = await client.chat.completions.create({
        model,
        temperature: params.temperature ?? 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: params.user },
        ],
      });
      rawText = completion.choices[0]?.message?.content ?? "";
    }

    if (!rawText) return null;
    const parsed = JSON.parse(extractJsonText(rawText));
    const validated = params.schema.safeParse(parsed);
    if (!validated.success) {
      console.warn("[AI Zod Validation Error]", validated.error.flatten());
      return null;
    }
    return validated.data;
  } catch (error) {
    console.warn("[AI Structured Generation Failed]", (error as Error).message);
    return null;
  }
}

/**
 * Streams or yields text tokens for conversational interview turns using
 * Gemini or OpenAI, invoking `onChunk` incrementally.
 */
export async function streamConversationTurn(params: {
  system: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  onChunk: (chunk: string) => void;
}): Promise<string | null> {
  const provider = getActiveAiProvider();
  if (provider === "none") {
    return null;
  }

  try {
    let fullText = "";

    if (provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const contents = params.messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: params.system,
          temperature: 0.5,
        },
      });
      for await (const chunk of stream) {
        const text = chunk.text ?? "";
        if (text) {
          fullText += text;
          params.onChunk(text);
        }
      }
      return fullText;
    } else {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const stream = await client.chat.completions.create({
        model,
        temperature: 0.5,
        stream: true,
        messages: [
          { role: "system", content: params.system },
          ...params.messages,
        ],
      });
      for await (const part of stream) {
        const text = part.choices[0]?.delta?.content ?? "";
        if (text) {
          fullText += text;
          params.onChunk(text);
        }
      }
      return fullText;
    }
  } catch (error) {
    console.warn("[AI Stream Failed]", (error as Error).message);
    return null;
  }
}
