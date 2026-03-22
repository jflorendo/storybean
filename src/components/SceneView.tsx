"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StoryScene, Choice } from "@/lib/types/story";

interface SceneViewProps {
  scene: StoryScene;
  sceneIndex: number;     // 0-3
  totalScenes: number;    // always 4
  onChoice: (choice: Choice) => void;
  onNext: () => void;     // only used on final scene
}

export default function SceneView({
  scene,
  sceneIndex,
  totalScenes,
  onChoice,
  onNext,
}: SceneViewProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(scene.imageUrl || null);
  const [isLoadingImage, setIsLoadingImage] = useState(!scene.imageUrl);
  const [choiceImages, setChoiceImages] = useState<Record<string, string>>({});
  const [loadingChoices, setLoadingChoices] = useState(true);
  const [showHint, setShowHint] = useState(true);

  // Load main scene image
  useEffect(() => {
    if (scene.imageUrl) {
      setImageUrl(scene.imageUrl);
      setIsLoadingImage(false);
      return;
    }

    setIsLoadingImage(true);
    setImageUrl(null);

    const controller = new AbortController();
    fetch("/api/image/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imagePrompt: scene.imagePrompt }),
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.imageUrl) {
          setImageUrl(json.data.imageUrl);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingImage(false));

    return () => controller.abort();
  }, [scene.imagePrompt, scene.imageUrl]);

  // Load choice images
  useEffect(() => {
    if (!scene.choices || scene.choices.length === 0) {
      setLoadingChoices(false);
      return;
    }

    setChoiceImages({});
    setLoadingChoices(true);

    const controller = new AbortController();
    const promises = scene.choices.map((choice) =>
      fetch("/api/image/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePrompt: choice.imagePrompt }),
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((json) => {
          if (json.data?.imageUrl) {
            setChoiceImages((prev) => ({ ...prev, [choice.id]: json.data.imageUrl }));
          }
        })
        .catch(() => {})
    );

    Promise.all(promises).finally(() => setLoadingChoices(false));

    return () => controller.abort();
  }, [scene.choices]);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const isFinalScene = !scene.choices;

  return (
    <div
      className={`flex flex-1 flex-col min-h-screen select-none ${isFinalScene ? "cursor-pointer" : ""}`}
      onClick={isFinalScene ? onNext : undefined}
    >
      {/* Main scene image */}
      <div className="relative flex-1 bg-sky-100 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          {isLoadingImage ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="text-6xl"
              >
                🎨
              </motion.span>
              <p className="font-[family-name:var(--font-fredoka)] text-lg text-sky-600 mt-4">
                Painting...
              </p>
            </motion.div>
          ) : imageUrl ? (
            <motion.img
              key={`scene-${scene.id}`}
              src={imageUrl}
              alt={scene.caption}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full object-cover"
            />
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-8xl"
            >
              🖼️
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Caption + progress dots */}
      <div className="bg-amber-50 px-6 py-4 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={`caption-${scene.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-amber-900"
          >
            {scene.caption}
          </motion.p>
        </AnimatePresence>

        <div className="flex justify-center gap-2 mt-3">
          {Array.from({ length: totalScenes }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                i === sceneIndex
                  ? "bg-amber-500 scale-125"
                  : i < sceneIndex
                    ? "bg-amber-300"
                    : "bg-amber-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Choices or final scene hint */}
      {scene.choices ? (
        <div className="bg-amber-50 px-4 pb-6">
          <div className="flex gap-3 justify-center">
            {scene.choices.map((choice) => (
              <motion.button
                key={choice.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => onChoice(choice)}
                className="flex flex-col items-center w-[44%] max-w-[200px]"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-sky-100 flex items-center justify-center">
                  {choiceImages[choice.id] ? (
                    <motion.img
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={choiceImages[choice.id]}
                      alt={choice.caption}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <motion.span
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
                      className="text-4xl"
                    >
                      {loadingChoices ? "🎨" : "🖼️"}
                    </motion.span>
                  )}
                </div>
                <p className="font-[family-name:var(--font-fredoka)] text-base font-bold text-amber-800 mt-2">
                  {choice.caption}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 pb-4 text-center">
          <AnimatePresence>
            {showHint && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                className="text-sm text-amber-600"
              >
                Tap to finish
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
