import { isSolved, neighbors, type Board } from './puzzle.ts';

/** Ett läge som sökningen har nått, och hur den kom dit. */
type Step = { tiles: Board; key: string; cost: number; index: number; from: Step | null };

/**
 * Minsta antal drag som kan återstå: varje bricka måste minst gå raka vägen hem.
 * Det kan ta längre tid, men aldrig kortare.
 */
export function distance(tiles: Board, n: number): number {
  return tiles.reduce((sum, value, index) => {
    if (value === 0) return sum;
    const home = value - 1;
    const rows = Math.abs(Math.floor(home / n) - Math.floor(index / n));
    return sum + rows + Math.abs((home % n) - (index % n));
  }, 0);
}

/**
 * Kortaste lösningen, som en lista med rutor att trycka på (A*-sökning).
 *
 * Lägena sorteras efter gjorda drag + minsta möjliga drag kvar, och det mest
 * lovande undersöks först. Då är det första lösta läget också det kortaste.
 * Tänkt för 3×3. Större bräden har för många lägen för den här metoden.
 */
export function solve(start: Board, n: number): number[] {
  const first: Step = { tiles: start, key: start.join(), cost: 0, index: -1, from: null };
  const cheapest = new Map([[first.key, 0]]);
  // queue[t] har de lägen där gjorda + återstående drag är minst t.
  const queue: Step[][] = [];
  const add = (step: Step) => (queue[step.cost + distance(step.tiles, n)] ??= []).push(step);
  add(first);

  for (let total = 0; total < queue.length; total++) {
    for (let step = queue[total]?.pop(); step; step = queue[total].pop()) {
      if (isSolved(step.tiles)) return path(step);
      if (step.cost > cheapest.get(step.key)!) continue; // En kortare väg hit finns redan.

      const blank = step.tiles.indexOf(0);
      for (const index of neighbors(blank, n)) {
        const tiles = [...step.tiles];
        [tiles[blank], tiles[index]] = [tiles[index], 0];
        const next: Step = { tiles, key: tiles.join(), cost: step.cost + 1, index, from: step };
        if (next.cost >= (cheapest.get(next.key) ?? Infinity)) continue;
        cheapest.set(next.key, next.cost);
        add(next);
      }
    }
  }
  throw new Error('Pusslet går inte att lösa');
}

function path(last: Step): number[] {
  const moves: number[] = [];
  for (let step = last; step.from; step = step.from) moves.unshift(step.index);
  return moves;
}
