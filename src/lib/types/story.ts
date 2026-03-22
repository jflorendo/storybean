export type ThemeId = "animals" | "colours" | "numbers" | "shapes" | "values";

export interface Scene {
  id: number;
  caption: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface Story {
  theme: ThemeId;
  scenes: Scene[];
}

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  emoji: string;
  colour: string;
  description: string;
}
