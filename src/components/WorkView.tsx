"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  Flag,
  Paintbrush,
  Send,
  SkipForward,
  Sparkles,
  Type,
} from "lucide-react";
import { DrawingCanvas } from "@/components/DrawingCanvas";
import { ReportModal } from "@/components/ReportModal";
import { getJobTitle } from "@/lib/mock-data";
import { UserProfile, WorkQueueItem } from "@/types/notai";

interface WorkViewProps {
  profile: UserProfile;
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

export function WorkView({
  profile,
  currentPrompt,
  onSubmitWork,
  onSkipWork,
  onReportPrompt,
  onBackToAsk,
}: WorkViewProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const jobInfo = getJobTitle(profile.answersCompleted);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-5 sm:py-8">
      <div className="mx-auto w-full max-w-[768px] space-y-5">
        {/* Header + Job Title Progress Bar */}
        <div className="rounded-2xl border border-black/10 bg-zinc-50 p-4 dark:border-white/[0.08] dark:bg-[#171717] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Work Mode
              </span>
              <h1 className="mt-1.5 text-xl font-bold text-zinc-950 dark:text-white sm:text-2xl">
                You&apos;re the AI now
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:border-white/10 dark:bg-[#212121] dark:text-white">
                <Award className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                {jobInfo.title}
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-white/10 dark:bg-[#212121] dark:text-emerald-300">
                <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                {profile.credits} cr
              </div>
            </div>
          </div>

          {/* Progress Bar + 3-tier ladder */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                {profile.answersCompleted} answer
                {profile.answersCompleted === 1 ? "" : "s"} delivered
              </span>
              <span>
                {jobInfo.nextTitle
                  ? `${jobInfo.remainingForNext} more to ${jobInfo.nextTitle}`
                  : "Max rank unlocked!"}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#2f2f2f]">
              <div
                className="h-full rounded-full bg-[#10a37f] transition-all duration-300"
                style={{ width: `${jobInfo.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              {RANKS.map((rank) => {
                const isCurrent = jobInfo.title === rank;
                return (
                  <span
                    key={rank}
                    className={
                      isCurrent
                        ? "font-semibold text-emerald-600 dark:text-emerald-400"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {rank}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Success Toast */}
        {toastMsg && (
          <div className="animate-fade-in-up flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {toastMsg}
            </span>
            <button
              type="button"
              onClick={onBackToAsk}
              className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-500/30 dark:text-white"
            >
              Spend in Ask Mode →
            </button>
          </div>
        )}

        {/* Active Prompt Card or Empty Queue */}
        {!currentPrompt ? (
          <div className="rounded-2xl border border-black/10 bg-zinc-50 p-8 text-center space-y-3 dark:border-white/[0.08] dark:bg-[#171717]">
            <p className="text-lg font-semibold text-zinc-950 dark:text-white">
              Queue empty &amp; daily practice limit reached (3/3)
            </p>
            <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              No real prompts are waiting right now, and you&apos;ve completed
              all 3 practice prompts for today. Check back shortly or head back
              to Ask Mode!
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

  // Live 90-second countdown per prompt (component remounts cleanly per prompt id)
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => {
            onNotify("Time's up! Moved to next prompt.");
            onSkipWork(currentPrompt);
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentPrompt, onNotify, onSkipWork]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem.toString().padStart(2, "0")}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (currentPrompt.type === "text") {
      const cleaned = textAnswer.trim();
      if (cleaned.length < 4) {
        setErrorMsg(
          "Blank or very short answers earn nothing. Write a real reply!"
        );
        return;
      }
      onSubmitWork(currentPrompt, { text: cleaned });
      onNotify(
        `+${currentPrompt.rewardCredits} credit${
          currentPrompt.rewardCredits > 1 ? "s" : ""
        } earned!`
      );
    } else {
      if (!hasDrawingStrokes || !drawingUrl) {
        setErrorMsg("Blank canvases earn nothing. Draw something first!");
        return;
      }
      onSubmitWork(currentPrompt, { imageUrl: drawingUrl });
      onNotify(
        `+${currentPrompt.rewardCredits} credit${
          currentPrompt.rewardCredits > 1 ? "s" : ""
        } earned!`
      );
    }
  };

  const timerColor =
    secondsLeft <= 15
      ? "bg-rose-500"
      : secondsLeft <= 35
        ? "bg-amber-400"
        : "bg-[#10a37f]";

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="animate-fade-in-up rounded-2xl border border-black/10 bg-zinc-50 p-4 space-y-4 dark:border-white/[0.08] dark:bg-[#171717] sm:p-6"
      >
        {/* Prompt Meta & 90s Timer */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                currentPrompt.type === "drawing"
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  : "bg-sky-500/15 text-sky-800 dark:text-sky-300"
              }`}
            >
              {currentPrompt.type === "drawing" ? (
                <Paintbrush className="h-3.5 w-3.5" />
              ) : (
                <Type className="h-3.5 w-3.5" />
              )}
              {currentPrompt.type === "drawing" ? "Drawing" : "Text"} · +
              {currentPrompt.rewardCredits} credit
              {currentPrompt.rewardCredits > 1 ? "s" : ""}
            </span>

            {currentPrompt.isPractice && (
              <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-1 text-[11px] font-medium text-purple-800 dark:text-purple-200">
                Empty Queue Practice ({practiceUsedToday + 1}/3 today)
              </span>
            )}

            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              From{" "}
              <span className="text-zinc-800 dark:text-zinc-200">
                {currentPrompt.askerDisplayName}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                secondsLeft <= 15
                  ? "animate-pulse bg-rose-500/20 text-rose-700 dark:text-rose-300"
                  : "bg-zinc-200 text-zinc-800 dark:bg-[#212121] dark:text-zinc-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTime(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-300"
              title="Report abusive prompt"
              aria-label="Report prompt"
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Timer progress bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#212121]">
          <div
            className={`h-full transition-all duration-1000 ${timerColor}`}
            style={{ width: `${(secondsLeft / TIMER_SECONDS) * 100}%` }}
          />
        </div>

        {/* Prompt Text */}
        <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#212121]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            User Prompt
          </p>
          <p className="mt-1 text-base font-medium text-zinc-950 dark:text-white sm:text-lg">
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
              placeholder="Write your reply as a totally convincing AI (or funny human pretending to be one)..."
              className="w-full rounded-xl border border-black/12 bg-white p-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-500/50 focus:outline-none dark:border-white/12 dark:bg-[#212121] dark:text-[#ececec] dark:placeholder:text-zinc-500 sm:text-[15px]"
            />
            <div className="flex items-center justify-between text-[11px] text-zinc-500">
              <span>
                Blank, abusive, or gibberish replies earn 0 credits.
              </span>
              <span>{textAnswer.trim().length} chars</span>
            </div>
          </div>
        ) : (
          <DrawingCanvas
            onChange={(url, hasStrokes) => {
              setDrawingUrl(url);
              setHasDrawingStrokes(hasStrokes);
              if (hasStrokes && errorMsg) setErrorMsg(null);
            }}
          />
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
            {errorMsg}
          </div>
        )}

        {/* Action Buttons: Skip & Submit */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => onSkipWork(currentPrompt)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950 dark:border-white/15 dark:bg-[#212121] dark:text-zinc-300 dark:hover:bg-[#2a2a2a] dark:hover:text-white sm:text-sm"
          >
            <SkipForward className="h-4 w-4" />
            Skip
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#10a37f] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0e906f] sm:text-sm"
          >
            <Send className="h-4 w-4" />
            Submit (+{currentPrompt.rewardCredits} credit
            {currentPrompt.rewardCredits > 1 ? "s" : ""})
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
