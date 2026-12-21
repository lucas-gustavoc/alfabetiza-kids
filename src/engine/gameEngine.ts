import { INTRUDER_SYLLABLE_POOL } from '../data/defaultWords';
import type {
  AttemptEvaluation,
  DifficultyLevel,
  SyllableTile,
  WordItem,
} from '../types/models';

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Retorna as palavras ativas elegíveis para o nível escolhido:
 * - Nível 1: 2 sílabas
 * - Nível 2: 3 sílabas
 * - Nível 3: 2 ou 3 sílabas (com 1 sílaba intrusa)
 */
export function getEligibleWords(words: WordItem[], level: DifficultyLevel): WordItem[] {
  const enabled = words.filter((w) => w.enabled && w.syllables.length >= 2);
  if (level === 1) {
    return enabled.filter((w) => w.syllables.length === 2);
  }
  if (level === 2) {
    return enabled.filter((w) => w.syllables.length === 3);
  }
  return enabled.filter((w) => w.syllables.length === 2 || w.syllables.length === 3);
}

/**
 * Monta uma rodada com `roundSize` palavras embaralhadas sem repetição quando possível.
 */
export function buildRound(
  words: WordItem[],
  level: DifficultyLevel,
  roundSize: number,
  rng: () => number = Math.random,
): WordItem[] {
  const eligible = getEligibleWords(words, level);
  if (eligible.length === 0) return [];

  const targetSize = Math.max(1, roundSize);
  const result: WordItem[] = [];

  while (result.length < targetSize) {
    const batch = shuffleArray(eligible, rng);
    // Evita repetir a mesma palavra imediatamente na virada do lote
    if (result.length > 0 && batch.length > 1 && batch[0].id === result[result.length - 1].id) {
      [batch[0], batch[1]] = [batch[1], batch[0]];
    }
    for (const item of batch) {
      if (result.length < targetSize) {
        result.push(item);
      }
    }
  }

  return result;
}

/**
 * Seleciona uma sílaba intrusa válida (que não pertença à palavra atual).
 */
export function pickIntruderSyllable(
  word: WordItem,
  allWords: WordItem[],
  rng: () => number = Math.random,
): { text: string; pronunciation?: string } {
  const existingSet = new Set(word.syllables.map((s) => s.toLocaleUpperCase('pt-BR')));

  if (word.intruderSyllable) {
    const custom = word.intruderSyllable.trim().toLocaleUpperCase('pt-BR');
    if (custom && !existingSet.has(custom)) {
      return {
        text: custom,
        pronunciation: word.intruderPronunciation?.trim() || undefined,
      };
    }
  }

  // Coleta sílabas de outras palavras + pool padrão
  const candidateMap = new Map<string, string | undefined>();
  for (const other of allWords) {
    other.syllables.forEach((syl, idx) => {
      const upper = syl.toLocaleUpperCase('pt-BR');
      if (!existingSet.has(upper) && !candidateMap.has(upper)) {
        candidateMap.set(upper, other.syllablePronunciations?.[idx]);
      }
    });
  }
  for (const syl of INTRUDER_SYLLABLE_POOL) {
    if (!existingSet.has(syl) && !candidateMap.has(syl)) {
      candidateMap.set(syl, undefined);
    }
  }

  const candidates = Array.from(candidateMap.entries());
  if (candidates.length === 0) {
    return { text: 'ZU' };
  }

  const [text, pronunciation] = candidates[Math.floor(rng() * candidates.length)];
  return { text, pronunciation };
}

/**
 * Gera as peças de sílabas com IDs únicos e embaralhadas, garantindo que
 * a ordem inicial não seja idêntica à ordem correta da palavra.
 */
export function buildSyllableTiles(
  word: WordItem,
  level: DifficultyLevel,
  allWords: WordItem[],
  rng: () => number = Math.random,
): SyllableTile[] {
  const tiles: SyllableTile[] = word.syllables.map((syl, index) => ({
    tileId: `${word.id}-s${index}-${Math.floor(rng() * 1e6)}`,
    text: syl.toLocaleUpperCase('pt-BR'),
    pronunciation: word.syllablePronunciations?.[index]?.trim() || undefined,
    isIntruder: false,
  }));

  if (level === 3) {
    const intruder = pickIntruderSyllable(word, allWords, rng);
    tiles.push({
      tileId: `${word.id}-intruder-${Math.floor(rng() * 1e6)}`,
      text: intruder.text,
      pronunciation: intruder.pronunciation,
      isIntruder: true,
    });
  }

  const hasDistinctSyllables = new Set(tiles.map((t) => t.text)).size > 1;
  if (!hasDistinctSyllables) {
    return tiles;
  }

  const isSameAsAnswer = (list: SyllableTile[]): boolean => {
    if (list.length === word.syllables.length) {
      return list.every((tile, idx) => tile.text === word.syllables[idx]);
    }
    // No nível 3, também evita que as primeiras N peças já estejam na ordem exata
    return word.syllables.every((syl, idx) => list[idx]?.text === syl);
  };

  let shuffled = shuffleArray(tiles, rng);
  let guard = 0;
  while (isSameAsAnswer(shuffled) && guard < 12) {
    shuffled = shuffleArray(tiles, rng);
    guard++;
  }

  // Fallback determinístico se ainda coincidir
  if (isSameAsAnswer(shuffled) && shuffled.length >= 2) {
    const swapIdx = shuffled.findIndex((t) => t.text !== shuffled[0].text);
    if (swapIdx > 0) {
      [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
    }
  }

  return shuffled;
}

/**
 * Avalia a tentativa montada pela criança.
 * No erro, produz o texto contínuo em minúsculas (ex: ["LA", "BO"] -> "labo")
 * para que a síntese de voz leia a combinação montada e estimule a autocorreção.
 */
export function evaluateAttempt(
  word: WordItem,
  placedTiles: SyllableTile[],
): AttemptEvaluation {
  const assembledWord = placedTiles.map((t) => t.text).join('');
  const expected = word.syllables.map((s) => s.toLocaleUpperCase('pt-BR'));

  const isCorrect =
    placedTiles.length === expected.length &&
    placedTiles.every((tile, idx) => tile.text.toLocaleUpperCase('pt-BR') === expected[idx]);

  const spokenErrorText = assembledWord.toLocaleLowerCase('pt-BR');

  return {
    isCorrect,
    assembledWord,
    spokenErrorText,
  };
}
