import { describe, expect, it } from 'vitest';
import { arrowTarget, isSolved, neighbors, shuffle, slide, solved, type Board } from './puzzle.ts';

/** Räknar inversioner: ett oberoende sätt att avgöra om ett pussel går att lösa. */
function solvable(tiles: Board, n: number): boolean {
  const values = tiles.filter((t) => t !== 0);
  let inversions = 0;
  for (let i = 0; i < values.length; i++)
    for (let j = i + 1; j < values.length; j++) if (values[i] > values[j]) inversions++;
  if (n % 2 === 1) return inversions % 2 === 0;
  const blankRowFromBottom = n - Math.floor(tiles.indexOf(0) / n);
  return (inversions + blankRowFromBottom) % 2 === 1;
}

describe('shuffle', () => {
  it.each([3, 4, 5, 6])('ger alltid ett lösbart och olöst pussel (%i×%i)', (n) => {
    for (let i = 0; i < 200; i++) {
      const tiles = shuffle(n);
      expect([...tiles].sort((a, b) => a - b)).toEqual([...Array(n * n).keys()]);
      expect(solvable(tiles, n)).toBe(true);
      expect(isSolved(tiles)).toBe(false);
    }
  });

  it('testets egen kontroll känner igen ett olösbart pussel', () => {
    expect(solvable([1, 2, 3, 4, 5, 6, 8, 7, 0], 3)).toBe(false);
    expect(solvable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0], 4)).toBe(false);
  });
});

describe('isSolved', () => {
  it('kräver rätt ordning och tom ruta sist', () => {
    expect(isSolved(solved(4))).toBe(true);
    expect(isSolved([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(false);
  });
});

describe('slide', () => {
  it('flyttar en ruta bredvid den tomma', () => {
    expect(slide(solved(3), 7, 3)).toEqual({ tiles: [1, 2, 3, 4, 5, 6, 7, 0, 8], count: 1 });
  });

  it('flyttar hela raden eller kolumnen och räknar varje ruta', () => {
    expect(slide(solved(3), 6, 3)).toEqual({ tiles: [1, 2, 3, 4, 5, 6, 0, 7, 8], count: 2 });
    expect(slide(solved(3), 2, 3)).toEqual({ tiles: [1, 2, 0, 4, 5, 3, 7, 8, 6], count: 2 });
  });

  it('nekar den tomma rutan och rutor i andra rader och kolumner', () => {
    expect(slide(solved(3), 8, 3)).toBeNull();
    expect(slide(solved(3), 0, 3)).toBeNull();
  });

  it('ändrar inte det gamla brädet', () => {
    const tiles = solved(3);
    slide(tiles, 6, 3);
    expect(tiles).toEqual(solved(3));
  });
});

describe('neighbors', () => {
  it('går inte runt kanterna', () => {
    expect(neighbors(0, 3).sort()).toEqual([1, 3]);
    expect(neighbors(5, 3).sort()).toEqual([2, 4, 8]);
    expect(neighbors(4, 3).sort()).toEqual([1, 3, 5, 7]);
  });
});

describe('arrowTarget', () => {
  it('flyttar rutan i pilens riktning', () => {
    const middle = [1, 2, 3, 4, 0, 5, 6, 7, 8];
    expect(arrowTarget('ArrowUp', middle, 3)).toBe(7);
    expect(arrowTarget('ArrowDown', middle, 3)).toBe(1);
    expect(arrowTarget('ArrowLeft', middle, 3)).toBe(5);
    expect(arrowTarget('ArrowRight', middle, 3)).toBe(3);
  });

  it('ger null vid kanten och för andra tangenter', () => {
    expect(arrowTarget('ArrowUp', solved(3), 3)).toBeNull();
    expect(arrowTarget('ArrowLeft', solved(3), 3)).toBeNull();
    expect(arrowTarget('Enter', solved(3), 3)).toBeNull();
  });
});
