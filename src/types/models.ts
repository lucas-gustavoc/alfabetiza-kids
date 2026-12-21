export type DifficultyLevel = 1 | 2 | 3;

export type ImageType = 'emoji' | 'photo';

export interface WordItem {
  id: string;
  word: string;
  syllables: string[];
  syllablePronunciations?: string[];
  wordPronunciation?: string;
  intruderSyllable?: string;
  intruderPronunciation?: string;
  imageType: ImageType;
  imageValue: string;
  cardColor: string;
  enabled: boolean;
  isDefault: boolean;
  createdAt: number;
}

export interface AppSettings {
  childName: string;
  roundSize: number;
  autoSpeakWord: boolean;
  soundEffects: boolean;
  speechRate: number;
  voiceURI: string | null;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  words: WordItem[];
}

export interface SyllableTile {
  tileId: string;
  text: string;
  pronunciation?: string;
  isIntruder: boolean;
}

export interface AttemptEvaluation {
  isCorrect: boolean;
  assembledWord: string;
  spokenErrorText: string;
}

export type AppScreen =
  | { name: 'home' }
  | { name: 'game'; level: DifficultyLevel; sessionKey: number }
  | { name: 'round-complete'; level: DifficultyLevel; wordsCompleted: number }
  | { name: 'parents' };
