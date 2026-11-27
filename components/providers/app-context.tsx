"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { AtsAnalysis } from "@/lib/schemas";
import { PRESET_JDS } from "@/lib/presets";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  targetRole: string;
  xpPoints: number;
  mcqStreak: number;
}

interface AppState {
  user: AuthenticatedUser | null;
  authLoading: boolean;
  resumeFileName: string;
  resumeText: string;
  jobTitle: string;
  jobDescription: string;
  atsAnalysis: AtsAnalysis | null;
  atsTone: "coach" | "roast";
  solvedSlugs: string[];
  mcqStreak: number;
}

interface AppContextValue extends AppState {
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  setResumeData: (fileName: string, text: string) => void;
  setJobData: (title: string, description: string) => void;
  setAtsResult: (analysis: AtsAnalysis, tone: "coach" | "roast") => void;
  markProblemSolved: (slug: string) => void;
  recordMcqAnswer: (correct: boolean) => void;
  addXp: (points: number) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    user: null,
    authLoading: true,
    resumeFileName: "",
    resumeText: "",
    jobTitle: PRESET_JDS[0].title,
    jobDescription: PRESET_JDS[0].description,
    atsAnalysis: null,
    atsTone: "coach",
    solvedSlugs: [],
    mcqStreak: 0,
  });

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setState((prev) => ({ ...prev, user: null, authLoading: false }));
        return;
      }
      const data = (await res.json()) as {
        user: AuthenticatedUser | null;
        latestResume?: { fileName: string; parsedText: string } | null;
        latestScan?: {
          jobTitle: string;
          jobDescription: string;
          tone: "coach" | "roast";
          analysisJson: AtsAnalysis;
        } | null;
        solvedSlugs?: string[];
      };

      if (!data.user) {
        setState((prev) => ({
          ...prev,
          user: null,
          authLoading: false,
          solvedSlugs: [],
          mcqStreak: 0,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        user: data.user,
        authLoading: false,
        mcqStreak: data.user?.mcqStreak ?? 0,
        solvedSlugs: data.solvedSlugs ?? [],
        resumeFileName: data.latestResume?.fileName ?? prev.resumeFileName,
        resumeText: data.latestResume?.parsedText ?? prev.resumeText,
        jobTitle: data.latestScan?.jobTitle ?? prev.jobTitle,
        jobDescription: data.latestScan?.jobDescription ?? prev.jobDescription,
        atsAnalysis: data.latestScan?.analysisJson ?? prev.atsAnalysis,
        atsTone: data.latestScan?.tone ?? prev.atsTone,
      }));
    } catch {
      setState((prev) => ({ ...prev, authLoading: false }));
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setState({
      user: null,
      authLoading: false,
      resumeFileName: "",
      resumeText: "",
      jobTitle: PRESET_JDS[0].title,
      jobDescription: PRESET_JDS[0].description,
      atsAnalysis: null,
      atsTone: "coach",
      solvedSlugs: [],
      mcqStreak: 0,
    });
  }, []);

  const setResumeData = useCallback((fileName: string, text: string) => {
    setState((prev) => ({
      ...prev,
      resumeFileName: fileName,
      resumeText: text,
    }));
  }, []);

  const setJobData = useCallback((title: string, description: string) => {
    setState((prev) => ({
      ...prev,
      jobTitle: title,
      jobDescription: description,
    }));
  }, []);

  const setAtsResult = useCallback(
    (analysis: AtsAnalysis, tone: "coach" | "roast") => {
      setState((prev) => ({
        ...prev,
        atsAnalysis: analysis,
        atsTone: tone,
      }));
    },
    []
  );

  const markProblemSolved = useCallback((slug: string) => {
    setState((prev) => {
      if (prev.solvedSlugs.includes(slug)) return prev;
      return {
        ...prev,
        solvedSlugs: [...prev.solvedSlugs, slug],
        user: prev.user
          ? { ...prev.user, xpPoints: prev.user.xpPoints + 50 }
          : prev.user,
      };
    });
  }, []);

  const recordMcqAnswer = useCallback((correct: boolean) => {
    setState((prev) => ({
      ...prev,
      mcqStreak: correct ? prev.mcqStreak + 1 : 0,
      user: prev.user
        ? {
            ...prev.user,
            xpPoints: prev.user.xpPoints + (correct ? 15 : 0),
            mcqStreak: correct ? prev.user.mcqStreak + 1 : 0,
          }
        : prev.user,
    }));

    void fetch("/api/mcq/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correct }),
    }).catch(() => {});
  }, []);

  const addXp = useCallback((points: number) => {
    setState((prev) => ({
      ...prev,
      user: prev.user
        ? { ...prev.user, xpPoints: prev.user.xpPoints + points }
        : prev.user,
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        refreshAuth,
        logout,
        setResumeData,
        setJobData,
        setAtsResult,
        markProblemSolved,
        recordMcqAnswer,
        addXp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}
