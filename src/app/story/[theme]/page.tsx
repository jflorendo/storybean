"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Scene } from "@/lib/types/story";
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
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    if (!isValidTheme(theme)) {
      router.replace("/");
      return;
    }

    const controller = new AbortController();

    fetch("/api/story/generate", {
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
        if (json.data?.scenes) {
          setScenes(json.data.scenes);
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

  const handleNext = useCallback(() => {
    if (currentScene < scenes.length - 1) {
      setCurrentScene((prev) => prev + 1);
    } else {
      setState("ended");
    }
  }, [currentScene, scenes.length]);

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

  if (scenes.length === 0) return <LoadingScreen />;

  return (
    <SceneView
      scene={scenes[currentScene]}
      sceneIndex={currentScene}
      totalScenes={scenes.length}
      onNext={handleNext}
    />
  );
}
