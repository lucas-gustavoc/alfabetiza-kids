import { describe, expect, it } from 'vitest';
import { generateMathChallenge } from './mathGate';
import { formatDisplayName, parseSyllablesInput, suggestSyllables } from './syllableHelper';

describe('syllableHelper', () => {
  it('sugere separação silábica para palavras CV simples', () => {
    expect(suggestSyllables('bola')).toEqual(['BO', 'LA']);
    expect(suggestSyllables('macaco')).toEqual(['MA', 'CA', 'CO']);
    expect(suggestSyllables('jacaré')).toEqual(['JA', 'CA', 'RÉ']);
    expect(suggestSyllables('canoa')).toEqual(['CA', 'NO', 'A']);
  });

  it('faz parse flexível da entrada de sílabas dos pais', () => {
    expect(parseSyllablesInput('bo-la')).toEqual(['BO', 'LA']);
    expect(parseSyllablesInput('MA CA CO')).toEqual(['MA', 'CA', 'CO']);
    expect(parseSyllablesInput('pi, po, ca')).toEqual(['PI', 'PO', 'CA']);
  });

  it('formata nomes armazenados em caixa alta para exibição amigável', () => {
    expect(formatDisplayName('ISRAEL')).toBe('Israel');
    expect(formatDisplayName('ANA CLARA')).toBe('Ana Clara');
    expect(formatDisplayName('MARIA DA SILVA')).toBe('Maria da Silva');
    expect(formatDisplayName('ÍTALO')).toBe('Ítalo');
    expect(formatDisplayName('   ')).toBe('');
  });
});

describe('mathGate', () => {
  it('gera contas válidas com resultado correto entre 10 e 18', () => {
    for (let i = 0; i < 30; i++) {
      const challenge = generateMathChallenge();
      expect(challenge.answer).toBe(challenge.a + challenge.b);
      expect(challenge.answer).toBeGreaterThanOrEqual(10);
      expect(challenge.answer).toBeLessThanOrEqual(18);
      expect(challenge.prompt).toContain('+');
    }
  });
});
