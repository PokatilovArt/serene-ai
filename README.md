# Serene — AI Mental Wellness Journal

A private mental wellness journal where users log moods and reflections. After saving an entry, an AI provides a short supportive "vibe check" response via streaming.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, TailwindCSS, shadcn/ui, Framer Motion
- **Backend:** Next.js API Routes, streaming AI responses
- **Database:** PostgreSQL + Prisma ORM
- **Cache / Queue:** Redis (ioredis) + BullMQ for background AI processing
- **Auth:** Auth.js (NextAuth v5) — credentials + Google OAuth
- **AI:** OpenAI API (GPT-4o-mini) with streaming
- **Charts:** Recharts

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL (or Docker)
- Redis (or Docker)
- OpenAI API key

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your values — at minimum set:
#   DATABASE_URL, AUTH_SECRET, OPENAI_API_KEY, REDIS_URL

# 3. Generate AUTH_SECRET
openssl rand -base64 32

# 4. Start PostgreSQL and Redis (if not running)
docker compose up -d db redis

# 5. Start dev server (auto-pushes Prisma schema)
npm run dev

# 6. In a separate terminal — start the BullMQ worker
npm run worker
```

Open [http://localhost:3000](http://localhost:3000).

### Docker (full stack)

```bash
# 1. Set up environment
cp .env.example .env
# Edit .env with your AUTH_SECRET and OPENAI_API_KEY

# 2. Run everything (PostgreSQL + Redis + App)
docker compose up --build
```

## Project Structure

```
src/
├── app/
│   ├── (app)/                    # Authenticated routes
│   │   ├── journal/              # Journal page
│   │   ├── insights/             # Mood analytics
│   │   └── layout.tsx            # Auth guard + navbar
│   ├── (auth)/                   # Login / Register
│   ├── api/
│   │   ├── auth/                 # NextAuth + registration
│   │   ├── entries/              # Journal CRUD
│   │   │   └── [id]/vibe-check/  # Per-entry AI retry
│   │   ├── mood-stats/           # Mood analytics + weekly
│   │   └── vibe-check/           # Streaming AI endpoint
│   ├── globals.css
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   ├── auth-modal.tsx            # Auth dialog
│   ├── auth-modal-provider.tsx   # Auth modal context
│   ├── journal-form.tsx
│   ├── journal-entry-card.tsx
│   ├── journal-timeline.tsx
│   ├── mood-chart.tsx
│   ├── weekly-mood-chart.tsx
│   ├── navbar.tsx
│   └── serene-logo.tsx
├── lib/
│   ├── auth.ts                   # Auth.js config
│   ├── auth-guard.ts             # API auth helper
│   ├── config.ts                 # Centralized env config
│   ├── db.ts                     # Prisma client
│   ├── gibberish.ts              # Low-quality input detection
│   ├── openai.ts                 # AI vibe check (streaming)
│   ├── queue/
│   │   └── ai-queue.ts           # BullMQ queue definition
│   ├── rate-limit.ts             # Redis-based rate limiting
│   ├── redis.ts                  # Redis client (ioredis)
│   ├── safety.ts                 # Crisis language detection
│   ├── utils.ts                  # cn() helper
│   └── validations.ts            # Zod schemas
├── workers/
│   ├── ai-worker.ts              # BullMQ AI job processor
│   └── start-worker.ts           # Worker entry point
├── middleware.ts                  # Route protection
└── types/
    └── next-auth.d.ts            # Type augmentation
```

## Key Features

- **Mood tracking** — select from 5 mood levels per entry
- **AI vibe check** — GPT-4o-mini provides empathetic, streaming responses
- **Streaming** — real-time AI response delivery with concurrency control
- **Rate limiting** — Redis-based per-user limits on entries, vibe checks, and registration
- **Safety** — crisis language detection with immediate supportive response
- **Input quality** — gibberish detection to skip low-quality entries
- **Mood insights** — Recharts graphs showing 30-day and weekly mood trends
- **Data isolation** — each user only sees their own entries
- **Credential + OAuth** — email/password registration or Google sign-in
- **Background processing** — BullMQ worker for queued AI generation with Redis locking


## Flow Principles

Streaming-first
+
Redis queue fallback
+
Concurrency limits
+
Rate limits
+
Redis processing locks


## High-Level Flow

User submits journal entry
        │
        ▼
Next.js API
        │
        ├─ Save entry
        │   aiResponseStatus = "processing"
        │
        ├─ Check per-user rate limit
        │
        ├─ Check streaming concurrency limit
        │
        ├─ If allowed → start streaming OpenAI response
        │
        ├─ Stream tokens to UI
        │
        ├─ Save final response
        │
        └─ If streaming fails OR limit reached
                 │
                 ▼
             Enqueue Redis job
                 │
                 ▼
               Worker
                 │
                 ▼
         Generate AI response
                 │
                 ▼
         Save response to DB
