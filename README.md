# PrepForge AI

An all-in-one technical placement and interview preparation suite built with Next.js 15, TypeScript, Prisma, and AI-assisted evaluation.

---

## Core Modules

1. **Job-Specific ATS Matcher & Resume Roast (`/ats`)**
   - PDF resume upload (up to 5MB) and direct text input
   - One-click preset Job Descriptions (*SDE-1 Full Stack*, *Frontend Developer*, *Backend Engineer*)
   - **Constructive ATS Coach** vs. **Brutal Tech Lead Roast** feedback modes
   - Weighted 40/30/20/10 ATS scoring breakdown with Missing Keywords, Lacking Areas, Ready-to-Paste Fixes, Skills Patch, Bullet-by-Bullet Before/After rewrites, and Shareable Scorecard modal

2. **Live Video & Code AI Mock Interviewer (`/interview`)**
   - Topic-adaptive and Resume/JD-aware interviewer (`DSA & Algorithms`, `Frontend`, `Backend & Databases`, `System Design`, `Behavioral & HR`, or `Resume & JD Mixed`)
   - Live candidate webcam preview and real-time mic input level meter
   - Hands-free voice conversation (continuous speech recognition with pause-based auto-submit + voice synthesis playback)
   - Embedded Monaco code pad for mid-interview coding challenges
   - Post-interview calibration scorecard with filler-word count and Question-by-Question 10/10 benchmark comparisons

3. **Multi-Language & DSA MCQ Practice Arena (`/mcq`)**
   - 35+ curated questions across `DSA`, `HTML & CSS`, `JavaScript / TypeScript`, `Python`, `Java`, `C++`, and `SQL`
   - `Normal`, `Intermediate`, and `Hard` difficulty tiers
   - Auto-generate fresh 10-question AI sets by topic and difficulty
   - Per-question countdown timer, instant visual feedback, code-snippet explanations, streak tracking, and topic-wise accuracy

4. **Live Coding Sandbox & Test-Case Arena (`/coding`)**
   - 13+ classic DSA problems tagged by pattern across `Python 3`, `JavaScript (Node)`, `Java`, and `C++`
   - Split-screen workspace with Monaco Editor, font-size selector, starter code reset, and collapsible hints
   - **Run Sample Tests** and **Submit & Verify** against visible and hidden edge-case tests with runtime and memory telemetry

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your database URL, auth secret, and AI API key.

3. **Initialize database & seed curated content:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Run production server
- `npm run typecheck` — Run TypeScript compiler check
- `npm run lint` — Run ESLint
- `npm run db:seed` — Seed curated MCQs and coding problems

---

Developed by **Sudarshan**  
&copy; 2026 PrepForge AI &mdash; Sudarshan. All rights reserved.
