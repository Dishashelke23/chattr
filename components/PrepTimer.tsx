"use client";

import { useEffect, useState } from "react";

type PrepTimerProps = {
  topic: string;
  onComplete: () => void;
};

export default function PrepTimer({ topic, onComplete }: PrepTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    if (secondsLeft === 0) {
      onComplete();
      return;
    }

    const timerId = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [secondsLeft, onComplete]);

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8 px-6 text-center">
      <p className="text-gray-400 uppercase tracking-widest text-sm">
        Get ready to speak on
      </p>
      <p className="text-2xl max-w-lg">{topic}</p>
      <p className="text-8xl font-bold tabular-nums">{secondsLeft}</p>
      <p className="text-gray-500">Preparation time</p>

      <button
      onClick={onComplete}
      className="px-6 py-2 rounded-full border border-white text-white hover:bg-white hover:text-black transition"
    >
      Start Now
    </button>
    </main>
  );
}

