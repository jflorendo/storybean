import { MOCK_STORY_RESPONSE } from "../../../tests/fixtures/storyResponse";

jest.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn().mockResolvedValue({
        response: {
          text: () => JSON.stringify(MOCK_STORY_RESPONSE),
          usageMetadata: { totalTokenCount: 500 },
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      mimeType: "image/png",
                      data: "iVBORw0KGgo=",
                    },
                  },
                ],
              },
            },
          ],
        },
      }),
    }),
  })),
}));

jest.mock("@vercel/kv", () => ({
  kv: {
    get: jest.fn().mockResolvedValue(0),
    set: jest.fn().mockResolvedValue("OK"),
  },
}));

jest.mock("langfuse", () => ({
  Langfuse: jest.fn(),
}));

describe("storyService", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      GOOGLE_AI_API_KEY: "test-api-key",
    };
    delete process.env.LANGFUSE_PUBLIC_KEY;
    delete process.env.LANGFUSE_SECRET_KEY;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("generateStory", () => {
    it("generates a story with 5 scenes", async () => {
      const { generateStory } = await import("./storyService");
      const story = await generateStory("animals");
      expect(story.theme).toBe("animals");
      expect(story.scenes).toHaveLength(5);
    });

    it("each scene has required fields", async () => {
      const { generateStory } = await import("./storyService");
      const story = await generateStory("animals");
      for (const scene of story.scenes) {
        expect(scene).toHaveProperty("id");
        expect(scene).toHaveProperty("caption");
        expect(scene).toHaveProperty("imagePrompt");
      }
    });

    it("throws when API key is not set", async () => {
      delete process.env.GOOGLE_AI_API_KEY;
      jest.resetModules();
      const { generateStory } = await import("./storyService");
      await expect(generateStory("animals")).rejects.toThrow(
        "GOOGLE_AI_API_KEY is not configured"
      );
    });
  });

  describe("generateSceneImage", () => {
    it("returns a base64 data URL", async () => {
      const { generateSceneImage } = await import("./storyService");
      const url = await generateSceneImage("a cute bunny");
      expect(url).toMatch(/^data:image\/png;base64,/);
    });
  });
});
