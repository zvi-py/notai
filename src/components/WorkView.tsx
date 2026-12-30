"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  Flame,
  Paintbrush,
  Send,
  SkipForward,
  Type,
  Zap,
} from "lucide-react";
import { DrawingCanvas } from "@/components/DrawingCanvas";
import { ReportModal } from "@/components/ReportModal";
import { getJobTitle } from "@/lib/mock-data";
import {
  filterAbusiveAndPersonalText,
  validateWorkTextAnswer,
} from "@/lib/safety";
import { UserProfile, WorkQueueItem } from "@/types/notai";

interface WorkViewProps {
  profile: UserProfile;
  streak: number;
  bestStreak: number;
  currentPrompt: WorkQueueItem | null;
  onSubmitWork: (
    item: WorkQueueItem,
    payload: { text?: string; imageUrl?: string }
  ) => void;
  onSkipWork: (item: WorkQueueItem) => void;
  onReportPrompt: (item: WorkQueueItem, reason: string) => void;
  onBackToAsk: () => void;
}

const TIMER_SECONDS = 90;
const RANKS = ["Intern Bot", "Junior Bot", "Senior Bot"] as const;

/**
 * Circular SVG countdown ring for the 90-second worker shift timer.
 */
function TimerRing({ secondsLeft }: { secondsLeft: number }) {
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const progress = secondsLeft / TIMER_SECONDS;
  const offset = circumference * (1 - progress);
  const strokeColor =
    secondsLeft <= 15
      ? "#f43f5e"
      : secondsLeft <= 35
        ? "#f59e0b"
        : "#10a37f";

  const mins = Math.floor(secondsLeft / 60);
  const rem = secondsLeft % 60;

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex h-9 w-9 items-center justify-center">
        <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="2.5"
          />
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 linear"
          />
        </svg>
      </div>
      <span
        className={`font-mono text-xs font-semibold ${
          secondsLeft <= 15
            ? "text-rose-500 dark:text-rose-400"
            : "text-zinc-700 dark:text-zinc-200"
        }`}
      >
        {mins}:{rem.toString().padStart(2, "0")}
      </span>
    </div>
  );
}

export function WorkView({
  profile,
  streak,
  bestStreak,
  currentPrompt,
  onSubmitWork,
  onSkipWork,
  onReportPrompt,
  onBackToAsk,
}: WorkViewProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const jobInfo = getJobTitle(profile.answersCompleted);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:py-8">
      <div className="mx-auto w-full max-w-[768px] space-y-5">
        {/* Game Header: Rank Progress + Streak + Credits */}
        <div className="rounded-2xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.07] dark:bg-[#171717]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Work Mode · Shift Active
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                You&apos;re the AI now
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                title={`Best streak: ${bestStreak}`}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono font-semibold ${
                  streak > 0
                    ? "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                    : "border-black/10 bg-zinc-50 text-zinc-500 dark:border-white/10 dark:bg-[#212121] dark:text-zinc-400"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {streak} streak
              </span>
              <span className="rounded-full border border-black/10 bg-zinc-50 px-3 py-1 font-medium text-zinc-900 dark:border-white/10 dark:bg-[#212121] dark:text-white">
                {jobInfo.title}
              </span>
              <span className="rounded-full border border-black/10 bg-zinc-50 px-3 py-1 font-mono font-semibold text-emerald-700 dark:border-white/10 dark:bg-[#212121] dark:text-emerald-300">
                {profile.credits} cr
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#2a2a2a]">
              <div
                className="h-full rounded-full bg-[#10a37f] transition-all duration-500 ease-out"
                style={{ width: `${jobInfo.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-3">
                {RANKS.map((rank) => (
                  <span
                    key={rank}
                    className={
                      jobInfo.title === rank
                        ? "font-semibold text-zinc-950 dark:text-white"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {rank}
                  </span>
                ))}
              </div>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                {jobInfo.nextTitle
                  ? `${jobInfo.remainingForNext} to ${jobInfo.nextTitle}`
                  : "Max rank"}
              </span>
            </div>
          </div>
        </div>

        {/* Success / Promotion Toast */}
        {toastMsg && (
          <div className="animate-pop-spring flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {toastMsg}
            </span>
            <button
              type="button"
              onClick={onBackToAsk}
              className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-500"
            >
              Spend in Ask Mode →
            </button>
          </div>
        )}

        {/* Active Prompt Card or Empty Queue */}
        {!currentPrompt ? (
          <div className="animate-fade-in-up rounded-2xl border border-black/[0.08] bg-white p-8 text-center space-y-3 dark:border-white/[0.07] dark:bg-[#171717]">
            <p className="text-lg font-semibold text-zinc-950 dark:text-white">
              Queue empty &amp; daily practice limit reached (3/3)
            </p>
            <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              No real prompts are waiting right now, and you&apos;ve completed
              all 3 practice prompts for today. Head back to Ask Mode!
            </p>
            <button
              type="button"
              onClick={onBackToAsk}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-[#ececec] dark:text-[#171717] dark:hover:bg-white"
            >
              Return to Ask Mode
            </button>
          </div>
        ) : (
          <WorkPromptCard
            key={currentPrompt.id}
            currentPrompt={currentPrompt}
            answersCompleted={profile.answersCompleted}
            practiceUsedToday={profile.practiceUsedToday}
            onSubmitWork={onSubmitWork}
            onSkipWork={onSkipWork}
            onReportPrompt={onReportPrompt}
            onNotify={setToastMsg}
          />
        )}
      </div>
    </div>
  );
}

interface WorkPromptCardProps {
  currentPrompt: WorkQueueItem;
  answersCompleted: number;
  practiceUsedToday: number;
  onSubmitWork: (
    item: WorkQueueItem,
    payload: { text?: string; imageUrl?: string }
  ) => void;
  onSkipWork: (item: WorkQueueItem) => void;
  onReportPrompt: (item: WorkQueueItem, reason: string) => void;
  onNotify: (msg: string) => void;
}

function WorkPromptCard({
  currentPrompt,
  answersCompleted,
  practiceUsedToday,
  onSubmitWork,
  onSkipWork,
  onReportPrompt,
  onNotify,
}: WorkPromptCardProps) {
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);
  const [textAnswer, setTextAnswer] = useState("");
  const [drawingUrl, setDrawingUrl] = useState<string | null>(null);
  const [hasDrawingStrokes, setHasDrawingStrokes] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // 90-second timer; auto-skips and resets streak if time runs out
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => {
            onNotify("Time's up! Streak reset — moved to next prompt.");
            onSkipWork(currentPrompt);
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentPrompt, onNotify, onSkipWork]);

  const isSpeedBonus = secondsLeft >= TIMER_SECONDS - 30;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const prevRank = getJobTitle(answersCompleted).title;
    const nextRank = getJobTitle(answersCompleted + 1).title;
    const promoNote =
      nextRank !== prevRank ? ` · Promoted to ${nextRank}!` : "";
    const speedNote = isSpeedBonus ? " · ⚡ Fast Bot!" : "";

    if (currentPrompt.type === "text") {
      // Anti-spam check blocks blank, tiny, or repeated-character replies
      const quality = validateWorkTextAnswer(textAnswer);
      if (!quality.valid) {
        setErrorMsg(quality.reason ?? "Write a real reply to earn credits.");
        return;
      }

      const { cleaned, hadAbuse, hadPersonalInfo } =
        filterAbusiveAndPersonalText(textAnswer.trim());
      if (hadAbuse || hadPersonalInfo) {
        setErrorMsg(
          "Abusive language or personal info was filtered. Keep replies safe & anonymous."
        );
        setTextAnswer(cleaned);
        return;
      }

      onSubmitWork(currentPrompt, { text: cleaned });
      onNotify(
        `+${currentPrompt.rewardCredits} credit${
          currentPrompt.rewardCredits > 1 ? "s" : ""
        } earned${speedNote}${promoNote}`
      );
    } else {
      if (!hasDrawingStrokes || !drawingUrl) {
        setErrorMsg(
          "Draw a real doodle first — blank or single-dot canvases earn 0 credits!"
        );
        return;
      }
      onSubmitWork(currentPrompt, { imageUrl: drawingUrl });
      onNotify(
        `+${currentPrompt.rewardCredits} credit${
          currentPrompt.rewardCredits > 1 ? "s" : ""
        } earned${speedNote}${promoNote}`
      );
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="animate-fade-in-up rounded-2xl border border-black/[0.08] bg-white p-5 space-y-5 dark:border-white/[0.07] dark:bg-[#171717] sm:p-6"
      >
        {/* Prompt Header & Circular Timer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-2.5 py-1 font-medium text-zinc-800 dark:bg-white/[0.07] dark:text-zinc-200">
              {currentPrompt.type === "drawing" ? (
                <Paintbrush className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
              ) : (
                <Type className="h-3.5 w-3.5 text-zinc-400" />
              )}
              {currentPrompt.type === "drawing" ? "Drawing" : "Text"} · +
              {currentPrompt.rewardCredits} cr
            </span>

            {isSpeedBonus && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                <Zap className="h-3 w-3" />
                Speed window
              </span>
            )}

            {currentPrompt.isLivePeer && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live Tab Request
              </span>
            )}

            {currentPrompt.isPractice && (
              <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Practice ({practiceUsedToday + 1}/3 today)
              </span>
            )}

            <span className="font-mono text-[11px] text-zinc-400">
              from {currentPrompt.askerDisplayName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <TimerRing secondsLeft={secondsLeft} />
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500 dark:hover:text-rose-300"
              title="Report abusive prompt"
              aria-label="Report prompt"
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Prompt Text */}
        <div className="rounded-xl border border-black/[0.07] bg-zinc-50 p-4 dark:border-white/[0.06] dark:bg-[#212121]">
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Stranger&apos;s Prompt
          </p>
          <p className="mt-1.5 text-base font-medium leading-snug text-zinc-950 dark:text-white sm:text-lg">
            &ldquo;{currentPrompt.content}&rdquo;
          </p>
        </div>

        {/* Response Editor: Text OR Drawing Canvas */}
        {currentPrompt.type === "text" ? (
          <div className="space-y-1.5">
            <textarea
              rows={5}
              value={textAnswer}
              onChange={(e) => {
                setTextAnswer(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Write your reply as a totally convincing AI (or a human who accidentally slipped up)..."
              className="w-full rounded-xl border border-black/10 bg-zinc-50 p-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-500/50 focus:outline-none dark:border-white/10 dark:bg-[#212121] dark:text-[#ececec] dark:placeholder:text-zinc-500 sm:text-[15px]"
            />
            <div className="flex items-center justify-between text-[11px] text-zinc-500">
              <span>Blank or gibberish answers earn 0 credits.</span>
              <span className="font-mono">{textAnswer.trim().length} chars</span>
            </div>
          </div>
        ) : (
          <DrawingCanvas
            onChange={(url, hasEnough) => {
              setDrawingUrl(url);
              setHasDrawingStrokes(hasEnough);
              if (hasEnough && errorMsg) setErrorMsg(null);
            }}
          />
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
            {errorMsg}
          </div>
        )}

        {/* Action Buttons: Skip & Submit */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => onSkipWork(currentPrompt)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 px-4 py-2.5 text-xs font-medium text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 dark:border-white/12 dark:text-zinc-300 dark:hover:bg-white/6 dark:hover:text-white sm:text-sm"
          >
            <SkipForward className="h-4 w-4" />
            Skip
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#10a37f] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0e906f] active:scale-[0.98] sm:text-sm"
          >
            <Send className="h-3.5 w-3.5" />
            Submit (+{currentPrompt.rewardCredits} cr)
          </button>
        </div>
      </form>

      <ReportModal
        isOpen={showReportModal}
        targetLabel="prompt"
        onClose={() => setShowReportModal(false)}
        onSubmit={(reason) => {
          onReportPrompt(currentPrompt, reason);
          onNotify("Prompt reported and hidden.");
          setShowReportModal(false);
        }}
      />
    </>
  );
}
