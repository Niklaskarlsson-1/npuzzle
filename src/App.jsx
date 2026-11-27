import { useCallback, useEffect, useState } from 'react';

// Löst bräde: [1, 2, ..., n*n-1, 0] där 0 är den tomma rutan.
function solved(n) {
  return [...Array(n * n - 1).keys()].map((i) => i + 1).concat(0);
}

function isSolved(tiles) {
  return tiles.every((t, i) => (i === tiles.length - 1 ? t === 0 : t === i + 1));
}

// Grannar till en position (upp, ner, vänster, höger).
function neighbors(index, n) {
  const r = Math.floor(index / n);
  const c = index % n;
  const result = [];
  if (r > 0) result.push(index - n);
  if (r < n - 1) result.push(index + n);
  if (c > 0) result.push(index - 1);
  if (c < n - 1) result.push(index + 1);
  return result;
}

// Blanda genom slumpmässiga giltiga drag från löst läge,
// så att pusslet alltid går att lösa.
function shuffle(n) {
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
function slide(tiles, index, n) {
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

export default function App() {
  const [size, setSize] = useState(4);
  const [tiles, setTiles] = useState(() => shuffle(4));
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);

  const won = isSolved(tiles);

  const newGame = useCallback((n = size) => {
    setSize(n);
    setTiles(shuffle(n));
    setMoves(0);
    setSeconds(0);
    setStarted(false);
  }, [size]);

  const tryMove = useCallback((index) => {
    if (won) return;
    const result = slide(tiles, index, size);
    if (!result) return;
    setTiles(result.tiles);
    setMoves((m) => m + result.count);
    setStarted(true);
  }, [tiles, size, won]);

  // Timer
  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);

  // Piltangenter: flytta rutan som ligger bredvid den tomma.
  useEffect(() => {
    const onKey = (e) => {
      const blank = tiles.indexOf(0);
      const r = Math.floor(blank / size), c = blank % size;
      const map = {
        ArrowUp: r < size - 1 ? blank + size : -1,
        ArrowDown: r > 0 ? blank - size : -1,
        ArrowLeft: c < size - 1 ? blank + 1 : -1,
        ArrowRight: c > 0 ? blank - 1 : -1,
      };
      if (e.key in map) {
        e.preventDefault();
        if (map[e.key] >= 0) tryMove(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tiles, size, tryMove]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <main className="app">
      <h1>N-puzzle</h1>

      <div className="controls">
        <label>
          Storlek{' '}
          <select value={size} onChange={(e) => newGame(Number(e.target.value))}>
            {[3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n}×{n}</option>
            ))}
          </select>
        </label>
        <button className="primary" onClick={() => newGame()}>Blanda</button>
      </div>

      <div className="stats">
        <div className="stat"><span className="label">Drag</span><span className="value">{moves}</span></div>
        <div className="stat"><span className="label">Tid</span><span className="value">{time}</span></div>
      </div>

      <div
        className={`board${won ? ' won' : ''}`}
        style={{ '--n': size }}
      >
        {tiles.map((value, index) => {
          if (value === 0) return null;
          const correct = value === index + 1;
          return (
            <button
              key={value}
              className={`tile${correct ? ' correct' : ''}`}
              style={{
                '--row': Math.floor(index / size),
                '--col': index % size,
              }}
              onClick={() => tryMove(index)}
            >
              {value}
            </button>
          );
        })}
      </div>

      {won && (
        <p className="win">
          Löst på {moves} drag och {time}! 🎉{' '}
          <button className="primary" onClick={() => newGame()}>Spela igen</button>
        </p>
      )}

      <p className="hint">Klicka på en ruta eller använd piltangenterna.</p>
    </main>
  );
}
