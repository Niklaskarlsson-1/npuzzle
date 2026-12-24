import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { arrowTarget, isSolved, shuffle, slide, type Board } from './puzzle.ts';

/** CSS-variabler som brädet och brickorna använder för sin layout. */
type BoardStyle = CSSProperties & { '--n': number };
type TileStyle = CSSProperties & { '--row': number; '--col': number };

const SIZES = [3, 4, 5, 6] as const;

export default function App() {
  const [size, setSize] = useState<number>(4);
  const [tiles, setTiles] = useState<Board>(() => shuffle(4));
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);

  const choseWithPointer = useRef(false);

  const won = isSolved(tiles);

  const newGame = useCallback((n: number = size) => {
    setSize(n);
    setTiles(shuffle(n));
    setMoves(0);
    setSeconds(0);
    setStarted(false);
  }, [size]);

  const tryMove = useCallback((index: number) => {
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
    const onKey = (e: KeyboardEvent) => {
      if (!e.key.startsWith('Arrow') || e.altKey || e.ctrlKey || e.metaKey) return;
      // I storleksmenyn ska pilarna byta storlek, inte flytta rutor.
      if (e.target instanceof HTMLSelectElement) return;
      e.preventDefault();
      const target = arrowTarget(e.key, tiles, size);
      if (target !== null) tryMove(target);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tiles, size, tryMove]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const boardStyle: BoardStyle = { '--n': size };

  return (
    <main className="app">
      <h1>N-puzzle</h1>

      <div className="controls">
        <label>
          Storlek{' '}
          <select
            value={size}
            onPointerDown={() => (choseWithPointer.current = true)}
            onKeyDown={() => (choseWithPointer.current = false)}
            onChange={(e) => {
              newGame(Number(e.target.value));
              // Efter ett val med mus eller finger ska pilarna styra pusslet direkt.
              if (choseWithPointer.current) e.target.blur();
            }}
          >
            {SIZES.map((n) => (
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

      <div className={`board${won ? ' won' : ''}`} style={boardStyle}>
        {tiles.map((value, index) => {
          if (value === 0) return null;
          const correct = value === index + 1;
          const tileStyle: TileStyle = {
            '--row': Math.floor(index / size),
            '--col': index % size,
          };
          return (
            <button
              key={value}
              className={`tile${correct ? ' correct' : ''}`}
              style={tileStyle}
              onClick={() => tryMove(index)}
            >
              {value}
            </button>
          );
        })}
      </div>

      {/* role="status" läses upp av skärmläsare när texten kommer. */}
      <div role="status">
        {won && (
          <p className="win">
            Löst på {moves} drag och {time}! 🎉{' '}
            <button className="primary" onClick={() => newGame()}>Spela igen</button>
          </p>
        )}
      </div>

      <p className="hint">Klicka på en ruta eller använd piltangenterna.</p>
    </main>
  );
}
