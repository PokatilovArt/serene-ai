"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  type Variants,
} from "framer-motion";
import {
  Lock,
  Smile,
  Sparkles,
  Pencil,
  BookOpen,
  Brain,
  Eye,
  TrendingUp,
  Leaf,
  Check,
  Shield,
  MessageCircleHeart,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SereneMark } from "@/components/serene-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthModalProvider, useAuthModal } from "@/components/auth-modal-provider";

/* ─────────────────────── animation helpers ─────────────────────── */

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.7, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

function Section({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.section
      id={id}
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={stagger}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─────────────────── how-it-works mini demos ─────────────────── */

const moods = [
  { emoji: "😊", label: "Happy" },
  { emoji: "😌", label: "Calm" },
  { emoji: "😟", label: "Anxious" },
  { emoji: "😰", label: "Overwhelmed" },
  { emoji: "😢", label: "Sad" },
];

const typingText =
  "Had a really productive morning but feeling a bit drained after back-to-back meetings...";

function MoodDemo() {
  const [selected, setSelected] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setSelected(1), 1200);
    return () => clearTimeout(t);
  }, [inView]);

  return (
    <div ref={ref} className="mt-5 rounded-xl bg-[#F8FAFC] p-4">
      <p className="mb-3 text-xs font-medium text-[#64748B]">How are you feeling?</p>
      <div className="flex gap-2">
        {moods.map((m, i) => (
          <motion.button
            key={m.label}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.35 }}
            className={`flex h-14 w-12 flex-col items-center rounded-xl text-lg transition-all ${
              selected === i
                ? "ring-2 ring-[#8B7CF6] bg-white shadow-md scale-110"
                : "bg-white shadow-sm hover:shadow-md"
            }`}
          >
            <span>{m.emoji}</span>
            <span className="text-[9px] text-[#64748B]">{m.label === "Overwhelmed" ? "Over-whelmed" : m.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function TypingDemo() {
  const [charCount, setCharCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setCharCount(i);
      if (i >= typingText.length) clearInterval(interval);
    }, 32);
    return () => clearInterval(interval);
  }, [inView]);

  const progress = Math.min((charCount / 50) * 100, 100);

  return (
    <div ref={ref} className="mt-5 rounded-xl bg-[#F8FAFC] p-4">
      <div className="min-h-[72px] rounded-lg border border-[#E2E8F0] bg-white p-3 text-sm text-[#334155]">
        {typingText.slice(0, charCount)}
        {charCount < typingText.length && inView && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            className="inline-block w-[2px] h-4 bg-[#8B7CF6] ml-[1px] align-text-bottom"
          />
        )}
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-[#8B7CF6]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="mt-1 text-right text-[10px] text-[#94A3B8]">
        {Math.min(charCount, typingText.length)}/{typingText.length} chars
      </p>
    </div>
  );
}

function VibeCheckDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div ref={ref} className="mt-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="rounded-xl border border-[#C7BFFF]/40 bg-gradient-to-br from-white to-[#F5F3FF] p-4 shadow-sm"
      >
        <div className="mb-2 flex items-center gap-2 text-[#8B7CF6]">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-semibold">Your Vibe Check</span>
        </div>
        <p className="text-sm italic leading-relaxed text-[#475569]">
          &ldquo;It sounds like you gave a lot of energy to others today — that&rsquo;s worth
          acknowledging. Consider taking 10 quiet minutes just for yourself this evening.&rdquo;
        </p>
      </motion.div>
    </div>
  );
}

/* ─────────────────────── page ─────────────────────── */

export default function LandingPage() {
  return (
    <AuthModalProvider>
      <LandingPageContent />
    </AuthModalProvider>
  );
}

function LandingPageContent() {
  const { openAuthModal } = useAuthModal();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
      {/* ── nav ── */}
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[#8B7CF6]"
          >
            <SereneMark className="h-7 w-7" />
            Serene
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-[#475569] md:flex">
            <a href="#features" className="hover:text-[#0F172A]">Features</a>
            <a href="#how-it-works" className="hover:text-[#0F172A]">How It Works</a>
            <a href="#pricing" className="hover:text-[#0F172A]">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => openAuthModal("login")}>
              Sign In
            </Button>
            <Button
              size="sm"
              className="rounded-full bg-[#8B7CF6] hover:bg-[#7A6AE5]"
              onClick={() => openAuthModal("register")}
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* ═══════════════════ 1 · HERO ═══════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF2FF] to-[#F8FAFC] pb-24 pt-20 md:pt-32">
        {/* floating blurred shapes */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-[#C7BFFF]/40 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 top-20 h-[400px] w-[400px] rounded-full bg-[#7DA8F7]/30 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-[#A8C5B0]/25 blur-[100px]"
        />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative mx-auto max-w-3xl px-4 text-center"
        >
          <motion.h1
            variants={fadeUp}
            className="text-5xl font-semibold leading-[1.1] tracking-tight md:text-6xl"
          >
            Your Private Space to{" "}
            <span className="bg-gradient-to-r from-[#8B7CF6] to-[#7DA8F7] bg-clip-text text-transparent">
              Understand Yourself
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#475569]"
          >
            Serene is an AI-powered journal that helps you reflect on your
            thoughts, track your mood, and receive gentle insights that bring
            clarity and calm.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button
              size="lg"
              className="rounded-full bg-[#8B7CF6] px-8 text-base shadow-lg shadow-[#8B7CF6]/25 hover:bg-[#7A6AE5]"
              onClick={() => openAuthModal("register")}
            >
              Start Journaling
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="rounded-full px-8 text-base"
            >
              <a href="#how-it-works">See How It Works</a>
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center justify-center gap-5 text-sm text-[#64748B]"
          >
            <span className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-[#8B7CF6]" /> Private by design
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#8B7CF6]" /> AI-powered
              reflections
            </span>
            <span className="flex items-center gap-1.5">
              <MessageCircleHeart className="h-4 w-4 text-[#8B7CF6]" /> No
              judgment, just clarity
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════ 2 · SOCIAL PROOF ═══════════════════ */}
      <Section className="border-b border-[#EEF2FF] bg-white py-12">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-10 px-4 text-center">
          {[
            { stat: "10,000+", label: "Reflections written" },
            { stat: "4.9", label: "Average user rating" },
            { stat: "Loved by", label: "Mindfulness practitioners" },
          ].map((s) => (
            <motion.div key={s.label} variants={fadeUp} className="min-w-[160px]">
              <p className="text-2xl font-semibold text-[#8B7CF6]">{s.stat}</p>
              <p className="mt-1 text-sm text-[#64748B]">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ═══════════════════ 3 · FEATURES ═══════════════════ */}
      <Section
        id="features"
        className="mx-auto max-w-6xl px-4 py-24"
      >
        <motion.div variants={fadeUp} className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            A calmer way to reflect
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-lg text-[#475569]">
            Everything you need for a meaningful journaling practice.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Lock,
              color: "bg-[#EEF2FF] text-[#8B7CF6]",
              title: "Private Journaling",
              desc: "Write freely in a calm, distraction-free space. Your thoughts remain personal and secure.",
            },
            {
              icon: Smile,
              color: "bg-[#E0F2FE] text-[#7DA8F7]",
              title: "Mood Tracking",
              desc: "Track how you feel each day and discover patterns in your emotional wellbeing.",
            },
            {
              icon: Sparkles,
              color: "bg-[#F0FDF4] text-[#A8C5B0]",
              title: "AI Vibe Check",
              desc: "Receive thoughtful AI reflections that help you understand your emotions and perspectives.",
            },
          ].map((f) => (
            <motion.div key={f.title} variants={fadeUp}>
              <Card className="group h-full border-transparent bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <CardHeader>
                  <div
                    className={`mb-2 flex h-11 w-11 items-center justify-center rounded-xl ${f.color}`}
                  >
                    <f.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-[15px] leading-relaxed text-[#475569]">
                    {f.desc}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ═══════════════════ 4 · HOW IT WORKS ═══════════════════ */}
      <Section
        id="how-it-works"
        className="bg-gradient-to-b from-[#F8FAFC] to-[#EEF2FF] py-24"
      >
        <div className="mx-auto max-w-5xl px-4">
          <motion.div variants={fadeUp} className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              How Serene works
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-lg text-[#475569]">
              Three simple steps to a clearer mind.
            </p>
          </motion.div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {([
              {
                icon: Pencil,
                step: "01",
                title: "Log your mood",
                desc: "Record how you're feeling in seconds.",
                demo: <MoodDemo />,
              },
              {
                icon: BookOpen,
                step: "02",
                title: "Reflect",
                desc: "Write about your thoughts and experiences.",
                demo: <TypingDemo />,
              },
              {
                icon: Brain,
                step: "03",
                title: "Get your Vibe Check",
                desc: "Receive gentle insights that help you process your day.",
                demo: <VibeCheckDemo />,
              },
            ] as const).map((s) => (
              <motion.div
                key={s.step}
                variants={fadeUp}
                className="flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] shadow-sm">
                  <s.icon className="h-6 w-6 text-[#8B7CF6]" />
                </div>
                <span className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#8B7CF6]">
                  Step {s.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#475569]">
                  {s.desc}
                </p>
                {s.demo}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════════════ 5 · AI REFLECTION EXAMPLE ═══════════════════ */}
      <Section className="mx-auto max-w-3xl px-4 py-24">
        <motion.div variants={fadeUp} className="text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-[#8B7CF6]">
            AI Reflection Example
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Insights that feel human
          </h2>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-12">
          <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-gradient-to-br from-white to-[#EEF2FF] p-8 shadow-sm md:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#C7BFFF]/20 blur-[60px]"
            />
            <Sparkles className="mb-4 h-6 w-6 text-[#8B7CF6]" />
            <p className="relative text-lg italic leading-relaxed text-[#334155]">
              &ldquo;Today seems to have been both productive and emotionally
              demanding. You mentioned pressure but also a sense of progress.
              That combination often appears during periods of growth.&rdquo;
            </p>
            <p className="mt-4 text-sm font-medium text-[#8B7CF6]">
              — Serene&apos;s Vibe Check
            </p>
          </div>
        </motion.div>
      </Section>

      {/* ═══════════════════ 6 · EMOTIONAL BENEFITS ═══════════════════ */}
      <Section className="bg-white py-24">
        <div className="mx-auto max-w-5xl px-4">
          <motion.div variants={fadeUp} className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Understand your emotions with clarity
            </h2>
          </motion.div>

          <div className="mt-14 grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: Eye,
                title: "Gain perspective",
                desc: "See difficult days from a new angle with gentle, supportive reflections.",
              },
              {
                icon: TrendingUp,
                title: "Recognize patterns",
                desc: "Discover emotional trends over time so you can grow with awareness.",
              },
              {
                icon: Leaf,
                title: "Build a calm habit",
                desc: "Create a sustainable reflection practice that fits naturally into your day.",
              },
            ].map((b) => (
              <motion.div
                key={b.title}
                variants={fadeUp}
                className="flex flex-col items-center text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF]">
                  <b.icon className="h-5 w-5 text-[#8B7CF6]" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#475569]">
                  {b.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════════════ 7 · PRICING ═══════════════════ */}
      <Section id="pricing" className="mx-auto max-w-6xl px-4 py-24">
        <motion.div variants={fadeUp} className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-3 max-w-md text-lg text-[#475569]">
            Start for free, upgrade when you&apos;re ready.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {/* Free */}
          <motion.div variants={fadeUp}>
            <PricingCard
              title="Free"
              price="$0"
              period=""
              features={[
                "Basic journaling",
                "Mood tracking",
                "Limited AI insights",
                "7 day history",
              ]}
              cta="Start Free"
              onClick={() => openAuthModal("register")}
            />
          </motion.div>

          {/* Pro */}
          <motion.div variants={fadeUp}>
            <PricingCard
              title="Pro"
              price="$10"
              period="/ month"
              highlighted
              features={[
                "Unlimited journaling",
                "Unlimited AI reflections",
                "Emotional pattern insights",
                "Long-term history",
                "Smart prompts",
              ]}
              cta="Upgrade to Pro"
              onClick={() => openAuthModal("register")}
            />
          </motion.div>

          {/* Yearly */}
          <motion.div variants={fadeUp}>
            <PricingCard
              title="Yearly"
              price="$69"
              period="/ year"
              highlighted
              features={[
                "Everything in Pro",
                "Save 40%",
                "Priority AI processing",
                "Early feature access",
              ]}
              cta="Get Yearly Plan"
              onClick={() => openAuthModal("register")}
            />
          </motion.div>
        </div>
      </Section>

      {/* ═══════════════════ 8 · FINAL CTA ═══════════════════ */}
      <Section className="relative overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F5F3FF] to-[#F8FAFC] py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#C7BFFF]/20 blur-[140px]"
        />
        <div className="relative mx-auto max-w-2xl px-4 text-center">
          <motion.div variants={fadeUp}>
            <Sun className="mx-auto h-10 w-10 text-[#8B7CF6]" />
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-6 text-3xl font-semibold tracking-tight md:text-4xl"
          >
            Start your calm reflection practice today
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-[#475569]"
          >
            Your thoughts deserve a peaceful place.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8">
            <Button
              size="lg"
              className="rounded-full bg-[#8B7CF6] px-10 text-base shadow-lg shadow-[#8B7CF6]/25 hover:bg-[#7A6AE5]"
              onClick={() => openAuthModal("register")}
            >
              Start Journaling
            </Button>
          </motion.div>
        </div>
      </Section>

      {/* ═══════════════════ 9 · FOOTER ═══════════════════ */}
      <footer className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-semibold text-[#8B7CF6]">
              <SereneMark className="h-6 w-6" />
              Serene
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              A calmer way to understand yourself.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Product</p>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              <li><a href="#features" className="hover:text-[#0F172A]">Features</a></li>
              <li><a href="#pricing" className="hover:text-[#0F172A]">Pricing</a></li>
              <li><a href="#" className="hover:text-[#0F172A]">Privacy</a></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              <li><a href="#" className="hover:text-[#0F172A]">About</a></li>
              <li><a href="#" className="hover:text-[#0F172A]">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-[#E2E8F0] px-4 pt-6">
          <p className="text-center text-xs text-[#94A3B8]">
            &copy; {new Date().getFullYear()} Serene. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ─────────────────────── pricing card ─────────────────────── */

function PricingCard({
  title,
  price,
  period,
  features,
  cta,
  onClick,
  highlighted = false,
}: {
  title: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  onClick: () => void;
  highlighted?: boolean;
}) {
  return (
    <Card
      className={`relative flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
        highlighted
          ? "border-[#8B7CF6] shadow-md ring-1 ring-[#8B7CF6]/20"
          : "border-transparent shadow-sm"
      }`}
    >
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">{title}</CardTitle>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-semibold">{price}</span>
          {period && (
            <span className="text-sm text-[#64748B]">{period}</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6">
        <ul className="space-y-3">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-[#475569]">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8B7CF6]" />
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto" />
        <Button
          onClick={onClick}
          className={`w-full rounded-full ${
            highlighted
              ? "bg-[#8B7CF6] hover:bg-[#7A6AE5]"
              : "bg-[#0F172A] hover:bg-[#1E293B]"
          }`}
        >
          {cta}
        </Button>
      </CardContent>
    </Card>
  );
}
