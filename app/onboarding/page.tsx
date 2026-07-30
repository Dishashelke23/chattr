"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const GOAL_OPTIONS = [
  { key: "ielts", label: "IELTS Prep" },
  { key: "general", label: "General Speaking Practice" },
  { key: "confidence", label: "Building Confidence" },
  { key: "fluency", label: "Improving Fluency" },
];

export default function OnboardingPage() {
  const [username, setUsername] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function checkAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      if (!username && user.email) {
        setUsername(user.email.split("@")[0]);
      }
    }
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleGoal(key: string) {
    setSelectedGoals((prev) =>
      prev.includes(key) ? prev.filter((g) => g !== key) : [...prev, key]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError("Please enter a username.");
      return;
    }
    if (selectedGoals.length === 0) {
      setError("Please select at least one goal.");
      return;
    }

    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: user.id,
      username: username.trim(),
      goals: selectedGoals,
    });

    if (upsertError) {
      setError(upsertError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Let's personalize Chattr</h1>
          <p className="text-gray-400 text-sm">
            A couple quick questions to tailor your practice.
          </p>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div>
          <label className="block text-sm text-gray-400 mb-2">
            What should we call you?
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-white"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-3">
            What are you learning for? (Select all that apply)
          </label>
          <div className="flex flex-col gap-3">
            {GOAL_OPTIONS.map((goal) => (
              <label
                key={goal.key}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition ${
                  selectedGoals.includes(goal.key)
                    ? "border-white bg-gray-900"
                    : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedGoals.includes(goal.key)}
                  onChange={() => toggleGoal(goal.key)}
                  className="w-4 h-4 accent-white"
                />
                <span>{goal.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-white text-black font-semibold rounded-full px-6 py-3 hover:bg-gray-200 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Continue"}
        </button>
      </form>
    </main>
  );
}