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

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, goals")
        .eq("id", user.id)
        .single();

      if (profile) {
        setUsername(profile.username || "");
        setSelectedGoals(profile.goals || []);
      }
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleGoal(key: string) {
    setSelectedGoals((prev) =>
      prev.includes(key) ? prev.filter((g) => g !== key) : [...prev, key]
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (!username.trim()) {
      setSaveError("Username can't be empty.");
      return;
    }
    if (selectedGoals.length === 0) {
      setSaveError("Select at least one goal.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ username: username.trim(), goals: selectedGoals })
      .eq("id", user.id);

    if (error) {
      setSaveError(error.message);
    } else {
      setSaveMessage("Saved.");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordMessage("Password updated.");
      setNewPassword("");
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError(null);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const response = await fetch("/api/delete-account", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session?.access_token}`,
      },
    });

    if (!response.ok) {
      setDeleteError("Something went wrong deleting your account. Please try again.");
      setDeleting(false);
      return;
    }

    await supabase.auth.signOut();
    router.push("/signup");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-md mx-auto flex flex-col gap-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-medium">Account</h1>
          <a href="/" className="text-muted hover:text-foreground transition text-sm">
            ← Back
          </a>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <h2 className="text-sm text-muted uppercase tracking-wide">Profile</h2>

          {saveError && <p className="text-red-400 text-sm">{saveError}</p>}
          {saveMessage && <p className="text-accent-calm text-sm">{saveMessage}</p>}

          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="bg-surface border border-white/10 rounded-lg px-4 py-3 text-foreground placeholder-muted focus:outline-none focus:border-white/30"
          />

          <div className="flex flex-col gap-3">
            {GOAL_OPTIONS.map((goal) => (
              <label
                key={goal.key}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition ${
                  selectedGoals.includes(goal.key)
                    ? "border-accent-warm bg-surface"
                    : "border-white/10 hover:border-white/25"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedGoals.includes(goal.key)}
                  onChange={() => toggleGoal(goal.key)}
                  className="w-4 h-4 accent-accent-warm"
                />
                <span className="text-sm">{goal.label}</span>
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="bg-accent-warm text-[#14162B] font-semibold rounded-full px-6 py-3 hover:brightness-110 transition"
          >
            Save changes
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
          <h2 className="text-sm text-muted uppercase tracking-wide">Change password</h2>

          {passwordError && <p className="text-red-400 text-sm">{passwordError}</p>}
          {passwordMessage && (
            <p className="text-accent-calm text-sm">{passwordMessage}</p>
          )}

          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            className="bg-surface border border-white/10 rounded-lg px-4 py-3 text-foreground placeholder-muted focus:outline-none focus:border-white/30"
          />

          <button
            type="submit"
            className="border border-white/20 text-foreground font-medium rounded-full px-6 py-3 hover:bg-white/5 transition"
          >
            Update password
          </button>
        </form>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-8">
          <h2 className="text-sm text-red-400 uppercase tracking-wide">Danger zone</h2>

          {deleteError && <p className="text-red-400 text-sm">{deleteError}</p>}

          {!deleteConfirm ? (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="text-left text-sm text-red-400 hover:text-red-300 transition"
            >
              Delete account
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">
                This permanently deletes your account and all history. This can't be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="bg-red-500 text-white text-sm font-medium rounded-full px-5 py-2 hover:bg-red-400 transition disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Yes, delete my account"}
                </button>
                <button
                  onClick={() => setDeleteConfirm(false)}
                  className="text-sm text-muted hover:text-foreground transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}