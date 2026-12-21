const VOWEL_REGEX = /[AEIOUÁÉÍÓÚÂÊÔÃÕ]/i;

/**
 * Normaliza qualquer texto para caixa alta sem espaços extras.
 */
export function normalizeUpper(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLocaleUpperCase('pt-BR');
}

/**
 * Sugere uma separação silábica simples para palavras infantis (foco em CV e V),
 * sempre editável pelos pais no formulário.
 */
export function suggestSyllables(rawWord: string): string[] {
  const clean = normalizeUpper(rawWord).replace(/[^A-ZÁÉÍÓÚÂÊÔÃÕÇ]/gi, '');
  if (!clean) return [];

  const chars = Array.from(clean);
  const syllables: string[] = [];
  let buffer = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    const next2 = chars[i + 2];
    buffer += ch;

    if (VOWEL_REGEX.test(ch)) {
      // Se próximo caractere é consoante e depois vem vogal, fecha a sílaba aqui (ex: BO-LA)
      if (next && !VOWEL_REGEX.test(next) && next2 && VOWEL_REGEX.test(next2)) {
        syllables.push(buffer);
        buffer = '';
      } else if (next && VOWEL_REGEX.test(next)) {
        // Vogais seguidas (ex: CA-NO-A, CO-RO-A): separa hiato simples
        syllables.push(buffer);
        buffer = '';
      }
    }
  }

  if (buffer) {
    // Se sobrar uma consoante isolada no fim sem vogal, anexa à última sílaba
    if (syllables.length > 0 && !VOWEL_REGEX.test(buffer)) {
      syllables[syllables.length - 1] += buffer;
    } else {
      syllables.push(buffer);
    }
  }

  return syllables;
}

/**
 * Converte entrada digitada pelos pais (ex: "BO-LA", "BO LA", "BO, LA") em array de sílabas.
 */
export function parseSyllablesInput(raw: string): string[] {
  return raw
    .split(/[-,\s/]+/)
    .map((part) => normalizeUpper(part).replace(/[^A-ZÁÉÍÓÚÂÊÔÃÕÇ]/gi, ''))
    .filter(Boolean);
}

/**
 * Formata sílabas para exibição separada por hífen (ex: "BO - LA").
 */
export function formatSyllablesInput(syllables: string[]): string {
  return syllables.join('-');
}
