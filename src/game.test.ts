import { beforeEach, describe, expect, it } from 'vitest';
import { formatTime, isBetter, newGame, newState, reducer, type Action, type State } from './game.ts';
import { load, save } from './storage.ts';

// Två drag från löst: tryck på ruta 7 och sedan 8.
const NEARLY = [1, 2, 3, 4, 5, 6, 0, 7, 8];

const start = (tiles = NEARLY): State => {
  const state = newState({ size: 3 });
  return { ...state, games: { ...state.games, 3: newGame(tiles) } };
};
const run = (state: State, ...actions: Action[]) => actions.reduce(reducer, state);

describe('drag och vinst', () => {
  it('räknar varje bricka som flyttas', () => {
    expect(run(start(), { type: 'move', index: 8 }).games[3].moves).toBe(2);
  });

  it('bryr sig inte om rutor som inte går att flytta', () => {
    const state = start();
    expect(run(state, { type: 'move', index: 1 })).toBe(state);
  });

  it('låser brädet när pusslet är löst', () => {
    const won = run(start(), { type: 'move', index: 8 });
    expect(run(won, { type: 'move', index: 7 })).toBe(won);
    expect(run(won, { type: 'undo' })).toBe(won);
  });
});

describe('ångra', () => {
  it('flyttar tillbaka brickorna och räknar det som drag', () => {
    const state = run(start(), { type: 'move', index: 0 }, { type: 'undo' });
    expect(state.games[3]).toMatchObject({ tiles: NEARLY, moves: 4, history: [] });
  });

  it('gör ingenting när inget är gjort', () => {
    const state = start();
    expect(run(state, { type: 'undo' })).toBe(state);
  });
});

describe('rekord', () => {
  it('sparar första vinsten och byter bara till bättre resultat', () => {
    const first = run(start(), { type: 'tick' }, { type: 'move', index: 8 });
    expect(first).toMatchObject({ newBest: true, best: { 3: { moves: 2, seconds: 1 } } });

    const worse = run(first, { type: 'shuffle', tiles: NEARLY }, { type: 'move', index: 0 }, { type: 'undo' }, { type: 'move', index: 8 });
    expect(worse).toMatchObject({ newBest: false, best: { 3: { moves: 2, seconds: 1 } } });
  });

  it('jämför drag först och sedan tid', () => {
    expect(isBetter({ moves: 9, seconds: 99 }, { moves: 10, seconds: 1 })).toBe(true);
    expect(isBetter({ moves: 10, seconds: 2 }, { moves: 10, seconds: 1 })).toBe(false);
  });

  it('räknar inte spel som datorn har hjälpt till med', () => {
    const state = run(start(), { type: 'solve', solution: [7, 8] }, { type: 'step' }, { type: 'step' });
    expect(state.games[3].tiles).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
    expect(state).toMatchObject({ newBest: false, best: {} });
  });

  it('räknar inte heller om spelaren stoppar datorn och gör klart själv', () => {
    const state = run(start(), { type: 'solve', solution: [7, 8] }, { type: 'step' }, { type: 'stop' }, { type: 'move', index: 8 });
    expect(state.games[3].moves).toBe(2);
    expect(state.best).toEqual({});
  });
});

describe('storlek', () => {
  it('behåller det pågående spelet när man byter fram och tillbaka', () => {
    const state = run(start(), { type: 'move', index: 7 });
    const back = run(state, { type: 'size', size: 5 }, { type: 'size', size: 3 });
    expect(back.games[3]).toEqual(state.games[3]);
  });
});

describe('sparade spel', () => {
  beforeEach(() => localStorage.clear());

  it('kommer tillbaka som de var', () => {
    const state = run(start(), { type: 'move', index: 7 }, { type: 'tick' });
    save(state);
    expect(newState(load())).toMatchObject({ size: 3, games: state.games });
  });

  it('startar ett nytt spel om det sparade är trasigt', () => {
    localStorage.setItem('npuzzle', '{trasig');
    expect(newState(load()).size).toBe(4);

    localStorage.setItem('npuzzle', JSON.stringify({ size: 9, games: { 3: newGame([1, 1, 1, 4, 5, 6, 7, 8, 0]) }, best: { 3: 'x' } }));
    const state = newState(load());
    expect(state.size).toBe(4);
    expect(state.best).toEqual({});
    expect(new Set(state.games[3].tiles).size).toBe(9);
  });
});

it('visar tiden i minuter och sekunder', () => {
  expect(formatTime(5)).toBe('0:05');
  expect(formatTime(125)).toBe('2:05');
});
