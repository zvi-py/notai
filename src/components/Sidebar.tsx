"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Coins,
  FlaskConical,
  Home,
  MessageSquare,
  PanelLeftClose,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  WifiOff,
  ZapOff,
} from "lucide-react";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ChatThread, UserProfile } from "@/types/notai";
import { getJobTitle } from "@/lib/mock-data";

interface SidebarProps {
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  mode: "ask" | "work";
  onChangeMode: (mode: "ask" | "work") => void;
  profile: UserProfile;
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onNewChat: () => void;
  simulateNoWorkers: boolean;
  onToggleNoWorkers: () => void;
  simulateEmptyQueue: boolean;
  onToggleEmptyQueue: () => void;
  liveTabsOnly: boolean;
  onToggleLiveTabsOnly: () => void;
  onSetZeroCredits: () => void;
  onResetMockData: () => void;
}

export function Sidebar({
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  onToggleCollapse,
  mode,
  onChangeMode,
  profile,
  threads,
  activeThreadId,
  onSelectThread,
  onDeleteThread,
  onNewChat,
  simulateNoWorkers,
  onToggleNoWorkers,
  simulateEmptyQueue,
  onToggleEmptyQueue,
  liveTabsOnly,
  onToggleLiveTabsOnly,
  onSetZeroCredits,
  onResetMockData,
}: SidebarProps) {
  const [demoOpen, setDemoOpen] = useState(false);
  const jobInfo = getJobTitle(profile.answersCompleted);
  const creditPercent = Math.min(100, Math.round((profile.credits / 10) * 100));

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-black/[0.08] bg-[#eeece6] text-zinc-900 transition-all duration-200 dark:border-white/[0.06] dark:bg-[#171717] dark:text-[#ececec] md:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          desktopOpen
            ? "md:translate-x-0 md:w-[264px]"
            : "md:w-0 md:overflow-hidden md:border-r-0"
        }`}
      >
        {/* Top Brand + Collapse */}
        <div className="flex items-center justify-between px-3 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            <NotAiLogo size={22} />
            <span className="text-sm font-semibold tracking-tight">NotAI</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onToggleCollapse();
              onCloseMobile();
            }}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/8 dark:hover:text-white"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Navigation */}
        <div className="space-y-1 px-2.5 pb-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onChangeMode("ask");
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/[0.06]"
          >
            <Plus className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            New chat
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeMode(mode === "work" ? "ask" : "work");
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
              mode === "work"
                ? "bg-[#10a37f] text-white"
                : "text-zinc-800 hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/[0.06]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Briefcase
                className={`h-4 w-4 ${
                  mode === "work"
                    ? "text-white"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              />
              {mode === "work" ? "Ask Mode" : "Work Mode"}
            </span>
            <span
              className={`font-mono text-[10px] ${
                mode === "work"
                  ? "text-white/85"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {jobInfo.title}
            </span>
          </button>
        </div>

        {/* Quiet Credit Balance Strip */}
        <div className="mx-3 mb-3 rounded-xl border border-black/[0.07] bg-white/80 px-3 py-2.5 dark:border-white/[0.06] dark:bg-[#212121]/70">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
              Credits
            </span>
            <span
              className={`font-mono font-semibold ${
                profile.credits === 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-zinc-950 dark:text-white"
              }`}
            >
              {profile.credits}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                profile.credits === 0 ? "bg-rose-500" : "bg-[#10a37f]"
              }`}
              style={{ width: `${creditPercent}%` }}
            />
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-2.5">
          <div className="px-2 pb-1.5 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            Recent
          </div>
          {threads.length === 0 ? (
            <p className="px-2 py-3 text-xs text-zinc-500">
              No conversations yet.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {threads.map((thread) => {
                const isActive = mode === "ask" && activeThreadId === thread.id;
                return (
                  <li key={thread.id} className="group relative flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectThread(thread.id);
                        onChangeMode("ask");
                        onCloseMobile();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 pr-8 text-left text-[13px] transition ${
                        isActive
                          ? "bg-black/[0.07] font-medium text-zinc-950 dark:bg-[#262626] dark:text-white"
                          : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200"
                      }`}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      <span className="truncate flex-1">{thread.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(thread.id);
                      }}
                      aria-label={`Delete chat ${thread.title}`}
                      title="Delete chat"
                      className="absolute right-1.5 rounded-md p-1 text-zinc-400 opacity-0 transition hover:bg-black/10 hover:text-rose-500 group-hover:opacity-100 dark:hover:bg-white/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Discreet Demo Simulator Popover (toggled via flask icon) */}
        {demoOpen && (
          <div className="animate-fade-in-up mx-3 mb-2 rounded-xl border border-black/10 bg-white p-2.5 shadow-lg dark:border-white/10 dark:bg-[#212121] space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              <span>Simulate State</span>
              <button
                type="button"
                onClick={onResetMockData}
                className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onSetZeroCredits}
                className="flex items-center justify-center gap-1 rounded-lg bg-black/5 px-2 py-1.5 text-[11px] text-zinc-700 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
              >
                <ZapOff className="h-3 w-3 text-rose-500 dark:text-rose-400" />
                0 Credits
              </button>
              <button
                type="button"
                onClick={onToggleNoWorkers}
                className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] transition ${
                  simulateNoWorkers
                    ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                    : "bg-black/5 text-zinc-700 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                }`}
              >
                <WifiOff className="h-3 w-3" />
                {simulateNoWorkers ? "Offline: ON" : "No Workers"}
              </button>
            </div>
            <button
              type="button"
              onClick={onToggleEmptyQueue}
              className={`w-full rounded-lg px-2 py-1 text-[11px] transition ${
                simulateEmptyQueue
                  ? "bg-sky-500/20 text-sky-800 dark:text-sky-200"
                  : "bg-black/5 text-zinc-700 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
              }`}
            >
              {simulateEmptyQueue
                ? "Empty Queue: ON (Practice)"
                : "Simulate Empty Queue"}
            </button>
            <button
              type="button"
              onClick={onToggleLiveTabsOnly}
              className={`w-full rounded-lg px-2 py-1 text-[11px] transition ${
                liveTabsOnly
                  ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                  : "bg-black/5 text-zinc-700 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
              }`}
            >
              {liveTabsOnly
                ? "Two-Tab Mode Only: ON"
                : "Two-Tab Live Sync (Auto)"}
            </button>
          </div>
        )}

        {/* Footer: User Profile + Quiet Utility Links */}
        <div className="border-t border-black/[0.08] p-2.5 space-y-2 dark:border-white/[0.06]">
          <div className="flex items-center justify-between px-1.5 py-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-semibold text-white dark:bg-[#2f2f2f] dark:text-zinc-200">
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-zinc-950 dark:text-white">
                  {profile.displayName}
                </p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Anonymous · 18+
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDemoOpen((o) => !o)}
              title="Demo test controls"
              aria-label="Toggle demo test controls"
              className={`rounded-lg p-1.5 transition ${
                demoOpen || simulateNoWorkers || simulateEmptyQueue
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-400 hover:bg-black/5 hover:text-zinc-700 dark:hover:bg-white/8 dark:hover:text-zinc-200"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 transition hover:bg-black/5 hover:text-zinc-950 dark:hover:bg-white/6 dark:hover:text-white"
            >
              <Home className="h-3 w-3" />
              Home
            </Link>
            <Link
              href="/admin"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 transition hover:bg-black/5 hover:text-zinc-950 dark:hover:bg-white/6 dark:hover:text-white"
            >
              <Shield className="h-3 w-3" />
              Admin
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
