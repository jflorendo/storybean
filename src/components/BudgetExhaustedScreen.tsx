"use client";

import Link from "next/link";

export default function BudgetExhaustedScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-screen bg-gradient-to-b from-indigo-200 to-purple-100 px-6 text-center">
      <span className="text-8xl mb-6">😴</span>
      <h1 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold text-indigo-900 mb-4">
        StoryBean is sleeping
      </h1>
      <p className="font-[family-name:var(--font-fredoka)] text-xl text-indigo-700 mb-8">
        All stories for today are done. Come back tomorrow!
      </p>
      <Link
        href="/"
        className="font-[family-name:var(--font-fredoka)] text-lg text-white bg-indigo-500 rounded-2xl px-8 py-4"
      >
        Go Home
      </Link>
    </div>
  );
}
