"use client";

import { useState } from "react";
import { topics } from "@/data/topic";

const DURATIONS = [1, 3, 5];

export default function Home() {
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [currentTopic, setCurrentTopic] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  function handleSpin() {
    setIsSpinning(true);
    // simple fake "spin" delay so it feels intentional, not instant
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * topics.length);
      setCurrentTopic(topics[randomIndex]);
      setIsSpinning(false);
    }, 400);
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-10 px-4">
      <h1 className="text-5xl font-bold tracking-tight">Chattr</h1>
      <p className="text-gray-400 text-center max-w-md">
        Pick your speaking duration, spin for a topic, and start practicing.
      </p>

      {/* Duration Picker */}
      <div className="flex gap-3">
        {DURATIONS.map((duration) => (
          <button
            key={duration}
            onClick={() => setSelectedDuration(duration)}
            className={`px-5 py-2 rounded-full border transition ${
              selectedDuration === duration
                ? "bg-white text-black border-white"
                : "border-gray-600 text-gray-300 hover:border-gray-400"
            }`}
          >
            {duration} min
          </button>
        ))}
      </div>

      {/* Topic Card */}
      <div className="w-full max-w-md min-h-[140px] rounded-2xl border border-gray-700 bg-gray-900 flex items-center justify-center px-6 text-center">
        {currentTopic ? (
          <p className="text-xl">{currentTopic}</p>
        ) : (
          <p className="text-gray-500">Hit Spin to get your topic</p>
        )}
      </div>

      {/* Spin Button */}
      <button
        onClick={handleSpin}
        disabled={isSpinning}
        className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition disabled:opacity-50"
      >
        {isSpinning ? "Spinning..." : "Spin"}
      </button>

      {/* Start button — only appears once a topic is chosen */}
      {currentTopic && (
        <button className="px-8 py-3 rounded-full border border-white text-white font-semibold hover:bg-white hover:text-black transition">
          Start ({selectedDuration} min)
        </button>
      )}
    </main>
  );
}