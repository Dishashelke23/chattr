"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type ProfileMenuProps = {
  username: string;
};

export default function ProfileMenu({ username }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function goTo(path: string) {
    setOpen(false);
    router.push(path);
  }

  const initial = username?.charAt(0).toUpperCase() || "?";

  return (
    <div className="absolute top-6 right-6" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-11 h-11 rounded-full flex items-center justify-center"
        style={{
          background:
            "conic-gradient(from 180deg, rgba(255,80,150,0.8), rgba(255,210,80,0.8), rgba(110,255,170,0.8), rgba(90,180,255,0.8), rgba(190,110,255,0.8), rgba(255,80,150,0.8))",
        }}
      >
        <span className="w-9 h-9 rounded-full bg-[#17181D] flex items-center justify-center font-display text-lg font-medium text-white">
          {initial}
        </span>
      </button>

      <div
        className={`absolute right-0 mt-3 w-56 rounded-2xl bg-surface border border-white/10 overflow-hidden origin-top-right transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          open
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-90 pointer-events-none"
        }`}
      >
        <button
          onClick={() => goTo("/account")}
          className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-white/5 transition"
        >
          Account settings
        </button>
        <button
          onClick={() => goTo("/history")}
          className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-white/5 transition"
        >
          History
        </button>
        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-3 text-sm text-muted hover:bg-white/5 hover:text-foreground transition"
        >
          Log out
        </button>
      </div>
    </div>
  );
}