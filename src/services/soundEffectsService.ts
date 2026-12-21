let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  options: {
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
  },
): void {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.startFreq, options.startTime);
  if (options.endFreq && options.endFreq !== options.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      options.endFreq,
      options.startTime + options.duration,
    );
  }

  const peak = options.gain ?? 0.14;
  gainNode.gain.setValueAtTime(0.001, options.startTime);
  gainNode.gain.exponentialRampToValueAtTime(peak, options.startTime + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.001, options.startTime + options.duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.02);
}

export function playPop(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, {
    startFreq: 380,
    endFreq: 620,
    startTime: ctx.currentTime,
    duration: 0.08,
    type: 'sine',
    gain: 0.12,
  });
}

export function playRemove(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, {
    startFreq: 420,
    endFreq: 270,
    startTime: ctx.currentTime,
    duration: 0.08,
    type: 'sine',
    gain: 0.1,
  });
}

export function playGentleRetry(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, {
    startFreq: 330,
    startTime: now,
    duration: 0.14,
    type: 'triangle',
    gain: 0.1,
  });
  playTone(ctx, {
    startFreq: 277,
    startTime: now + 0.14,
    duration: 0.18,
    type: 'triangle',
    gain: 0.09,
  });
}

export function playSuccess(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, idx) => {
    playTone(ctx, {
      startFreq: freq,
      startTime: now + idx * 0.09,
      duration: idx === notes.length - 1 ? 0.32 : 0.14,
      type: 'triangle',
      gain: 0.13,
    });
  });
}

export function playRoundComplete(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const melody = [
    { freq: 523.25, offset: 0, dur: 0.13 },
    { freq: 659.25, offset: 0.11, dur: 0.13 },
    { freq: 783.99, offset: 0.22, dur: 0.13 },
    { freq: 1046.5, offset: 0.34, dur: 0.2 },
    { freq: 783.99, offset: 0.52, dur: 0.12 },
    { freq: 1046.5, offset: 0.64, dur: 0.42 },
  ];
  melody.forEach((note) => {
    playTone(ctx, {
      startFreq: note.freq,
      startTime: now + note.offset,
      duration: note.dur,
      type: 'triangle',
      gain: 0.14,
    });
  });
}
