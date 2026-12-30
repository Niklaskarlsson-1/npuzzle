import { useEffect, useEffectEvent, useReducer, useRef } from 'react';
import { Board } from './Board.tsx';
import { formatTime, newState, reducer, SIZES } from './game.ts';
import { useInterval, useVisible } from './hooks.ts';
import { arrowTarget, isSolved, shuffle } from './puzzle.ts';
import { solve } from './solver.ts';
import { load, save } from './storage.ts';

const STEP_MS = 280;

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, () => newState(load()));
  const { size, games, best, solution, newBest, message } = state;
  const { tiles, moves, seconds, history, helped } = games[size];
  const won = isSolved(tiles);
  const solving = solution.length > 0;
  const record = best[size];

  const visible = useVisible();
  const choseWithPointer = useRef(false);

  useEffect(() => save({ size, games, best }), [size, games, best]);

  // Klockan går från första draget och pausar när fliken inte syns.
  useInterval(() => dispatch({ type: 'tick' }), moves > 0 && !won && !solving && visible ? 1000 : null);
  useInterval(() => dispatch({ type: 'step' }), solving ? STEP_MS : null);

  // Piltangenter: flytta brickan som ligger bredvid den tomma rutan.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!e.key.startsWith('Arrow') || e.altKey || e.ctrlKey || e.metaKey) return;
    // Bland storlekarna ska pilarna byta storlek, inte flytta brickor.
    if (e.target instanceof HTMLInputElement) return;
    e.preventDefault();
    const index = arrowTarget(e.key, tiles, size);
    if (index !== null) dispatch({ type: 'move', index });
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <main className="app">
      <div className="top">
        <h1>N-puzzle</h1>

        <fieldset
          className="sizes"
          onPointerDown={() => (choseWithPointer.current = true)}
          onKeyDown={() => (choseWithPointer.current = false)}
        >
          <legend className="visually-hidden">Storlek</legend>
          {SIZES.map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="size"
                checked={n === size}
                onChange={(e) => {
                  dispatch({ type: 'size', size: n });
                  // Efter ett val med mus eller finger ska pilarna styra pusslet direkt.
                  if (choseWithPointer.current) e.target.blur();
                }}
              />
              {n}×{n}
            </label>
          ))}
        </fieldset>

        <dl className="stats">
          <div><dt>Drag</dt><dd>{moves}</dd></div>
          <div><dt>Tid</dt><dd>{formatTime(seconds)}</dd></div>
          <div><dt>Rekord</dt><dd>{record ? `${record.moves} drag, ${formatTime(record.seconds)}` : 'Inget än'}</dd></div>
        </dl>
      </div>

      <Board tiles={tiles} size={size} onMove={(index) => dispatch({ type: 'move', index })} />

      <div className="bottom">
        <p className="hint">
          {won ? (
            <strong>{wonText(moves, seconds, helped, newBest)}</strong>
          ) : (
            <>
              Lägg 1 till {size * size - 1} i ordning. Tryck på en bricka som ligger i linje med den tomma
              rutan<span className="keys"> eller använd piltangenterna</span>.
            </>
          )}
        </p>
        <div className="buttons">
          <button type="button" className="primary" onClick={() => dispatch({ type: 'shuffle', tiles: shuffle(size) })}>
            {won ? 'Spela igen' : 'Blanda om'}
          </button>
          <button type="button" disabled={history.length === 0 || won || solving} onClick={() => dispatch({ type: 'undo' })}>
            Ångra
          </button>
          {/* 3×3 har 181 440 lägen och går att söka igenom. 4×4 har över tio biljoner. */}
          {size === 3 &&
            (solving ? (
              <button type="button" onClick={() => dispatch({ type: 'stop' })}>Stoppa</button>
            ) : (
              <button type="button" disabled={won} onClick={() => dispatch({ type: 'solve', solution: solve(tiles, size) })}>
                Visa lösningen
              </button>
            ))}
        </div>
      </div>

      <div role="status" className="visually-hidden">{message}</div>
    </main>
  );
}

function wonText(moves: number, seconds: number, helped: boolean, newBest: boolean): string {
  if (helped) return 'Löst med hjälp av datorn. Det räknas inte som rekord.';
  return `Löst på ${moves} drag och ${formatTime(seconds)}.${newBest ? ' Nytt rekord!' : ''}`;
}
