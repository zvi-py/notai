"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  ChevronDown,
  Coins,
  Home,
  MessageSquare,
  PanelLeftClose,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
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
  onNewChat: () => void;
  simulateNoWorkers: boolean;
  onToggleNoWorkers: () => void;
  simulateEmptyQueue: boolean;
  onToggleEmptyQueue: () => void;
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
  onNewChat,
  simulateNoWorkers,
  onToggleNoWorkers,
  simulateEmptyQueue,
  onToggleEmptyQueue,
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
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-black/10 bg-[#f7f7f8] text-zinc-900 transition-all duration-200 dark:border-white/[0.08] dark:bg-[#171717] dark:text-[#ececec] md:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          desktopOpen
            ? "md:translate-x-0 md:w-[268px]"
            : "md:w-0 md:overflow-hidden md:border-r-0"
        }`}
      >
        {/* Top Brand + Collapse */}
        <div className="flex items-center justify-between px-3 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            <NotAiLogo size={24} />
            <span className="font-semibold tracking-tight">NotAI</span>
            <span className="rounded bg-black/8 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
              Fake AI
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onToggleCollapse();
              onCloseMobile();
            }}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Actions: New Chat & Work Mode */}
        <div className="space-y-1.5 px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onChangeMode("ask");
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm font-medium shadow-2xs transition hover:bg-zinc-100 dark:border-white/10 dark:bg-[#212121] dark:hover:bg-[#2a2a2a]"
          >
            <Plus className="h-4 w-4 text-zinc-500 dark:text-zinc-300" />
            New chat
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeMode(mode === "work" ? "ask" : "work");
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              mode === "work"
                ? "bg-[#10a37f] text-white shadow-sm"
                : "border border-emerald-600/25 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:border-emerald-500/25 dark:text-emerald-300"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Briefcase className="h-4 w-4" />
              {mode === "work" ? "Back to Ask Mode" : "Work Mode"}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                mode === "work"
                  ? "bg-black/20 text-white"
                  : "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
              }`}
            >
              {jobInfo.title}
            </span>
          </button>
        </div>

        {/* Credit Balance Card */}
        <div className="mx-3 mb-3 rounded-xl border border-black/10 bg-white p-3 dark:border-white/[0.08] dark:bg-[#212121]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
              Credit Balance
            </span>
            <span
              className={`text-sm font-bold ${
                profile.credits === 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-zinc-950 dark:text-white"
              }`}
            >
              {profile.credits} {profile.credits === 1 ? "credit" : "credits"}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                profile.credits === 0 ? "bg-rose-500" : "bg-[#10a37f]"
              }`}
              style={{ width: `${creditPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            1 credit = text · 2 credits = drawing
          </p>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-2">
          <div className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Chat History
          </div>
          {threads.length === 0 ? (
            <p className="px-2 py-3 text-xs text-zinc-500">
              No chats yet. Ask a stranger something!
            </p>
          ) : (
            <ul className="space-y-0.5">
              {threads.map((thread) => {
                const isActive = mode === "ask" && activeThreadId === thread.id;
                return (
                  <li key={thread.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectThread(thread.id);
                        onChangeMode("ask");
                        onCloseMobile();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                        isActive
                          ? "bg-zinc-200/80 font-medium text-zinc-950 dark:bg-[#2f2f2f] dark:text-white"
                          : "text-zinc-700 hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
                      }`}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span className="truncate flex-1">{thread.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Collapsible Step 1 Demo Controls */}
        <div className="mx-3 my-2 rounded-xl border border-dashed border-black/15 bg-black/[0.03] dark:border-white/15 dark:bg-black/20">
          <button
            type="button"
            onClick={() => setDemoOpen((o) => !o)}
            className="flex w-full items-center justify-between px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-400" />
              Demo Controls
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                demoOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {demoOpen && (
            <div className="space-y-1.5 px-2.5 pb-2.5">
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
                      ? "border border-amber-500/40 bg-amber-500/20 text-amber-800 dark:text-amber-200"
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
                    ? "border border-sky-500/40 bg-sky-500/20 text-sky-800 dark:text-sky-200"
                    : "bg-black/5 text-zinc-700 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                }`}
              >
                {simulateEmptyQueue
                  ? "Work Queue: Empty (Practice)"
                  : "Simulate Empty Work Queue"}
              </button>
              <button
                type="button"
                onClick={onResetMockData}
                className="flex w-full items-center justify-center gap-1 rounded-lg bg-black/5 py-1 text-[11px] text-zinc-600 hover:bg-black/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Mock Data
              </button>
            </div>
          )}
        </div>

        {/* Footer: User Profile + Links */}
        <div className="border-t border-black/10 p-3 space-y-2 dark:border-white/[0.08]">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-zinc-950 dark:text-white">
                  {profile.displayName}
                </p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Anonymous · 18+ Verified
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-black/5 py-1.5 transition hover:bg-black/10 hover:text-zinc-950 dark:bg-white/5 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Home className="h-3 w-3" />
              Landing
            </Link>
            <Link
              href="/admin"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-black/5 py-1.5 transition hover:bg-black/10 hover:text-zinc-950 dark:bg-white/5 dark:hover:bg-white/10 dark:hover:text-white"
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
