import type { AppSettings, SyllableTile, WordItem } from '../types/models';

const ISOLATED_SYLLABLE_FALLBACK: Record<string, string> = {
  GE: 'jê',
  GI: 'ji',
  CE: 'cê',
  CI: 'ci',
  QUE: 'quê',
  QUI: 'qui',
  SE: 'sê',
  DE: 'dê',
  TE: 'tê',
  ME: 'mê',
  NE: 'nê',
  PE: 'pê',
  BE: 'bê',
  VE: 'vê',
  LE: 'lê',
  RE: 'rê',
  FE: 'fê',
  JE: 'jê',
};

let speechUnlocked = false;
const activeUtterances = new Set<SpeechSynthesisUtterance>();

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/**
 * Desbloqueia o sintetizador de voz no primeiro gesto do usuário (necessário no iOS Safari).
 */
export function unlockSpeech(): void {
  if (speechUnlocked || !isSpeechSupported()) return;
  try {
    const utterance = new SpeechSynthesisUtterance('');
    utterance.volume = 0;
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
    speechUnlocked = true;
  } catch {
    // Ignora silenciosamente se o navegador bloquear
  }
}

export function getAvailablePtVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const ptVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('pt'));

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    let score = 0;
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    if (lang === 'pt-br' || lang === 'pt_br') score += 50;
    if (name.includes('google')) score += 20;
    if (name.includes('luciana') || name.includes('francisca') || name.includes('maria') || name.includes('thalita')) {
      score += 18;
    }
    if (name.includes('natural') || name.includes('enhanced') || name.includes('premium')) score += 15;
    if (v.localService) score += 5;
    return score;
  };

  return [...ptVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

function resolveVoice(voiceURI: string | null): SpeechSynthesisVoice | null {
  const voices = getAvailablePtVoices();
  if (voices.length === 0) return null;
  if (voiceURI) {
    const exact = voices.find((v) => v.voiceURI === voiceURI);
    if (exact) return exact;
  }
  return voices[0];
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  activeUtterances.clear();
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignora erros transitórios do navegador
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function computeWatchdogMs(normalized: string, rate: number): number {
  const safeRate = Math.max(0.5, rate);
  const baseMs =
    normalized.length <= 4
      ? Math.max(800, normalized.length * 160 + 520)
      : Math.max(1200, normalized.length * 180 + 700);
  return Math.round(baseMs / safeRate);
}

/**
 * Fala um texto em português brasileiro usando Web Speech API.
 * Sempre converte textos em caixa alta para minúsculas para evitar soletração de siglas.
 */
export function speakText(
  rawText: string,
  settings: Pick<AppSettings, 'speechRate' | 'voiceURI'>,
  options?: { cancelPrevious?: boolean; rateMultiplier?: number },
): Promise<void> {
  const trimmed = rawText.trim();
  if (!trimmed || !isSpeechSupported()) {
    return Promise.resolve();
  }

  const cancelPrevious = options?.cancelPrevious ?? true;
  if (cancelPrevious) {
    stopSpeech();
  }

  const normalized = trimmed.toLocaleLowerCase('pt-BR');
  const rate = Math.max(0.5, Math.min(1.4, settings.speechRate * (options?.rateMultiplier ?? 1)));

  return new Promise((resolve) => {
    let settled = false;
    let utterance: SpeechSynthesisUtterance | null = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      if (utterance) {
        activeUtterances.delete(utterance);
      }
      resolve();
    };

    // Watchdog enxuto protege contra navegadores mobile onde onend falha
    const watchdogMs = computeWatchdogMs(normalized, rate);
    const watchdog = window.setTimeout(finish, watchdogMs);

    try {
      utterance = new SpeechSynthesisUtterance(normalized);
      utterance.lang = 'pt-BR';
      utterance.rate = rate;
      utterance.pitch = 1.04;
      utterance.volume = 1;

      const voice = resolveVoice(settings.voiceURI);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = finish;
      utterance.onerror = finish;

      // Mantém referência forte contra GC prematuro no Chromium
      activeUtterances.add(utterance);
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  });
}

export function getSyllableSpokenText(text: string, customPronunciation?: string): string {
  const custom = customPronunciation?.trim();
  if (custom) {
    return custom.toLocaleLowerCase('pt-BR');
  }
  const upper = text.trim().toLocaleUpperCase('pt-BR');
  if (ISOLATED_SYLLABLE_FALLBACK[upper]) {
    return ISOLATED_SYLLABLE_FALLBACK[upper];
  }
  return upper.toLocaleLowerCase('pt-BR');
}

export function speakSyllableTile(
  tile: Pick<SyllableTile, 'text' | 'pronunciation'>,
  settings: Pick<AppSettings, 'speechRate' | 'voiceURI'>,
): Promise<void> {
  const spoken = getSyllableSpokenText(tile.text, tile.pronunciation);
  return speakText(spoken, settings, { cancelPrevious: true, rateMultiplier: 0.92 });
}

export function speakWord(
  word: Pick<WordItem, 'word' | 'wordPronunciation'>,
  settings: Pick<AppSettings, 'speechRate' | 'voiceURI'>,
): Promise<void> {
  const spoken = (word.wordPronunciation?.trim() || word.word).toLocaleLowerCase('pt-BR');
  return speakText(spoken, settings, { cancelPrevious: true });
}

export interface CelebrationCallbacks {
  onHighlightSyllable: (index: number) => void;
  onHighlightWholeWord: () => void;
}

/**
 * Combate a leitura global destacando e lendo sílaba por sílaba
 * antes de destacar e ler a palavra inteira.
 */
export async function speakCelebrationSequence(
  word: WordItem,
  settings: Pick<AppSettings, 'speechRate' | 'voiceURI'>,
  callbacks: CelebrationCallbacks,
  isCancelled: () => boolean,
): Promise<void> {
  for (let i = 0; i < word.syllables.length; i++) {
    if (isCancelled()) return;
    callbacks.onHighlightSyllable(i);
    const spoken = getSyllableSpokenText(word.syllables[i], word.syllablePronunciations?.[i]);
    await speakText(spoken, settings, { cancelPrevious: false, rateMultiplier: 1.05 });
    if (isCancelled()) return;
    if (i < word.syllables.length - 1) {
      await delay(40);
    }
  }

  if (isCancelled()) return;
  callbacks.onHighlightWholeWord();
  await delay(90);
  if (isCancelled()) return;
  const wholeSpoken = (word.wordPronunciation?.trim() || word.word).toLocaleLowerCase('pt-BR');
  await speakText(wholeSpoken, settings, { cancelPrevious: false });
}
