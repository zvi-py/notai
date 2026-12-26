import React, { Suspense } from "react";
import { NotAiApp } from "@/components/NotAiApp";

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center bg-[#212121] text-sm text-zinc-400">
          Loading NotAI…
        </div>
      }
    >
      <NotAiApp />
    </Suspense>
  );
}
