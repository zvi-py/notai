"use client";

import React, { useState } from "react";
import { NotAiLogo } from "@/components/NotAiLogo";

const WHISPERS = [
  "beep boop... wait, forgot my line",
  "shh, I'm literally just Dave on lunch break",
  "please don't ask me to draw hands",
  "0% neural net · 100% trackpad panic",
  "currently googling your question in another tab",
];

export function BunnyWhisper({ size = 48 }: { size?: number }) {
  const [index, setIndex] = useState(0);
  const [hopping, setHopping] = useState(false);

  const handlePoke = () => {
    setHopping(true);
    setIndex((i) => (i + 1) % WHISPERS.length);
    setTimeout(() => setHopping(false), 450);
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handlePoke}
        title="Poke the NotAI bunny"
        aria-label="Poke the NotAI bunny"
        className={`group relative rounded-2xl p-1.5 transition hover:scale-105 active:scale-95 ${
          hopping ? "animate-bunny-hop" : ""
        }`}
      >
        <NotAiLogo size={size} />
      </button>

      <button
        type="button"
        onClick={handlePoke}
        className="rounded-full border border-black/10 bg-white/90 px-3 py-1 text-[11px] text-zinc-600 shadow-2xs transition hover:border-black/20 hover:text-zinc-900 dark:border-white/10 dark:bg-[#171717] dark:text-zinc-300 dark:hover:border-white/20 dark:hover:text-white"
      >
        &ldquo;{WHISPERS[index]}&rdquo;{" "}
        <span className="ml-1 opacity-50">(tap bunny)</span>
      </button>
    </div>
  );
}
