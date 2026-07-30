"use client";

import { useEffect, useState } from "react";

type TranscribingScreenProps = {
  audioBlob: Blob;
  onComplete: (transcript: string) => void;
};

export default function TranscribingScreen({
  audioBlob,
  onComplete,
}: TranscribingScreenProps) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function transcribe() {
      try {
        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        const response = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) throw new Error("Transcription request failed");

        const data = await response.json();
        if (!isCancelled) onComplete(data.transcript);
      } catch (err) {
        if (!isCancelled)
          setError(
            "Something went wrong transcribing your speech. Please try again."
          );
      }
    }

    transcribe();

    return () => {
      isCancelled = true;
    };
  }, [audioBlob, onComplete]);

  if (error) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6 text-center">
        <p className="text-red-400 max-w-md">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="w-10 h-10 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
      <p className="text-gray-400">Transcribing your speech...</p>
    </main>
  );
}