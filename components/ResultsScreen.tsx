"use client";

import type { Evaluation } from "@/types/evaluation";

type ResultsScreenProps = {
  evaluation: Evaluation;
  onTryAgain: () => void;
};

const CATEGORIES: { key: keyof Evaluation; label: string }[] = [
  { key: "fluency", label: "Fluency" },
  { key: "clarity", label: "Clarity" },
  { key: "grammar", label: "Grammar" },
  { key: "informativeness", label: "Informativeness" },
];

export default function ResultsScreen({ evaluation, onTryAgain }: ResultsScreenProps) {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8 px-6 py-12 text-center">
      <h2 className="text-gray-400 uppercase tracking-widest text-sm">Overall Score</h2>
      <p className="text-7xl font-bold">
        {evaluation.overall}
        <span className="text-3xl text-gray-500">/10</span>
      </p>

      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {CATEGORIES.map(({ key, label }) => (
          <div key={key} className="rounded-xl border border-gray-700 bg-gray-900 p-4">
            <p className="text-gray-400 text-sm">{label}</p>
            <p className="text-2xl font-bold">{evaluation[key] as number}/10</p>
          </div>
        ))}
      </div>

      <div className="w-full max-w-md text-left">
        <h3 className="text-lg font-semibold mb-3">Tips to improve</h3>
        <ul className="space-y-2">
          {evaluation.tips.map((tip, i) => (
            <li key={i} className="text-gray-300 text-sm flex gap-2">
              <span className="text-white">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onTryAgain}
        className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition"
      >
        Try Another Topic
      </button>
    </main>
  );
}