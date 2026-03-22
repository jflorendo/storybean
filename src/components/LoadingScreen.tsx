"use client";

import { motion } from "framer-motion";

export default function LoadingScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-screen bg-gradient-to-b from-sky-200 to-amber-100">
      <motion.div
        animate={{ y: [0, -30, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        className="text-8xl mb-6"
      >
        🫘
      </motion.div>
      <p className="font-[family-name:var(--font-fredoka)] text-2xl text-amber-800">
        Making your story...
      </p>
    </div>
  );
}
