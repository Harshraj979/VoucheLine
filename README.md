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
  - Secure stateless JWT session handling with `jose`.
  - Next.js edge-compatible middleware guarding registry and evaluation workflows.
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
Create a `.env` file in the root directory (refer to `.env.example`):

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vouchline?schema=public"
JWT_SECRET="your-secure-random-jwt-secret-at-least-32-chars"
```

### 3. Install Dependencies & Generate Prisma Client
```bash
npm install
npx prisma generate
npx prisma db push
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Default Admin Credentials
- **Email**: `admin@vouchline.local`
- **Password**: `admin1234`
*(Auto-seeded upon initial authentication attempt)*
