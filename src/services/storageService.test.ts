import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import {
  buildBackupFilename,
  createBackupPayload,
  loadPersistedData,
  parseAndValidateBackup,
  sanitizeSettings,
} from './storageService';

describe('storageService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe('backup', () => {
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

    it('gera nome de arquivo de backup personalizado sem referência fixa a israel', () => {
      expect(buildBackupFilename('SOFIA', '2026-12-21')).toBe(
        'alfabetiza-sofia-backup-2026-12-21.json',
      );
      expect(buildBackupFilename('JOÃO PEDRO', '2026-12-21')).toBe(
        'alfabetiza-joao-pedro-backup-2026-12-21.json',
      );
      expect(buildBackupFilename('', '2026-12-21')).toBe('alfabetiza-backup-2026-12-21.json');
    });
  });

  describe('configurações iniciais e compatibilidade', () => {
    it('retorna childName vazio quando não informado e normaliza nomes preenchidos', () => {
      expect(sanitizeSettings(null).childName).toBe('');
      expect(sanitizeSettings({ childName: '   ' }).childName).toBe('');
      expect(sanitizeSettings({ childName: '  ana   clara ' }).childName).toBe('ANA CLARA');
      expect(sanitizeSettings({ childName: 'a'.repeat(40) }).childName).toHaveLength(24);
    });

    it('no primeiro acesso retorna childName vazio e não grava configurações antes do onboarding', async () => {
      const data = await loadPersistedData();
      expect(data.words).toHaveLength(28);
      expect(data.settings.childName).toBe('');
      expect(window.localStorage.getItem('alfabetiza_israel_settings_v1')).toBeNull();
    });

    it('preserva o nome já salvo de usuários existentes (ex.: ISRAEL)', async () => {
      window.localStorage.setItem(
        'alfabetiza_israel_settings_v1',
        JSON.stringify({ ...DEFAULT_SETTINGS, childName: 'ISRAEL' }),
      );

      const data = await loadPersistedData();
      expect(data.settings.childName).toBe('ISRAEL');
    });
  });
});
