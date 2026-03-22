import { NextRequest, NextResponse } from "next/server";
import { generateStory } from "@/lib/services/storyService";
import { isValidTheme } from "@/lib/constants/themes";
import { BudgetExhaustedError } from "@/lib/services/budgetService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme } = body;

    if (!theme || typeof theme !== "string" || !isValidTheme(theme)) {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "INVALID_THEME",
            message: "Invalid theme. Must be one of: animals, colours, numbers, shapes, values",
          },
        },
        { status: 400 }
      );
    }

    const story = await generateStory(theme);

    return NextResponse.json({ data: story, error: null });
  } catch (error) {
    if (error instanceof BudgetExhaustedError) {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "BUDGET_EXHAUSTED",
            message: "Daily token budget exhausted. Come back tomorrow!",
          },
        },
        { status: 422 }
      );
    }

    console.error("Story generation error:", error);
    return NextResponse.json(
      {
        data: null,
        error: {
          code: "GENERATION_FAILED",
          message: "Failed to generate story. Please try again.",
        },
      },
      { status: 500 }
    );
  }
}
