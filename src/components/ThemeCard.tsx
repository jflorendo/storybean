"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ThemeConfig } from "@/lib/types/story";

interface ThemeCardProps {
  theme: ThemeConfig;
}

export default function ThemeCard({ theme }: ThemeCardProps) {
  return (
    <Link href={`/story/${theme.id}`}>
      <motion.div
        className="flex flex-col items-center justify-center rounded-2xl p-6 shadow-lg cursor-pointer select-none"
        style={{ backgroundColor: theme.colour }}
        whileTap={{ scale: 0.93 }}
        whileHover={{ scale: 1.03 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <span className="text-7xl mb-3" role="img" aria-label={theme.label}>
          {theme.emoji}
        </span>
        <span className="font-[family-name:var(--font-fredoka)] text-white text-xl font-bold text-center drop-shadow-sm">
          {theme.label}
        </span>
      </motion.div>
    </Link>
  );
}
