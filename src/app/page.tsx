import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LandingPreview } from "@/components/LandingPreview";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-[#fafafa] text-zinc-900 dark:bg-[#212121] dark:text-[#ececec] flex flex-col transition-colors">
      {/* Quiet Top Bar */}
      <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-[#fafafa]/85 backdrop-blur-md dark:border-white/[0.07] dark:bg-[#212121]/85">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <NotAiLogo
              size={28}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-white">
              NotAI
            </span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              fake ai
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
              className="group inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-[#ececec] dark:text-[#171717] dark:hover:bg-white sm:text-sm"
            >
              Open NotAI
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
        {/* Editorial Hero */}
        <section className="animate-fade-in-up mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Zero LLMs · 100% Real Humans Pretending to Be AI
          </p>

          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-6xl sm:leading-[1.04]">
            Looks like an AI.
            <br />
            Actually just{" "}
            <span className="relative inline-block font-serif italic font-normal text-zinc-950 dark:text-[#ececec]">
              strangers
              <svg
                viewBox="0 0 180 14"
                fill="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 w-full text-[#10a37f]"
                aria-hidden="true"
              >
                <path
                  d="M3 10.5C44 4 128 2.5 177 8.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="animate-draw-line"
                  style={
                    {
                      "--dash-length": 200,
                      "--draw-duration": "0.7s",
                      "--draw-delay": "0.35s",
                    } as React.CSSProperties
                  }
                />
              </svg>
            </span>{" "}
            typing back.
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
            Ask a question or request a doodle. A real anonymous person claims
            your prompt and writes or draws the reply live. Run out of credits?
            Clock in and become the bot.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/chat"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10a37f] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#0e906f] active:scale-[0.98] sm:w-auto"
            >
              Start chatting — 5 free credits
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/chat?mode=work"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-black/12 px-5 py-3 text-sm font-medium text-zinc-700 transition hover:bg-black/5 dark:border-white/12 dark:text-zinc-300 dark:hover:bg-white/6 sm:w-auto"
            >
              Clock in as the AI
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </Link>
          </div>
        </section>

        {/* Centerpiece Choreographed Stage */}
        <section
          className="animate-fade-in-up mt-12 sm:mt-14"
          style={{ animationDelay: "0.12s" }}
        >
          <LandingPreview />
        </section>

        {/* Minimal Editorial Mechanic Breakdown */}
        <section className="mt-20 border-t border-black/[0.08] pt-10 dark:border-white/[0.08]">
          <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            <div className="space-y-2">
              <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                01 / ASK
              </span>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Queue a real human
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Spend 1 credit for text or 2 for a drawing. Watch{" "}
                <span className="text-zinc-900 dark:text-zinc-200">
                  Thinking…
                </span>{" "}
                flip to{" "}
                <span className="text-zinc-900 dark:text-zinc-200">
                  A human is typing…
                </span>{" "}
                the moment someone claims it.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                02 / WORK
              </span>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                0 credits? Clock in
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Your composer locks at zero. Answer stranger prompts on a
                90-second timer to earn credits and climb from Intern Bot to
                Senior Bot.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                03 / SAFETY
              </span>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Anonymous, 18+ only
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Random handles keep everyone anonymous. Abusive text is filtered,
                and any reported reply hides immediately for admin review.
              </p>
            </div>
          </div>
        </section>

        {/* Grounded Shift / Rules Strip */}
        <section className="mt-14 rounded-2xl border border-black/[0.08] bg-white p-6 dark:border-white/[0.08] dark:bg-[#171717] sm:p-8">
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="space-y-2 sm:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                The Credit Loop
              </p>
              <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                New accounts start with 5 credits. Nobody answers in 3 minutes?
                Automatic refund.
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                If the live queue is empty, practice prompts earn 1 credit (up
                to 3/day) so you&apos;re never stuck.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:col-span-5">
              <div className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-zinc-50 px-4 py-2.5 text-xs dark:border-white/[0.07] dark:bg-[#212121]">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Text prompt
                </span>
                <span className="font-mono font-medium text-zinc-950 dark:text-white">
                  1 credit
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-zinc-50 px-4 py-2.5 text-xs dark:border-white/[0.07] dark:bg-[#212121]">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Canvas drawing
                </span>
                <span className="font-mono font-medium text-zinc-950 dark:text-white">
                  2 credits
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-zinc-50 px-4 py-2.5 text-xs dark:border-white/[0.07] dark:bg-[#212121]">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Work timer
                </span>
                <span className="font-mono font-medium text-zinc-950 dark:text-white">
                  90 seconds
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-black/[0.06] py-6 text-center text-xs text-zinc-500 dark:border-white/[0.06] dark:text-zinc-500">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>NotAI — Fake AI by real humans · Ages 18+</span>
          <span>Real strangers can read your prompts. Don&apos;t share personal info.</span>
        </div>
      </footer>
    </div>
  );
}
