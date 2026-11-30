# Vouchline — Internship Verification Registry

An end-to-end evaluation platform designed to verify companies offering internships by analyzing corporate registration records, live website signals, role descriptions, complaint patterns, and physical/digital presence indicators.

Built with **Next.js 15 (App Router)**, **React 19**, **Prisma ORM**, **PostgreSQL**, and styled with **Neo-Brutalist** design aesthetics adhering to clean craft standards (no AI slop, strict typographic hierarchy, robust contrast).

---

## Key Features

- **5-Pillar Verification Engine**:
  1. **Corporate Registration (25 pts)**: Verifies CIN/EIN registry numbers, incorporation age, jurisdiction, and official active status.
  2. **Website & Domain Telemetry (20 pts)**: Live HTTP status checks, HTTPS/SSL validation, domain age calculation, and corporate email domain matching.
  3. **Role Brief & Offer Audit (25 pts)**: Pattern matching for upfront fee demands, training costs, guaranteed job claims, and unauthorized communication channels (WhatsApp/Telegram-only screening). Rewards structured mentorship, tech stack specificity, and disclosed stipends.
  4. **Complaint Pattern Index (20 pts)**: Tracks reported complaints by severity (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) and logs recurring behavioral patterns (fee demands, unpaid stipends, ghosting, certificate mills).
  5. **Physical & Digital Presence (10 pts)**: Cross-references registered office locations and verified LinkedIn company profiles.
- **Auditing & Case Dossiers**:
  - Detailed scorecards with visual verdict stamps (`VERIFIED`, `CAUTION`, `FLAGGED`).
  - Transparent point deductions and indicator breakdowns.
- **JWT Authentication & Route Protection**:
  - JWT session handling with `jose` (HS256, issuer/audience checked, 8h expiry), HttpOnly cookies.
  - Node.js middleware guarding registry and evaluation workflows, plus per-route auth checks.
  - Passwords are hashed with salted scrypt (Node `crypto`); login and signup are rate-limited and validated with Zod. There is no admin account and no default password — anyone registers from the sign-up page.
- **Neo-Brutalist Aesthetic & Clean UI**:
  - Warm neutral ramp (`#f7f4ee`), high-contrast borders (`#1f1b16`), vermilion accents (`#d9480f`).
  - Strict typographic pair: `Syne` for display, `Space Grotesk` for interface copy, and `IBM Plex Mono` for tabular metrics and registration identifiers.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI / Styling**: React 19, Tailwind CSS v4, Lucide Icons
- **Database & ORM**: PostgreSQL, Prisma ORM 7 (`@prisma/adapter-pg`)
- **Authentication**: JWT (`jose`), HttpOnly Cookies
- **Language**: TypeScript

---

## Getting Started

### 1. Prerequisites
- Node.js 20+
- PostgreSQL instance running locally or via Docker

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in real values (never commit `.env`):

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vouchline?schema=public"
JWT_SECRET="your-secure-random-jwt-secret-at-least-32-chars"
```

`JWT_SECRET` is required and must be at least 32 characters — the app refuses to start without it. Generate one with `openssl rand -base64 48`. The password previously hard-coded as a fallback in the source has been removed; if it was ever used, rotate that database password.

### 3. Install Dependencies & Generate Prisma Client
```bash
npm install
npx prisma generate
npx prisma migrate dev
```

For production, apply the checked-in migrations instead of `migrate dev`:

```bash
npx prisma migrate deploy
```

> A migration must be generated for schema changes (enums, indexes,
> `registrationNumber` becoming nullable, `updatedAt` columns) — run
> `npx prisma migrate dev --name <change>` and commit `prisma/migrations/`.

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Accounts
There is no admin account, no admin role, and no default password. Anyone
creates an account from the sign-up page (`/signup`) and signs in at
`/login`. Every account is an equal user: any signed-in user can browse
the registry, file complaints, and run evaluations. If you previously
used the `ADMIN_EMAIL` / `ADMIN_PASSWORD` env bootstrap, delete those
lines from `.env` — they no longer do anything.
