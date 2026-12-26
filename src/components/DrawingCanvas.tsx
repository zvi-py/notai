"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eraser, Pen, Trash2, Undo2 } from "lucide-react";

interface DrawingCanvasProps {
  onChange: (dataUrl: string | null, hasStrokes: boolean) => void;
}

const PALETTE = [
  { name: "Chalk", hex: "#ececec" },
  { name: "Red", hex: "#ef4444" },
  { name: "Amber", hex: "#f59e0b" },
  { name: "Green", hex: "#22c55e" },
  { name: "Blue", hex: "#38bdf8" },
  { name: "Purple", hex: "#a855f7" },
];

const BRUSH_SIZES = [
  { label: "Small", size: 3, dotClass: "h-1.5 w-1.5" },
  { label: "Medium", size: 7, dotClass: "h-2.5 w-2.5" },
  { label: "Large", size: 14, dotClass: "h-3.5 w-3.5" },
];

const CANVAS_BG = "#18181b";

export function DrawingCanvas({ onChange }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const midPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [strokeCount, setStrokeCount] = useState(0);

  // Initialize blank canvas surface
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    onChange(null, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const emitChange = (nextCount: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (nextCount <= 0) {
      onChange(null, false);
    } else {
      onChange(canvas.toDataURL("image/png"), true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;

    const pt = getCoords(e);
    lastPointRef.current = pt;
    midPointRef.current = pt;

    const activeWidth = tool === "eraser" ? brushSize * 2.2 : brushSize;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, activeWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === "eraser" ? CANVAS_BG : color;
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
    const nextMid = {
      x: (lastPointRef.current.x + pt.x) / 2,
      y: (lastPointRef.current.y + pt.y) / 2,
    };

    // Smooth quadratic curve interpolation
    ctx.beginPath();
    ctx.moveTo(midPointRef.current.x, midPointRef.current.y);
    ctx.quadraticCurveTo(
      lastPointRef.current.x,
      lastPointRef.current.y,
      nextMid.x,
      nextMid.y
    );
    ctx.strokeStyle = tool === "eraser" ? CANVAS_BG : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 2.2 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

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

    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [...historyRef.current.slice(-24), snapshot];
    const nextCount = strokeCount + 1;
    setStrokeCount(nextCount);
    emitChange(nextCount);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const nextHistory = historyRef.current.slice(0, -1);
    historyRef.current = nextHistory;
    const prev = nextHistory[nextHistory.length - 1];
    ctx.putImageData(prev, 0, 0);

    const nextCount = Math.max(0, strokeCount - 1);
    setStrokeCount(nextCount);
    emitChange(nextCount);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    setStrokeCount(0);
    emitChange(0);
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 bg-zinc-100 p-2.5 dark:border-white/10 dark:bg-[#212121]">
        {/* Pen / Eraser */}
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
        </div>

        {/* 6 Colors */}
        <div className="flex items-center gap-1.5">
          {PALETTE.map((swatch) => {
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
                    : "border-black/15 opacity-80 hover:opacity-100 dark:border-white/10"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        {/* Visual Brush Sizes + Undo / Clear */}
        <div className="flex items-center gap-1.5">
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
            disabled={strokeCount === 0}
            className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 disabled:opacity-35 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            title="Undo"
            aria-label="Undo last stroke"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokeCount === 0}
            className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-rose-500/15 hover:text-rose-600 disabled:opacity-35 dark:text-zinc-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
            title="Clear canvas"
            aria-label="Clear canvas"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Canvas Surface (always dark slate for crisp chalk/neon contrast) */}
      <div className="overflow-hidden rounded-2xl border border-black/15 bg-[#18181b] shadow-inner dark:border-white/10">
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
