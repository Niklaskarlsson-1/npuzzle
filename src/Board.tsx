import type { CSSProperties } from 'react';
import type { Board as Tiles } from './puzzle.ts';

/** CSS-variabler som brädet och brickorna använder för sin layout. */
type Style = CSSProperties & { '--n'?: number; '--row'?: number; '--col'?: number };

type Props = { tiles: Tiles; size: number; onMove: (index: number) => void };

export function Board({ tiles, size, onMove }: Props) {
  const boardStyle: Style = { '--n': size };

  // Brickorna ritas alltid i nummerordning och får sin plats med CSS. Om de ritades i brädets
  // ordning skulle React flytta elementen i sidan, och då avbryts glidningen för vissa drag.
  return (
    <div className="board" style={boardStyle}>
      {Array.from({ length: size * size - 1 }, (_, i) => {
        const value = i + 1;
        const index = tiles.indexOf(value);
        const row = Math.floor(index / size);
        const col = index % size;
        // Färgen följer brickans rätta plats, så ett löst bräde blir helt schackrutigt.
        const red = (Math.floor(i / size) + (i % size)) % 2 === 0;
        const style: Style = { '--row': row, '--col': col };
        return (
          <button
            key={value}
            type="button"
            className={red ? 'tile red' : 'tile'}
            style={style}
            aria-label={`${value}, rad ${row + 1}, kolumn ${col + 1}`}
            onClick={() => onMove(index)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
