import { kv } from "@vercel/kv";

export class BudgetExhaustedError extends Error {
  constructor() {
    super("Daily token budget exhausted");
    this.name = "BudgetExhaustedError";
  }
}

function getManilaDateKey(): string {
  const now = new Date();
  const manila = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return `storybean:tokens:${manila}`;
}

function isKvConfigured(): boolean {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function getDailyBudget(): number {
  return parseInt(process.env.DAILY_TOKEN_BUDGET || "50000", 10);
}

export async function checkBudget(): Promise<void> {
  if (!isKvConfigured()) return;

  const key = getManilaDateKey();
  const used = (await kv.get<number>(key)) || 0;
  const budget = getDailyBudget();

  if (used >= budget) {
    throw new BudgetExhaustedError();
  }
}

export async function recordTokenUsage(tokens: number): Promise<void> {
  if (!isKvConfigured()) return;

  const key = getManilaDateKey();
  const used = (await kv.get<number>(key)) || 0;
  await kv.set(key, used + tokens, { ex: 86400 * 2 });
}

export async function getRemainingBudget(): Promise<number | null> {
  if (!isKvConfigured()) return null;

  const key = getManilaDateKey();
  const used = (await kv.get<number>(key)) || 0;
  const budget = getDailyBudget();
  return Math.max(0, budget - used);
}

export { getManilaDateKey, isKvConfigured, getDailyBudget };
