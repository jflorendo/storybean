"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { StoryScene, Choice } from "@/lib/types/story";
import { isValidTheme } from "@/lib/constants/themes";
import LoadingScreen from "@/components/LoadingScreen";
import BudgetExhaustedScreen from "@/components/BudgetExhaustedScreen";
import SceneView from "@/components/SceneView";
import EndScreen from "@/components/EndScreen";

type StoryState = "loading" | "playing" | "ended" | "budget_exhausted" | "error";

export default function StoryPage() {
  const params = useParams();
  const router = useRouter();
  const theme = params.theme as string;

  const [state, setState] = useState<StoryState>("loading");
  const [currentScene, setCurrentScene] = useState<StoryScene | null>(null);
  const [step, setStep] = useState(1);
  const [sceneHistory, setSceneHistory] = useState<string[]>([]);
  const endTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load opening scene on mount
  useEffect(() => {
    if (!isValidTheme(theme)) {
      router.replace("/");
      return;
    }

    const controller = new AbortController();

    fetch("/api/story/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme }),
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.error?.code === "BUDGET_EXHAUSTED") {
          setState("budget_exhausted");
          return;
        }
        if (json.data?.scene) {
          setCurrentScene(json.data.scene);
          setSceneHistory([json.data.scene.caption]);
          setStep(1);
          setState("playing");
        } else {
          setState("error");
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setState("error");
        }
      });

    return () => controller.abort();
  }, [theme, router]);

  // Auto-advance to end screen on final scene after 4 seconds
  useEffect(() => {
    if (state === "playing" && currentScene && !currentScene.choices) {
      endTimerRef.current = setTimeout(() => {
        setState("ended");
      }, 4000);
      return () => {
        if (endTimerRef.current) clearTimeout(endTimerRef.current);
      };
    }
  }, [state, currentScene]);

  const handleChoice = useCallback(
    (choice: Choice) => {
      if (!currentScene) return;

      const nextStep = step + 1;
      const history = sceneHistory.join(" → ");

      setState("loading");
      setCurrentScene(null);

      fetch("/api/story/next", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          step: nextStep,
          choiceCaption: choice.caption,
          history,
        }),
      })
        .then((res) => res.json())
        .then((json) => {
          if (json.error?.code === "BUDGET_EXHAUSTED") {
            setState("budget_exhausted");
            return;
          }
          if (json.data?.scene) {
            setCurrentScene(json.data.scene);
            setSceneHistory((prev) => [...prev, json.data.scene.caption]);
            setStep(nextStep);
            setState("playing");
          } else {
            setState("error");
          }
        })
        .catch(() => {
          setState("error");
        });
    },
    [currentScene, step, sceneHistory, theme]
  );

  const handleNext = useCallback(() => {
    if (endTimerRef.current) clearTimeout(endTimerRef.current);
    setState("ended");
  }, []);

  if (state === "loading") return <LoadingScreen />;
  if (state === "budget_exhausted") return <BudgetExhaustedScreen />;
  if (state === "ended") return <EndScreen />;

  if (state === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center min-h-screen bg-gradient-to-b from-sky-200 to-amber-100 px-6 text-center">
        <span className="text-7xl mb-4">😢</span>
        <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-amber-900 mb-4">
          Oops! Something went wrong
        </h1>
        <button
          onClick={() => router.push("/")}
          className="font-[family-name:var(--font-fredoka)] text-lg text-white bg-amber-500 rounded-2xl px-8 py-4"
        >
          Go Home
        </button>
      </div>
    );
  }

  if (!currentScene) return <LoadingScreen />;

  return (
    <SceneView
      scene={currentScene}
      sceneIndex={step - 1}
      totalScenes={4}
      onChoice={handleChoice}
      onNext={handleNext}
    />
  );
}
