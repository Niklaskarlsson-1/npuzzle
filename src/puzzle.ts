/** Brädet som platt lista, läst rad för rad. 0 är den tomma rutan. */
export type Board = number[];

// Löst bräde: [1, 2, ..., n*n-1, 0].
export function solved(n: number): Board {
  return [...Array(n * n - 1).keys()].map((i) => i + 1).concat(0);
}

export function isSolved(tiles: Board): boolean {
  return tiles.every((t, i) => (i === tiles.length - 1 ? t === 0 : t === i + 1));
}

// Grannar till en position (upp, ner, vänster, höger).
export function neighbors(index: number, n: number): number[] {
  const r = Math.floor(index / n);
  const c = index % n;
  const result: number[] = [];
  if (r > 0) result.push(index - n);
  if (r < n - 1) result.push(index + n);
  if (c > 0) result.push(index - 1);
  if (c < n - 1) result.push(index + 1);
  return result;
}

// Blanda genom slumpmässiga giltiga drag från löst läge,
// så att pusslet alltid går att lösa.
export function shuffle(n: number): Board {
  const tiles = solved(n);
  let blank = tiles.length - 1;
  let prev = -1;
  const steps = n * n * 30;
  for (let i = 0; i < steps; i++) {
    const options = neighbors(blank, n).filter((x) => x !== prev);
    const next = options[Math.floor(Math.random() * options.length)];
    [tiles[blank], tiles[next]] = [tiles[next], tiles[blank]];
    prev = blank;
    blank = next;
  }
  return isSolved(tiles) ? shuffle(n) : tiles;
}

// Klick på en ruta i samma rad/kolumn som den tomma flyttar hela raden.
export function slide(
  tiles: Board,
  index: number,
  n: number
): { tiles: Board; count: number } | null {
  const blank = tiles.indexOf(0);
  const br = Math.floor(blank / n), bc = blank % n;
  const r = Math.floor(index / n), c = index % n;
  if (index === blank || (r !== br && c !== bc)) return null;

  const step = r === br ? (c > bc ? 1 : -1) : (r > br ? n : -n);
  const next = [...tiles];
  let pos = blank;
  let count = 0;
  while (pos !== index) {
    next[pos] = next[pos + step];
    pos += step;
    count++;
  }
  next[index] = 0;
  return { tiles: next, count };
}

/** Rutan som en piltangent flyttar in i den tomma, eller null om ingen finns där. */
export function arrowTarget(key: string, tiles: Board, n: number): number | null {
  const blank = tiles.indexOf(0);
  const r = Math.floor(blank / n), c = blank % n;
  if (key === 'ArrowUp' && r < n - 1) return blank + n;
  if (key === 'ArrowDown' && r > 0) return blank - n;
  if (key === 'ArrowLeft' && c < n - 1) return blank + 1;
  if (key === 'ArrowRight' && c > 0) return blank - 1;
  return null;
}
