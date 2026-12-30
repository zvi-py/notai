"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  Coins,
  Menu,
  MessageSquare,
  PanelLeftOpen,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AskView } from "@/components/AskView";
import { NotAiLogo } from "@/components/NotAiLogo";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WorkView } from "@/components/WorkView";
import {
  answerLivePrompt,
  claimLivePrompt,
  clearLiveQueue,
  expireLivePrompt,
  getLiveQueueSnapshot,
  getServerIdentitySnapshot,
  getServerLiveQueueSnapshot,
  getTabIdentitySnapshot,
  publishPromptToLiveQueue,
  releaseLivePrompt,
  subscribeToLiveQueue,
} from "@/lib/live-bus";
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
import { filterAbusiveAndPersonalText } from "@/lib/safety";
import { playClaimSound, playCoinSound, playReplySound } from "@/lib/sound";
import {
  ChatExchange,
  ChatThread,
  PromptType,
  ReactionType,
  UserProfile,
  WorkQueueItem,
} from "@/types/notai";

const subscribeNoop = () => () => {};
const ageListeners = new Set<() => void>();

function getAgeVerifiedSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  return window.sessionStorage.getItem("notai_age_verified") === "true";
}

function getServerAgeSnapshot(): boolean {
  return true;
}

function subscribeAge(cb: () => void) {
  ageListeners.add(cb);
  return () => {
    ageListeners.delete(cb);
  };
}

function confirmAge18Plus() {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem("notai_age_verified", "true");
  }
  ageListeners.forEach((fn) => fn());
}

function pickMockReply(promptText: string, type: PromptType) {
  const lower = promptText.toLowerCase();
  const worker =
    MOCK_RANDOM_WORKERS[Math.floor(Math.random() * MOCK_RANDOM_WORKERS.length)];

  if (type === "drawing") {
    const isTree =
      lower.includes("christmas") ||
      lower.includes("tree") ||
      lower.includes("pine");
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
  const [muted, setMuted] = useState(false);

  const ageVerified = useSyncExternalStore(
    subscribeAge,
    getAgeVerifiedSnapshot,
    getServerAgeSnapshot
  );

  const tabIdentity = useSyncExternalStore(
    subscribeNoop,
    getTabIdentitySnapshot,
    getServerIdentitySnapshot
  );

  const liveQueue = useSyncExternalStore(
    subscribeToLiveQueue,
    getLiveQueueSnapshot,
    getServerLiveQueueSnapshot
  );

  const [profileState, setProfileState] = useState<UserProfile>(
    INITIAL_USER_PROFILE
  );
  const profile: UserProfile = useMemo(
    () => ({
      ...profileState,
      id: tabIdentity.id,
      displayName: tabIdentity.displayName,
    }),
    [profileState, tabIdentity]
  );

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [workQueue, setWorkQueue] = useState<WorkQueueItem[]>(MOCK_WORK_QUEUE);
  const [skippedLiveIds, setSkippedLiveIds] = useState<string[]>([]);
  const [practiceIndex, setPracticeIndex] = useState(0);

  // Demo controls
  const [simulateNoWorkers, setSimulateNoWorkers] = useState(false);
  const [simulateEmptyQueue, setSimulateEmptyQueue] = useState(false);
  const [liveTabsOnly, setLiveTabsOnly] = useState(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const prevStatusesRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Merge live cross-tab prompt states into threads cleanly
  const syncedThreads: ChatThread[] = useMemo(() => {
    if (liveQueue.length === 0) return threads;
    const byId = new Map(liveQueue.map((item) => [item.id, item]));
    return threads.map((thread) => ({
      ...thread,
      exchanges: thread.exchanges.map((ex) => {
        const live = byId.get(ex.promptId);
        if (!live) return ex;
        if (
          ex.status === "refunded_no_workers" ||
          ex.status === "refunded_timeout"
        ) {
          return ex;
        }
        if (live.status === "claimed") {
          return {
            ...ex,
            status: "claimed",
            workerDisplayName: live.claimedByName,
          };
        }
        if (live.status === "answered") {
          return {
            ...ex,
            status: "answered",
            workerDisplayName: live.claimedByName ?? "AnonymousHuman",
            answerText: live.answerText,
            answerImageUrl: live.answerImageUrl,
          };
        }
        if (live.status === "expired") {
          return { ...ex, status: "refunded_timeout" };
        }
        return ex;
      }),
    }));
  }, [threads, liveQueue]);

  // Play subtle audio chime when an active prompt gets claimed or answered
  useEffect(() => {
    for (const thread of syncedThreads) {
      for (const ex of thread.exchanges) {
        const prev = prevStatusesRef.current.get(ex.id);
        if (prev && prev !== ex.status) {
          if (ex.status === "claimed") {
            playClaimSound(muted);
          } else if (ex.status === "answered") {
            playReplySound(muted);
          }
        }
        prevStatusesRef.current.set(ex.id, ex.status);
      }
    }
  }, [syncedThreads, muted]);

  const activeThread =
    syncedThreads.find((t) => t.id === activeThreadId) ?? null;

  const isWaitingForReply = Boolean(
    activeThread?.exchanges.some(
      (ex) => ex.status === "queued" || ex.status === "claimed"
    )
  );

  // Live prompt from another browser tab takes priority in Work Mode
  const liveWorkPrompt: WorkQueueItem | null = useMemo(() => {
    const match = liveQueue.find(
      (item) =>
        item.askerId !== tabIdentity.id &&
        !skippedLiveIds.includes(item.id) &&
        (item.status === "queued" ||
          (item.status === "claimed" && item.claimedById === tabIdentity.id))
    );
    if (!match) return null;
    return {
      id: match.id,
      askerDisplayName: match.askerDisplayName,
      type: match.type,
      content: match.content,
      isPractice: false,
      isLivePeer: true,
      rewardCredits: match.type === "drawing" ? 2 : 1,
    };
  }, [liveQueue, tabIdentity.id, skippedLiveIds]);

  const currentWorkPrompt: WorkQueueItem | null = (() => {
    if (liveWorkPrompt) return liveWorkPrompt;
    if (!simulateEmptyQueue && workQueue.length > 0) {
      return workQueue[0];
    }
    if (
      profile.practiceUsedToday < 3 &&
      practiceIndex < MOCK_PRACTICE_QUEUE.length
    ) {
      return MOCK_PRACTICE_QUEUE[practiceIndex];
    }
    return null;
  })();

  // Claim a live peer prompt automatically when viewing it in Work Mode
  useEffect(() => {
    if (mode !== "work" || !liveWorkPrompt) return;
    const raw = getLiveQueueSnapshot().find((r) => r.id === liveWorkPrompt.id);
    if (raw && raw.status === "queued") {
      claimLivePrompt(
        liveWorkPrompt.id,
        tabIdentity.id,
        tabIdentity.displayName
      );
      playClaimSound(muted);
    }
  }, [mode, liveWorkPrompt, tabIdentity.id, tabIdentity.displayName, muted]);

  const handleSendPrompt = (rawText: string, type: PromptType) => {
    const cost = type === "drawing" ? 2 : 1;
    if (profile.credits < cost) return;

    const { cleaned: promptText } = filterAbusiveAndPersonalText(rawText);
    const exchangeId = `ex-${Date.now()}`;
    const promptId = `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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

    prevStatusesRef.current.set(exchangeId, "queued");

    setProfileState((prev) => ({
      ...prev,
      credits: Math.max(0, prev.credits - cost),
    }));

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
        setProfileState((prev) => ({ ...prev, credits: prev.credits + cost }));
      }, 1500);
      timersRef.current.push(t1);
      return;
    }

    // Publish to cross-tab live queue
    publishPromptToLiveQueue({
      id: promptId,
      askerId: tabIdentity.id,
      askerDisplayName: tabIdentity.displayName,
      type,
      content: promptText,
      status: "queued",
      createdAt: Date.now(),
    });

    // Solo fallback after 4.5s if no peer tab claimed it
    if (!liveTabsOnly) {
      const tFallback = setTimeout(() => {
        const current = getLiveQueueSnapshot().find((r) => r.id === promptId);
        if (!current || current.status !== "queued") return;

        const reply = pickMockReply(promptText, type);
        claimLivePrompt(promptId, "demo-bot", reply.workerDisplayName);

        const tAnswer = setTimeout(() => {
          const latest = getLiveQueueSnapshot().find((r) => r.id === promptId);
          if (!latest || latest.claimedById !== "demo-bot") return;
          answerLivePrompt(promptId, "demo-bot", reply.workerDisplayName, {
            text: reply.answerText,
            imageUrl: reply.answerImageUrl,
          });
        }, 1800);
        timersRef.current.push(tAnswer);
      }, 4500);
      timersRef.current.push(tFallback);
    }

    // 3-minute auto-timeout refund
    const tTimeout = setTimeout(() => {
      const current = getLiveQueueSnapshot().find((r) => r.id === promptId);
      if (current && current.status !== "answered") {
        expireLivePrompt(promptId);
        setProfileState((prev) => ({ ...prev, credits: prev.credits + cost }));
      }
    }, 180000);
    timersRef.current.push(tTimeout);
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

  const handleDeleteThread = (threadId: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }
  };

  const advanceWorkItem = useCallback((item: WorkQueueItem) => {
    if (item.isLivePeer) return;
    if (item.isPractice) {
      setPracticeIndex((i) => i + 1);
    } else {
      setWorkQueue((prev) => prev.filter((q) => q.id !== item.id));
    }
  }, []);

  const handleSubmitWork = (
    item: WorkQueueItem,
    payload: { text?: string; imageUrl?: string }
  ) => {
    const safePayload = {
      ...payload,
      text: payload.text
        ? filterAbusiveAndPersonalText(payload.text).cleaned
        : undefined,
    };

    if (item.isLivePeer) {
      answerLivePrompt(
        item.id,
        tabIdentity.id,
        tabIdentity.displayName,
        safePayload
      );
    }

    playCoinSound(muted);

    setProfileState((prev) => ({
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
      if (item.isLivePeer) {
        releaseLivePrompt(item.id, tabIdentity.id);
        setSkippedLiveIds((prev) => [...prev, item.id]);
        return;
      }
      if (item.isPractice) {
        setPracticeIndex((i) => (i + 1) % MOCK_PRACTICE_QUEUE.length);
      } else {
        setWorkQueue((prev) => {
          const rest = prev.filter((q) => q.id !== item.id);
          return [...rest, item];
        });
      }
    },
    [tabIdentity.id]
  );

  const handleReportWorkPrompt = (item: WorkQueueItem) => {
    if (item.isLivePeer) {
      expireLivePrompt(item.id);
      setSkippedLiveIds((prev) => [...prev, item.id]);
      return;
    }
    advanceWorkItem(item);
  };

  const handleResetMockData = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    clearLiveQueue();
    setProfileState(INITIAL_USER_PROFILE);
    setThreads(INITIAL_CHAT_THREADS);
    setActiveThreadId(null);
    setWorkQueue(MOCK_WORK_QUEUE);
    setSkippedLiveIds([]);
    setPracticeIndex(0);
    setSimulateNoWorkers(false);
    setSimulateEmptyQueue(false);
    setLiveTabsOnly(false);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f7f6f2] text-zinc-900 dark:bg-[#212121] dark:text-[#ececec] transition-colors">
      {/* Collapsible Left Sidebar */}
      <Sidebar
        desktopOpen={sidebarOpen}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onToggleCollapse={() => setSidebarOpen((s) => !s)}
        mode={mode}
        onChangeMode={setMode}
        profile={profile}
        threads={syncedThreads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => setActiveThreadId(id)}
        onDeleteThread={handleDeleteThread}
        onNewChat={() => setActiveThreadId(null)}
        simulateNoWorkers={simulateNoWorkers}
        onToggleNoWorkers={() => setSimulateNoWorkers((v) => !v)}
        simulateEmptyQueue={simulateEmptyQueue}
        onToggleEmptyQueue={() => setSimulateEmptyQueue((v) => !v)}
        liveTabsOnly={liveTabsOnly}
        onToggleLiveTabsOnly={() => setLiveTabsOnly((v) => !v)}
        onSetZeroCredits={() => {
          setProfileState((prev) => ({ ...prev, credits: 0 }));
          setMode("ask");
        }}
        onResetMockData={handleResetMockData}
      />

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-13 shrink-0 items-center justify-between border-b border-black/[0.06] px-3 dark:border-white/[0.06] sm:px-4">
          <div className="flex items-center gap-2">
            {/* Mobile drawer button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/8 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop reopen sidebar button */}
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="hidden rounded-lg p-2 text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/8 md:inline-flex"
                title="Open sidebar"
                aria-label="Open sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <div className="flex items-center gap-2">
              <NotAiLogo size={20} />
              <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-white">
                NotAI
              </span>
              <span className="text-xs text-zinc-400">
                · {mode === "ask" ? "Ask Mode" : "Work Mode"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? "Unmute sound effects" : "Mute sound effects"}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="rounded-full border border-black/10 bg-white/80 p-1.5 text-zinc-600 transition hover:bg-white dark:border-white/15 dark:bg-[#171717] dark:text-zinc-300 dark:hover:bg-[#2a2a2a]"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </button>
            <ThemeToggle compact />
            <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-2.5 py-1 font-mono text-xs font-medium text-zinc-900 dark:border-white/10 dark:bg-[#171717] dark:text-[#ececec]">
              <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
              <span>{profile.credits}</span>
            </div>

            <button
              type="button"
              onClick={() => setMode(mode === "ask" ? "work" : "ask")}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-medium text-zinc-900 transition hover:bg-white dark:border-white/10 dark:bg-[#171717] dark:text-[#ececec] dark:hover:bg-[#262626]"
            >
              {mode === "ask" ? (
                <>
                  <Briefcase className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Work Mode</span>
                  <span className="sm:hidden">Work</span>
                </>
              ) : (
                <>
                  <MessageSquare className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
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
            ageVerified={ageVerified}
            onConfirmAge={confirmAge18Plus}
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
            onSubmitWork={handleSubmitWork}
            onSkipWork={handleSkipWork}
            onReportPrompt={handleReportWorkPrompt}
            onBackToAsk={() => setMode("ask")}
          />
        )}
      </div>
    </div>
  );
}
