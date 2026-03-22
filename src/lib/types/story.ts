export type ThemeId = "animals" | "colours" | "numbers" | "shapes" | "values";

export interface Choice {
  id: "a" | "b";
  caption: string;       // 2-3 words max
  imagePrompt: string;   // for image generation
  imageUrl?: string;     // filled in after image generation
}

export interface StoryScene {
  id: number;
  caption: string;        // 3-6 words
  imagePrompt: string;
  imageUrl?: string;
  choices?: Choice[];     // undefined = final scene (no choices)
}

export interface Story {
  theme: ThemeId;
  scenes: StoryScene[];
}

// Legacy type kept for backwards compatibility with existing generate endpoint
export interface Scene {
  id: number;
  caption: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  emoji: string;
  colour: string;
  description: string;
}
