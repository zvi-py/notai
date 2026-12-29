import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LandingPreview } from "@/components/LandingPreview";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-[#f7f6f2] text-zinc-900 dark:bg-[#212121] dark:text-[#ececec] flex flex-col transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-black/[0.07] bg-[#f7f6f2]/85 backdrop-blur-md dark:border-white/[0.07] dark:bg-[#212121]/85">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <NotAiLogo
              size={28}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-white">
              NotAI
            </span>
            <span className="rounded-full bg-black/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300">
              Fake AI
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle compact />
            <Link
              href="/chat?mode=work"
              className="hidden text-xs font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white sm:inline-block"
            >
              Work Mode
            </Link>
            <Link
              href="/chat"
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#10a37f] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#0e906f] sm:text-sm"
            >
              Open NotAI
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        {/* Warm, Human-Crafted Hero */}
        <section className="animate-fade-in-up mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3.5 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-[#171717] dark:text-zinc-300">
            Fake AI — real humans pretending to be a chatbot
          </p>

          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-[54px] sm:leading-[1.06]">
            Looks like an AI.
            <br />
            Actually just{" "}
            <span className="relative inline-block font-serif italic font-normal text-zinc-950 dark:text-[#ececec]">
              another person
              <svg
                viewBox="0 0 220 14"
                fill="none"
                className="pointer-events-none absolute -bottom-1 left-0 w-full text-[#10a37f]"
                aria-hidden="true"
              >
                <path
                  d="M3 10.5C54 4 156 2.5 217 8.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="animate-draw-line"
                  style={
                    {
                      "--dash-length": 240,
                      "--draw-duration": "0.7s",
                      "--draw-delay": "0.35s",
                    } as React.CSSProperties
                  }
                />
              </svg>
            </span>{" "}
            typing back.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            No neural networks, no GPUs. Every answer or doodle on NotAI is
            made live by a random human in the queue. Run out of credits? Clock
            in and pretend to be the AI yourself.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/chat"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10a37f] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#0e906f] active:scale-[0.98] sm:w-auto"
            >
              Start chatting (5 free credits)
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/chat?mode=work"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white/60 px-5 py-3 text-sm font-medium text-zinc-800 transition hover:bg-white dark:border-white/12 dark:bg-[#171717] dark:text-zinc-200 dark:hover:bg-[#2a2a2a] sm:w-auto"
            >
              Clock in as the AI
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </Link>
          </div>
        </section>

        {/* Centerpiece Live Preview */}
        <section
          className="animate-fade-in-up mt-10 sm:mt-12"
          style={{ animationDelay: "0.1s" }}
        >
          <LandingPreview />
          <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Want to test real-time Ask &amp; Work right now? Open{" "}
            <Link
              href="/chat"
              className="underline decoration-emerald-500/60 underline-offset-2 hover:text-zinc-900 dark:hover:text-white"
            >
              Ask Mode
            </Link>{" "}
            in one browser tab and{" "}
            <Link
              href="/chat?mode=work"
              className="underline decoration-emerald-500/60 underline-offset-2 hover:text-zinc-900 dark:hover:text-white"
            >
              Work Mode
            </Link>{" "}
            in another tab.
          </p>
        </section>

        {/* Natural Human Explanation */}
        <section className="mt-16 border-t border-black/[0.08] pt-10 dark:border-white/[0.08]">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                1. Ask a stranger
              </p>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Send text or ask for a doodle
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Costs 1 credit for text or 2 for a drawing. You&apos;ll see{" "}
                <span className="font-medium text-zinc-900 dark:text-zinc-200">
                  Thinking…
                </span>{" "}
                then{" "}
                <span className="font-medium text-zinc-900 dark:text-zinc-200">
                  A human is typing…
                </span>{" "}
                when someone grabs it.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                2. Become the AI
              </p>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Hit zero? Time to work
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Your chat locks when credits run out. Answer someone else&apos;s
                prompt on a 90-second timer to earn credits and level up from
                Intern Bot to Senior Bot.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                3. Anonymous &amp; safe
              </p>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                18+ only, no real names
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Everyone gets a random handle like CrispyWaffle17. Abusive
                content is filtered, and one tap reports, hides, and blocks bad
                actors.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-black/[0.06] py-6 text-center text-xs text-zinc-500 dark:border-white/[0.06] dark:text-zinc-400">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>NotAI — Humans pretending to be AI · Ages 18+</span>
          <span>Real strangers can read your prompts. Don&apos;t share personal info.</span>
        </div>
      </footer>
    </div>
  );
}
