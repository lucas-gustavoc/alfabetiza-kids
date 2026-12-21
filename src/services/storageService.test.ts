import { describe, expect, it } from 'vitest';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import { createBackupPayload, parseAndValidateBackup } from './storageService';

describe('storageService backup', () => {
  it('exporta e importa um backup válido preservando palavras e configurações', () => {
    const words = createDefaultWords();
    const payload = createBackupPayload(
      { ...DEFAULT_SETTINGS, childName: 'ISRAEL', roundSize: 8 },
      words,
    );
    const json = JSON.stringify(payload);

    const restored = parseAndValidateBackup(json);
    expect(restored.version).toBe(1);
    expect(restored.words).toHaveLength(28);
    expect(restored.settings.childName).toBe('ISRAEL');
    expect(restored.settings.roundSize).toBe(8);
  });

  it('rejeita arquivos JSON inválidos ou corrompidos com mensagem clara', () => {
    expect(() => parseAndValidateBackup('nao-e-json')).toThrow(/JSON válido/i);
    expect(() => parseAndValidateBackup(JSON.stringify({ version: 99, words: [] }))).toThrow(
      /Versão de backup/i,
    );
    expect(() => parseAndValidateBackup(JSON.stringify({ version: 1, words: [] }))).toThrow(
      /nenhuma palavra/i,
    );
  });
});
