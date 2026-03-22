import { NextRequest, NextResponse } from "next/server";
import { generateSceneImage } from "@/lib/services/storyService";
import { BudgetExhaustedError } from "@/lib/services/budgetService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imagePrompt } = body;

    if (!imagePrompt || typeof imagePrompt !== "string") {
      return NextResponse.json(
        {
          data: null,
          error: {
            code: "INVALID_PROMPT",
            message: "imagePrompt is required and must be a string",
          },
        },
        { status: 400 }
      );
    }

    const imageUrl = await generateSceneImage(imagePrompt);

    return NextResponse.json({ data: { imageUrl }, error: null });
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

    console.error("Image generation error:", error);
    return NextResponse.json(
      {
        data: null,
        error: {
          code: "GENERATION_FAILED",
          message: "Failed to generate image. Please try again.",
        },
      },
      { status: 500 }
    );
  }
}
