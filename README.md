# Chattr

Chattr is a web app for practicing spoken English — built to help people gain
confidence, improve fluency and articulation, and prepare for the IELTS
Speaking test, through short, focused, AI-evaluated speaking practice
sessions.

## How it works

1. **Sign up / log in** — accounts are handled through Supabase Auth.
2. **Onboarding** — new users pick what they're using Chattr for (IELTS prep,
   general speaking practice, building confidence, improving fluency — any
   combination), which personalizes the greeting and experience shown on the
   dashboard.
3. **Pick a duration** — 1, 3, or 5 minutes.
4. **Spin** — get a fresh, AI-generated speaking prompt every time. Prompts
   are never from a fixed list — they're generated live and span several
   categories: single vocabulary words, idioms, everyday phrases, famous
   quotes, IELTS Speaking Part 1/2/3 style questions, and unusual creative
   prompts designed to make you think on your feet.
5. **Prepare** — a 1-minute fullscreen countdown to gather your thoughts
   (skippable if you're ready sooner).
6. **Speak** — a live recording screen shows a real-time waveform of your
   voice and transcribes what you say as you go, right in the browser.
7. **Get evaluated** — once you're done, an AI coach scores your response on
   fluency, clarity, grammar, and informativeness (each out of 10, plus an
   overall score), and gives specific, actionable tips for improvement.
8. **Track progress** — every attempt is saved to your account and viewable
   in your History, so you can see how you're improving over time.

## Tech stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Speech-to-text:** Browser-native Web Speech API (`SpeechRecognition`) —
  live, free, no external service
- **Audio visualization:** Web Audio API (`AnalyserNode`) for the live
  waveform
- **AI evaluation & topic generation:** Google Gemini API
  (`gemini-3.5-flash`)
- **Auth & database:** Supabase (Postgres + Auth, with Row Level Security so
  users can only ever access their own data)
- **Hosting:** Vercel, deployed automatically from the `main` branch

## Project structure
app/
api/
evaluate/ → scores a transcript (fluency, clarity, grammar, informativeness, tips)
generate-topic/ → generates a fresh AI speaking prompt
delete-account/ → securely deletes a user's account (service_role key, server-only)
login/, signup/ → auth pages
onboarding/ → goal-selection screen for new users
account/ → edit profile, change password, delete account
history/ → past attempts and scores
page.tsx → auth guard + fetches the logged-in user's profile
components/
HomeClient.tsx → the main app screen and state machine (setup → prep → recording → evaluating → results)
PrepTimer.tsx → fullscreen prep countdown
RecordingScreen.tsx → mic access, live waveform, live transcription
EvaluatingScreen.tsx → loading state while scoring happens
ResultsScreen.tsx → scores + tips display
ProfileMenu.tsx → avatar dropdown (account settings, history, logout)
AmbientBackground.tsx → the floating soap-bubble background
data/
topic.ts → fallback topic list, used only if AI generation fails
types/
evaluation.ts → shared type for evaluation results
utils/supabase/ → Supabase client setup (browser, server, and session-refresh middleware)

## Environment variables

Create a `.env` file in the project root with:
- `GEMINI_API_KEY` — free at [Google AI Studio](https://aistudio.google.com/apikey)
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from your
  Supabase project's API settings
- `SUPABASE_SERVICE_ROLE_KEY` — also from Supabase API settings; used only
  server-side (account deletion), never exposed to the browser

## Database

Two tables in Supabase, both with Row Level Security enabled so a user can
only ever read or write their own rows:

- **`profiles`** — `id`, `username`, `goals` (array), `created_at`
- **`attempts`** — one row per completed practice session: topic,
  transcript, all four scores + overall, tips, duration, timestamp

## Running locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Deployment

Deployed on Vercel, connected to this repo's `main` branch — every push
triggers an automatic redeploy. Environment variables must also be set in
the Vercel project's settings (Settings → Environment Variables), separately
from local `.env`.

## Roadmap

- [ ] Publish to the Apple App Store and Google Play Store
- [ ] Expand history into visual progress tracking over time
- [ ] Additional personalization based on saved history/performance trends