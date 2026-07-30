"use client";

import { useEffect, useState } from "react";
import type { Evaluation } from "@/types/evaluation";

type EvaluatingScreenProps = {
  topic: string;
  transcript: string;
  durationMinutes: number;
  onComplete: (evaluation: Evaluation) => void;
};

export default function EvaluatingScreen({
  topic,
  transcript,
  durationMinutes,
  onComplete,
}: EvaluatingScreenProps) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function evaluate() {
      try {
        const response = await fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, transcript, durationMinutes }),
        });

        if (!response.ok) throw new Error("Evaluation request failed");

        const data = await response.json();
        if (!isCancelled) onComplete(data);
      } catch (err) {
        if (!isCancelled)
          setError("Something went wrong scoring your speech. Please try again.");
      }
    }

    evaluate();
    return () => {
      isCancelled = true;
    };
  }, [topic, transcript, durationMinutes, onComplete]);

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
      <p className="text-gray-400">Evaluating your speech...</p>
    </main>
  );
}