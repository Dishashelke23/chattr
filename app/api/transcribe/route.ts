import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const incomingFormData = await req.formData();
    const audioFile = incomingFormData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const openAiFormData = new FormData();
    openAiFormData.append("file", audioFile, "recording.webm");
    openAiFormData.append("model", "whisper-1");

    const response = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: openAiFormData,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Whisper API error:", errorText);
      return NextResponse.json(
        { error: "Transcription failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    return NextResponse.json({ transcript: data.text });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Transcription failed" },
      { status: 500 }
    );
  }
}