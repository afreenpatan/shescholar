# SheScholar — Find Opportunities Made for You

> **"Discover. Understand. Verify. Apply."**  
> Scholarships, opportunities, and pathways — personalized for every student.

SheScholar is an opportunity discovery, eligibility filtering, and application-tracking platform built primarily for female students across India. Instead of presenting a generic directory, SheScholar maps each student’s education, branch, academic year, state, and interests against curated opportunities referencing official portals (such as the National Scholarship Portal, AICTE, UGC Student Corner, and myScheme).

---

## Key Features

- **6-Step Student Onboarding**: Collects basic profile, education, skippable academic scores, optional eligibility attributes (with privacy explanations), multi-select interests, and opportunity preferences.
- **Rule-Based Eligibility Engine**: Evaluates `MATCH`, `PARTIAL_MATCH`, `DOES_NOT_MATCH`, and `UNKNOWN` without falsely rejecting students when optional fields (such as family income) are blank.
- **Hybrid AI/NLP Recommendation Engine**: Combines deterministic filtering, configurable weighted relevance scoring (`Profile Relevance Score`), concept-expanded TF-IDF embeddings, cosine similarity, and user feedback adjustments.
- **Explainable Recommendations**: Lists the exact matched conditions and unverified requirements for every recommendation.
- **Voice Search & Intent Extraction**: Extracts education level, branch, year, state, gender, and opportunity type from natural spoken or typed queries.
- **SheScholar Assistant**: In-dashboard assistant grounded strictly in verified database records (never invents scholarships).
- **Application Tracker & Reminders**: Track status (`Saved`, `Planning to apply`, `Application started`, `Applied`, `Interview/selection stage`, `Selected`, `Not selected`), checklist items, personal notes, and in-app deadline alerts (`30d`, `14d`, `7d`, `3d`, `1d`).
- **Multilingual UI**: English, Telugu (`తెలుగు`), and Hindi (`हिन्दी`) via localization files (`src/locales/*.json`), with official titles preserved for accuracy.
- **Fraud & Scam Protection**: External links trigger an explicit domain verification warning modal (`"You're leaving SheScholar."`) and SheScholar never collects Aadhaar, OTP, bank account numbers, or UPI PINs.
- **Protected Admin Console**: First-run passcode claim or `ADMIN_PASSCODE` authentication, verification queue, full CRUD form, analytics overview, audit logs, and automated daily deadline expiry sweeps.

---

## Architecture & Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons
- **Backend**: Node.js + Express + TypeScript (`tsx`)
- **Database**: Built-in persistent SQLite (`node:sqlite` at `./data/shescholar.db`) for zero-config local & VS Code execution, plus production PostgreSQL + `pgvector` + Supabase RLS schema in `docs/schema.sql`.
- **Auth & Security**: `crypto.scryptSync` per-user salted password hashing, HMAC-SHA256 Bearer tokens held in JS memory, rate limiting, and parameterized SQL statements.

---

## Running Locally in VS Code

1. **Open the project folder in VS Code**:
   ```bash
   code .
   ```
2. **Verify Node.js version** (Node.js `>= 22.0.0` is required for built-in `node:sqlite`):
   ```bash
   node -v
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Configure environment variables** (optional for local dev):
   ```bash
   cp .env.example .env
   ```
   - `PORT=3000`
   - `ADMIN_PASSCODE=` *(leave blank to claim your admin passcode in the browser on first visit to Admin)*
5. **Start the full-stack dev server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Testing & Verification

Run the automated test suite covering the Eligibility Engine, NLP Recommendation Engine, Voice Intent Parser, and Auth/Admin security:

```bash
npm test
```

Type-check and build for production:

```bash
npm run lint
npm run build
npm start
```

---

## Database Schema & Production Deployment

- Local development uses `./data/shescholar.db` automatically seeded with **30 clearly labeled `DEMO DATA` opportunities** (10 scholarships, 5 fellowships, 5 internships, 5 competitions/hackathons, 5 women-in-tech/training/grant programs).
- For production PostgreSQL / Supabase deployment with `pgvector` embeddings and Row Level Security, apply `docs/schema.sql`.
- Before going live, replace `DEMO DATA` entries via the Admin Console with freshly verified official portal records.
