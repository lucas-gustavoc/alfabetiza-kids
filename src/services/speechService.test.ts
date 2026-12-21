import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import { speakCelebrationSequence, speakText } from './speechService';

class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe('speechService', () => {
  const spokenUtterances: MockUtterance[] = [];
  let cancelSpy: ReturnType<typeof vi.fn>;
  let speakSpy: ReturnType<typeof vi.fn>;
  let autoFinish = true;

  beforeEach(() => {
    spokenUtterances.length = 0;
    autoFinish = true;
    cancelSpy = vi.fn();
    speakSpy = vi.fn((utt: MockUtterance) => {
      spokenUtterances.push(utt);
      if (autoFinish) {
        window.setTimeout(() => {
          utt.onend?.();
        }, 5);
      }
    });

    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockUtterance,
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speaking: false,
        pending: false,
        getVoices: () => [],
        speak: speakSpy,
        cancel: cancelSpy,
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('lê sílabas e palavra completa em sequência ágil sem chamar cancel() entre sílabas', async () => {
    const bola = createDefaultWords().find((w) => w.word === 'BOLA')!;
    const events: string[] = [];

    await speakCelebrationSequence(
      bola,
      DEFAULT_SETTINGS,
      {
        onHighlightSyllable: (idx) => events.push(`syl:${idx}`),
        onHighlightWholeWord: () => events.push('whole'),
      },
      () => false,
    );

    expect(events).toEqual(['syl:0', 'syl:1', 'whole']);
    expect(spokenUtterances.map((u) => u.text)).toEqual(['bó', 'la', 'bola']);
    expect(cancelSpy).not.toHaveBeenCalled();
    // Sílabas na celebração usam rateMultiplier 1.05 sobre speechRate 0.85
    expect(spokenUtterances[0].rate).toBeCloseTo(DEFAULT_SETTINGS.speechRate * 1.05, 2);
  });

  it('interrompe a sequência imediatamente quando isCancelled retorna true', async () => {
    const banana = createDefaultWords().find((w) => w.word === 'BANANA')!;
    let cancelled = false;
    const highlighted: number[] = [];

    await speakCelebrationSequence(
      banana,
      DEFAULT_SETTINGS,
      {
        onHighlightSyllable: (idx) => {
          highlighted.push(idx);
          if (idx === 0) cancelled = true;
        },
        onHighlightWholeWord: () => {
          highlighted.push(99);
        },
      },
      () => cancelled,
    );

    expect(highlighted).toEqual([0]);
    expect(spokenUtterances).toHaveLength(1);
  });

  it('usa watchdog enxuto para sílabas curtas quando onend não dispara', async () => {
    vi.useFakeTimers();
    autoFinish = false;

    let resolved = false;
    const promise = speakText('la', DEFAULT_SETTINGS, { cancelPrevious: false }).then(() => {
      resolved = true;
    });

    // Antes de 1100ms (bem menor que os antigos 2400ms), a sílaba curta já deve destravar
    await vi.advanceTimersByTimeAsync(1100);
    await promise;
    expect(resolved).toBe(true);
  });
});
