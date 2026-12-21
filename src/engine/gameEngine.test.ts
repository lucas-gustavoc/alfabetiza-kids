import { describe, expect, it } from 'vitest';
import { createDefaultWords } from '../data/defaultWords';
import {
  buildRound,
  buildSyllableTiles,
  evaluateAttempt,
  getEligibleWords,
  pickIntruderSyllable,
} from './gameEngine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

describe('gameEngine', () => {
  const words = createDefaultWords();

  it('tem 28 palavras iniciais (14 de 2 sílabas e 14 de 3 sílabas)', () => {
    expect(words).toHaveLength(28);
    expect(getEligibleWords(words, 1)).toHaveLength(14);
    expect(getEligibleWords(words, 2)).toHaveLength(14);
    expect(getEligibleWords(words, 3)).toHaveLength(28);
  });

  it('filtra apenas palavras ativas na elegibilidade', () => {
    const custom = words.map((w, idx) => (idx === 0 ? { ...w, enabled: false } : w));
    expect(getEligibleWords(custom, 1)).toHaveLength(13);
  });

  it('monta rodada sem repetir palavras quando há palavras suficientes', () => {
    const round = buildRound(words, 1, 5, createSeededRng(42));
    expect(round).toHaveLength(5);
    const ids = new Set(round.map((w) => w.id));
    expect(ids.size).toBe(5);
  });

  it('gera peças embaralhadas diferentes da resposta correta', () => {
    const bola = words.find((w) => w.word === 'BOLA')!;
    for (let seed = 1; seed <= 25; seed++) {
      const tiles = buildSyllableTiles(bola, 1, words, createSeededRng(seed));
      expect(tiles.map((t) => t.text)).toEqual(['LA', 'BO']);
    }
  });

  it('gera IDs únicos mesmo para palavras com sílabas repetidas como BANANA e BATATA', () => {
    const banana = words.find((w) => w.word === 'BANANA')!;
    const tiles = buildSyllableTiles(banana, 2, words, createSeededRng(7));
    expect(tiles).toHaveLength(3);
    const uniqueIds = new Set(tiles.map((t) => t.tileId));
    expect(uniqueIds.size).toBe(3);
    expect(tiles.map((t) => t.text).sort()).toEqual(['BA', 'NA', 'NA']);
  });

  it('adiciona exatamente 1 sílaba intrusa distinta no Nível 3', () => {
    const pato = words.find((w) => w.word === 'PATO')!;
    const tiles = buildSyllableTiles(pato, 3, words, createSeededRng(99));
    expect(tiles).toHaveLength(3);
    const intruders = tiles.filter((t) => t.isIntruder);
    expect(intruders).toHaveLength(1);
    expect(pato.syllables).not.toContain(intruders[0].text);
  });

  it('respeita sílaba intrusa customizada quando definida pelos pais', () => {
    const bola = {
      ...words.find((w) => w.word === 'BOLA')!,
      intruderSyllable: 'PE',
      intruderPronunciation: 'pé',
    };
    const intruder = pickIntruderSyllable(bola, words, createSeededRng(1));
    expect(intruder).toEqual({ text: 'PE', pronunciation: 'pé' });
  });

  it('avalia corretamente acerto e erro com leitura auditiva da combinação montada', () => {
    const bola = words.find((w) => w.word === 'BOLA')!;

    const wrongEval = evaluateAttempt(bola, [
      { tileId: '1', text: 'LA', isIntruder: false },
      { tileId: '2', text: 'BO', isIntruder: false },
    ]);
    expect(wrongEval.isCorrect).toBe(false);
    expect(wrongEval.assembledWord).toBe('LABO');
    expect(wrongEval.spokenErrorText).toBe('labo');

    const rightEval = evaluateAttempt(bola, [
      { tileId: '2', text: 'BO', isIntruder: false },
      { tileId: '1', text: 'LA', isIntruder: false },
    ]);
    expect(rightEval.isCorrect).toBe(true);
    expect(rightEval.assembledWord).toBe('BOLA');
  });
});
