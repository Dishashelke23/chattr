"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { topics } from "@/data/topic";
import PrepTimer from "@/components/PrepTimer";
import RecordingScreen from "@/components/RecordingScreen";
import EvaluatingScreen from "@/components/EvaluatingScreen";
import ResultsScreen from "@/components/ResultsScreen";
import { createClient } from "@/utils/supabase/client";
import type { Evaluation } from "@/types/evaluation";

const DURATIONS = [1, 3, 5];

type Stage = "setup" | "prep" | "recording" | "evaluating" | "results";

type HomeClientProps = {
  username: string;
  goals: string[];
};

function getGreeting(goals: string[], username: string) {
  if (goals.includes("ielts")) return `Let's begin your IELTS prep, ${username}`;
  if (goals.includes("confidence")) return `Let's build your confidence, ${username}`;
  if (goals.includes("fluency")) return `Let's improve your fluency, ${username}`;
  return `Let's practice, ${username}`;
}

export default function HomeClient({ username, goals }: HomeClientProps) {
  const [stage, setStage] = useState<Stage>("setup");
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [currentTopic, setCurrentTopic] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const router = useRouter();
  const supabase = createClient();

  function handleSpin() {
  setIsSpinning(true);

  const finalIndex = Math.floor(Math.random() * topics.length);
  const delays = [80, 80, 90, 100, 110, 130, 150, 180, 220, 260];
  let elapsed = 0;

  delays.forEach((delay, i) => {
    elapsed += delay;
    setTimeout(() => {
      if (i === delays.length - 1) {
        setCurrentTopic(topics[finalIndex].text);
        setIsSpinning(false);
      } else {
        const randomIndex = Math.floor(Math.random() * topics.length);
        setCurrentTopic(topics[randomIndex].text);
      }
    }, elapsed);
  });
}

  function resetToSetup() {
    setCurrentTopic(null);
    setTranscript(null);
    setEvaluation(null);
    setStage("setup");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (stage === "prep" && currentTopic) {
    return <PrepTimer topic={currentTopic} onComplete={() => setStage("recording")} />;
  }

  if (stage === "recording" && currentTopic) {
    return (
      <RecordingScreen
        topic={currentTopic}
        durationMinutes={selectedDuration}
        onComplete={(text) => {
          setTranscript(text);
          setStage("evaluating");
        }}
      />
    );
  }

if (stage === "evaluating" && transcript && currentTopic) {
  return (
    <EvaluatingScreen
      topic={currentTopic}
      transcript={transcript}
      durationMinutes={selectedDuration}
      onComplete={async (result) => {
        setEvaluation(result);
        setStage("results");

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          await supabase.from("attempts").insert({
            user_id: user.id,
            topic: currentTopic,
            transcript: transcript,
            fluency: result.fluency,
            clarity: result.clarity,
            grammar: result.grammar,
            informativeness: result.informativeness,
            overall: result.overall,
            tips: result.tips,
            duration_minutes: selectedDuration,
          });
        }
      }}
    />
  );
}

  if (stage === "results" && evaluation) {
    return <ResultsScreen evaluation={evaluation} onTryAgain={resetToSetup} />;
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-10 px-4 relative">
      <div className="absolute top-6 right-6 flex items-center gap-4 text-sm">
  <a href="/history" className="text-gray-500 hover:text-white transition">
    History
  </a>
  <button onClick={handleLogout} className="text-gray-500 hover:text-white transition">
    Log out
  </button>
</div>

      <h1 className="text-4xl font-bold tracking-tight text-center max-w-lg">
        {getGreeting(goals, username)}
      </h1>
      <p className="text-gray-400 text-center max-w-md">
        Pick your speaking duration, spin for a topic, and start practicing.
      </p>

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

      <div className="w-full max-w-md min-h-[140px] rounded-2xl border border-gray-700 bg-gray-900 flex items-center justify-center px-6 text-center overflow-hidden">
          {currentTopic ? (
       <p key={currentTopic} className="text-xl animate-topic-flow">
          {currentTopic}
       </p>
          ) : (
       <p className="text-gray-500">Hit Spin to get your topic</p>
        )}
       </div>

      <button
        onClick={handleSpin}
        disabled={isSpinning}
        className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition disabled:opacity-50"
      >
        {isSpinning ? "Spinning..." : "Spin"}
      </button>

      {currentTopic && (
        <button
          onClick={() => setStage("prep")}
          className="px-8 py-3 rounded-full border border-white text-white font-semibold hover:bg-white hover:text-black transition"
        >
          Start ({selectedDuration} min)
        </button>
      )}
    </main>
  );
}