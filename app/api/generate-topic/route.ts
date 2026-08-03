import { NextRequest, NextResponse } from "next/server";

const CATEGORIES = [
  "word",
  "phrase",
  "idiom",
  "quote",
  "ielts_part1",
  "ielts_part2",
  "ielts_part3",
  "creative",
] as const;

const CATEGORY_INSTRUCTIONS: Record<string, string> = {
  word:
    "Give one single, interesting, moderately advanced English vocabulary word (not a phrase). Frame it as a speaking prompt: ask the student to explain what the word means in their own words and share a personal example or story using it.",
  phrase:
    "Give one useful English phrase or expression used in everyday conversation. Frame it as a speaking prompt: ask the student to explain the phrase and use it naturally in a short story or example.",
  idiom:
    "Give one common English idiom. Frame it as a speaking prompt: ask the student to explain what the idiom means and describe a real or imagined situation where it applies.",
  quote:
    "Give one short, well-known, real famous quote (attributed to its real speaker or writer) that is thought-provoking. Frame it as a speaking prompt: ask the student to share their opinion on the quote and whether they agree, with reasons.",
  ielts_part1:
    "Give one short, personal, everyday IELTS Speaking Part 1 style question, the kind asked in the opening minutes of a real IELTS speaking test about familiar topics.",
  ielts_part2:
    "Give one IELTS Speaking Part 2 style cue card topic. Format it exactly like a real IELTS cue card: 'Describe ___. You should say: [3 bullet-style points joined naturally in one sentence], and explain [something].'",
  ielts_part3:
    "Give one IELTS Speaking Part 3 style question — a broader, more abstract discussion/opinion question connected to everyday life, the kind asked after Part 2 in a real IELTS test.",
  creative:
    "Give one highly creative, unusual, thought-provoking speaking topic that forces genuine original thinking — for example an unusual hypothetical scenario, a 'this or that' style dilemma, or an imaginative prompt. Avoid generic topics like hobbies or travel.",
};

export async function POST(req: NextRequest) {
  try {
    const { recentTopics } = await req.json();

    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const instruction = CATEGORY_INSTRUCTIONS[category];

    const avoidance =
      Array.isArray(recentTopics) && recentTopics.length > 0
        ? `Avoid repeating or closely resembling any of these recent topics: ${recentTopics
            .slice(-10)
            .map((t: string) => `"${t}"`)
            .join(", ")}.`
        : "";

    const prompt = `You are generating a single English-speaking practice prompt for an app called Chattr, used for building fluency, confidence, and IELTS preparation.

${instruction}

${avoidance}

Be genuinely creative and varied — avoid generic, overused topics. Return ONLY a JSON object with this exact structure:
{
  "text": "<the actual topic/prompt text shown to the student>",
  "type": "${category}"
}`;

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
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 1.1,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini topic generation error:", errorText);
      return NextResponse.json({ error: "Generation failed" }, { status: 500 });
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({ error: "Generation failed" }, { status: 500 });
    }

    const result = JSON.parse(rawText);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}