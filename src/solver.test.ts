import { describe, expect, it } from 'vitest';
import { isSolved, shuffle, slide, solved, type Board } from './puzzle.ts';
import { distance, solve } from './solver.ts';

const play = (tiles: Board, moves: number[]) => moves.reduce((board, index) => slide(board, index, 3)!.tiles, tiles);

describe('distance', () => {
  it('räknar raka vägen hem för varje bricka', () => {
    expect(distance(solved(3), 3)).toBe(0);
    expect(distance([1, 2, 3, 4, 5, 6, 7, 0, 8], 3)).toBe(1);
  });
});

describe('solve', () => {
  it('gör ingenting med ett löst pussel', () => {
    expect(solve(solved(3), 3)).toEqual([]);
  });

  it('löser slumpade pussel', () => {
    for (let i = 0; i < 20; i++) {
      const tiles = shuffle(3);
      expect(isSolved(play(tiles, solve(tiles, 3)))).toBe(true);
    }
  });

  it('hittar den kortaste vägen även för ett av de svåraste lägena', () => {
    // Känt läge: inget 3×3-pussel kräver mer än 31 drag, och det här kräver just 31.
    const tiles = [8, 6, 7, 2, 5, 4, 3, 0, 1];
    const moves = solve(tiles, 3);
    expect(moves).toHaveLength(31);
    expect(isSolved(play(tiles, moves))).toBe(true);
  });

  it('säger till om pusslet är olösbart', () => {
    expect(() => solve([1, 2, 3, 4, 5, 6, 8, 7, 0], 3)).toThrow('går inte att lösa');
  });
});
