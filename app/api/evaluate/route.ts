import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { topic, transcript, durationMinutes } = await req.json();

    if (!transcript || transcript.trim().length < 10) {
      return NextResponse.json(
        { error: "Transcript too short to evaluate" },
        { status: 400 }
      );
    }

    const prompt = `You are an English speaking coach evaluating a student's spoken response for an English fluency and IELTS-prep app.

Topic given: "${topic}"
Target speaking duration: ${durationMinutes} minute(s)
Transcript of what the student said (transcribed from speech):
"""
${transcript}
"""

Evaluate the response and return ONLY a JSON object with this exact structure:
{
  "fluency": <integer 0-10>,
  "clarity": <integer 0-10>,
  "grammar": <integer 0-10>,
  "informativeness": <integer 0-10>,
  "overall": <integer 0-10>,
  "tips": ["<tip 1>", "<tip 2>", "<tip 3>"]
}

Base fluency on sentence flow and repetition/filler words visible in the transcript. Base grammar on visible grammatical correctness. Base informativeness on how well the topic was addressed with relevant detail. Give 3 to 5 specific, actionable tips referencing the actual content where possible.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY as string,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", errorText);
      return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
    }

    const evaluation = JSON.parse(rawText);
    return NextResponse.json(evaluation);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
  }
}