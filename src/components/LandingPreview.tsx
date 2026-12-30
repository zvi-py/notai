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
  note: string;
  steps?: string[];
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: "tree",
    chip: "Christmas tree",
    type: "drawing",
    prompt: "Draw me a Christmas tree",
    worker: "CrispyWaffle17",
    note: "drawn with a laptop trackpad, sorry",
  },
  {
    id: "homework",
    chip: "Homework",
    type: "text",
    prompt: "Explain my homework badly: how does photosynthesis work?",
    worker: "AnxiousPigeon09",
    note: "failed bio twice, hope this helps",
    steps: [
      "Plants basically sit outside all day sunbathing and drinking dirt juice until they coug",
      "Plants basically sit outside all day sunbathing and drinking dirt juice until they ",
      "Plants basically sit outside all day sunbathing and drinking dirt juice until they cough up oxygen so we don't pass out. Think of leaves as tiny solar-powered salad kitchens.",
    ],
  },
  {
    id: "outfit",
    chip: "Outfit roast",
    type: "text",
    prompt: "Roast my outfit idea: neon green Crocs with a velvet tuxedo jacket.",
    worker: "SpicyPenguin99",
    note: "judging you from my couch",
    steps: [
      "You look like you're attending a royal wedding at 6 PM and power-washing a drivway",
      "You look like you're attending a royal wedding at 6 PM and power-washing a driv",
      "You look like you're attending a royal wedding at 6 PM and power-washing a driveway at 6:15. Keep the Crocs in sport mode so you can outrun the fashion police.",
    ],
  },
];

function SketchbookChristmasTree() {
  return (
    <svg
      viewBox="0 0 360 275"
      className="w-full max-w-[300px] rounded-2xl border border-black/10 bg-[#19191c] shadow-md dark:border-white/10"
      aria-label="Hand-sketched Christmas tree by a real person"
    >
      {/* Subtle sketchbook paper dots */}
      <pattern
        id="sketchDots"
        width="18"
        height="18"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="2" cy="2" r="0.8" fill="rgba(255,255,255,0.06)" />
      </pattern>
      <rect width="360" height="275" fill="url(#sketchDots)" />

      {/* Crooked hand-drawn star */}
      <path
        d="M178 24 L184 41 L202 42 L188 53 L193 70 L177 59 L161 70 L166 53 L152 42 L171 41 Z"
        fill="rgba(250, 204, 21, 0.25)"
        stroke="#fde047"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 190,
            "--draw-duration": "0.5s",
            "--draw-delay": "0.05s",
          } as React.CSSProperties
        }
      />

      {/* Top wobbly bough */}
      <path
        d="M179 65 C163 90, 140 112, 123 125 C146 121, 165 127, 184 123 C203 119, 219 127, 234 127 C215 109, 196 89, 179 65 Z"
        fill="rgba(34, 197, 94, 0.22)"
        stroke="#4ade80"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 360,
            "--draw-duration": "0.55s",
            "--draw-delay": "0.35s",
          } as React.CSSProperties
        }
      />

      {/* Middle wobbly bough */}
      <path
        d="M177 104 C150 137, 118 159, 98 173 C128 168, 152 175, 182 171 C212 167, 236 177, 261 175 C235 153, 205 130, 177 104 Z"
        fill="rgba(22, 163, 74, 0.24)"
        stroke="#4ade80"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 460,
            "--draw-duration": "0.6s",
            "--draw-delay": "0.7s",
          } as React.CSSProperties
        }
      />

      {/* Bottom wobbly bough */}
      <path
        d="M179 146 C142 183, 100 206, 78 221 C116 215, 148 223, 181 219 C218 214, 249 224, 282 221 C254 198, 214 173, 179 146 Z"
        fill="rgba(21, 128, 61, 0.28)"
        stroke="#4ade80"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-line"
        style={
          {
            "--dash-length": 560,
            "--draw-duration": "0.65s",
            "--draw-delay": "1.05s",
          } as React.CSSProperties
        }
      />

      {/* Trunk + tiny gift box */}
      <path
        d="M164 220 L166 250 L195 249 L193 220"
        fill="rgba(180, 83, 9, 0.35)"
        stroke="#f59e0b"
        strokeWidth="2.6"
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
      <rect
        x="212"
        y="229"
        width="26"
        height="21"
        rx="3"
        fill="rgba(239, 68, 68, 0.3)"
        stroke="#f87171"
        strokeWidth="2.2"
        className="animate-pop-spring"
        style={{ animationDelay: "1.6s" }}
      />
      <path
        d="M225 229 V250 M212 239 H238"
        stroke="#fde047"
        strokeWidth="2"
        className="animate-pop-spring"
        style={{ animationDelay: "1.7s" }}
      />

      {/* Tinsel garland */}
      <path
        d="M138 148 Q180 165 220 144 M114 195 Q178 214 246 191"
        fill="none"
        stroke="rgba(253, 224, 71, 0.55)"
        strokeWidth="2"
        strokeDasharray="4 4"
        className="animate-fade-in-up"
        style={{ animationDelay: "1.75s" }}
      />

      {/* Ornaments */}
      {[
        { cx: 162, cy: 108, r: 5.5, fill: "#ef4444", delay: "1.55s" },
        { cx: 196, cy: 114, r: 5, fill: "#38bdf8", delay: "1.65s" },
        { cx: 145, cy: 156, r: 6, fill: "#f59e0b", delay: "1.75s" },
        { cx: 206, cy: 154, r: 5.5, fill: "#ec4899", delay: "1.82s" },
        { cx: 176, cy: 186, r: 6.5, fill: "#ef4444", delay: "1.9s" },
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

      {/* Handwritten margin doodle note */}
      <text
        x="228"
        y="52"
        fill="#d4d4d8"
        fontFamily="Comic Sans MS, cursive, sans-serif"
        fontSize="13"
        transform="rotate(7 228 52)"
        className="animate-fade-in-up"
        style={{ animationDelay: "2.15s" }}
      >
        nailed it :)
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
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-white text-zinc-900 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.18)] dark:border-white/[0.09] dark:bg-[#171717] dark:text-[#ececec] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.7)]">
      {/* Friendly Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.07] bg-zinc-50/80 px-4 py-3 dark:border-white/[0.07] dark:bg-[#1a1a1a] sm:px-5">
        <div className="flex items-center gap-2.5">
          <NotAiLogo size={22} />
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight">
              NotAI Chat
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              real human online
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {SCENARIOS.map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition duration-200 ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-[#2f2f2f] dark:text-white"
                    : "text-zinc-600 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/6 dark:hover:text-zinc-200"
                }`}
              >
                {item.type === "drawing" ? (
                  <Paintbrush className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                ) : (
                  <Type className="h-3 w-3 opacity-70" />
                )}
                {item.chip}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setRunKey((k) => k + 1)}
            title="Replay"
            aria-label="Replay conversation"
            className="ml-1 rounded-full p-1.5 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Keyed Conversation Stage */}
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
  const [burstEmoji, setBurstEmoji] = useState<{
    key: number;
    emoji: string;
  } | null>(null);

  const triggerReaction = (
    type: "funny" | "great" | "bad",
    emoji: string
  ) => {
    const next = reaction === type ? null : type;
    setReaction(next);
    if (next) {
      setBurstEmoji({ key: Date.now(), emoji });
    }
  };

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
            timers.push(setTimeout(step, 36));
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
    <div className="flex min-h-[340px] flex-col justify-between bg-[#fcfbf8] p-5 dark:bg-[#212121] sm:p-7">
      <div className="space-y-6">
        {/* Right-aligned User Bubble */}
        <div className="animate-fade-in-up flex justify-end">
          <div className="max-w-[82%] rounded-3xl rounded-br-md bg-[#eae8e1] px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-[#2f2f2f] dark:text-[#ececec]">
            {scenario.prompt}
          </div>
        </div>

        {/* Left-aligned Human Reply */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">
            <NotAiLogo size={26} />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            {phase === "thinking" && (
              <div className="flex items-center gap-2.5 py-1 text-sm text-zinc-600 dark:text-zinc-300">
                <span className="h-2.5 w-2.5 animate-breathe-dot rounded-full bg-zinc-900 dark:bg-[#ececec]" />
                <span>Thinking…</span>
              </div>
            )}

            {phase === "working" && (
              <div className="flex items-center gap-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {scenario.type === "drawing" ? (
                  <>
                    <Paintbrush className="h-3.5 w-3.5 animate-nib-sketch" />
                    <span>A human is drawing…</span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500" />
                      <span
                        className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500"
                        style={{ animationDelay: "0.15s" }}
                      />
                      <span
                        className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-emerald-500"
                        style={{ animationDelay: "0.3s" }}
                      />
                    </span>
                    <span>A human is typing…</span>
                  </>
                )}
              </div>
            )}

            {scenario.type === "drawing" && phase !== "thinking" && (
              <div className="pt-0.5">
                <SketchbookChristmasTree />
              </div>
            )}

            {scenario.type === "text" && typedText && (
              <p className="text-[15px] leading-relaxed text-zinc-900 dark:text-[#ececec]">
                {typedText}
                {phase !== "done" && (
                  <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-zinc-900 dark:bg-[#ececec]" />
                )}
              </p>
            )}

            {phase === "done" && (
              <div className="animate-fade-in-up relative flex flex-wrap items-center gap-1.5 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {burstEmoji && (
                  <span
                    key={burstEmoji.key}
                    aria-hidden="true"
                    className="animate-float-pop pointer-events-none absolute -top-3 left-44 text-base"
                  >
                    {burstEmoji.emoji}
                  </span>
                )}
                <span className="mr-2">
                  by{" "}
                  <strong className="font-medium text-zinc-800 dark:text-zinc-200">
                    {scenario.worker}
                  </strong>{" "}
                  <span className="italic opacity-80">({scenario.note})</span>
                </span>

                <button
                  type="button"
                  onClick={() => triggerReaction("funny", "😂")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition active:scale-95 ${
                    reaction === "funny"
                      ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                      : "hover:bg-black/5 dark:hover:bg-white/8"
                  }`}
                >
                  <Laugh className="h-3 w-3" />
                  Funny
                </button>
                <button
                  type="button"
                  onClick={() => triggerReaction("great", "👍")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition active:scale-95 ${
                    reaction === "great"
                      ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                      : "hover:bg-black/5 dark:hover:bg-white/8"
                  }`}
                >
                  <ThumbsUp className="h-3 w-3" />
                  Great
                </button>
                <button
                  type="button"
                  onClick={() => triggerReaction("bad", "🫠")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition active:scale-95 ${
                    reaction === "bad"
                      ? "bg-black/10 font-medium text-zinc-950 dark:bg-white/14 dark:text-white"
                      : "hover:bg-black/5 dark:hover:bg-white/8"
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

      {/* Natural Input Hint */}
      <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-3 text-[11px] text-zinc-500 dark:border-white/[0.06] dark:text-zinc-400">
        <span>Real strangers can read this. Don&apos;t share personal info</span>
        <span className="hidden sm:inline">18+ · anonymous</span>
      </div>
    </div>
  );
}
