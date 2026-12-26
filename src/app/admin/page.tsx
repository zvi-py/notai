"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Ban, CheckCircle2, Flag, Shield } from "lucide-react";
import { NotAiLogo } from "@/components/NotAiLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { INITIAL_MOCK_REPORTS } from "@/lib/mock-data";
import { MockReportItem } from "@/types/notai";

export default function AdminPreviewPage() {
  const [reports, setReports] = useState<MockReportItem[]>(INITIAL_MOCK_REPORTS);

  const updateStatus = (
    id: string,
    status: "hidden_banned" | "dismissed"
  ) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  return (
    <div className="min-h-dvh bg-white text-zinc-900 dark:bg-[#212121] dark:text-[#ececec] transition-colors">
      <header className="border-b border-black/10 bg-zinc-50 dark:border-white/[0.08] dark:bg-[#171717]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <NotAiLogo size={26} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-semibold text-zinc-950 dark:text-white">
                  NotAI Moderation Admin
                </h1>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                  Step 1 Mock Preview
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Review auto-hidden reports and ban repeat offenders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to App
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-zinc-50 p-3.5 text-xs text-zinc-600 dark:border-white/[0.08] dark:bg-[#171717] dark:text-zinc-300">
          <Shield className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            Live database enforcement, RLS policies, and real user bans will be
            wired in Steps 2 and 6.
          </span>
        </div>

        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border border-black/10 bg-zinc-50 p-4 space-y-3 dark:border-white/[0.08] dark:bg-[#171717] sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 font-medium text-rose-700 dark:text-rose-300">
                    <Flag className="h-3 w-3" />
                    Reported {report.targetType}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Author:{" "}
                    <strong className="text-zinc-950 dark:text-white">
                      {report.authorName}
                    </strong>
                  </span>
                  <span className="text-zinc-400 dark:text-zinc-500">
                    · {report.createdAt}
                  </span>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    report.status === "pending"
                      ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : report.status === "hidden_banned"
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {report.status === "pending"
                    ? "Auto-hidden · Pending review"
                    : report.status === "hidden_banned"
                      ? "User Banned"
                      : "Dismissed"}
                </span>
              </div>

              <div className="rounded-xl border border-black/10 bg-white p-3 text-sm text-zinc-800 dark:border-white/10 dark:bg-[#212121] dark:text-zinc-200">
                {report.contentPreview}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  Reason:{" "}
                  <span className="text-zinc-800 dark:text-zinc-200">
                    {report.reason}
                  </span>{" "}
                  (reported by {report.reporterName})
                </span>

                {report.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatus(report.id, "dismissed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-black/10 px-3 py-1.5 font-medium text-zinc-700 hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(report.id, "hidden_banned")}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Keep Hidden &amp; Ban User
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
