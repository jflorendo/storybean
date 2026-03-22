import {
  BudgetExhaustedError,
  checkBudget,
  recordTokenUsage,
  getRemainingBudget,
  getManilaDateKey,
  isKvConfigured,
  getDailyBudget,
} from "./budgetService";

jest.mock("@vercel/kv", () => ({
  kv: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

import { kv } from "@vercel/kv";

const mockKvGet = kv.get as jest.Mock;
const mockKvSet = kv.set as jest.Mock;

describe("BudgetExhaustedError", () => {
  it("has correct name and message", () => {
    const error = new BudgetExhaustedError();
    expect(error.name).toBe("BudgetExhaustedError");
    expect(error.message).toBe("Daily token budget exhausted");
  });
});

describe("getManilaDateKey", () => {
  it("returns key in expected format", () => {
    const key = getManilaDateKey();
    expect(key).toMatch(/^storybean:tokens:\d{4}-\d{2}-\d{2}$/);
  });
});

describe("isKvConfigured", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns false when KV vars are not set", () => {
    process.env = { ...originalEnv };
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    expect(isKvConfigured()).toBe(false);
  });

  it("returns true when KV vars are set", () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token123",
    };
    expect(isKvConfigured()).toBe(true);
  });
});

describe("getDailyBudget", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns default budget of 50000", () => {
    process.env = { ...originalEnv };
    delete process.env.DAILY_TOKEN_BUDGET;
    expect(getDailyBudget()).toBe(50000);
  });

  it("returns custom budget from env var", () => {
    process.env = { ...originalEnv, DAILY_TOKEN_BUDGET: "100000" };
    expect(getDailyBudget()).toBe(100000);
  });
});

describe("checkBudget", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("does nothing when KV is not configured", async () => {
    process.env = { ...originalEnv };
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    await expect(checkBudget()).resolves.toBeUndefined();
    expect(mockKvGet).not.toHaveBeenCalled();
  });

  it("throws BudgetExhaustedError when budget is exceeded", async () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token",
      DAILY_TOKEN_BUDGET: "1000",
    };
    mockKvGet.mockResolvedValue(1000);
    await expect(checkBudget()).rejects.toThrow(BudgetExhaustedError);
  });

  it("does not throw when under budget", async () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token",
      DAILY_TOKEN_BUDGET: "1000",
    };
    mockKvGet.mockResolvedValue(500);
    await expect(checkBudget()).resolves.toBeUndefined();
  });
});

describe("recordTokenUsage", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("does nothing when KV is not configured", async () => {
    process.env = { ...originalEnv };
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    await recordTokenUsage(100);
    expect(mockKvSet).not.toHaveBeenCalled();
  });

  it("increments token count when KV is configured", async () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token",
    };
    mockKvGet.mockResolvedValue(500);
    await recordTokenUsage(100);
    expect(mockKvSet).toHaveBeenCalledWith(
      expect.stringMatching(/^storybean:tokens:/),
      600,
      { ex: 172800 }
    );
  });
});

describe("getRemainingBudget", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns null when KV is not configured", async () => {
    process.env = { ...originalEnv };
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    const result = await getRemainingBudget();
    expect(result).toBeNull();
  });

  it("returns remaining budget", async () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token",
      DAILY_TOKEN_BUDGET: "1000",
    };
    mockKvGet.mockResolvedValue(300);
    const result = await getRemainingBudget();
    expect(result).toBe(700);
  });

  it("returns 0 when budget is fully used", async () => {
    process.env = {
      ...originalEnv,
      KV_REST_API_URL: "https://kv.example.com",
      KV_REST_API_TOKEN: "token",
      DAILY_TOKEN_BUDGET: "1000",
    };
    mockKvGet.mockResolvedValue(1500);
    const result = await getRemainingBudget();
    expect(result).toBe(0);
  });
});
