import { GoogleGenerativeAI } from "@google/generative-ai";
import { getPrompt } from "@/lib/prompts";
import { THEME_MAP } from "@/lib/constants/themes";
import { Scene, Story, StoryScene, ThemeId } from "@/lib/types/story";
import { checkBudget, recordTokenUsage } from "./budgetService";

function createGoogleAI(): GoogleGenerativeAI {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY is not configured");
  }
  return new GoogleGenerativeAI(apiKey);
}

export async function generateStory(themeId: ThemeId): Promise<Story> {
  await checkBudget();

  const theme = THEME_MAP[themeId];
  const genAI = createGoogleAI();
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { temperature: 0.3 },
  });

  const systemPrompt = await getPrompt("storybean-story-system", {});
  const userPrompt = await getPrompt("storybean-scene-generation", {
    theme: theme.label,
    themeDescription: theme.description,
  });

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
  });

  const response = result.response;
  const text = response.text();
  const totalTokens =
    (response.usageMetadata?.totalTokenCount ?? 0);

  await recordTokenUsage(totalTokens);

  const clean = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  const parsed = JSON.parse(clean);
  const scenes: Scene[] = parsed.scenes.map(
    (s: { id: number; caption: string; imagePrompt: string }) => ({
      id: s.id,
      caption: s.caption,
      imagePrompt: s.imagePrompt,
    })
  );

  return { theme: themeId, scenes };
}

export async function generateSceneImage(
  imagePrompt: string
): Promise<string> {
  await checkBudget();

  const genAI = createGoogleAI();
  const model = genAI.getGenerativeModel({
    model: "gemini-3.1-flash-image-preview",
    generationConfig: {
      temperature: 0.3,
      // @ts-expect-error responseModalities is supported but not in types
      responseModalities: ["IMAGE", "TEXT"],
    },
  });

  const fullPrompt = await getPrompt("storybean-image-generation", {
    imagePrompt,
  });

  const result = await model.generateContent(fullPrompt);
  const response = result.response;
  const totalTokens = response.usageMetadata?.totalTokenCount ?? 0;

  await recordTokenUsage(totalTokens);

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData) {
        const { mimeType, data } = part.inlineData;
        return `data:${mimeType};base64,${data}`;
      }
    }
  }

  throw new Error("No image generated");
}

export async function generateOpeningScene(themeId: ThemeId): Promise<StoryScene> {
  await checkBudget();

  const theme = THEME_MAP[themeId];
  const genAI = createGoogleAI();
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { temperature: 0.3 },
  });

  const prompt = await getPrompt("storybean-opening-scene", {
    theme: theme.label,
    themeDescription: theme.description,
  });

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  const totalTokens = response.usageMetadata?.totalTokenCount ?? 0;
  await recordTokenUsage(totalTokens);

  const clean = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
  const parsed = JSON.parse(clean);

  return {
    id: 1,
    caption: parsed.caption,
    imagePrompt: parsed.imagePrompt,
    choices: parsed.choices,
  };
}

export async function generateNextScene(
  themeId: ThemeId,
  step: number,
  choiceCaption: string,
  history: string
): Promise<StoryScene> {
  await checkBudget();

  const theme = THEME_MAP[themeId];
  const isFinal = step === 4;
  const genAI = createGoogleAI();
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { temperature: 0.3 },
  });

  const prompt = await getPrompt("storybean-next-scene", {
    theme: theme.label,
    history,
    choiceCaption,
    step: String(step),
    finalInstruction: isFinal ? "This is the final happy ending — no choices needed." : "Generate the next scene + 2 new choices.",
  });

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  const totalTokens = response.usageMetadata?.totalTokenCount ?? 0;
  await recordTokenUsage(totalTokens);

  const clean = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
  const parsed = JSON.parse(clean);

  const scene: StoryScene = {
    id: step,
    caption: parsed.caption,
    imagePrompt: parsed.imagePrompt,
  };

  if (!isFinal && parsed.choices) {
    scene.choices = parsed.choices;
  }

  return scene;
}
