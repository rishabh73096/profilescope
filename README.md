# ProfileScope

**ProfileScope** is an evidence-based professional profile intelligence platform that analyzes publicly available GitHub developer data and authorized or user-provided LinkedIn profile information to generate structured analytics, AI skill assessments, unified reports, PDF exports, and side-by-side profile comparisons.

---

## Core Features

- **Profile URL Detection & Validation:** Automatically detects and validates GitHub (`github.com/username`) and LinkedIn (`linkedin.com/in/username`) profile URLs while rejecting invalid paths, repositories, and unsupported domains.
- **GitHub API Integration & Analytics Dashboard (`/dashboard/github/[username]`):**
  - Fetches public profile metadata, paginated repositories (filtering forks by default while retaining fork metadata), language byte counts, and recent public events via the official GitHub REST API.
  - Interactive repository explorer (search, language/origin/archive filters, sorting, pagination), language distribution charts, activity cadence, top repositories, and deterministic developer insights.
- **LinkedIn Profile Import (`/dashboard/linkedin/import`):**
  - Supports user-consented **LinkedIn PDF export** parsing (`pdf-parse`), **Manual Profile Import**, and **Official LinkedIn OAuth** (OpenID Connect when configured).
  - Includes an editable preview before confirming into a normalized 5-level professional profile layout.
- **Evidence-Based AI Profile Intelligence (`/dashboard/analysis/[profileId]`):**
  - Powered by Google Gemini (`@google/genai`) with strict Zod schema validation.
  - Evaluates technical skills across 8 categories with confidence levels and concrete evidence citations, without equating star counts or language byte percentages with expertise.
- **Unified Professional Reports & PDF Export (`/dashboard/report/[profileId]`):**
  - Combines GitHub analytics, LinkedIn career timelines, and AI insights into one source-attributed report.
  - Server-side multi-page PDF export (`GET /api/report/:profileId/pdf`) built with `pdfkit`.
- **Profile Comparison (`/dashboard/compare`):**
  - Side-by-side comparison for GitHub vs. GitHub, LinkedIn vs. LinkedIn, or cross-platform profiles across common/unique skills, GitHub metrics, experience, projects, and AI insights—without arbitrary winner rankings.
- **Authentication, Saved History & Account Settings (`/login`, `/register`, `/dashboard`, `/dashboard/settings`):**
  - `bcryptjs` password hashing, `HttpOnly` JWT access + rotating refresh cookies, rate limiting, password reset flow, SQLite persistence (`better-sqlite3`), and strict per-user ownership enforcement.
- **Light, Dark & System Theme + SEO/AEO/GEO:**
  - Forest & Electric Mint design system with flash-free theme switching, dynamic Open Graph images, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `llms.txt`, and JSON-LD structured data.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Node.js, Express 5, TypeScript, Zod, SQLite (`better-sqlite3`), Multer, `pdf-parse`, `pdfkit`, `@google/genai`, `bcryptjs`, `jsonwebtoken`, `nodemailer`

---

## Project Structure

```text
profilescope/
├── src/
│   ├── app/                    # Next.js App Router pages, SEO routes, OG images
│   ├── components/             # UI, charts, dashboard, GitHub, LinkedIn, AI, report, compare
│   ├── lib/                    # API clients, aggregations, URL detector, SEO helpers
│   └── types/                  # Shared frontend TypeScript interfaces
├── api/
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # Express route controllers
│   │   ├── db/                 # SQLite schema, indexes, and connection
│   │   ├── middleware/         # Auth, rate limiting, and error handling
│   │   ├── routes/             # GitHub, LinkedIn, Analysis, Report, Compare, Auth, User routes
│   │   ├── services/           # Business logic, AI provider, PDF generator, parsers
│   │   ├── types/              # Backend TypeScript types
│   │   └── validators/         # Zod request & response schemas
│   └── tests/                  # Automated backend unit & HTTP route tests
└── tests/                      # Frontend analytics & SEO validation tests
```

---

## Environment Variables

### Frontend (`.env.local` in project root)

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_SITE_URL=https://your-production-domain.com

# Optional verification & analytics
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
NEXT_PUBLIC_BING_SITE_VERIFICATION=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

### Backend (`api/.env`)

```env
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# GitHub REST API (optional token increases rate limits; never expose to frontend)
GITHUB_TOKEN=
GITHUB_API_BASE_URL=https://api.github.com
GITHUB_API_TIMEOUT_MS=8000
CACHE_TTL_SECONDS=120

# Gemini AI Provider (server-side only)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
AI_API_TIMEOUT_MS=25000

# SQLite & JWT Auth Secrets (set strong random secrets in production)
DATABASE_PATH=./data/profilescope.db
JWT_ACCESS_SECRET=replace-with-strong-random-access-secret
JWT_REFRESH_SECRET=replace-with-strong-random-refresh-secret

# Optional LinkedIn OAuth (official LinkedIn Developer App required)
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
LINKEDIN_REDIRECT_URI=http://localhost:8000/api/linkedin/oauth/callback

# Optional SMTP (for password reset emails)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

---

## Getting Started Locally

### 1. Install Dependencies

```bash
# Frontend
npm install

# Backend
cd api && npm install
```

### 2. Run Backend & Frontend

Terminal 1 (Backend on port `8000`):
```bash
cd api
npm run dev
```

Terminal 2 (Frontend on port `3000`):
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Testing & Verification

```bash
# Backend unit & route tests (40 tests) + TypeScript build
cd api && npm test && npm run build

# Frontend analytics & SEO tests (10 tests)
./api/node_modules/.bin/tsx --test tests/analytics.test.ts tests/seo.test.ts

# Frontend lint, typecheck, and production build
npm run lint && npx next typegen && npx tsc --noEmit && npm run build
```
