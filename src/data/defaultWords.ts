import type { AppSettings, WordItem } from '../types/models';

export const DEFAULT_SETTINGS: AppSettings = {
  childName: 'ISRAEL',
  roundSize: 5,
  autoSpeakWord: true,
  soundEffects: true,
  speechRate: 0.85,
  voiceURI: null,
};

export const CARD_PALETTE: string[] = [
  '#FEF3C7', // Amarelo mel suave
  '#DBEAFE', // Azul céu suave
  '#D1FAE5', // Verde menta suave
  '#FCE7F3', // Rosa algodão suave
  '#EDE9FE', // Lavanda suave
  '#FFEDD5', // Pêssego suave
  '#E0F2FE', // Azul piscina suave
  '#ECFCCB', // Lima suave
];

export const INTRUDER_SYLLABLE_POOL: string[] = [
  'BA', 'BE', 'BI', 'BO', 'BU',
  'CA', 'CO', 'CU',
  'DA', 'DE', 'DI', 'DO', 'DU',
  'FA', 'FE', 'FI', 'FO', 'FU',
  'GA', 'GO', 'GU',
  'JA', 'JE', 'JI', 'JO', 'JU',
  'LA', 'LE', 'LI', 'LO', 'LU',
  'MA', 'ME', 'MI', 'MO', 'MU',
  'NA', 'NE', 'NI', 'NO', 'NU',
  'PA', 'PE', 'PI', 'PO', 'PU',
  'RA', 'RE', 'RI', 'RO', 'RU',
  'SA', 'SE', 'SI', 'SO', 'SU',
  'TA', 'TE', 'TI', 'TO', 'TU',
  'VA', 'VE', 'VI', 'VO', 'VU',
];

const BASE_TIME = 1735689600000;

interface SeedWord {
  id: string;
  word: string;
  syllables: string[];
  syllablePronunciations?: string[];
  wordPronunciation?: string;
  emoji: string;
  cardColor: string;
}

const SEED_WORDS: SeedWord[] = [
  // Nível 1 — 14 palavras de 2 sílabas simples (CV)
  {
    id: 'default-bola',
    word: 'BOLA',
    syllables: ['BO', 'LA'],
    syllablePronunciations: ['bó', 'la'],
    emoji: '⚽',
    cardColor: '#DBEAFE',
  },
  {
    id: 'default-pato',
    word: 'PATO',
    syllables: ['PA', 'TO'],
    syllablePronunciations: ['pá', 'to'],
    emoji: '🦆',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-gato',
    word: 'GATO',
    syllables: ['GA', 'TO'],
    syllablePronunciations: ['gá', 'to'],
    emoji: '🐱',
    cardColor: '#FFEDD5',
  },
  {
    id: 'default-vaca',
    word: 'VACA',
    syllables: ['VA', 'CA'],
    syllablePronunciations: ['vá', 'ca'],
    emoji: '🐄',
    cardColor: '#D1FAE5',
  },
  {
    id: 'default-sapo',
    word: 'SAPO',
    syllables: ['SA', 'PO'],
    syllablePronunciations: ['sá', 'po'],
    emoji: '🐸',
    cardColor: '#ECFCCB',
  },
  {
    id: 'default-dado',
    word: 'DADO',
    syllables: ['DA', 'DO'],
    syllablePronunciations: ['dá', 'do'],
    emoji: '🎲',
    cardColor: '#EDE9FE',
  },
  {
    id: 'default-lobo',
    word: 'LOBO',
    syllables: ['LO', 'BO'],
    syllablePronunciations: ['lô', 'bo'],
    emoji: '🐺',
    cardColor: '#E0F2FE',
  },
  {
    id: 'default-bolo',
    word: 'BOLO',
    syllables: ['BO', 'LO'],
    syllablePronunciations: ['bô', 'lo'],
    emoji: '🍰',
    cardColor: '#FCE7F3',
  },
  {
    id: 'default-casa',
    word: 'CASA',
    syllables: ['CA', 'SA'],
    syllablePronunciations: ['cá', 'za'],
    emoji: '🏠',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-cama',
    word: 'CAMA',
    syllables: ['CA', 'MA'],
    syllablePronunciations: ['câ', 'ma'],
    emoji: '🛏️',
    cardColor: '#DBEAFE',
  },
  {
    id: 'default-bota',
    word: 'BOTA',
    syllables: ['BO', 'TA'],
    syllablePronunciations: ['bó', 'ta'],
    emoji: '🥾',
    cardColor: '#FFEDD5',
  },
  {
    id: 'default-copo',
    word: 'COPO',
    syllables: ['CO', 'PO'],
    syllablePronunciations: ['có', 'po'],
    emoji: '🥤',
    cardColor: '#E0F2FE',
  },
  {
    id: 'default-vela',
    word: 'VELA',
    syllables: ['VE', 'LA'],
    syllablePronunciations: ['vé', 'la'],
    emoji: '🕯️',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-luva',
    word: 'LUVA',
    syllables: ['LU', 'VA'],
    syllablePronunciations: ['lu', 'va'],
    emoji: '🧤',
    cardColor: '#FCE7F3',
  },

  // Nível 2 — 14 palavras de 3 sílabas simples (CV)
  {
    id: 'default-banana',
    word: 'BANANA',
    syllables: ['BA', 'NA', 'NA'],
    syllablePronunciations: ['ba', 'nâ', 'na'],
    emoji: '🍌',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-tomate',
    word: 'TOMATE',
    syllables: ['TO', 'MA', 'TE'],
    syllablePronunciations: ['to', 'má', 'te'],
    emoji: '🍅',
    cardColor: '#FCE7F3',
  },
  {
    id: 'default-batata',
    word: 'BATATA',
    syllables: ['BA', 'TA', 'TA'],
    syllablePronunciations: ['ba', 'tá', 'ta'],
    emoji: '🥔',
    cardColor: '#FFEDD5',
  },
  {
    id: 'default-macaco',
    word: 'MACACO',
    syllables: ['MA', 'CA', 'CO'],
    syllablePronunciations: ['ma', 'cá', 'co'],
    emoji: '🐵',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-cavalo',
    word: 'CAVALO',
    syllables: ['CA', 'VA', 'LO'],
    syllablePronunciations: ['ca', 'vá', 'lo'],
    emoji: '🐴',
    cardColor: '#FFEDD5',
  },
  {
    id: 'default-sapato',
    word: 'SAPATO',
    syllables: ['SA', 'PA', 'TO'],
    syllablePronunciations: ['sa', 'pá', 'to'],
    emoji: '👟',
    cardColor: '#DBEAFE',
  },
  {
    id: 'default-janela',
    word: 'JANELA',
    syllables: ['JA', 'NE', 'LA'],
    syllablePronunciations: ['ja', 'né', 'la'],
    emoji: '🪟',
    cardColor: '#E0F2FE',
  },
  {
    id: 'default-camelo',
    word: 'CAMELO',
    syllables: ['CA', 'ME', 'LO'],
    syllablePronunciations: ['ca', 'mê', 'lo'],
    emoji: '🐪',
    cardColor: '#FEF3C7',
  },
  {
    id: 'default-coruja',
    word: 'CORUJA',
    syllables: ['CO', 'RU', 'JA'],
    syllablePronunciations: ['co', 'ru', 'ja'],
    emoji: '🦉',
    cardColor: '#EDE9FE',
  },
  {
    id: 'default-jacare',
    word: 'JACARÉ',
    syllables: ['JA', 'CA', 'RÉ'],
    syllablePronunciations: ['ja', 'ca', 'ré'],
    emoji: '🐊',
    cardColor: '#D1FAE5',
  },
  {
    id: 'default-pepino',
    word: 'PEPINO',
    syllables: ['PE', 'PI', 'NO'],
    syllablePronunciations: ['pe', 'pi', 'no'],
    emoji: '🥒',
    cardColor: '#ECFCCB',
  },
  {
    id: 'default-pipoca',
    word: 'PIPOCA',
    syllables: ['PI', 'PO', 'CA'],
    syllablePronunciations: ['pi', 'pó', 'ca'],
    emoji: '🍿',
    cardColor: '#FCE7F3',
  },
  {
    id: 'default-panela',
    word: 'PANELA',
    syllables: ['PA', 'NE', 'LA'],
    syllablePronunciations: ['pa', 'né', 'la'],
    emoji: '🍳',
    cardColor: '#E0F2FE',
  },
  {
    id: 'default-girafa',
    word: 'GIRAFA',
    syllables: ['GI', 'RA', 'FA'],
    syllablePronunciations: ['ji', 'rá', 'fa'],
    emoji: '🦒',
    cardColor: '#FEF3C7',
  },
];

export function createDefaultWords(): WordItem[] {
  return SEED_WORDS.map((seed, index) => ({
    id: seed.id,
    word: seed.word,
    syllables: [...seed.syllables],
    syllablePronunciations: seed.syllablePronunciations
      ? [...seed.syllablePronunciations]
      : undefined,
    wordPronunciation: seed.wordPronunciation,
    imageType: 'emoji',
    imageValue: seed.emoji,
    cardColor: seed.cardColor,
    enabled: true,
    isDefault: true,
    createdAt: BASE_TIME + index * 1000,
  }));
}
