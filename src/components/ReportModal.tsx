"use client";

import React, { useEffect, useState } from "react";
import { Flag, X } from "lucide-react";

interface ReportModalProps {
  isOpen: boolean;
  targetLabel: string;
  onClose: () => void;
  onSubmit: (reason: string, alsoBlock: boolean) => void;
}

const REPORT_REASONS = [
  "Abusive, hateful, or harassing content",
  "Personal info / doxxing",
  "Spam, gibberish, or blank trolling",
  "NSFW / unsafe drawing or text",
];

export function ReportModal({
  isOpen,
  targetLabel,
  onClose,
  onSubmit,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [alsoBlock, setAlsoBlock] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-5 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-[#171717] dark:text-[#ececec]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-rose-500 dark:text-rose-400" />
            <h3 className="text-base font-semibold">Report {targetLabel}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close report modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Reported content is automatically hidden immediately and sent to the
          admin moderation queue.
        </p>

        <div className="mt-4 space-y-2">
          {REPORT_REASONS.map((reason) => (
            <label
              key={reason}
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition ${
                selectedReason === reason
                  ? "border-rose-500/50 bg-rose-500/10 text-zinc-950 dark:text-white"
                  : "border-black/10 bg-zinc-50 text-zinc-700 hover:border-black/20 dark:border-white/10 dark:bg-[#212121] dark:text-zinc-300 dark:hover:border-white/20"
              }`}
            >
              <input
                type="radio"
                name="report-reason"
                value={reason}
                checked={selectedReason === reason}
                onChange={() => setSelectedReason(reason)}
                className="accent-rose-500"
              />
              <span>{reason}</span>
            </label>
          ))}
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={alsoBlock}
            onChange={(e) => setAlsoBlock(e.target.checked)}
            className="h-4 w-4 rounded accent-emerald-500"
          />
          Also block this anonymous user from matching with me
        </label>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-black/10 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSubmit(selectedReason, alsoBlock)}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
          >
            Submit Report &amp; Hide
          </button>
        </div>
      </div>
    </div>
  );
}
