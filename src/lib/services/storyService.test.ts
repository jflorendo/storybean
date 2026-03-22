import {
  MOCK_STORY_RESPONSE,
  MOCK_OPENING_SCENE_RESPONSE,
  MOCK_NEXT_SCENE_RESPONSE,
  MOCK_FINAL_SCENE_RESPONSE,
} from "../../../tests/fixtures/storyResponse";

let mockTextResponse = JSON.stringify(MOCK_STORY_RESPONSE);

jest.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn().mockImplementation(() =>
        Promise.resolve({
          response: {
            text: () => mockTextResponse,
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
        })
      ),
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
    mockTextResponse = JSON.stringify(MOCK_STORY_RESPONSE);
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

  describe("generateOpeningScene", () => {
    it("returns an opening scene with choices", async () => {
      mockTextResponse = JSON.stringify(MOCK_OPENING_SCENE_RESPONSE);
      jest.resetModules();
      const { generateOpeningScene } = await import("./storyService");
      const scene = await generateOpeningScene("colours");
      expect(scene.id).toBe(1);
      expect(scene.caption).toBe("Ellie finds a rainbow!");
      expect(scene.choices).toHaveLength(2);
      expect(scene.choices![0].id).toBe("a");
      expect(scene.choices![1].id).toBe("b");
    });

    it("handles markdown-fenced JSON response", async () => {
      mockTextResponse = "```json\n" + JSON.stringify(MOCK_OPENING_SCENE_RESPONSE) + "\n```";
      jest.resetModules();
      const { generateOpeningScene } = await import("./storyService");
      const scene = await generateOpeningScene("colours");
      expect(scene.caption).toBe("Ellie finds a rainbow!");
    });
  });

  describe("generateNextScene", () => {
    it("returns a mid-story scene with choices", async () => {
      mockTextResponse = JSON.stringify(MOCK_NEXT_SCENE_RESPONSE);
      jest.resetModules();
      const { generateNextScene } = await import("./storyService");
      const scene = await generateNextScene("colours", 2, "Touch the red", "Ellie finds a rainbow!");
      expect(scene.id).toBe(2);
      expect(scene.caption).toBe("Ellie paints with red!");
      expect(scene.choices).toHaveLength(2);
    });

    it("returns a final scene without choices when step is 4", async () => {
      mockTextResponse = JSON.stringify(MOCK_FINAL_SCENE_RESPONSE);
      jest.resetModules();
      const { generateNextScene } = await import("./storyService");
      const scene = await generateNextScene("colours", 4, "Paint a flower", "Ellie finds a rainbow! → Ellie paints with red!");
      expect(scene.id).toBe(4);
      expect(scene.caption).toBe("Ellie loves all the colours!");
      expect(scene.choices).toBeUndefined();
    });
  });
});
