import { Langfuse } from "langfuse";

const FALLBACK_PROMPTS: Record<string, string> = {
  "storybean-story-system": `You are StoryBean, a gentle storyteller for children aged 2-5 years old.
You create SHORT, SAFE, EDUCATIONAL stories with simple vocabulary.

RULES (never break these):
- Max 6 words per caption. Simple words only (no big words).
- Stories must be joyful, warm, and positive. Never scary.
- No violence, conflict, darkness, or anything inappropriate for a toddler.
- Always include an educational moment that teaches the theme naturally.
- Characters are always friendly animals, objects, or simple characters.
- End every story on a happy, encouraging note.
- Respond ONLY with valid JSON. No markdown, no explanation.`,

  "storybean-scene-generation": `Create a 5-scene story for the theme: {{theme}}
Theme description: {{themeDescription}}

Return ONLY this JSON structure (no markdown, no explanation):
{
  "scenes": [
    {
      "id": 1,
      "caption": "short 3-6 word caption here",
      "imagePrompt": "detailed child-friendly image generation prompt"
    }
  ]
}

Story arc:
- Scene 1: Introduce a friendly character in a cheerful setting
- Scene 2: Character discovers something about {{theme}}
- Scene 3: Character explores {{theme}} further with wonder
- Scene 4: Educational moment — character (and child) learns something about {{theme}}
- Scene 5: Happy ending, character feels proud/happy

Image prompt style guide:
- Always start with: "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old"
- Add: specific scene content
- Always end with: "no scary elements, simple shapes, soft edges, warm lighting"`,

  "storybean-image-generation": `cute watercolour cartoon, child-friendly, bright colours, no text, no scary elements. {{imagePrompt}}`,
};

function compileTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

function createLangfuseClient(): Langfuse | null {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;
  const host = process.env.LANGFUSE_HOST;

  if (!publicKey || !secretKey) {
    return null;
  }

  return new Langfuse({
    publicKey,
    secretKey,
    baseUrl: host || "https://cloud.langfuse.com",
  });
}

export async function getPrompt(
  name: string,
  variables: Record<string, string>
): Promise<string> {
  const langfuse = createLangfuseClient();

  if (langfuse) {
    try {
      const prompt = await langfuse.getPrompt(name);
      const compiled = prompt.compile(variables);
      await langfuse.shutdownAsync();
      return compiled;
    } catch {
      await langfuse.shutdownAsync();
    }
  }

  const fallback = FALLBACK_PROMPTS[name];
  if (!fallback) {
    throw new Error(`Unknown prompt: ${name}`);
  }
  return compileTemplate(fallback, variables);
}

export { FALLBACK_PROMPTS, compileTemplate };
