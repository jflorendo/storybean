import { ThemeConfig, ThemeId } from "@/lib/types/story";

export const THEMES: ThemeConfig[] = [
  {
    id: "animals",
    label: "Animals & Sounds",
    emoji: "\ud83d\udc18",
    colour: "#FF8C42",
    description:
      "animals and the sounds they make (e.g. elephants trumpet, ducks quack)",
  },
  {
    id: "colours",
    label: "Colours",
    emoji: "\ud83c\udfa8",
    colour: "#9B59B6",
    description: "colours of the rainbow and colourful things in everyday life",
  },
  {
    id: "numbers",
    label: "Numbers",
    emoji: "\ud83d\udd22",
    colour: "#2ECC71",
    description: "counting from 1 to 5 with cute objects",
  },
  {
    id: "shapes",
    label: "Shapes",
    emoji: "\ud83d\udd37",
    colour: "#3498DB",
    description:
      "circles, squares, triangles, stars, and hearts found in everyday life",
  },
  {
    id: "values",
    label: "Values",
    emoji: "\u2764\ufe0f",
    colour: "#FF6B9D",
    description: "kindness, sharing, helping others, and being brave",
  },
];

export const THEME_MAP: Record<ThemeId, ThemeConfig> = Object.fromEntries(
  THEMES.map((t) => [t.id, t])
) as Record<ThemeId, ThemeConfig>;

export function isValidTheme(theme: string): theme is ThemeId {
  return theme in THEME_MAP;
}
