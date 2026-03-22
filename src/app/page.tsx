import ThemeCard from "@/components/ThemeCard";
import { THEMES } from "@/lib/constants/themes";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center min-h-screen bg-gradient-to-b from-sky-200 to-amber-100 px-4 py-8">
      <h1 className="font-[family-name:var(--font-fredoka)] text-5xl font-bold text-amber-900 mb-2 mt-4">
        StoryBean
      </h1>
      <p className="font-[family-name:var(--font-fredoka)] text-2xl text-amber-800 mb-8">
        Pick a story!
      </p>
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {THEMES.map((theme) => (
          <ThemeCard key={theme.id} theme={theme} />
        ))}
      </div>
    </main>
  );
}
