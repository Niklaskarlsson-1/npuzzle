import { isSolved, shuffle, slide, type Board } from './puzzle.ts';

export const SIZES = [3, 4, 5, 6] as const;
export type Size = (typeof SIZES)[number];

export type Game = {
  tiles: Board;
  moves: number;
  seconds: number;
  /** Var den tomma rutan var före varje drag. Räcker för att ångra. */
  history: number[];
  /** Datorn har hjälpt till, så resultatet räknas inte som rekord. */
  helped: boolean;
};

export type Best = { moves: number; seconds: number };

/** Det som sparas i webbläsaren: ett pågående spel och ett rekord per storlek. */
export type Saved = {
  size: Size;
  games: Record<Size, Game>;
  best: Partial<Record<Size, Best>>;
};

export type State = Saved & {
  /** Drag som är kvar när datorn visar lösningen. */
  solution: number[];
  /** Det senaste vunna spelet blev ett rekord. */
  newBest: boolean;
  /** Text för skärmläsare om det som nyss hände. */
  message: string;
};

export type Action =
  | { type: 'size'; size: Size }
  | { type: 'shuffle'; tiles: Board }
  | { type: 'move'; index: number }
  | { type: 'undo' }
  | { type: 'tick' }
  | { type: 'solve'; solution: number[] }
  | { type: 'step' }
  | { type: 'stop' };

export function newGame(tiles: Board): Game {
  return { tiles, moves: 0, seconds: 0, history: [], helped: false };
}

export function newState(saved?: Partial<Saved>): State {
  const games = Object.fromEntries(
    SIZES.map((n) => [n, saved?.games?.[n] ?? newGame(shuffle(n))])
  ) as Record<Size, Game>;
  return { size: saved?.size ?? 4, games, best: saved?.best ?? {}, solution: [], newBest: false, message: '' };
}

/** Färre drag är bättre. Vid lika många drag avgör tiden. */
export function isBetter(result: Best, best: Best | undefined): boolean {
  if (!best) return true;
  return result.moves < best.moves || (result.moves === best.moves && result.seconds < best.seconds);
}

export function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Alla ändringar i spelet går genom den här funktionen. */
export function reducer(state: State, action: Action): State {
  const game = state.games[state.size];

  switch (action.type) {
    case 'size':
      return { ...state, size: action.size, solution: [], newBest: false, message: '' };

    case 'shuffle':
      return { ...withGame(state, newGame(action.tiles)), solution: [], newBest: false, message: 'Nytt spel' };

    case 'move':
      if (state.solution.length > 0 || isSolved(game.tiles)) return state;
      return move(state, action.index);

    case 'undo': {
      const previous = game.history.at(-1);
      if (previous === undefined || state.solution.length > 0 || isSolved(game.tiles)) return state;
      // Ett ångrat drag är också ett drag: brickan flyttas tillbaka.
      const next = move(state, previous);
      return withGame(next, { ...next.games[next.size], history: game.history.slice(0, -1) });
    }

    case 'tick':
      return withGame(state, { ...game, seconds: game.seconds + 1 });

    case 'solve':
      return { ...withGame(state, { ...game, helped: true }), solution: action.solution, message: 'Datorn löser pusslet' };

    case 'step': {
      const [index, ...rest] = state.solution;
      if (index === undefined) return state;
      const next = { ...move(state, index), solution: rest };
      return rest.length > 0 ? { ...next, message: state.message } : next;
    }

    case 'stop':
      return { ...state, solution: [], message: 'Stoppat' };
  }
}

function withGame(state: State, game: Game): State {
  return { ...state, games: { ...state.games, [state.size]: game } };
}

function move(state: State, index: number): State {
  const { size, best } = state;
  const game = state.games[size];
  const result = slide(game.tiles, index, size);
  if (!result) return state;

  const moves = game.moves + result.count;
  const next = withGame(state, {
    ...game,
    tiles: result.tiles,
    moves,
    history: [...game.history, game.tiles.indexOf(0)],
  });

  if (!isSolved(result.tiles)) return { ...next, message: describeMove(game.tiles, index, result.count, size) };

  const score = { moves, seconds: game.seconds };
  const newBest = !game.helped && isBetter(score, best[size]);
  return {
    ...next,
    newBest,
    best: newBest ? { ...best, [size]: score } : best,
    message: `Löst på ${moves} drag`,
  };
}

function describeMove(before: Board, index: number, count: number, n: number): string {
  if (count > 1) return `${count} brickor flyttade`;
  const blank = before.indexOf(0);
  return `Bricka ${before[index]} till rad ${Math.floor(blank / n) + 1}, kolumn ${(blank % n) + 1}`;
}
