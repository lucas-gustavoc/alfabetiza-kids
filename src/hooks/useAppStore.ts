import { useCallback, useEffect, useState } from 'react';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import { normalizeUpper } from '../engine/syllableHelper';
import {
  loadPersistedData,
  saveSettings,
  saveWords,
} from '../services/storageService';
import type { AppSettings, BackupPayload, WordItem } from '../types/models';

export interface AppStore {
  ready: boolean;
  needsOnboarding: boolean;
  words: WordItem[];
  settings: AppSettings;
  addWord: (word: WordItem) => Promise<void>;
  updateWord: (word: WordItem) => Promise<void>;
  deleteWord: (id: string) => Promise<void>;
  toggleWordEnabled: (id: string) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  completeOnboarding: (childName: string) => Promise<void>;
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

  const completeOnboarding = useCallback(async (rawName: string) => {
    const cleanName = normalizeUpper(rawName).slice(0, 24);
    if (!cleanName) return;
    let savePromise: Promise<void> = Promise.resolve();
    setSettings((prev) => {
      const next = { ...prev, childName: cleanName };
      savePromise = saveSettings(next);
      return next;
    });
    await savePromise;
  }, []);

  const restoreBackup = useCallback(async (payload: BackupPayload) => {
    setWords(payload.words);
    let finalSettings = payload.settings;
    setSettings((prev) => {
      finalSettings = payload.settings.childName
        ? payload.settings
        : { ...payload.settings, childName: prev.childName };
      return finalSettings;
    });
    await Promise.all([saveWords(payload.words), saveSettings(finalSettings)]);
  }, []);

  const resetDefaultWords = useCallback(async () => {
    const defaults = createDefaultWords();
    setWords(defaults);
    await saveWords(defaults);
  }, []);

  const needsOnboarding = settings.childName.trim().length === 0;

  return {
    ready,
    needsOnboarding,
    words,
    settings,
    addWord,
    updateWord,
    deleteWord,
    toggleWordEnabled,
    updateSettings,
    completeOnboarding,
    restoreBackup,
    resetDefaultWords,
  };
}
