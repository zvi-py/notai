"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Pen, Redo2, SunMoon, Trash2, Undo2 } from "lucide-react";

interface DrawingCanvasProps {
  onChange: (dataUrl: string | null, hasEnoughDrawing: boolean) => void;
}

interface HistorySnapshot {
  imageData: ImageData;
  /** Cumulative drawn pointer segments to block 1-dot credit-farming spam */
  inkPoints: number;
}

const MIN_INK_POINTS = 14;

const BRUSH_SIZES = [
  { label: "Small", size: 3, dotClass: "h-1.5 w-1.5" },
  { label: "Medium", size: 7, dotClass: "h-2.5 w-2.5" },
  { label: "Large", size: 14, dotClass: "h-3.5 w-3.5" },
];

/**
 * HTML5 Canvas drawing studio for Work Mode.
 * Supports smooth quadratic Bezier strokes, 6 curated colors, pen/eraser,
 * chalkboard/paper toggle, and a 30-step undo/redo history stack.
 */
export function DrawingCanvas({ onChange }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<HistorySnapshot[]>([]);
  const historyIndexRef = useRef(0);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const midPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokePointsRef = useRef(0);

  const [surface, setSurface] = useState<"dark" | "paper">("dark");
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState("#ececec");
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const canvasBg = surface === "dark" ? "#18181b" : "#fcfbf8";
  const palette = [
    {
      name: surface === "dark" ? "Chalk" : "Ink",
      hex: surface === "dark" ? "#ececec" : "#18181b",
    },
    { name: "Red", hex: "#ef4444" },
    { name: "Amber", hex: "#f59e0b" },
    { name: "Green", hex: "#22c55e" },
    { name: "Blue", hex: "#38bdf8" },
    { name: "Purple", hex: "#a855f7" },
  ];

  const syncHistoryFlags = useCallback(() => {
    const idx = historyIndexRef.current;
    const len = historyRef.current.length;
    setCanUndo(idx > 0);
    setCanRedo(idx < len - 1);

    const canvas = canvasRef.current;
    const currentSnapshot = historyRef.current[idx];
    const hasEnoughEffort =
      Boolean(currentSnapshot) &&
      idx > 0 &&
      currentSnapshot.inkPoints >= MIN_INK_POINTS;

    if (!canvas || !hasEnoughEffort) {
      onChange(null, false);
    } else {
      onChange(canvas.toDataURL("image/png"), true);
    }
  }, [onChange]);

  // Initialize blank canvas on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = "#18181b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [
      {
        imageData: ctx.getImageData(0, 0, canvas.width, canvas.height),
        inkPoints: 0,
      },
    ];
    historyIndexRef.current = 0;
    onChange(null, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || historyIndexRef.current <= 0) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    historyIndexRef.current -= 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current].imageData, 0, 0);
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || historyIndexRef.current >= historyRef.current.length - 1)
      return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    historyIndexRef.current += 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current].imageData, 0, 0);
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  // Keyboard shortcuts (Ctrl/Cmd+Z undo, Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z redo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    strokePointsRef.current = tool === "pen" ? 1 : 0;

    const pt = getCoords(e);
    lastPointRef.current = pt;
    midPointRef.current = pt;

    const activeWidth = tool === "eraser" ? brushSize * 2.2 : brushSize;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, activeWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === "eraser" ? canvasBg : color;
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current || !midPointRef.current)
      return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const pt = getCoords(e);
    // Midpoint quadratic Bezier smoothing prevents jagged corners during fast strokes
    const nextMid = {
      x: (lastPointRef.current.x + pt.x) / 2,
      y: (lastPointRef.current.y + pt.y) / 2,
    };

    ctx.beginPath();
    ctx.moveTo(midPointRef.current.x, midPointRef.current.y);
    ctx.quadraticCurveTo(
      lastPointRef.current.x,
      lastPointRef.current.y,
      nextMid.x,
      nextMid.y
    );
    ctx.strokeStyle = tool === "eraser" ? canvasBg : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 2.2 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    if (tool === "pen") {
      strokePointsRef.current += 1;
    }

    lastPointRef.current = pt;
    midPointRef.current = nextMid;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    midPointRef.current = null;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const prevInk =
      historyRef.current[historyIndexRef.current]?.inkPoints ?? 0;
    const snapshot: HistorySnapshot = {
      imageData: ctx.getImageData(0, 0, canvas.width, canvas.height),
      inkPoints: prevInk + strokePointsRef.current,
    };
    const sliced = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current = [...sliced.slice(-29), snapshot];
    historyIndexRef.current = historyRef.current.length - 1;
    syncHistoryFlags();
  };

  const handleClear = (targetBg = canvasBg) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = targetBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [
      {
        imageData: ctx.getImageData(0, 0, canvas.width, canvas.height),
        inkPoints: 0,
      },
    ];
    historyIndexRef.current = 0;
    syncHistoryFlags();
  };

  const toggleSurface = () => {
    const nextSurface = surface === "dark" ? "paper" : "dark";
    const nextBg = nextSurface === "dark" ? "#18181b" : "#fcfbf8";
    setSurface(nextSurface);
    if (color === "#ececec" || color === "#18181b") {
      setColor(nextSurface === "dark" ? "#ececec" : "#18181b");
    }
    handleClear(nextBg);
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 bg-zinc-100 p-2.5 dark:border-white/10 dark:bg-[#212121]">
        {/* Pen / Eraser / Board Surface */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTool("pen")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              tool === "pen"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2f2f2f] dark:text-white"
                : "text-zinc-600 hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
            }`}
          >
            <Pen className="h-3.5 w-3.5" />
            Pen
          </button>
          <button
            type="button"
            onClick={() => setTool("eraser")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              tool === "eraser"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2f2f2f] dark:text-white"
                : "text-zinc-600 hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Eraser
          </button>
          <button
            type="button"
            onClick={toggleSurface}
            title="Switch Chalkboard / Paper surface (clears canvas)"
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <SunMoon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {surface === "dark" ? "Board" : "Paper"}
            </span>
          </button>
        </div>

        {/* 6 Colors */}
        <div className="flex items-center gap-1.5">
          {palette.map((swatch) => {
            const active = tool === "pen" && color === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => {
                  setColor(swatch.hex);
                  setTool("pen");
                }}
                title={swatch.name}
                aria-label={`Select color ${swatch.name}`}
                className={`h-6 w-6 rounded-full border-2 transition ${
                  active
                    ? "scale-110 border-zinc-900 shadow dark:border-white"
                    : "border-black/15 opacity-80 hover:opacity-100 dark:border-white/15"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        {/* Brush Sizes + Undo / Redo / Clear */}
        <div className="flex items-center gap-1">
          <div className="flex items-center rounded-lg bg-zinc-200/80 p-0.5 dark:bg-[#171717]">
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setBrushSize(b.size)}
                title={`${b.label} brush`}
                aria-label={`${b.label} brush size`}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition ${
                  brushSize === b.size
                    ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2f2f2f] dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                <span className={`${b.dotClass} rounded-full bg-current`} />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            title="Undo (Ctrl+Z)"
            aria-label="Undo last stroke"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            title="Redo (Ctrl+Y)"
            aria-label="Redo stroke"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleClear()}
            disabled={!canUndo}
            className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-rose-500/15 hover:text-rose-600 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
            title="Clear canvas"
            aria-label="Clear canvas"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Canvas Surface */}
      <div
        className={`overflow-hidden rounded-2xl border shadow-inner transition-colors ${
          surface === "dark"
            ? "border-white/10 bg-[#18181b]"
            : "border-black/15 bg-[#fcfbf8]"
        }`}
      >
        <canvas
          ref={canvasRef}
          width={640}
          height={420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          className="block w-full aspect-[640/420] cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
}
