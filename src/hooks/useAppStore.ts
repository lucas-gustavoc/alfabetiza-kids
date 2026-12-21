import { useCallback, useEffect, useState } from 'react';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import {
  loadPersistedData,
  saveSettings,
  saveWords,
} from '../services/storageService';
import type { AppSettings, BackupPayload, WordItem } from '../types/models';

export interface AppStore {
  ready: boolean;
  words: WordItem[];
  settings: AppSettings;
  addWord: (word: WordItem) => Promise<void>;
  updateWord: (word: WordItem) => Promise<void>;
  deleteWord: (id: string) => Promise<void>;
  toggleWordEnabled: (id: string) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  restoreBackup: (payload: BackupPayload) => Promise<void>;
  resetDefaultWords: () => Promise<void>;
}

export function useAppStore(): AppStore {
  const [ready, setReady] = useState(false);
  const [words, setWords] = useState<WordItem[]>(() => createDefaultWords());
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let mounted = true;
    loadPersistedData()
      .then((data) => {
        if (!mounted) return;
        setWords(data.words);
        setSettings(data.settings);
        setReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const addWord = useCallback(async (word: WordItem) => {
    setWords((prev) => {
      const next = [word, ...prev];
      void saveWords(next);
      return next;
    });
  }, []);

  const updateWord = useCallback(async (word: WordItem) => {
    setWords((prev) => {
      const next = prev.map((item) => (item.id === word.id ? word : item));
      void saveWords(next);
      return next;
    });
  }, []);

  const deleteWord = useCallback(async (id: string) => {
    setWords((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void saveWords(next);
      return next;
    });
  }, []);

  const toggleWordEnabled = useCallback(async (id: string) => {
    setWords((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      );
      void saveWords(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      void saveSettings(next);
      return next;
    });
  }, []);

  const restoreBackup = useCallback(async (payload: BackupPayload) => {
    setWords(payload.words);
    setSettings(payload.settings);
    await Promise.all([saveWords(payload.words), saveSettings(payload.settings)]);
  }, []);

  const resetDefaultWords = useCallback(async () => {
    const defaults = createDefaultWords();
    setWords(defaults);
    await saveWords(defaults);
  }, []);

  return {
    ready,
    words,
    settings,
    addWord,
    updateWord,
    deleteWord,
    toggleWordEnabled,
    updateSettings,
    restoreBackup,
    resetDefaultWords,
  };
}
