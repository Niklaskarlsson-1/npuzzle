import { SIZES, type Best, type Game, type Saved, type Size } from './game.ts';

const KEY = 'npuzzle';

/** Hämtar sparade spel. Allt som ser fel ut hoppas över, så att spelet alltid startar. */
export function load(): Partial<Saved> {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return {
      size: SIZES.find((n) => n === data.size),
      games: pick(data.games, isGame) as Saved['games'],
      best: pick(data.best, isBest),
    };
  } catch {
    return {};
  }
}

export function save({ size, games, best }: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ size, games, best }));
  } catch {
    // Fullt eller avstängt i webbläsaren. Spelet fungerar ändå, men sparas inte.
  }
}

function pick<T>(data: unknown, valid: (value: unknown, n: Size) => value is T): Partial<Record<Size, T>> {
  const result: Partial<Record<Size, T>> = {};
  for (const n of SIZES) {
    const value = (data as Record<Size, unknown> | undefined)?.[n];
    if (valid(value, n)) result[n] = value;
  }
  return result;
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

function isBest(value: unknown): value is Best {
  const best = value as Best | undefined;
  return isCount(best?.moves) && isCount(best?.seconds);
}

function isGame(value: unknown, n: Size): value is Game {
  const game = value as Game | undefined;
  return (
    isBest(game) &&
    typeof game.helped === 'boolean' &&
    Array.isArray(game.history) &&
    game.history.every((index) => isCount(index) && index < n * n) &&
    Array.isArray(game.tiles) &&
    game.tiles.length === n * n &&
    // Varje bricka ska finnas exakt en gång.
    [...Array(n * n).keys()].every((tile) => game.tiles.includes(tile))
  );
}
