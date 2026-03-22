import { compileTemplate, FALLBACK_PROMPTS, getPrompt } from "./prompts";

jest.mock("langfuse", () => ({
  Langfuse: jest.fn(),
}));

describe("compileTemplate", () => {
  it("replaces single variable", () => {
    const result = compileTemplate("Hello {{name}}", { name: "Mia" });
    expect(result).toBe("Hello Mia");
  });

  it("replaces multiple variables", () => {
    const result = compileTemplate("{{a}} and {{b}}", { a: "one", b: "two" });
    expect(result).toBe("one and two");
  });

  it("replaces all occurrences of the same variable", () => {
    const result = compileTemplate("{{x}} then {{x}}", { x: "yes" });
    expect(result).toBe("yes then yes");
  });

  it("returns template unchanged when no variables match", () => {
    const result = compileTemplate("no vars here", { name: "Mia" });
    expect(result).toBe("no vars here");
  });

  it("leaves unmatched placeholders as-is", () => {
    const result = compileTemplate("{{known}} and {{unknown}}", {
      known: "hi",
    });
    expect(result).toBe("hi and {{unknown}}");
  });
});

describe("FALLBACK_PROMPTS", () => {
  it("contains all required prompt names", () => {
    expect(FALLBACK_PROMPTS).toHaveProperty("storybean-story-system");
    expect(FALLBACK_PROMPTS).toHaveProperty("storybean-scene-generation");
    expect(FALLBACK_PROMPTS).toHaveProperty("storybean-image-generation");
  });

  it("scene generation prompt contains theme placeholders", () => {
    const prompt = FALLBACK_PROMPTS["storybean-scene-generation"];
    expect(prompt).toContain("{{theme}}");
    expect(prompt).toContain("{{themeDescription}}");
  });

  it("image generation prompt contains imagePrompt placeholder", () => {
    const prompt = FALLBACK_PROMPTS["storybean-image-generation"];
    expect(prompt).toContain("{{imagePrompt}}");
  });
});

describe("getPrompt", () => {
  beforeEach(() => {
    delete process.env.LANGFUSE_PUBLIC_KEY;
    delete process.env.LANGFUSE_SECRET_KEY;
  });

  it("returns compiled fallback when Langfuse is not configured", async () => {
    const result = await getPrompt("storybean-image-generation", {
      imagePrompt: "a cute bunny",
    });
    expect(result).toContain("a cute bunny");
    expect(result).toContain("child-friendly");
  });

  it("throws for unknown prompt name", async () => {
    await expect(
      getPrompt("nonexistent-prompt", {})
    ).rejects.toThrow("Unknown prompt: nonexistent-prompt");
  });

  it("returns system prompt without variables", async () => {
    const result = await getPrompt("storybean-story-system", {});
    expect(result).toContain("StoryBean");
    expect(result).toContain("2-5 years old");
  });
});
