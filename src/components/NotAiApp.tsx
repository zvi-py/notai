"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Briefcase, Coins, Menu, MessageSquare, PanelLeftOpen } from "lucide-react";
import { AskView } from "@/components/AskView";
import { NotAiLogo } from "@/components/NotAiLogo";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WorkView } from "@/components/WorkView";
import {
  INITIAL_CHAT_THREADS,
  INITIAL_USER_PROFILE,
  MOCK_CHRISTMAS_TREE_SVG,
  MOCK_DOODLE_REPLY_SVG,
  MOCK_PRACTICE_QUEUE,
  MOCK_RANDOM_WORKERS,
  MOCK_TEXT_REPLIES,
  MOCK_WORK_QUEUE,
} from "@/lib/mock-data";
import {
  ChatExchange,
  ChatThread,
  PromptType,
  ReactionType,
  UserProfile,
  WorkQueueItem,
} from "@/types/notai";

function pickMockReply(promptText: string, type: PromptType) {
  const lower = promptText.toLowerCase();
  const worker =
    MOCK_RANDOM_WORKERS[Math.floor(Math.random() * MOCK_RANDOM_WORKERS.length)];

  if (type === "drawing") {
    const isTree =
      lower.includes("christmas") || lower.includes("tree") || lower.includes("pine");
    return {
      workerDisplayName: worker,
      answerImageUrl: isTree ? MOCK_CHRISTMAS_TREE_SVG : MOCK_DOODLE_REPLY_SVG,
    };
  }

  let pool = MOCK_TEXT_REPLIES.default;
  if (lower.includes("homework") || lower.includes("explain")) {
    pool = MOCK_TEXT_REPLIES.homework;
  } else if (lower.includes("roast") || lower.includes("outfit")) {
    pool = MOCK_TEXT_REPLIES.roast;
  }

  return {
    workerDisplayName: worker,
    answerText: pool[Math.floor(Math.random() * pool.length)],
  };
}

export function NotAiApp() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "work" ? "work" : "ask";

  const [mode, setMode] = useState<"ask" | "work">(initialMode);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [workQueue, setWorkQueue] = useState<WorkQueueItem[]>(MOCK_WORK_QUEUE);
  const [practiceIndex, setPracticeIndex] = useState(0);

  // Step 1 mock testing toggles
  const [simulateNoWorkers, setSimulateNoWorkers] = useState(false);
  const [simulateEmptyQueue, setSimulateEmptyQueue] = useState(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? null;

  const isWaitingForReply = Boolean(
    activeThread?.exchanges.some(
      (ex) => ex.status === "queued" || ex.status === "claimed"
    )
  );

  // Determine current Work Mode prompt (live queue or practice fallback)
  const currentWorkPrompt: WorkQueueItem | null = (() => {
    if (!simulateEmptyQueue && workQueue.length > 0) {
      return workQueue[0];
    }
    if (profile.practiceUsedToday < 3 && practiceIndex < MOCK_PRACTICE_QUEUE.length) {
      return MOCK_PRACTICE_QUEUE[practiceIndex];
    }
    return null;
  })();

  const handleSendPrompt = (promptText: string, type: PromptType) => {
    const cost = type === "drawing" ? 2 : 1;
    if (profile.credits < cost) return;

    const exchangeId = `ex-${Date.now()}`;
    const promptId = `prompt-${Date.now()}`;
    const targetThreadId = activeThreadId ?? `thread-${Date.now()}`;

    const newExchange: ChatExchange = {
      id: exchangeId,
      promptId,
      type,
      promptText,
      status: "queued",
      reaction: null,
      reported: false,
      blockedWorker: false,
      createdAt: "Just now",
    };

    // Deduct credits immediately
    setProfile((prev) => ({
      ...prev,
      credits: Math.max(0, prev.credits - cost),
    }));

    // Insert or append thread
    setThreads((prev) => {
      const existing = prev.find((t) => t.id === targetThreadId);
      if (existing) {
        return prev.map((t) =>
          t.id === targetThreadId
            ? { ...t, exchanges: [...t.exchanges, newExchange] }
            : t
        );
      }
      const newThread: ChatThread = {
        id: targetThreadId,
        title:
          promptText.length > 36
            ? `${promptText.slice(0, 36)}…`
            : promptText,
        createdAt: "Just now",
        exchanges: [newExchange],
      };
      return [newThread, ...prev];
    });
    setActiveThreadId(targetThreadId);

    // Simulate queue -> worker claim -> reply delivery
    if (simulateNoWorkers) {
      const t1 = setTimeout(() => {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  exchanges: t.exchanges.map((ex) =>
                    ex.id === exchangeId
                      ? { ...ex, status: "refunded_no_workers" }
                      : ex
                  ),
                }
              : t
          )
        );
        setProfile((prev) => ({ ...prev, credits: prev.credits + cost }));
      }, 1500);
      timersRef.current.push(t1);
      return;
    }

    const tClaim = setTimeout(() => {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                exchanges: t.exchanges.map((ex) =>
                  ex.id === exchangeId ? { ...ex, status: "claimed" } : ex
                ),
              }
            : t
        )
      );
    }, 1200);

    const tReply = setTimeout(() => {
      const reply = pickMockReply(promptText, type);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                exchanges: t.exchanges.map((ex) =>
                  ex.id === exchangeId
                    ? {
                        ...ex,
                        status: "answered",
                        workerDisplayName: reply.workerDisplayName,
                        answerText: reply.answerText,
                        answerImageUrl: reply.answerImageUrl,
                      }
                    : ex
                ),
              }
            : t
        )
      );
    }, 3100);

    timersRef.current.push(tClaim, tReply);
  };

  const handleReact = (
    threadId: string,
    exchangeId: string,
    reaction: ReactionType
  ) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              exchanges: t.exchanges.map((ex) =>
                ex.id === exchangeId ? { ...ex, reaction } : ex
              ),
            }
          : t
      )
    );
  };

  const handleReportExchange = (
    threadId: string,
    exchangeId: string,
    reason: string,
    alsoBlock: boolean
  ) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              exchanges: t.exchanges.map((ex) =>
                ex.id === exchangeId
                  ? {
                      ...ex,
                      reported: true,
                      reportReason: reason,
                      blockedWorker: alsoBlock ? true : ex.blockedWorker,
                    }
                  : ex
              ),
            }
          : t
      )
    );
  };

  const handleBlockWorker = (threadId: string, exchangeId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              exchanges: t.exchanges.map((ex) =>
                ex.id === exchangeId ? { ...ex, blockedWorker: true } : ex
              ),
            }
          : t
      )
    );
  };

  const advanceWorkItem = useCallback((item: WorkQueueItem) => {
    if (item.isPractice) {
      setPracticeIndex((i) => i + 1);
    } else {
      setWorkQueue((prev) => prev.filter((q) => q.id !== item.id));
    }
  }, []);

  const handleSubmitWork = (item: WorkQueueItem) => {
    setProfile((prev) => ({
      ...prev,
      credits: prev.credits + item.rewardCredits,
      answersCompleted: prev.answersCompleted + 1,
      practiceUsedToday: item.isPractice
        ? prev.practiceUsedToday + 1
        : prev.practiceUsedToday,
    }));
    advanceWorkItem(item);
  };

  const handleSkipWork = useCallback(
    (item: WorkQueueItem) => {
      if (item.isPractice) {
        setPracticeIndex((i) =>
          (i + 1) % MOCK_PRACTICE_QUEUE.length
        );
      } else {
        setWorkQueue((prev) => {
          const rest = prev.filter((q) => q.id !== item.id);
          return [...rest, item];
        });
      }
    },
    []
  );

  const handleReportWorkPrompt = (item: WorkQueueItem) => {
    advanceWorkItem(item);
  };

  const handleResetMockData = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setProfile(INITIAL_USER_PROFILE);
    setThreads(INITIAL_CHAT_THREADS);
    setActiveThreadId(null);
    setWorkQueue(MOCK_WORK_QUEUE);
    setPracticeIndex(0);
    setSimulateNoWorkers(false);
    setSimulateEmptyQueue(false);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white text-zinc-900 dark:bg-[#212121] dark:text-[#ececec] transition-colors">
      {/* Collapsible Left Sidebar */}
      <Sidebar
        desktopOpen={sidebarOpen}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onToggleCollapse={() => setSidebarOpen((s) => !s)}
        mode={mode}
        onChangeMode={setMode}
        profile={profile}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => setActiveThreadId(id)}
        onNewChat={() => setActiveThreadId(null)}
        simulateNoWorkers={simulateNoWorkers}
        onToggleNoWorkers={() => setSimulateNoWorkers((v) => !v)}
        simulateEmptyQueue={simulateEmptyQueue}
        onToggleEmptyQueue={() => setSimulateEmptyQueue((v) => !v)}
        onSetZeroCredits={() => {
          setProfile((prev) => ({ ...prev, credits: 0 }));
          setMode("ask");
        }}
        onResetMockData={handleResetMockData}
      />

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-13 shrink-0 items-center justify-between border-b border-black/10 px-3 dark:border-white/[0.08] sm:px-4">
          <div className="flex items-center gap-2">
            {/* Mobile drawer button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop reopen sidebar button */}
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="hidden rounded-lg p-2 text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10 md:inline-flex"
                title="Open sidebar"
                aria-label="Open sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <div className="flex items-center gap-2">
              <NotAiLogo size={22} />
              <span className="font-semibold tracking-tight text-zinc-950 dark:text-white">
                NotAI
              </span>
              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-white/8 dark:text-zinc-300">
                {mode === "ask" ? "Ask Mode" : "Work Mode"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900 dark:border-white/10 dark:bg-[#171717] dark:text-[#ececec]">
              <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
              <span>{profile.credits}</span>
            </div>

            <button
              type="button"
              onClick={() => setMode(mode === "ask" ? "work" : "ask")}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900 transition hover:bg-zinc-200 dark:border-white/15 dark:bg-[#171717] dark:text-[#ececec] dark:hover:bg-[#2a2a2a]"
            >
              {mode === "ask" ? (
                <>
                  <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Work Mode</span>
                  <span className="sm:hidden">Work</span>
                </>
              ) : (
                <>
                  <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
                  <span className="hidden sm:inline">Ask Mode</span>
                  <span className="sm:hidden">Ask</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Active View */}
        {mode === "ask" ? (
          <AskView
            thread={activeThread}
            credits={profile.credits}
            isWaitingForReply={isWaitingForReply}
            onSendPrompt={handleSendPrompt}
            onReact={handleReact}
            onReport={handleReportExchange}
            onBlockWorker={handleBlockWorker}
            onStartWorking={() => setMode("work")}
          />
        ) : (
          <WorkView
            profile={profile}
            currentPrompt={currentWorkPrompt}
            onSubmitWork={(item) => handleSubmitWork(item)}
            onSkipWork={handleSkipWork}
            onReportPrompt={(item) => handleReportWorkPrompt(item)}
            onBackToAsk={() => setMode("ask")}
          />
        )}
      </div>
    </div>
  );
}
