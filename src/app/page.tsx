import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Coins,
  Cpu,
  MessageSquare,
  Paintbrush,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { LandingPreview } from "@/components/LandingPreview";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-white text-zinc-900 dark:bg-[#212121] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(16,163,127,0.14),transparent)] dark:text-[#ececec] flex flex-col transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/85 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#171717]/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <NotAiLogo
              size={30}
              className="transition-transform duration-200 group-hover:scale-105"
            />
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                NotAI
              </span>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-block">
                Fake AI
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggle compact />
            <Link
              href="/chat?mode=work"
              className="rounded-full border border-black/15 px-3.5 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-black/5 dark:border-white/15 dark:text-[#ececec] dark:hover:bg-white/10 sm:text-sm"
            >
              Work Mode
            </Link>
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#10a37f] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0e906f] sm:text-sm"
            >
              Open Chat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-4 py-10 sm:px-6 sm:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              100% Fake AI · Humans pretending to be AI
            </div>

            <h1 className="text-balance text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-5xl sm:leading-[1.08]">
              Looks like an AI chatbot. Actually just real strangers typing back.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg">
              Ask a question or request a doodle—no neural networks, no GPUs.
              A real anonymous human claims your prompt and writes or draws
              your answer in real time. Out of credits? Clock in and{" "}
              <span className="font-semibold text-zinc-950 dark:text-white">
                you become the AI
              </span>
              .
            </p>

            <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
              <Link
                href="/chat"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#10a37f] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-[#0e906f] active:scale-[0.99]"
              >
                Start Asking (5 Free Credits)
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/chat?mode=work"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/15 bg-zinc-100 px-6 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 dark:border-white/12 dark:bg-[#171717] dark:text-[#ececec] dark:hover:bg-[#2a2a2a]"
              >
                Pretend to Be AI (Work Mode)
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                Ages 18+ only
              </span>
              <span>·</span>
              <span>Anonymous handles</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 shrink-0" />
                Zero AI models
              </span>
            </div>
          </div>

          {/* Interactive Live Chat Preview Card */}
          <div className="lg:col-span-5">
            <LandingPreview />
          </div>
        </section>

        {/* How the Fake AI Loop Works */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white sm:text-xl">
              How NotAI works
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Ask, wait, laugh, clock in
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/10 bg-zinc-50 p-5 space-y-2.5 transition hover:border-black/20 dark:border-white/[0.08] dark:bg-[#171717] dark:hover:border-white/20">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-950 dark:text-white">
                1. Ask a real human
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Send a text prompt (1 credit) or drawing request (2 credits).
                Watch{" "}
                <span className="text-zinc-900 dark:text-zinc-200">
                  &ldquo;Thinking…&rdquo;
                </span>{" "}
                turn into{" "}
                <span className="text-zinc-900 dark:text-zinc-200">
                  &ldquo;A human is typing…&rdquo;
                </span>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-black/10 bg-zinc-50 p-5 space-y-2.5 transition hover:border-black/20 dark:border-white/[0.08] dark:bg-[#171717] dark:hover:border-white/20">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Paintbrush className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-950 dark:text-white">
                2. Clock in when broke
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Hit 0 credits? Your input locks. Switch to Work Mode and answer
                stranger prompts on a 90-second timer to earn credits back.
              </p>
            </div>

            <div className="rounded-2xl border border-black/10 bg-zinc-50 p-5 space-y-2.5 transition hover:border-black/20 dark:border-white/[0.08] dark:bg-[#171717] dark:hover:border-white/20">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                <UserCheck className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-950 dark:text-white">
                3. Anonymous &amp; moderated
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Everyone gets a random display name. Abusive text is filtered,
                and you can react, report, or block strangers in one tap.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom quick rules strip */}
        <section className="grid gap-3 rounded-2xl border border-black/10 bg-zinc-50 p-5 dark:border-white/[0.08] dark:bg-[#171717] sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Coins className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="text-xs text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-zinc-950 dark:text-white">
                5 free credits
              </span>{" "}
              for new accounts
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-xs text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-zinc-950 dark:text-white">
                3-min timeout
              </span>{" "}
              auto-refunds unanswered prompts
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="text-xs text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-zinc-950 dark:text-white">
                18+ only
              </span>{" "}
              — strangers read your prompts
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
