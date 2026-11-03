import { NextResponse } from "next/server";
import { z } from "zod";
import { generateFormMetadata } from "@/lib/ai";

export const maxDuration = 65;

const inputSchema = z.object({
  title: z.string().max(150).optional(),
  description: z.string().max(1000).optional(),
  questions: z.string().trim().min(1).max(30_000),
});

export async function POST(request: Request) {
  try {
    const body = inputSchema.parse(await request.json());
    const metadata = await generateFormMetadata(body.questions, body.title, body.description);
    return NextResponse.json({ success: true, metadata });
  } catch (error) {
    console.error("AI generation error:", error);
    const message = error instanceof Error ? error.message : "AI generation failed.";
    const status =
      message.includes("GROQ_API_KEY") ? 500 :
      message.toLowerCase().includes("rate limit") || message.includes("429") ? 429 :
      message.toLowerCase().includes("timeout") || message.toLowerCase().includes("timed out") ? 504 :
      error instanceof z.ZodError ? 422 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
