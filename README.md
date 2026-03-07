# Serene — AI Mental Wellness Journal

A private mental wellness journal where users log moods and reflections. After saving an entry, an AI provides a short supportive "vibe check" response.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, TailwindCSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** Auth.js (NextAuth v5) — credentials + Google OAuth
- **AI:** OpenAI API (GPT-4o-mini)
- **Charts:** Recharts

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL (or Docker)
- OpenAI API key

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your values — at minimum set:
#   DATABASE_URL, AUTH_SECRET, OPENAI_API_KEY

# 3. Generate AUTH_SECRET
openssl rand -base64 32

# 4. Push database schema
npx prisma db push

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Docker

```bash
# 1. Set up environment
cp .env.example .env
# Edit .env with your AUTH_SECRET and OPENAI_API_KEY

# 2. Run everything
docker compose up --build
```

## Project Structure

```
src/
├── app/
│   ├── (app)/             # Authenticated routes
│   │   ├── journal/       # Journal page
│   │   ├── insights/      # Mood analytics
│   │   └── layout.tsx     # Auth guard + navbar
│   ├── (auth)/            # Login / Register
│   ├── api/
│   │   ├── auth/          # NextAuth + registration
│   │   ├── entries/       # Journal CRUD
│   │   └── mood-stats/    # Mood analytics endpoint
│   ├── globals.css
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/
│   ├── ui/                # shadcn/ui primitives
│   ├── journal-form.tsx
│   ├── journal-entry-card.tsx
│   ├── mood-chart.tsx
│   └── navbar.tsx
├── lib/
│   ├── auth.ts            # Auth.js config
│   ├── auth-guard.ts      # API auth helper
│   ├── db.ts              # Prisma client
│   ├── openai.ts          # AI vibe check
│   ├── utils.ts           # cn() helper
│   └── validations.ts     # Zod schemas
├── middleware.ts           # Route protection
└── types/
    └── next-auth.d.ts     # Type augmentation
```

## Key Features

- **Mood tracking** — select from 5 mood levels per entry
- **AI vibe check** — GPT-4o-mini provides empathetic, brief responses
- **Mood insights** — Recharts line graph showing 30-day mood trends
- **Data isolation** — each user only sees their own entries
- **Credential + OAuth** — email/password registration or Google sign-in
