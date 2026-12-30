let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = "sine",
  gainPeak = 0.045,
  delaySec = 0
) {
  try {
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Ignore audio errors on restricted browsers
  }
}

export function playClaimSound(muted: boolean) {
  if (muted) return;
  playTone(523.25, 110, "sine", 0.035, 0);
  playTone(659.25, 140, "sine", 0.035, 0.07);
}

export function playReplySound(muted: boolean) {
  if (muted) return;
  playTone(587.33, 120, "triangle", 0.04, 0);
  playTone(880, 180, "sine", 0.045, 0.08);
}

export function playCoinSound(muted: boolean) {
  if (muted) return;
  playTone(659.25, 90, "sine", 0.035, 0);
  playTone(987.77, 160, "sine", 0.04, 0.06);
}
