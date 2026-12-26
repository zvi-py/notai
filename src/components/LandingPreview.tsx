"use client";

import React, { useEffect, useState } from "react";
import { Paintbrush, Sparkles, Type } from "lucide-react";
import { NotAiLogo } from "@/components/NotAiLogo";
import { MOCK_CHRISTMAS_TREE_SVG } from "@/lib/mock-data";

type DemoTab = "drawing" | "text";

export function LandingPreview() {
  const [tab, setTab] = useState<DemoTab>("drawing");
  const [stage, setStage] = useState<"thinking" | "claiming" | "done">("done");

  useEffect(() => {
    const t1 = setTimeout(() => setStage("claiming"), 650);
    const t2 = setTimeout(() => setStage("done"), 1500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [tab]);

  const switchTab = (next: DemoTab) => {
    if (next === tab) return;
    setStage("thinking");
    setTab(next);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#171717] text-[#ececec] shadow-2xl shadow-black/40 dark:border-white/[0.08]">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#141414] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <NotAiLogo size={18} />
          <span className="font-medium text-zinc-200">NotAI Live Queue</span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-white/5 p-0.5">
          <button
            type="button"
            onClick={() => switchTab("drawing")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
              tab === "drawing"
                ? "bg-[#2f2f2f] text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Paintbrush className="h-3 w-3 text-amber-400" />
            Draw
          </button>
          <button
            type="button"
            onClick={() => switchTab("text")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
              tab === "text"
                ? "bg-[#2f2f2f] text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Type className="h-3 w-3 text-sky-400" />
            Text
          </button>
        </div>
      </div>

      {/* Chat Content */}
      <div className="space-y-4 p-4 sm:p-5 min-h-[320px] flex flex-col justify-between bg-[#212121]/60">
        <div className="space-y-4">
          {/* User Prompt Bubble */}
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#2f2f2f] px-3.5 py-2.5 text-sm text-[#ececec] shadow-xs">
              {tab === "drawing"
                ? "Draw me a Christmas tree"
                : "Explain my homework badly"}
            </div>
          </div>

          {/* Human AI Reply Area */}
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 shrink-0">
              <NotAiLogo size={22} />
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              {stage === "thinking" && (
                <div className="flex items-center gap-2 py-1 text-xs text-zinc-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#ececec]" />
                  <span>Thinking…</span>
                </div>
              )}

              {stage === "claiming" && (
                <div className="flex items-center gap-2 py-1 text-xs text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  <span>
                    {tab === "drawing"
                      ? "A human is drawing…"
                      : "A human is typing…"}
                  </span>
                </div>
              )}

              {stage === "done" && tab === "drawing" && (
                <div className="animate-fade-in-up space-y-2">
                  <img
                    src={MOCK_CHRISTMAS_TREE_SVG}
                    alt="Hand-drawn Christmas tree by a human pretending to be AI"
                    className="w-full max-w-[250px] rounded-xl border border-white/10 bg-[#18181b]"
                  />
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Drawn by CrispyWaffle17 · human</span>
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-200">
                      😂 Funny
                    </span>
                  </div>
                </div>
              )}

              {stage === "done" && tab === "text" && (
                <div className="animate-fade-in-up space-y-2">
                  <p className="text-sm leading-relaxed text-[#ececec]">
                    Plants basically just sit outside all day sunbathing and
                    drinking dirt juice until they cough up oxygen so we
                    don&apos;t pass out. Think of leaves as tiny solar-powered
                    salad kitchens.
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Written by AnxiousPigeon09 · human</span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
                      👍 Great
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Click Draw / Text to preview queue
          </span>
          <span className="inline-flex items-center gap-1 text-zinc-500">
            <Sparkles className="h-3 w-3" />
            0% GPU used
          </span>
        </div>
      </div>
    </div>
  );
}
