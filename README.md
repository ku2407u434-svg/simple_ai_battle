# ASHA Voice

**AI-Battle Theme:** Health & Wellness

ASHA Voice helps community health (ASHA) workers turn spoken home-visit notes in **Gujarati**, **Hindi**, or **English** into structured patient records, while supervisors track urgent cases and upcoming follow-ups in real time.

## Architecture

- **Frontend:** React + Vite (`react-router-dom`, Firebase Web SDK, route-level code splitting)
- **Backend:** Node.js + Express (`server/index.js`) — verifies Firebase ID tokens and proxies audio/text requests to Groq so API keys never reach the browser
- **Auth & Database:** Firebase Authentication (Email/Password + Google) & Cloud Firestore (`firestore.rules`)
- **AI:** Groq `whisper-large-v3` (speech-to-text) + `openai/gpt-oss-20b` (structured JSON extraction)

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Problem overview, live sample draft, and 3-step workflow |
| `/about` | Role-based access, privacy model, and mobile readiness |
| `/login` | Email/password & Google sign-in with password validation |
| `/new-visit` | Voice recording (`gu` / `hi` / `en`), AI structuring, and visit save |
| `/dashboard` | Worker & supervisor visit metrics, urgent filters, and follow-ups |
| `/contact` | Community feedback form saved to Firestore |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set `GROQ_API_KEY`:
   ```bash
   cp .env.example .env.local
   ```
3. Build and run:
   ```bash
   npm run build
   npm start
   ```
   Or run Vite dev + Express API together:
   ```bash
   npm run dev:server
   npm run dev
   ```

## Deploy to Render (Free Tier)

1. Push this repo to GitHub (`render.yaml` is included).
2. In Render, choose **New → Blueprint** and select the repo.
3. Add `GROQ_API_KEY` in Render environment variables.
4. Add your Render domain (`<app>.onrender.com`) under **Firebase Console → Authentication → Settings → Authorized domains** for Google Sign-In.

## Demo Script

1. Log in as a worker on `/login`.
2. Open `/new-visit`, select Gujarati (`gu`), record or insert the sample note about an invented pregnant patient, click **Structure with AI**, adjust a field if needed, and save.
3. Log in as a supervisor (`role: "supervisor"` in Firestore `users/{uid}`) and open `/dashboard` to view urgent cases and due follow-ups.
