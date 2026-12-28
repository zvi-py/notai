"use client";

import React, { useEffect, useState } from "react";
import { Laugh, Paintbrush, RotateCcw, ThumbsDown, ThumbsUp, Type } from "lucide-react";
import { NotAiLogo } from "@/components/NotAiLogo";

type ScenarioId = "tree" | "homework" | "outfit";

interface ScenarioMeta {
  id: ScenarioId;
  chip: string;
  type: "drawing" | "text";
  prompt: string;
  worker: string;
  cost: string;
  steps?: string[];
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: "tree",
    chip: "Christmas tree",
    type: "drawing",
    prompt: "Draw me a Christmas tree",
    worker: "CrispyWaffle17",
    cost: "2 credits",
  },
  {
    id: "homework",
    chip: "Homework",
    type: "text",
    prompt: "Explain my homework badly: how does photosynthesis work?",
    worker: "AnxiousPigeon09",
    cost: "1 credit",
    steps: [
      "Plants basically just sit outside all day sunbathing and drinking dirt juice until they coug",
      "Plants basically just sit outside all day sunbathing and drinking dirt juice until they ",
      "Plants basically just sit outside all day sunbathing and drinking dirt juice until they cough up oxygen so we don't pass out. Think of leaves as tiny solar-powered salad kitchens.",
    ],
  },
  {
    id: "outfit",
    chip: "Outfit roast",
    type: "text",
    prompt: "Roast my outfit idea: neon green Crocs with a velvet tuxedo jacket.",
    worker: "SpicyPenguin99",
    cost: "1 credit",
    steps: [
      "You look like you're attending a royal wedding at 6 PM and power-washing a drivway",
      "You look like you're attending a royal wedding at 6 PM and power-washing a driv",
      "You look like you're attending a royal wedding at 6 PM and power-washing a driveway at 6:15. Keep the Crocs in sport mode so you can outrun the fashion police.",
    ],
  },
];

function AnimatedChristmasTree() {
  return (
    <svg
      viewBox="0 0 360 270"
      className="w-full max-w-[300px] rounded-xl border border-white/10 bg-[#141416]"
      aria-label="Animated hand-drawn Christmas tree"
    >
      {/* Crooked star */}
      <path
        d="M180 24 L187 42 L206 43 L191 54 L196 72 L180 61 L164 72 L169 54 L154 43 L173 42 Z"
        fill="rgba(250, 204, 21, 0.2)"
        stroke="#facc15"
        strokeWidth="2.5"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 180,
            "--draw-duration": "0.5s",
            "--draw-delay": "0.05s",
          } as React.CSSProperties
        }
      />

      {/* Top tier */}
      <path
        d="M180 66 C160 95, 136 116, 122 128 C148 124, 212 126, 236 129 C218 112, 198 92, 180 66 Z"
        fill="rgba(22, 163, 74, 0.25)"
        stroke="#4ade80"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 340,
            "--draw-duration": "0.55s",
            "--draw-delay": "0.35s",
          } as React.CSSProperties
        }
      />

      {/* Middle tier */}
      <path
        d="M178 106 C148 140, 118 162, 98 176 C142 172, 218 172, 260 177 C238 156, 206 133, 178 106 Z"
        fill="rgba(21, 128, 61, 0.25)"
        stroke="#4ade80"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 440,
            "--draw-duration": "0.6s",
            "--draw-delay": "0.7s",
          } as React.CSSProperties
        }
      />

      {/* Bottom tier */}
      <path
        d="M180 148 C140 186, 96 210, 78 224 C136 219, 224 218, 282 223 C255 200, 215 176, 180 148 Z"
        fill="rgba(22, 101, 52, 0.28)"
        stroke="#4ade80"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 540,
            "--draw-duration": "0.65s",
            "--draw-delay": "1.05s",
          } as React.CSSProperties
        }
      />

      {/* Trunk */}
      <path
        d="M164 222 L166 250 L196 249 L194 222"
        fill="rgba(146, 64, 14, 0.35)"
        stroke="#d97706"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 160,
            "--draw-duration": "0.4s",
            "--draw-delay": "1.45s",
          } as React.CSSProperties
        }
      />

      {/* Ornaments popping in */}
      {[
        { cx: 164, cy: 110, r: 5.5, fill: "#ef4444", delay: "1.55s" },
        { cx: 198, cy: 116, r: 5, fill: "#38bdf8", delay: "1.65s" },
        { cx: 145, cy: 158, r: 6, fill: "#f59e0b", delay: "1.75s" },
        { cx: 206, cy: 154, r: 5.5, fill: "#ec4899", delay: "1.82s" },
        { cx: 176, cy: 188, r: 6.5, fill: "#ef4444", delay: "1.9s" },
        { cx: 132, cy: 204, r: 5.5, fill: "#a855f7", delay: "1.96s" },
        { cx: 232, cy: 203, r: 6, fill: "#38bdf8", delay: "2.02s" },
      ].map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill={dot.fill}
          className="animate-pop-spring"
          style={{ animationDelay: dot.delay }}
        />
      ))}

      <text
        x="232"
        y="54"
        fill="#a1a1aa"
        fontFamily="Comic Sans MS, cursive, sans-serif"
        fontSize="13"
        transform="rotate(8 232 54)"
        className="animate-fade-in-up"
        style={{ animationDelay: "2.15s" }}
      >
        nailed it
      </text>
    </svg>
  );
}

export function LandingPreview() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("tree");
  const [runKey, setRunKey] = useState(0);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const selectScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setRunKey((k) => k + 1);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#171717] text-[#ececec] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.65)] dark:border-white/[0.08]">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#141414] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <NotAiLogo size={20} />
          <span className="text-xs font-medium tracking-tight text-zinc-200">
            NotAI
          </span>
          <span className="font-mono text-[10px] text-zinc-500">
            /live-queue
          </span>
        </div>

        <div className="flex items-center gap-1">
          {SCENARIOS.map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition duration-200 ${
                  active
                    ? "bg-[#2a2a2a] text-white shadow-xs"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                }`}
              >
                {item.type === "drawing" ? (
                  <Paintbrush className="h-3 w-3 text-amber-400" />
                ) : (
                  <Type className="h-3 w-3 text-zinc-400" />
                )}
                {item.chip}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setRunKey((k) => k + 1)}
            title="Replay animation"
            aria-label="Replay animation"
            className="ml-1 rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Keyed Chat Stage resets cleanly on scenario switch or replay */}
      <LandingPreviewStage
        key={`${scenarioId}-${runKey}`}
        scenario={scenario}
      />
    </div>
  );
}

function LandingPreviewStage({ scenario }: { scenario: ScenarioMeta }) {
  const [phase, setPhase] = useState<"thinking" | "working" | "done">("thinking");
  const [typedText, setTypedText] = useState("");
  const [reaction, setReaction] = useState<"funny" | "great" | "bad" | null>(
    scenario.id === "tree" ? "funny" : "great"
  );

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(setTimeout(() => setPhase("working"), 650));

    if (scenario.type === "drawing") {
      timers.push(setTimeout(() => setPhase("done"), 2900));
    } else if (scenario.steps) {
      const [firstDraft, afterBackspace, finalDraft] = scenario.steps;

      const typeNext = (
        target: string,
        fromIndex: number,
        speed: number,
        onComplete: () => void
      ) => {
        let i = fromIndex;
        const step = () => {
          i += 1;
          setTypedText(target.slice(0, i));
          if (i < target.length) {
            timers.push(
              setTimeout(step, speed + Math.floor(Math.random() * 14))
            );
          } else {
            onComplete();
          }
        };
        timers.push(setTimeout(step, speed));
      };

      const backspaceTo = (
        fromStr: string,
        toStr: string,
        onComplete: () => void
      ) => {
        let len = fromStr.length;
        const step = () => {
          len -= 1;
          setTypedText(fromStr.slice(0, len));
          if (len > toStr.length) {
            timers.push(setTimeout(step, 38));
          } else {
            onComplete();
          }
        };
        timers.push(setTimeout(step, 180));
      };

      timers.push(
        setTimeout(() => {
          typeNext(firstDraft, 0, 18, () => {
            backspaceTo(firstDraft, afterBackspace, () => {
              typeNext(finalDraft, afterBackspace.length, 16, () => {
                setPhase("done");
              });
            });
          });
        }, 850)
      );
    }

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [scenario]);

  return (
    <div className="flex min-h-[340px] flex-col justify-between bg-[#212121] p-5 sm:p-7">
      <div className="space-y-6">
        {/* Right-aligned User Bubble */}
        <div className="animate-fade-in-up flex justify-end">
          <div className="max-w-[82%] space-y-1">
            <div className="rounded-3xl rounded-br-md bg-[#2f2f2f] px-4 py-2.5 text-sm leading-relaxed text-[#ececec]">
              {scenario.prompt}
            </div>
            <p className="pr-1 text-right font-mono text-[10px] text-zinc-500">
              {scenario.cost}
            </p>
          </div>
        </div>

        {/* Left-aligned Fake AI (Human) Reply */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">
            <NotAiLogo size={24} />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            {/* Live Queue Status */}
            {phase === "thinking" && (
              <div className="flex items-center gap-2.5 py-1 text-sm text-zinc-300">
                <span className="h-2.5 w-2.5 animate-breathe-dot rounded-full bg-[#ececec]" />
                <span>Thinking…</span>
              </div>
            )}

            {phase === "working" && (
              <div className="flex items-center gap-2.5 py-0.5 text-xs font-medium text-emerald-400">
                {scenario.type === "drawing" ? (
                  <>
                    <Paintbrush className="h-3.5 w-3.5 animate-nib-sketch" />
                    <span>A human is drawing…</span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-400" />
                      <span
                        className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-400"
                        style={{ animationDelay: "0.15s" }}
                      />
                      <span
                        className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-400"
                        style={{ animationDelay: "0.3s" }}
                      />
                    </span>
                    <span>A human is typing…</span>
                  </>
                )}
              </div>
            )}

            {/* Drawing Canvas Replay */}
            {scenario.type === "drawing" && phase !== "thinking" && (
              <div className="pt-0.5">
                <AnimatedChristmasTree />
              </div>
            )}

            {/* Live Human-Typed Text */}
            {scenario.type === "text" && typedText && (
              <p className="text-[15px] leading-relaxed text-[#ececec]">
                {typedText}
                {phase !== "done" && (
                  <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[#ececec]" />
                )}
              </p>
            )}

            {/* Attribution & Interactive Reactions once delivered */}
            {phase === "done" && (
              <div className="animate-fade-in-up flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-zinc-400">
                <span className="mr-2 font-mono text-zinc-500">
                  answered by {scenario.worker}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setReaction((r) => (r === "funny" ? null : "funny"))
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                    reaction === "funny"
                      ? "bg-white/12 text-white"
                      : "text-zinc-400 hover:bg-white/6 hover:text-zinc-200"
                  }`}
                >
                  <Laugh className="h-3 w-3" />
                  Funny
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReaction((r) => (r === "great" ? null : "great"))
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                    reaction === "great"
                      ? "bg-white/12 text-white"
                      : "text-zinc-400 hover:bg-white/6 hover:text-zinc-200"
                  }`}
                >
                  <ThumbsUp className="h-3 w-3" />
                  Great
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReaction((r) => (r === "bad" ? null : "bad"))
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                    reaction === "bad"
                      ? "bg-white/12 text-white"
                      : "text-zinc-400 hover:bg-white/6 hover:text-zinc-200"
                  }`}
                >
                  <ThumbsDown className="h-3 w-3" />
                  Bad
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quiet ChatGPT-like Composer Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
        <span>Real strangers can read this. Don&apos;t share personal info</span>
        <span className="hidden font-mono text-zinc-400 sm:inline">
          {phase === "done" ? "delivered" : "live simulation"}
        </span>
      </div>
    </div>
  );
}
