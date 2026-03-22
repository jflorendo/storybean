import { NextRequest, NextResponse } from "next/server";
import { generateNextScene } from "@/lib/services/storyService";
import { isValidTheme } from "@/lib/constants/themes";
import { BudgetExhaustedError } from "@/lib/services/budgetService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme, step, choiceCaption, history } = body;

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

    if (typeof step !== "number" || step < 2 || step > 4) {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "INVALID_STEP",
            message: "Step must be a number between 2 and 4",
          },
        },
        { status: 400 }
      );
    }

    if (!choiceCaption || typeof choiceCaption !== "string") {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "INVALID_CHOICE",
            message: "choiceCaption is required and must be a string",
          },
        },
        { status: 400 }
      );
    }

    if (typeof history !== "string") {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "INVALID_HISTORY",
            message: "history must be a string",
          },
        },
        { status: 400 }
      );
    }

    const scene = await generateNextScene(theme, step, choiceCaption, history);

    return NextResponse.json({ data: { scene }, error: null });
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

    console.error("Story next error:", error);
    return NextResponse.json(
      {
        data: null,
        error: {
          code: "GENERATION_FAILED",
          message: "Failed to generate next scene. Please try again.",
        },
      },
      { status: 500 }
    );
  }
}
