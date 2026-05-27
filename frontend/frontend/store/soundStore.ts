'use client';
import { useCallback, useRef } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── Sound preferences store ───────────────────────────────────────────────────
interface SoundState {
  enabled: boolean;
  volume: number;
  toggleSound: () => void;
  setVolume: (v: number) => void;
}

export const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      enabled: true,
      volume: 0.6,
      toggleSound: () => set((s) => ({ enabled: !s.enabled })),
      setVolume: (volume) => set({ volume }),
    }),
    { name: 'quizup-sound' },
  ),
);

// ── Sound generator using Web Audio API ──────────────────────────────────────
// No audio files needed — everything is synthesized
function createAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    return new (window.AudioContext || (window as any).webkitAudioContext)();
  } catch { return null; }
}

type SoundType = 'correct' | 'wrong' | 'levelup' | 'badge' | 'click' | 'complete' | 'timer_low';

function playTone(
  ctx: AudioContext,
  volume: number,
  type: SoundType,
) {
  const now = ctx.currentTime;

  if (type === 'correct') {
    // Happy ascending arpeggio
    const freqs = [523, 659, 784, 1047]; // C5, E5, G5, C6
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(volume * 0.4, now + i * 0.08 + 0.02);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.08 + 0.2);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.25);
    });
  }

  else if (type === 'wrong') {
    // Descending buzz
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.3);
    gain.gain.setValueAtTime(volume * 0.3, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.35);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  else if (type === 'levelup') {
    // Triumphant fanfare
    const notes = [
      { freq: 523, start: 0,    dur: 0.15 },
      { freq: 659, start: 0.12, dur: 0.15 },
      { freq: 784, start: 0.24, dur: 0.15 },
      { freq: 1047,start: 0.36, dur: 0.4  },
      { freq: 880, start: 0.5,  dur: 0.15 },
      { freq: 1047,start: 0.62, dur: 0.5  },
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(volume * 0.25, now + start);
      gain.gain.linearRampToValueAtTime(0, now + start + dur);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.05);
    });
  }

  else if (type === 'badge') {
    // Sparkle tones
    const freqs = [880, 1047, 1319, 1568];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(volume * 0.35, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.06 + 0.15);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }

  else if (type === 'click') {
    // Short soft click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    gain.gain.setValueAtTime(volume * 0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.06);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  else if (type === 'complete') {
    // Victory jingle
    const melody = [
      { freq: 659, start: 0,    dur: 0.12 },
      { freq: 784, start: 0.1,  dur: 0.12 },
      { freq: 1047,start: 0.2,  dur: 0.12 },
      { freq: 880, start: 0.3,  dur: 0.12 },
      { freq: 1047,start: 0.4,  dur: 0.5  },
    ];
    melody.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(volume * 0.35, now + start);
      gain.gain.linearRampToValueAtTime(0, now + start + dur);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.05);
    });
  }

  else if (type === 'timer_low') {
    // Urgent tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);
    gain.gain.setValueAtTime(volume * 0.15, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

// ── Main hook ─────────────────────────────────────────────────────────────────
export function useSound() {
  const { enabled, volume } = useSoundStore();
  const ctxRef = useRef<AudioContext | null>(null);

  const play = useCallback((type: SoundType) => {
    if (!enabled) return;
    if (!ctxRef.current) {
      ctxRef.current = createAudioContext();
    }
    const ctx = ctxRef.current;
    if (!ctx) return;

    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => playTone(ctx, volume, type));
    } else {
      playTone(ctx, volume, type);
    }
  }, [enabled, volume]);

  return { play };
}
