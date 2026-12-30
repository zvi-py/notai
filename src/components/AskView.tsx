"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Ban,
  Briefcase,
  Dices,
  Download,
  Flag,
  Laugh,
  Maximize2,
  Paintbrush,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Type,
  X,
} from "lucide-react";
import { BunnyWhisper } from "@/components/BunnyWhisper";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ReportModal } from "@/components/ReportModal";
import { SUGGESTION_CHIPS, SURPRISE_PROMPTS } from "@/lib/mock-data";
import {
  ChatExchange,
  ChatThread,
  PromptType,
  ReactionType,
} from "@/types/notai";

interface AskViewProps {
  thread: ChatThread | null;
  credits: number;
  isWaitingForReply: boolean;
  ageVerified: boolean;
  onConfirmAge: () => void;
  onSendPrompt: (text: string, type: PromptType) => void;
  onReact: (
    threadId: string,
    exchangeId: string,
    reaction: ReactionType
  ) => void;
  onReport: (
    threadId: string,
    exchangeId: string,
    reason: string,
    alsoBlock: boolean
  ) => void;
  onBlockWorker: (threadId: string, exchangeId: string) => void;
  onStartWorking: () => void;
}

function WaitClock() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  return (
    <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
      {mins}:{secs.toString().padStart(2, "0")} / 3:00
    </span>
  );
}

export function AskView({
  thread,
  credits,
  isWaitingForReply,
  ageVerified,
  onConfirmAge,
  onSendPrompt,
  onReact,
  onReport,
  onBlockWorker,
  onStartWorking,
}: AskViewProps) {
  const [promptType, setPromptType] = useState<PromptType>("text");
  const [input, setInput] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [burst, setBurst] = useState<{
    exchangeId: string;
    emoji: string;
    key: number;
  } | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    threadId: string;
    exchangeId: string;
    workerName: string;
  } | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const exchanges = thread?.exchanges ?? [];
  const lastExchangeStatus = exchanges[exchanges.length - 1]?.status;
  const cost = promptType === "drawing" ? 2 : 1;
  const isOutOfCredits = credits <= 0 && !isWaitingForReply;
  const notEnoughForDrawing =
    promptType === "drawing" && credits === 1 && !isWaitingForReply;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [exchanges.length, lastExchangeStatus]);

  // Allow closing expanded drawing lightbox with Escape
  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxImage]);

  const [surpriseIndex, setSurpriseIndex] = useState(0);

  const handleSurpriseMe = () => {
    const pick = SURPRISE_PROMPTS[surpriseIndex % SURPRISE_PROMPTS.length];
    setSurpriseIndex((i) => (i + 1) % SURPRISE_PROMPTS.length);
    setPromptType(pick.type);
    setInput(pick.label);
    textareaRef.current?.focus();
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isWaitingForReply || credits < cost) return;
    onSendPrompt(trimmed, promptType);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleChipClick = (label: string, type: PromptType) => {
    setPromptType(type);
    const chipCost = type === "drawing" ? 2 : 1;
    if (credits >= chipCost && !isWaitingForReply) {
      onSendPrompt(label, type);
    } else {
      setInput(label);
    }
  };

  const handleReactClick = (
    exId: string,
    next: ReactionType,
    emoji: string
  ) => {
    if (!thread) return;
    onReact(thread.id, exId, next);
    if (next) {
      setBurst((prev) => ({
        exchangeId: exId,
        emoji,
        key: (prev?.key ?? 0) + 1,
      }));
    }
  };

  const renderExchange = (ex: ChatExchange) => {
    return (
      <div key={ex.id} className="space-y-6">
        {/* User message bubble on the right */}
        <div className="animate-fade-in-up flex justify-end">
          <div className="max-w-[80%] rounded-3xl rounded-br-md bg-[#e8e6de] px-4 py-2.5 text-[15px] leading-relaxed text-zinc-950 dark:bg-[#2f2f2f] dark:text-[#ececec]">
            {ex.promptText}
          </div>
        </div>

        {/* Assistant (Human) reply on the left */}
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 shrink-0">
            <NotAiLogo size={24} />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            {ex.status === "queued" && (
              <div className="flex flex-wrap items-center gap-2.5 py-1 text-sm text-zinc-600 dark:text-zinc-300">
                <span className="h-2.5 w-2.5 animate-breathe-dot rounded-full bg-zinc-900 dark:bg-[#ececec]" />
                <span>Thinking…</span>
                <WaitClock key={`wait-${ex.id}`} />
              </div>
            )}

            {ex.status === "claimed" && (
              <div className="flex flex-wrap items-center gap-2.5 py-1 text-sm text-emerald-700 dark:text-emerald-300">
                {ex.type === "drawing" ? (
                  <Paintbrush className="h-3.5 w-3.5 animate-nib-sketch" />
                ) : (
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500 dark:bg-emerald-400" />
                    <span
                      className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500 dark:bg-emerald-400"
                      style={{ animationDelay: "0.15s" }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500 dark:bg-emerald-400"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </span>
                )}
                <span>
                  {ex.type === "drawing"
                    ? "A human is drawing…"
                    : "A human is typing…"}
                </span>
                <WaitClock key={`claim-${ex.id}`} />
              </div>
            )}

            {ex.status === "refunded_no_workers" && (
              <div className="animate-fade-in-up rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                No humans are online right now to answer this. Your{" "}
                {ex.type === "drawing" ? "2 credits were" : "1 credit was"}{" "}
                refunded.
              </div>
            )}

            {ex.status === "refunded_timeout" && (
              <div className="animate-fade-in-up rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                Nobody answered within 3 minutes. Prompt cancelled &amp; credits
                refunded.
              </div>
            )}

            {ex.status === "answered" && (
              <div className="animate-pop-spring space-y-2.5">
                {ex.reported || ex.blockedWorker ? (
                  <div className="rounded-xl border border-black/10 bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-500 dark:border-white/10 dark:bg-[#171717] dark:text-zinc-400">
                    Content hidden —{" "}
                    {ex.reported ? "reported for moderation." : "user blocked."}
                  </div>
                ) : (
                  <>
                    {/* Plain text or Drawing image */}
                    {ex.answerText && (
                      <p className="whitespace-pre-wrap text-[15px] leading-[1.65] text-zinc-900 dark:text-[#ececec]">
                        {ex.answerText}
                      </p>
                    )}

                    {ex.answerImageUrl && (
                      <div className="group relative inline-block pt-0.5">
                        <img
                          src={ex.answerImageUrl}
                          alt={`Human drawing for: ${ex.promptText}`}
                          onClick={() => setLightboxImage(ex.answerImageUrl!)}
                          className="w-full max-w-sm cursor-zoom-in rounded-2xl border border-black/10 bg-[#18181b] transition duration-200 hover:brightness-105 dark:border-white/10"
                        />
                        <div className="absolute right-2.5 top-3 flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                          <a
                            href={ex.answerImageUrl}
                            download={`notai-${ex.id}.png`}
                            onClick={(e) => e.stopPropagation()}
                            title="Download drawing"
                            aria-label="Download drawing"
                            className="rounded-lg bg-black/65 p-1.5 text-white hover:bg-black/85"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setLightboxImage(ex.answerImageUrl!)}
                            aria-label="Expand drawing"
                            className="rounded-lg bg-black/65 p-1.5 text-white hover:bg-black/85"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Minimal Reactions & Safety Row */}
                    <div className="relative flex flex-wrap items-center gap-1 pt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {burst && burst.exchangeId === ex.id && (
                        <span
                          key={burst.key}
                          aria-hidden="true"
                          className="animate-float-pop pointer-events-none absolute -top-3 left-32 text-base"
                        >
                          {burst.emoji}
                        </span>
                      )}

                      <span className="mr-2 font-mono text-zinc-400 dark:text-zinc-500">
                        {ex.workerDisplayName ?? "AnonymousHuman"}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleReactClick(
                            ex.id,
                            ex.reaction === "funny" ? null : "funny",
                            "😂"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 transition active:scale-95 ${
                          ex.reaction === "funny"
                            ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                            : "hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/6 dark:hover:text-zinc-200"
                        }`}
                      >
                        <Laugh className="h-3 w-3" />
                        Funny
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleReactClick(
                            ex.id,
                            ex.reaction === "great" ? null : "great",
                            "👍"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 transition active:scale-95 ${
                          ex.reaction === "great"
                            ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                            : "hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/6 dark:hover:text-zinc-200"
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Great
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleReactClick(
                            ex.id,
                            ex.reaction === "bad" ? null : "bad",
                            "🫠"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 transition active:scale-95 ${
                          ex.reaction === "bad"
                            ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                            : "hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/6 dark:hover:text-zinc-200"
                        }`}
                      >
                        <ThumbsDown className="h-3 w-3" />
                        Bad
                      </button>

                      <span className="mx-1 text-zinc-300 dark:text-zinc-700">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          thread &&
                          setReportTarget({
                            threadId: thread.id,
                            exchangeId: ex.id,
                            workerName: ex.workerDisplayName ?? "this user",
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300"
                      >
                        <Flag className="h-3 w-3" />
                        Report
                      </button>

                      <button
                        type="button"
                        onClick={() => thread && onBlockWorker(thread.id, ex.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/6 dark:hover:text-zinc-200"
                      >
                        <Ban className="h-3 w-3" />
                        Block
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Scrollable Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex min-h-full w-full max-w-[768px] flex-col">
          {exchanges.length === 0 ? (
            <div className="animate-fade-in-up my-auto flex flex-col items-center py-8 text-center">
              <div className="mb-4">
                <BunnyWhisper size={46} />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                What can I help you with?
              </h1>
              <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                Fake AI, real strangers. Send a prompt and a human in the queue
                will answer live.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChipClick(chip.label, chip.type)}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-zinc-800 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:bg-zinc-50 active:translate-y-0 dark:border-white/10 dark:bg-[#2a2a2a]/60 dark:text-[#ececec] dark:hover:border-white/20 dark:hover:bg-[#2f2f2f] sm:text-sm"
                  >
                    {chip.type === "drawing" ? (
                      <Paintbrush className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                    ) : (
                      <Type className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                    <span>{chip.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-700 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500/20 active:translate-y-0 dark:text-emerald-300 sm:text-sm"
                >
                  <Dices className="h-3.5 w-3.5" />
                  Surprise me
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-6">
              {exchanges.map(renderExchange)}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      {/* 18+ Onboarding Gate */}
      {!ageVerified && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="animate-pop-spring w-full max-w-sm rounded-3xl border border-black/10 bg-white p-6 text-center shadow-2xl dark:border-white/10 dark:bg-[#171717]">
            <div className="mx-auto mb-3 flex justify-center">
              <NotAiLogo size={42} />
            </div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
              Quick check before you chat
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              NotAI connects you anonymously with real strangers pretending to
              be AI. You must be <strong>18+</strong> to use NotAI, and please
              never share personal info.
            </p>
            <button
              type="button"
              onClick={onConfirmAge}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10a37f] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0e906f]"
            >
              <ShieldCheck className="h-4 w-4" />
              I&apos;m 18+ · Enter NotAI
            </button>
          </div>
        </div>
      )}

      {/* Out-of-credits Full-Screen Card Lock */}
      {ageVerified && isOutOfCredits && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#f7f6f2]/92 p-4 backdrop-blur-sm dark:bg-[#212121]/92">
          <div className="animate-pop-spring w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 text-center shadow-2xl dark:border-white/10 dark:bg-[#171717]">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <Briefcase className="h-6 w-6" />
            </div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              0 credits remaining
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              You&apos;re out of credits. Time to work.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Pretend to be an AI for a few strangers to refill your balance.
              Earn 1 credit per text answer and 2 per drawing.
            </p>
            <button
              type="button"
              onClick={onStartWorking}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10a37f] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0e906f] active:scale-[0.98]"
            >
              Start Working
            </button>
          </div>
        </div>
      )}

      {/* Bottom Rounded Input Bar */}
      <div className="shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
        <div className="mx-auto w-full max-w-[768px]">
          {notEnoughForDrawing && (
            <div className="mb-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-200">
              Drawing requests cost 2 credits (you have 1). Switch to Text or
              earn more in Work Mode.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className={`rounded-3xl border border-black/10 bg-white p-2 shadow-sm transition focus-within:border-black/20 dark:border-white/[0.08] dark:bg-[#2f2f2f] dark:focus-within:border-white/20 ${
              isOutOfCredits ? "pointer-events-none opacity-40" : ""
            }`}
          >
            {/* Top row: Text / Drawing Toggle */}
            <div className="flex items-center justify-between px-2 pb-1">
              <div className="inline-flex rounded-full bg-zinc-100 p-0.5 dark:bg-[#212121]">
                <button
                  type="button"
                  onClick={() => setPromptType("text")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    promptType === "text"
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-[#2f2f2f] dark:text-white"
                      : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  <Type className="h-3 w-3" />
                  Text · 1 cr
                </button>
                <button
                  type="button"
                  onClick={() => setPromptType("drawing")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    promptType === "drawing"
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-[#2f2f2f] dark:text-white"
                      : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  <Paintbrush className="h-3 w-3" />
                  Drawing · 2 cr
                </button>
              </div>

              <span className="font-mono text-[11px] text-zinc-400">
                {credits} cr
              </span>
            </div>

            {/* Textarea + Send */}
            <div className="flex items-end gap-2 px-2 pb-0.5">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                disabled={isOutOfCredits || isWaitingForReply}
                onChange={handleTextareaChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={
                  promptType === "drawing"
                    ? "Describe what a stranger should draw for you..."
                    : "Message NotAI…"
                }
                className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-[#ececec] dark:placeholder:text-zinc-400 sm:text-[15px]"
              />

              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={isWaitingForReply || isOutOfCredits}
                title="Load a random funny prompt"
                aria-label="Load a random funny prompt"
                className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 disabled:opacity-35 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <Dices className="h-4 w-4" />
              </button>

              <button
                type="submit"
                disabled={
                  !input.trim() ||
                  isWaitingForReply ||
                  isOutOfCredits ||
                  credits < cost
                }
                aria-label="Send prompt"
                className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 dark:bg-[#ececec] dark:text-[#171717] dark:hover:bg-white dark:disabled:bg-white/15 dark:disabled:text-zinc-500"
              >
                <ArrowUp className="h-4 w-4 stroke-[2.4]" />
              </button>
            </div>
          </form>

          {/* Mandatory Safety Warning */}
          <p className="mt-2 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
            Real strangers can read this. Don&apos;t share personal info
          </p>
        </div>
      </div>

      {/* Drawing Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="animate-pop-spring relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#18181b] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close expanded drawing"
              className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxImage}
              alt="Expanded human drawing"
              className="w-full rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={Boolean(reportTarget)}
        targetLabel={
          reportTarget ? `reply from ${reportTarget.workerName}` : "reply"
        }
        onClose={() => setReportTarget(null)}
        onSubmit={(reason, alsoBlock) => {
          if (reportTarget) {
            onReport(
              reportTarget.threadId,
              reportTarget.exchangeId,
              reason,
              alsoBlock
            );
          }
          setReportTarget(null);
        }}
      />
    </div>
  );
}
