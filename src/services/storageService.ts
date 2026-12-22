import { CARD_PALETTE, createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import { normalizeUpper } from '../engine/syllableHelper';
import type { AppSettings, BackupPayload, WordItem } from '../types/models';

const DB_NAME = 'alfabetiza-israel-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

const WORDS_KEY = 'words';
const SETTINGS_KEY = 'settings';

const LS_WORDS_KEY = 'alfabetiza_israel_words_v1';
const LS_SETTINGS_KEY = 'alfabetiza_israel_settings_v1';

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  if (!hasIndexedDb()) return null;
  try {
    const db = await openDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  if (!hasIndexedDb()) return false;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

function lsGet<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function lsSet<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Em caso de quota cheia no localStorage (muitas fotos), o IndexedDB já garante a persistência
  }
}

export async function loadPersistedData(): Promise<{
  words: WordItem[];
  settings: AppSettings;
}> {
  const [idbWords, idbSettings] = await Promise.all([
    idbGet<WordItem[]>(WORDS_KEY),
    idbGet<AppSettings>(SETTINGS_KEY),
  ]);

  const rawWords = idbWords ?? lsGet<WordItem[]>(LS_WORDS_KEY);
  const rawSettings = idbSettings ?? lsGet<AppSettings>(LS_SETTINGS_KEY);

  const words =
    Array.isArray(rawWords) && rawWords.length > 0
      ? rawWords.map(sanitizeWordItem).filter((w): w is WordItem => w !== null)
      : createDefaultWords();

  const settings = sanitizeSettings(rawSettings);

  // Garante inicialização das palavras padrão na primeira execução
  if (!rawWords || words.length === 0) {
    const seeded = createDefaultWords();
    await saveWords(seeded);
    if (rawSettings) {
      await saveSettings(settings);
    }
    return { words: seeded, settings };
  }

  return { words, settings };
}

export async function saveWords(words: WordItem[]): Promise<void> {
  const savedInIdb = await idbSet(WORDS_KEY, words);
  if (!savedInIdb) {
    lsSet(LS_WORDS_KEY, words);
  } else {
    // Tenta espelhar no localStorage também quando couber, sem falhar caso haja fotos grandes
    lsSet(LS_WORDS_KEY, words);
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await idbSet(SETTINGS_KEY, settings);
  lsSet(LS_SETTINGS_KEY, settings);
}

export function sanitizeSettings(input: unknown): AppSettings {
  const raw = (input && typeof input === 'object' ? input : {}) as Partial<AppSettings>;
  const childName =
    typeof raw.childName === 'string' && raw.childName.trim()
      ? normalizeUpper(raw.childName).slice(0, 24)
      : DEFAULT_SETTINGS.childName;

  const roundSize =
    typeof raw.roundSize === 'number' && Number.isFinite(raw.roundSize)
      ? Math.max(1, Math.min(20, Math.round(raw.roundSize)))
      : DEFAULT_SETTINGS.roundSize;

  const speechRate =
    typeof raw.speechRate === 'number' && Number.isFinite(raw.speechRate)
      ? Math.max(0.55, Math.min(1.2, Number(raw.speechRate.toFixed(2))))
      : DEFAULT_SETTINGS.speechRate;

  return {
    childName,
    roundSize,
    autoSpeakWord: typeof raw.autoSpeakWord === 'boolean' ? raw.autoSpeakWord : DEFAULT_SETTINGS.autoSpeakWord,
    soundEffects: typeof raw.soundEffects === 'boolean' ? raw.soundEffects : DEFAULT_SETTINGS.soundEffects,
    speechRate,
    voiceURI: typeof raw.voiceURI === 'string' && raw.voiceURI.trim() ? raw.voiceURI : null,
  };
}

export function sanitizeWordItem(input: unknown): WordItem | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Partial<WordItem>;

  if (!Array.isArray(raw.syllables)) return null;
  const syllables = raw.syllables
    .filter((s): s is string => typeof s === 'string')
    .map((s) => normalizeUpper(s))
    .filter(Boolean);

  if (syllables.length < 2 || syllables.length > 5) return null;

  const word =
    typeof raw.word === 'string' && raw.word.trim()
      ? normalizeUpper(raw.word)
      : syllables.join('');

  const imageType = raw.imageType === 'photo' ? 'photo' : 'emoji';
  const imageValue =
    typeof raw.imageValue === 'string' && raw.imageValue.trim()
      ? raw.imageValue.trim()
      : '⭐';

  const syllablePronunciations = Array.isArray(raw.syllablePronunciations)
    ? syllables.map((_, idx) => {
        const val = raw.syllablePronunciations?.[idx];
        return typeof val === 'string' ? val.trim() : '';
      })
    : undefined;

  const hasAnyPron = syllablePronunciations?.some(Boolean);

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `word-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    word,
    syllables,
    syllablePronunciations: hasAnyPron ? syllablePronunciations : undefined,
    wordPronunciation:
      typeof raw.wordPronunciation === 'string' && raw.wordPronunciation.trim()
        ? raw.wordPronunciation.trim()
        : undefined,
    intruderSyllable:
      typeof raw.intruderSyllable === 'string' && raw.intruderSyllable.trim()
        ? normalizeUpper(raw.intruderSyllable)
        : undefined,
    intruderPronunciation:
      typeof raw.intruderPronunciation === 'string' && raw.intruderPronunciation.trim()
        ? raw.intruderPronunciation.trim()
        : undefined,
    imageType,
    imageValue,
    cardColor:
      typeof raw.cardColor === 'string' && raw.cardColor.startsWith('#')
        ? raw.cardColor
        : CARD_PALETTE[0],
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : true,
    isDefault: Boolean(raw.isDefault),
    createdAt: typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
  };
}

export function createBackupPayload(settings: AppSettings, words: WordItem[]): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: sanitizeSettings(settings),
    words: words.map((w) => ({ ...w, syllables: [...w.syllables] })),
  };
}

export function parseAndValidateBackup(jsonString: string): BackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('O arquivo selecionado não é um JSON válido.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Estrutura de backup inválida.');
  }

  const candidate = parsed as Partial<BackupPayload>;
  if (candidate.version !== 1) {
    throw new Error('Versão de backup não reconhecida.');
  }

  if (!Array.isArray(candidate.words) || candidate.words.length === 0) {
    throw new Error('O backup não contém nenhuma palavra válida.');
  }

  const sanitizedWords = candidate.words
    .map(sanitizeWordItem)
    .filter((w): w is WordItem => w !== null);

  if (sanitizedWords.length === 0) {
    throw new Error('Nenhuma palavra válida foi encontrada no arquivo de backup.');
  }

  return {
    version: 1,
    exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
    settings: sanitizeSettings(candidate.settings),
    words: sanitizedWords,
  };
}

export function buildBackupFilename(
  childName: string,
  dateStr = new Date().toISOString().slice(0, 10),
): string {
  const slug = childName
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug
    ? `alfabetiza-${slug}-backup-${dateStr}.json`
    : `alfabetiza-backup-${dateStr}.json`;
}

export function downloadBackupFile(settings: AppSettings, words: WordItem[]): void {
  const payload = createBackupPayload(settings, words);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = buildBackupFilename(settings.childName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
