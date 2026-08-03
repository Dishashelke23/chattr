"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { topics } from "@/data/topic";
import PrepTimer from "@/components/PrepTimer";
import RecordingScreen from "@/components/RecordingScreen";
import EvaluatingScreen from "@/components/EvaluatingScreen";
import ResultsScreen from "@/components/ResultsScreen";
import { createClient } from "@/utils/supabase/client";
import type { Evaluation } from "@/types/evaluation";
import ProfileMenu from "@/components/ProfileMenu";

function getTopicFontSize(text: string) {
  const len = text.length;
  if (len <= 25) return "text-2xl sm:text-3xl";
  if (len <= 60) return "text-xl sm:text-2xl";
  if (len <= 120) return "text-lg sm:text-xl";
  if (len <= 200) return "text-base sm:text-lg";
  if (len <= 300) return "text-sm sm:text-base";
  return "text-xs sm:text-sm";
}

function getGreetingFontSize(text: string) {
  const len = text.length;
  if (len <= 30) return "text-5xl sm:text-6xl";
  if (len <= 50) return "text-4xl sm:text-5xl";
  if (len <= 80) return "text-3xl sm:text-4xl";
  return "text-2xl sm:text-3xl";
}

const DURATIONS = [1, 3, 5];

type Stage = "setup" | "prep" | "recording" | "evaluating" | "results";

type HomeClientProps = {
  username: string;
  goals: string[];
};

const GOAL_LABELS: Record<string, string> = {
  ielts: "IELTS prep",
  general: "everyday speaking",
  confidence: "building confidence",
  fluency: "improving fluency",
};

const SINGLE_GOAL_GREETINGS: Record<string, (name: string) => string> = {
  ielts: (name) => `Let's begin your IELTS prep, ${name}`,
  general: (name) => `Let's practice everyday speaking, ${name}`,
  confidence: (name) => `Let's build your confidence, ${name}`,
  fluency: (name) => `Let's improve your fluency, ${name}`,
};



function getGreeting(goals: string[], username: string) {
  if (goals.length === 0) return `Let's practice, ${username}`;

  if (goals.length === 1) {
    return SINGLE_GOAL_GREETINGS[goals[0]]?.(username) ?? `Let's practice, ${username}`;
  }

  if (goals.length === 4) {
    return `Let's work on it all today — IELTS, everyday speaking, confidence, and fluency, ${username}`;
  }

  const labels = goals.map((g) => GOAL_LABELS[g]).filter(Boolean);
  const joined =
    labels.length === 2
      ? `${labels[0]} and ${labels[1]}`
      : `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;

  return `Let's work on your ${joined}, ${username}`;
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
  const recentTopicsRef = useRef<string[]>([]);

 async function handleSpin() {
  setIsSpinning(true);

  const flickerInterval = setInterval(() => {
    const randomIndex = Math.floor(Math.random() * topics.length);
    setCurrentTopic(topics[randomIndex].text);
  }, 90);

  const minFlickerTime = new Promise((resolve) => setTimeout(resolve, 1400));

  const fetchTopic = fetch("/api/generate-topic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recentTopics: recentTopicsRef.current }),
  })
    .then((res) => res.json())
    .then((data) => data?.text as string | undefined)
    .catch(() => undefined);

  const [, fetchedText] = await Promise.all([minFlickerTime, fetchTopic]);

  clearInterval(flickerInterval);

  const finalText =
    fetchedText || topics[Math.floor(Math.random() * topics.length)].text;

  setCurrentTopic(finalText);
  recentTopicsRef.current = [...recentTopicsRef.current.slice(-9), finalText];
  setIsSpinning(false);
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
  <main className="h-dvh overflow-hidden flex flex-col items-center px-4 py-4 sm:py-6 relative">
    <ProfileMenu username={username} />

    <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center gap-3 sm:gap-5">
      <h1
        className={`shrink-0 font-display ${getGreetingFontSize(
          getGreeting(goals, username)
        )} font-medium tracking-tight text-center max-w-lg leading-tight`}
      >
        {getGreeting(goals, username)}
      </h1>
      <p className="shrink-0 text-muted text-center max-w-md text-xs sm:text-sm">
        Pick your speaking duration, spin for a topic, and start practicing.
      </p>

      <div className="shrink-0 flex gap-2 sm:gap-3">
        {DURATIONS.map((duration) => (
          <button
            key={duration}
            onClick={() => setSelectedDuration(duration)}
            className={`px-4 sm:px-5 py-1.5 sm:py-2 text-sm sm:text-base rounded-full border transition ${
              selectedDuration === duration
                ? "bg-accent-warm text-[#14162B] border-accent-warm font-medium"
                : "border-white/15 text-muted hover:border-white/30"
            }`}
          >
            {duration} min
          </button>
        ))}
      </div>

      <div className="w-full max-w-md sm:max-w-lg flex-1 min-h-0 max-h-48 rounded-3xl border border-white/15 bg-surface/30 backdrop-blur-xl flex items-center justify-center px-5 sm:px-6 text-center shadow-xl">
        {currentTopic ? (
          <p
            key={currentTopic}
            className={`${getTopicFontSize(currentTopic)} animate-topic-flow leading-snug`}
          >
            {currentTopic}
          </p>
        ) : (
          <p className="text-muted text-sm sm:text-base">Hit Spin to get your topic</p>
        )}
      </div>
    </div>

    <div className="shrink-0 flex flex-col items-center gap-3 pb-2">
      <button
        onClick={handleSpin}
        disabled={isSpinning}
        className="px-8 py-2.5 sm:py-3 rounded-full bg-accent-warm text-[#14162B] font-semibold hover:brightness-110 transition disabled:opacity-50"
      >
        {isSpinning ? "Spinning..." : "Spin"}
      </button>

      {currentTopic && (
        <button
          onClick={() => setStage("prep")}
          className="px-8 py-2.5 sm:py-3 rounded-full border border-white/20 text-foreground font-medium hover:bg-white/5 transition"
        >
          Start ({selectedDuration} min)
        </button>
      )}
    </div>
  </main>
);
}