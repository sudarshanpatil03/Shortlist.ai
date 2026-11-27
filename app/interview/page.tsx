"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Send,
  Play,
  Flag,
  Code2,
  Loader2,
  Bot,
  User as UserIcon,
  Award,
  RotateCcw,
  Clock,
  Radio,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { AuthGuard } from "@/components/auth-guard";
import type { InterviewScorecard, SupportedLanguage } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#09090B] text-xs text-zinc-500">
      Loading Monaco Editor...
    </div>
  ),
});

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  codeSnippet?: string;
  language?: string;
}

const CODE_TEMPLATES: Record<SupportedLanguage, string> = {
  javascript: `// Write your solution or pseudocode here\nfunction solve(input) {\n  \n}\n`,
  python: `# Write your solution here\ndef solve(data):\n    pass\n`,
  java: `public class Solution {\n    public static void solve() {\n        \n    }\n}\n`,
  cpp: `#include <iostream>\nusing namespace std;\n\nvoid solve() {\n    \n}\n`,
};

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const INTERVIEW_TOPICS = [
  "Resume & JD Mixed",
  "DSA & Algorithms",
  "Frontend (React / JS / CSS)",
  "Backend & Databases (Node / Python / SQL)",
  "System Design & Architecture",
  "Behavioral & HR",
] as const;

export default function MockInterviewPage() {
  const {
    user,
    resumeText,
    jobTitle,
    jobDescription,
    addXp,
  } = useAppContext();

  const [topic, setTopic] = useState<string>("Resume & JD Mixed");
  const [difficulty, setDifficulty] = useState<"Normal" | "Intermediate" | "Hard">(
    "Intermediate"
  );
  const [interviewId, setInterviewId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [started, setStarted] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [inputText, setInputText] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoVoiceMode, setAutoVoiceMode] = useState(true);
  const [listening, setListening] = useState(false);

  // Camera & Live Mic Meter state
  const [cameraOn, setCameraOn] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Right Panel Monaco state
  const [language, setLanguage] = useState<SupportedLanguage>("javascript");
  const [code, setCode] = useState(CODE_TEMPLATES.javascript);
  const [codePromptBanner, setCodePromptBanner] = useState<string | null>(null);

  // Scorecard state
  const [finishing, setFinishing] = useState(false);
  const [scorecard, setScorecard] = useState<InterviewScorecard | null>(null);
  const [error, setError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechBufferRef = useRef<string>("");
  const autoVoiceRef = useRef<boolean>(true);
  const submitSpokenRef = useRef<(spokenText: string) => void>(() => {});

  useEffect(() => {
    autoVoiceRef.current = autoVoiceMode;
  }, [autoVoiceMode]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming, interimTranscript]);

  // Interview timer
  useEffect(() => {
    if (!started || scorecard) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, scorecard]);

  const stopCameraAndAudio = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
    setMicLevel(0);
  }, []);

  const startCameraAndAudio = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMediaError("Camera/Microphone API unavailable in this browser context.");
      return;
    }
    setMediaError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraOn(true);

      // Live audio level meter
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          setMicLevel(Math.min(100, Math.round((avg / 80) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch {
      setMediaError(
        "Camera/Mic permission denied or no webcam found. You can still answer via text or mic."
      );
      setCameraOn(false);
    }
  }, []);

  // Re-attach video stream if video element mounts after stream exists
  useEffect(() => {
    if (cameraOn && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOn, scorecard]);

  useEffect(() => {
    return () => {
      stopCameraAndAudio();
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopCameraAndAudio]);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setListening(false);
    setInterimTranscript("");
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return;
    if (recognitionRef.current) return;

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        "Speech-to-text requires Chrome or Edge (Web Speech API). Type your answer below."
      );
      return;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setAiSpeaking(false);
    }

    setError(null);
    speechBufferRef.current = "";
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    const resetSilenceTimer = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (!autoVoiceRef.current) return;
      silenceTimerRef.current = setTimeout(() => {
        const spoken = speechBufferRef.current.trim();
        if (spoken.length > 0) {
          stopListening();
          speechBufferRef.current = "";
          submitSpokenRef.current(spoken);
        }
      }, 2200);
    };

    rec.onresult = (event) => {
      let finalAdded = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalAdded += res[0].transcript + " ";
        } else {
          interim += res[0].transcript;
        }
      }
      if (finalAdded.trim()) {
        const nextText = speechBufferRef.current
          ? `${speechBufferRef.current.trim()} ${finalAdded.trim()}`
          : finalAdded.trim();
        speechBufferRef.current = nextText;
        setInputText(nextText);
      }
      setInterimTranscript(interim);
      if (finalAdded.trim() || interim.trim()) {
        resetSilenceTimer();
      }
    };

    rec.onerror = (ev) => {
      if (ev?.error === "not-allowed") {
        setError("Microphone permission blocked. Allow mic access in browser settings.");
      }
      stopListening();
    };

    rec.onend = () => {
      setListening(false);
      setInterimTranscript("");
      recognitionRef.current = null;
    };

    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      stopListening();
    }
  }, [stopListening]);

  const speakText = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        if (autoVoiceRef.current) startListening();
        return;
      }
      try {
        stopListening();
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.02;
        utterance.pitch = 1.0;
        utterance.onstart = () => setAiSpeaking(true);
        utterance.onend = () => {
          setAiSpeaking(false);
          if (autoVoiceRef.current) {
            startListening();
          }
        };
        utterance.onerror = () => {
          setAiSpeaking(false);
          if (autoVoiceRef.current) {
            startListening();
          }
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        setAiSpeaking(false);
      }
    },
    [voiceEnabled, startListening, stopListening]
  );

  const toggleVoiceRecognition = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const streamTurn = async (payload: {
    action: "start" | "reply";
    userMessage?: string;
    codeSnippet?: string;
    nextHistory: ChatMessage[];
  }) => {
    setError(null);
    setStreaming(true);
    setMessages([...payload.nextHistory, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId,
          action: payload.action,
          difficulty,
          topic,
          resumeText,
          jobTitle,
          jobDescription,
          userMessage: payload.userMessage,
          codeSnippet: payload.codeSnippet,
          language,
          history: payload.nextHistory,
          userId: user?.id,
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to connect to interviewer.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          const dataLine = chunk
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          const event = JSON.parse(dataLine.slice(6)) as {
            type: string;
            interviewId?: string;
            text?: string;
            fullReply?: string;
            promptForCode?: boolean;
            codeChallengePrompt?: string;
          };

          if (event.type === "meta" && event.interviewId) {
            setInterviewId(event.interviewId);
          } else if (event.type === "token" && event.text) {
            accumulated += event.text;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: accumulated,
              };
              return updated;
            });
          } else if (event.type === "done") {
            const finalText = event.fullReply ?? accumulated;
            if (event.promptForCode) {
              setCodePromptBanner(
                event.codeChallengePrompt ||
                  "The interviewer asked you to write code in the editor."
              );
            }
            speakText(finalText);
          }
        }
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStreaming(false);
    }
  };

  const handleStart = async () => {
    if (
      topic === "Resume & JD Mixed" &&
      (resumeText.trim().length < 20 || jobDescription.trim().length < 20)
    ) {
      setError(
        "Pick a specific Interview Topic above, or upload your Resume & JD in Module 01 (ATS Matcher) first."
      );
      return;
    }
    setScorecard(null);
    setStarted(true);
    setElapsedSec(0);
    setCodePromptBanner(null);

    if (!cameraOn) {
      void startCameraAndAudio();
    }

    await streamTurn({ action: "start", nextHistory: [] });
  };

  const handleSendMessage = async (includeCode = false, overrideText?: string) => {
    if (streaming) return;
    stopListening();

    const combined = (overrideText ?? `${inputText} ${interimTranscript}`).trim();
    const text =
      combined ||
      (includeCode
        ? `I've submitted my ${language} implementation in the code editor.`
        : "");
    if (!text && !includeCode) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      ...(includeCode ? { codeSnippet: code, language } : {}),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText("");
    setInterimTranscript("");
    speechBufferRef.current = "";
    if (includeCode) setCodePromptBanner(null);

    await streamTurn({
      action: "reply",
      userMessage: text,
      codeSnippet: includeCode ? code : undefined,
      nextHistory,
    });
  };

  submitSpokenRef.current = (spokenText: string) => {
    void handleSendMessage(false, spokenText);
  };

  const handleFinish = async () => {
    if (messages.length < 2) {
      setError("Complete at least one Q&A turn before generating the scorecard.");
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setAiSpeaking(false);
    }
    stopCameraAndAudio();

    setFinishing(true);
    setError(null);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId,
          action: "finish",
          difficulty,
          resumeText,
          jobTitle,
          jobDescription,
          history: messages,
          userId: user?.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scorecard generation failed.");
      setScorecard(data.scorecard);
      addXp(75);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setFinishing(false);
    }
  };

  const lastAssistantMessage =
    [...messages].reverse().find((m) => m.role === "assistant")?.content ?? "";

  return (
    <AuthGuard>
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Module 02</Badge>
            <span className="text-xs font-mono text-zinc-400">
              Live AI Video &amp; Voice Interview Room
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            AI Mock Interview Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={topic}
            disabled={started && !scorecard}
            onChange={(e) => setTopic(e.target.value)}
            className="h-9 rounded-lg border border-zinc-600 bg-zinc-900 px-3 text-xs font-medium text-zinc-100 focus:outline-none"
            aria-label="Interview Topic"
          >
            {INTERVIEW_TOPICS.map((t) => (
              <option key={t} value={t}>
                Topic: {t}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            disabled={started && !scorecard}
            onChange={(e) =>
              setDifficulty(e.target.value as "Normal" | "Intermediate" | "Hard")
            }
            className="h-9 rounded-lg border border-zinc-600 bg-zinc-900 px-3 text-xs font-medium text-zinc-100 focus:outline-none"
          >
            <option value="Normal">Difficulty: Normal</option>
            <option value="Intermediate">Difficulty: Intermediate</option>
            <option value="Hard">Difficulty: Hard</option>
          </select>

          <Button
            variant={cameraOn ? "secondary" : "outline"}
            size="sm"
            onClick={() =>
              cameraOn ? stopCameraAndAudio() : void startCameraAndAudio()
            }
          >
            {cameraOn ? (
              <>
                <Video className="h-3.5 w-3.5 text-[#10B981]" />
                Camera On
              </>
            ) : (
              <>
                <VideoOff className="h-3.5 w-3.5 text-zinc-400" />
                Enable Camera
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setVoiceEnabled((v) => {
                if (v && typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                  setAiSpeaking(false);
                }
                return !v;
              });
            }}
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#10B981]" />
                AI Voice On
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                AI Voice Muted
              </>
            )}
          </Button>

          <Button
            variant={autoVoiceMode ? "secondary" : "outline"}
            size="sm"
            onClick={() => setAutoVoiceMode((v) => !v)}
          >
            <Mic
              className={`h-3.5 w-3.5 ${
                autoVoiceMode ? "text-[#10B981]" : "text-zinc-400"
              }`}
            />
            Auto-Send Voice: {autoVoiceMode ? "ON" : "OFF"}
          </Button>

          {!started || scorecard ? (
            <Button variant="emerald" size="sm" onClick={handleStart}>
              <Play className="h-3.5 w-3.5" />
              {scorecard ? "Start New Interview" : "Start Video Interview"}
            </Button>
          ) : (
            <Button
              variant="crimson"
              size="sm"
              onClick={handleFinish}
              disabled={finishing || streaming}
            >
              {finishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Flag className="h-3.5 w-3.5" />
              )}
              End &amp; Grade Interview
            </Button>
          )}
        </div>
      </div>

      {/* Active Resume / JD Pill */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#27272A] bg-[#18181B] px-3.5 py-2 text-xs text-zinc-400">
        <div className="flex flex-wrap items-center gap-2">
          <span>Topic:</span>
          <strong className="text-[#F59E0B]">{topic}</strong>
          <span className="text-zinc-600">|</span>
          <span>Target Role:</span>
          <strong className="text-zinc-100">{jobTitle || "Not set"}</strong>
          <span className="text-zinc-600">|</span>
          <span>Resume Context:</span>
          <strong className={resumeText ? "text-[#10B981]" : "text-zinc-400"}>
            {resumeText
              ? `${resumeText.length} chars loaded`
              : "Optional for topic mode"}
          </strong>
        </div>
        {started && !scorecard && (
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-200">
            <span className="inline-flex items-center gap-1.5 text-[#F43F5E]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              LIVE INTERVIEW
            </span>
            <span className="text-zinc-600">|</span>
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            {formatDuration(elapsedSec)}
          </div>
        )}
      </div>

      {mediaError && (
        <div className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-amber-300">
          {mediaError}
        </div>
      )}

      {error && (
        <div className="mt-2 rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-2 text-xs text-[#F43F5E]">
          {error}
        </div>
      )}

      {/* Scorecard View */}
      {scorecard ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#10B981]" />
                  Post-Interview Calibration Scorecard
                </span>
                <Badge
                  variant={
                    scorecard.hireSignal.includes("Hire") &&
                    !scorecard.hireSignal.startsWith("No")
                      ? "emerald"
                      : "crimson"
                  }
                >
                  {scorecard.hireSignal}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: "Overall Readiness", val: `${scorecard.overallScore}/100` },
                { label: "Technical Depth", val: `${scorecard.technicalDepth}/100` },
                { label: "Communication", val: `${scorecard.communicationClarity}/100` },
                { label: "Problem Solving", val: `${scorecard.problemSolving}/100` },
                {
                  label: "Filler Word Count",
                  val: `${scorecard.fillerWordCount}`,
                  sub: Object.entries(scorecard.fillerWordsBreakdown)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(", "),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#27272A] bg-[#09090B] p-4"
                >
                  <p className="text-xs text-zinc-400">{stat.label}</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {stat.val}
                  </p>
                  {stat.sub && (
                    <p className="mt-1 text-[11px] text-amber-400">{stat.sub}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">
              Question-by-Question vs. Ideal 10/10 Answer
            </h2>
            {scorecard.questionComparisons.map((qc, idx) => (
              <Card key={idx}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Badge variant="neutral">Question {idx + 1}</Badge>
                      <p className="mt-2 text-sm font-medium text-zinc-100">
                        {qc.question}
                      </p>
                    </div>
                    <Badge
                      variant={
                        qc.score >= 8 ? "emerald" : qc.score >= 6 ? "amber" : "crimson"
                      }
                    >
                      {qc.score} / 10
                    </Badge>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-3.5">
                      <span className="text-xs font-semibold text-zinc-400">
                        Your Response
                      </span>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">
                        {qc.candidateAnswer}
                      </p>
                      <p className="mt-2.5 border-t border-[#27272A] pt-2 text-xs text-[#F59E0B]">
                        Feedback: {qc.feedback}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/5 p-3.5">
                      <span className="text-xs font-semibold text-[#10B981]">
                        Ideal 10/10 Answer Benchmark
                      </span>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-zinc-200">
                        {qc.idealAnswer}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      ) : (
        /* Split-Screen Internshala-Style Video Call + Code Studio */
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Left Column: Dual Video Stage + Voice Chat Transcript */}
          <div className="lg:col-span-6 flex flex-col gap-4 lg:h-[calc(100vh-11.5rem)] min-h-[560px]">
            {/* Video Call Stage: AI Interviewer + Candidate Webcam */}
            <div className="grid grid-cols-2 gap-3">
              {/* AI Interviewer Tile */}
              <div className="relative flex h-44 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#27272A] bg-gradient-to-br from-[#18181B] to-[#09090B] p-3">
                <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      aiSpeaking || streaming
                        ? "bg-[#10B981] animate-pulse"
                        : "bg-zinc-500"
                    }`}
                  />
                  AI Principal Interviewer
                </div>

                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all ${
                    aiSpeaking || streaming
                      ? "border-[#10B981] bg-[#10B981]/15 shadow-[0_0_24px_rgba(16,185,129,0.35)] scale-105"
                      : "border-zinc-700 bg-zinc-900"
                  }`}
                >
                  <Bot
                    className={`h-8 w-8 ${
                      aiSpeaking || streaming ? "text-[#10B981]" : "text-zinc-400"
                    }`}
                  />
                </div>

                {/* Speaking Waveform */}
                <div className="mt-3 flex h-4 items-center gap-1">
                  {[0.4, 0.8, 1, 0.7, 0.5, 0.9, 0.4].map((h, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full bg-[#10B981] transition-all duration-150 ${
                        aiSpeaking || streaming ? "animate-pulse" : "opacity-25"
                      }`}
                      style={{
                        height:
                          aiSpeaking || streaming ? `${Math.round(h * 16)}px` : "4px",
                      }}
                    />
                  ))}
                </div>

                {lastAssistantMessage && (
                  <button
                    type="button"
                    onClick={() => speakText(lastAssistantMessage)}
                    className="mt-1.5 rounded bg-zinc-800/90 px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-zinc-700"
                  >
                    Replay Question Audio
                  </button>
                )}
              </div>

              {/* Candidate Live Webcam Tile */}
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-[#27272A] bg-[#09090B]">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`h-full w-full object-cover -scale-x-100 ${
                    cameraOn ? "block" : "hidden"
                  }`}
                />

                {!cameraOn && (
                  <div className="flex flex-col items-center justify-center p-3 text-center">
                    <VideoOff className="h-7 w-7 text-zinc-600" />
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Camera is off
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="mt-2 h-7 px-2.5 text-[11px]"
                      onClick={() => void startCameraAndAudio()}
                    >
                      <Video className="h-3 w-3 text-[#10B981]" />
                      Turn On Camera
                    </Button>
                  </div>
                )}

                <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      cameraOn ? "bg-[#F43F5E] animate-pulse" : "bg-zinc-600"
                    }`}
                  />
                  {user?.name || "You"} (Candidate)
                </div>

                {/* Live Mic Input Level Meter */}
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-2 rounded-md bg-black/65 px-2 py-1">
                  <Mic
                    className={`h-3 w-3 shrink-0 ${
                      listening || micLevel > 10 ? "text-[#10B981]" : "text-zinc-400"
                    }`}
                  />
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-[#10B981] transition-all duration-75"
                      style={{
                        width: `${listening ? Math.max(micLevel, 28) : micLevel}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Transcript & Voice Controls Card */}
            <Card className="flex min-h-0 flex-1 flex-col">
              <CardHeader className="border-b border-[#27272A] py-2.5 px-4 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Live Interview Transcript
                </CardTitle>
                {streaming && (
                  <Badge variant="amber">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Interviewer responding...
                  </Badge>
                )}
              </CardHeader>

              <CardContent className="min-h-0 flex-1 overflow-y-auto p-4 space-y-3">
                {!started && (
                  <div className="flex h-full flex-col items-center justify-center text-center px-4">
                    <Video className="h-9 w-9 text-zinc-600" />
                    <p className="mt-2.5 text-sm font-medium text-zinc-200">
                      Ready for your AI Video &amp; Voice Interview
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Click <strong className="text-[#10B981]">Start Video Interview</strong>{" "}
                      above to turn on your camera, hear the interviewer&apos;s
                      questions aloud, and answer via mic or text.
                    </p>
                  </div>
                )}

                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-2.5 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-[#10B981]">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#10B981]/15 border border-[#10B981]/35 text-zinc-100"
                          : "bg-[#09090B] border border-[#27272A] text-zinc-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.codeSnippet && (
                        <pre className="mt-2 overflow-x-auto rounded-md border border-[#27272A] bg-zinc-950 p-2 font-mono text-[11px] text-emerald-300">
                          {msg.codeSnippet}
                        </pre>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200">
                        <UserIcon className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}

                {interimTranscript && (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl border border-dashed border-[#10B981]/40 bg-[#10B981]/5 px-3 py-2 text-xs italic text-emerald-300">
                      Listening: &ldquo;{interimTranscript}&rdquo;
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </CardContent>

              {/* High-Contrast Voice & Text Action Bar */}
              <div className="border-t border-[#27272A] bg-zinc-900/60 p-3 space-y-2">
                {listening && autoVoiceMode && (
                  <div className="flex items-center justify-between rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                      Hands-free mic active — speak naturally; answer auto-submits when you pause.
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={listening ? "crimson" : "amber"}
                    onClick={toggleVoiceRecognition}
                    disabled={!started || streaming}
                  >
                    {listening ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" />
                        Stop Mic
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" />
                        Speak Answer
                      </>
                    )}
                  </Button>

                  <input
                    type="text"
                    value={inputText}
                    disabled={!started || streaming}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(false);
                      }
                    }}
                    placeholder={
                      started
                        ? listening
                          ? "Speak clearly into your mic (text appears here)..."
                          : "Click 'Speak Answer' to talk or type here..."
                        : "Click 'Start Video Interview' above first..."
                    }
                    className="h-9 min-w-0 flex-1 rounded-lg border border-zinc-700 bg-[#09090B] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#10B981] focus:outline-none"
                  />

                  <Button
                    type="button"
                    size="sm"
                    variant="emerald"
                    disabled={
                      !started ||
                      streaming ||
                      (!inputText.trim() && !interimTranscript.trim())
                    }
                    onClick={() => handleSendMessage(false)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Embedded Monaco Code Pad */}
          <Card className="lg:col-span-6 flex lg:h-[calc(100vh-11.5rem)] min-h-[560px] flex-col overflow-hidden">
            <CardHeader className="border-b border-[#27272A] py-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Code2 className="h-4 w-4 text-sky-400" />
                Live Interview Code Pad
              </CardTitle>

              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => {
                    const lang = e.target.value as SupportedLanguage;
                    setLanguage(lang);
                    setCode(CODE_TEMPLATES[lang]);
                  }}
                  className="h-8 rounded-md border border-zinc-600 bg-zinc-900 px-2.5 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setCode(CODE_TEMPLATES[language])}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </CardHeader>

            {codePromptBanner && (
              <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-300">
                <strong>Challenge:</strong> {codePromptBanner}
              </div>
            )}

            <div className="min-h-0 flex-1 bg-[#09090B]">
              <MonacoEditor
                height="100%"
                language={language === "cpp" ? "cpp" : language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val ?? "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  padding: { top: 12 },
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] bg-zinc-900/60 p-3">
              <span className="text-[11px] text-zinc-400">
                Write code mid-interview and submit for complexity &amp; edge-case review.
              </span>
              <Button
                size="sm"
                variant="amber"
                disabled={!started || streaming}
                onClick={() => handleSendMessage(true)}
              >
                <Send className="h-3.5 w-3.5" />
                Submit Code to Interviewer
              </Button>
            </div>
          </Card>
        </div>
      )}
      </div>
    </AuthGuard>
  );
}
