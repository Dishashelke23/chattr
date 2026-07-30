import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function HistoryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: attempts } = await supabase
    .from("attempts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Your History</h1>
          <a href="/" className="text-gray-400 hover:text-white transition text-sm">
            ← Back
          </a>
        </div>

        {!attempts || attempts.length === 0 ? (
          <p className="text-gray-500">
            No attempts yet — go practice a topic to see your progress here.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {attempts.map((attempt) => (
              <div
                key={attempt.id}
                className="rounded-xl border border-gray-700 bg-gray-900 p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <p className="text-sm text-gray-300 flex-1">{attempt.topic}</p>
                  <span className="text-2xl font-bold shrink-0">
                    {attempt.overall}
                    <span className="text-sm text-gray-500">/10</span>
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-gray-500 mb-2">
                  <span>Fluency {attempt.fluency}</span>
                  <span>Clarity {attempt.clarity}</span>
                  <span>Grammar {attempt.grammar}</span>
                  <span>Info {attempt.informativeness}</span>
                </div>
                <p className="text-xs text-gray-600">
                  {new Date(attempt.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  · {attempt.duration_minutes} min
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}