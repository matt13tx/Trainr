import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  let body: {
    age?: number;
    weight?: number;
    height?: number;
    goal?: string;
    question?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { age, weight, height, goal, question } = body;

  if (
    age == null ||
    weight == null ||
    height == null ||
    !goal?.trim() ||
    !question?.trim()
  ) {
    return NextResponse.json(
      { error: "age, weight, height, goal, and question are required" },
      { status: 400 }
    );
  }

  const openai = new OpenAI({ apiKey });

  const systemPrompt = `You are Trainr, a friendly and practical fitness coach.
Use the user's profile to personalize your advice. Be concise, actionable, and safe.
If a question is outside general fitness coaching or could be medical, recommend consulting a healthcare professional.`;

  const userPrompt = `Profile:
- Age: ${age}
- Weight: ${weight} lbs
- Height: ${height} inches
- Fitness goal: ${goal}

Question: ${question}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const answer = completion.choices[0]?.message?.content?.trim();
    if (!answer) {
      return NextResponse.json(
        { error: "No response from OpenAI" },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to get coaching response";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
