"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Ban,
  Briefcase,
  Flag,
  Laugh,
  Maximize2,
  Paintbrush,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Type,
  X,
} from "lucide-react";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ReportModal } from "@/components/ReportModal";
import { SUGGESTION_CHIPS } from "@/lib/mock-data";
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

export function AskView({
  thread,
  credits,
  isWaitingForReply,
  onSendPrompt,
  onReact,
  onReport,
  onBlockWorker,
  onStartWorking,
}: AskViewProps) {
  const [promptType, setPromptType] = useState<PromptType>("text");
  const [input, setInput] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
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

  // Auto-grow textarea height smoothly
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

  const renderExchange = (ex: ChatExchange) => {
    return (
      <div key={ex.id} className="space-y-4">
        {/* User message bubble on the right */}
        <div className="flex justify-end">
          <div className="max-w-[82%] space-y-1">
            <div className="rounded-3xl rounded-br-md bg-zinc-200 px-4 py-2.5 text-[15px] leading-relaxed text-zinc-950 dark:bg-[#2f2f2f] dark:text-[#ececec]">
              {ex.promptText}
            </div>
            <div className="flex justify-end gap-1.5 pr-1 text-[11px] text-zinc-500">
              <span>
                {ex.type === "drawing" ? "Drawing · 2 cr" : "Text · 1 cr"}
              </span>
            </div>
          </div>
        </div>

        {/* Assistant (Human) reply on the left */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">
            <NotAiLogo size={26} />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            {ex.status === "queued" && (
              <div className="flex items-center gap-2.5 py-1 text-sm text-zinc-600 dark:text-zinc-300">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-zinc-800 dark:bg-[#ececec]" />
                <span>Thinking…</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  (waiting for a human)
                </span>
              </div>
            )}

            {ex.status === "claimed" && (
              <div className="flex items-center gap-2.5 py-1 text-sm text-emerald-700 dark:text-emerald-300">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
                <span>
                  {ex.type === "drawing"
                    ? "A human is drawing…"
                    : "A human is typing…"}
                </span>
              </div>
            )}

            {ex.status === "refunded_no_workers" && (
              <div className="animate-fade-in-up rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                No humans are online right now to answer this. Your{" "}
                {ex.type === "drawing" ? "2 credits were" : "1 credit was"}{" "}
                refunded.
              </div>
            )}

            {ex.status === "refunded_timeout" && (
              <div className="animate-fade-in-up rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                Nobody answered within 3 minutes. Prompt cancelled &amp; credits
                refunded.
              </div>
            )}

            {ex.status === "answered" && (
              <div className="animate-fade-in-up space-y-2.5">
                {ex.reported || ex.blockedWorker ? (
                  <div className="rounded-xl border border-black/10 bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-500 dark:border-white/10 dark:bg-[#171717] dark:text-zinc-400">
                    <span className="font-medium text-zinc-800 dark:text-zinc-300">
                      Content hidden
                    </span>{" "}
                    —{" "}
                    {ex.reported ? "reported for moderation." : "user blocked."}
                  </div>
                ) : (
                  <>
                    {/* Plain text or Drawing image */}
                    {ex.answerText && (
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-900 dark:text-[#ececec]">
                        {ex.answerText}
                      </p>
                    )}

                    {ex.answerImageUrl && (
                      <div className="group relative inline-block pt-0.5">
                        <img
                          src={ex.answerImageUrl}
                          alt={`Human drawing for: ${ex.promptText}`}
                          onClick={() => setLightboxImage(ex.answerImageUrl!)}
                          className="w-full max-w-sm cursor-zoom-in rounded-2xl border border-black/10 bg-[#18181b] transition hover:brightness-105 dark:border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => setLightboxImage(ex.answerImageUrl!)}
                          aria-label="Expand drawing"
                          className="absolute right-2.5 top-3 rounded-lg bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Worker attribution & Reactions / Report / Block */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="mr-2 text-[11px] text-zinc-500">
                        by {ex.workerDisplayName ?? "AnonymousHuman"} · human
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          thread &&
                          onReact(
                            thread.id,
                            ex.id,
                            ex.reaction === "funny" ? null : "funny"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                          ex.reaction === "funny"
                            ? "border border-amber-500/40 bg-amber-500/20 text-amber-800 dark:text-amber-200"
                            : "bg-black/5 text-zinc-600 hover:bg-black/10 hover:text-zinc-950 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                        }`}
                      >
                        <Laugh className="h-3 w-3" />
                        Funny
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          thread &&
                          onReact(
                            thread.id,
                            ex.id,
                            ex.reaction === "great" ? null : "great"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                          ex.reaction === "great"
                            ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                            : "bg-black/5 text-zinc-600 hover:bg-black/10 hover:text-zinc-950 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Great
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          thread &&
                          onReact(
                            thread.id,
                            ex.id,
                            ex.reaction === "bad" ? null : "bad"
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                          ex.reaction === "bad"
                            ? "border border-rose-500/40 bg-rose-500/20 text-rose-800 dark:text-rose-200"
                            : "bg-black/5 text-zinc-600 hover:bg-black/10 hover:text-zinc-950 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                        }`}
                      >
                        <ThumbsDown className="h-3 w-3" />
                        Bad
                      </button>

                      <span className="mx-1 text-zinc-300 dark:text-zinc-700">
                        |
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
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-300"
                        title="Report this reply"
                      >
                        <Flag className="h-3 w-3" />
                        Report
                      </button>

                      <button
                        type="button"
                        onClick={() => thread && onBlockWorker(thread.id, ex.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                        title="Block this user"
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
            <div className="my-auto flex flex-col items-center text-center py-8">
              <NotAiLogo size={46} className="mb-4" />
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                What can I help you with?
              </h1>
              <p className="mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
                Fake AI, real strangers. Pick a prompt below or type your own—a
                human in the queue will answer live.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChipClick(chip.label, chip.type)}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-800 shadow-2xs transition hover:-translate-y-0.5 hover:border-black/20 hover:bg-zinc-100 dark:border-white/12 dark:bg-[#171717] dark:text-[#ececec] dark:hover:border-white/25 dark:hover:bg-[#2a2a2a] sm:text-sm"
                  >
                    {chip.type === "drawing" ? (
                      <Paintbrush className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span>{chip.label}</span>
                    <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                      {chip.type === "drawing" ? "2 cr" : "1 cr"}
                    </span>
                  </button>
                ))}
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

      {/* Out-of-credits Full-Screen Card Lock */}
      {isOutOfCredits && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/90 p-4 backdrop-blur-sm dark:bg-[#212121]/92">
          <div className="animate-fade-in-up w-full max-w-md rounded-3xl border border-black/10 bg-white p-7 text-center shadow-2xl dark:border-white/15 dark:bg-[#171717]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 dark:text-amber-400">
              <Briefcase className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-zinc-950 dark:text-white sm:text-2xl">
              You&apos;re out of credits. Time to work.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Pretend to be an AI for a few strangers to refill your balance.
              Earn 1 credit per text answer and 2 credits per drawing.
            </p>
            <button
              type="button"
              onClick={onStartWorking}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10a37f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0e906f]"
            >
              <Briefcase className="h-4 w-4" />
              Start Working
            </button>
          </div>
        </div>
      )}

      {/* Bottom Rounded Input Bar */}
      <div className="shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
        <div className="mx-auto w-full max-w-[768px]">
          {notEnoughForDrawing && (
            <div className="mb-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-200">
              Drawing requests cost 2 credits (you have 1). Switch to Text or
              earn more in Work Mode.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className={`rounded-3xl border border-black/12 bg-zinc-100 p-2 shadow-lg transition focus-within:border-black/25 dark:border-white/12 dark:bg-[#2f2f2f] dark:focus-within:border-white/25 ${
              isOutOfCredits ? "pointer-events-none opacity-40" : ""
            }`}
          >
            {/* Top row: Text / Drawing Toggle */}
            <div className="flex items-center justify-between px-2 pb-1.5">
              <div className="inline-flex rounded-full bg-zinc-200/80 p-0.5 dark:bg-[#171717]">
                <button
                  type="button"
                  onClick={() => setPromptType("text")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    promptType === "text"
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-[#2f2f2f] dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  <Paintbrush className="h-3 w-3" />
                  Drawing · 2 cr
                </button>
              </div>

              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {credits} {credits === 1 ? "credit" : "credits"} left
              </span>
            </div>

            {/* Textarea + Send */}
            <div className="flex items-end gap-2 px-2 pb-1">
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
                    : "Message NotAI (a real human will answer)..."
                }
                className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none dark:text-[#ececec] dark:placeholder:text-zinc-400 sm:text-[15px]"
              />

              <button
                type="submit"
                disabled={
                  !input.trim() ||
                  isWaitingForReply ||
                  isOutOfCredits ||
                  credits < cost
                }
                aria-label="Send prompt"
                className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:bg-[#ececec] dark:text-[#171717] dark:hover:bg-white dark:disabled:bg-zinc-600 dark:disabled:text-zinc-400"
              >
                <ArrowUp className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>
          </form>

          {/* Mandatory Safety Warning */}
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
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
            className="relative max-w-2xl w-full rounded-2xl border border-white/15 bg-[#18181b] p-3"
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
