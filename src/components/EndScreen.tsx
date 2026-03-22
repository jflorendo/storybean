"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

function createConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colours = [
    "#FF8C42",
    "#9B59B6",
    "#2ECC71",
    "#3498DB",
    "#FF6B9D",
    "#FFD700",
    "#FF6347",
  ];
  const pieces: {
    x: number;
    y: number;
    w: number;
    h: number;
    colour: string;
    vx: number;
    vy: number;
    rotation: number;
    vr: number;
  }[] = [];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      colour: colours[Math.floor(Math.random() * colours.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2,
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10,
    });
  }

  let animationId: number;
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.colour;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.vy += 0.05;
    }
    animationId = requestAnimationFrame(draw);
  }

  draw();
  return () => cancelAnimationFrame(animationId);
}

export default function EndScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      const cleanup = createConfetti(canvasRef.current);
      return cleanup;
    }
  }, []);

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center min-h-screen bg-gradient-to-b from-amber-100 to-pink-100">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
      />
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
        className="z-10 flex flex-col items-center text-center px-6"
      >
        <h1 className="font-[family-name:var(--font-fredoka)] text-5xl font-bold text-amber-900 mb-4">
          The End! 🎉
        </h1>
        <p className="font-[family-name:var(--font-fredoka)] text-xl text-amber-700 mb-10">
          Great job, you finished the story!
        </p>
        <Link href="/">
          <motion.div
            className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-white bg-amber-500 rounded-2xl px-10 py-5 shadow-lg"
            whileTap={{ scale: 0.93 }}
          >
            Another Story? 🫘
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
