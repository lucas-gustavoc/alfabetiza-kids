export interface MathChallenge {
  a: number;
  b: number;
  prompt: string;
  answer: number;
}

/**
 * Gera uma conta simples de adição (resultado entre 10 e 18):
 * instantânea para adultos e segura contra toques acidentais de crianças de 5 anos.
 */
export function generateMathChallenge(rng: () => number = Math.random): MathChallenge {
  const a = Math.floor(rng() * 6) + 4; // 4..9
  const minB = Math.max(3, 10 - a);
  const maxB = 9;
  const b = Math.floor(rng() * (maxB - minB + 1)) + minB;
  return {
    a,
    b,
    prompt: `${a} + ${b} = ?`,
    answer: a + b,
  };
}
