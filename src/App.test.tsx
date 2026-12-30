import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.tsx';
import { newGame, newState } from './game.ts';
import { save } from './storage.ts';

// Två drag från löst: tryck på 7 och sedan 8, eller vänsterpil två gånger.
const NEARLY = [1, 2, 3, 4, 5, 6, 0, 7, 8];

function start(tiles = NEARLY) {
  const state = newState({ size: 3 });
  save({ ...state, games: { ...state.games, 3: newGame(tiles) } });
  return render(<App />);
}
const press = (key: string, target: Element = document.body) => fireEvent.keyDown(target, { key });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const value = (name: string) => screen.getByText(name, { selector: 'dt' }).nextSibling?.textContent;
const seconds = (n: number) => act(() => vi.advanceTimersByTime(n * 1000));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('spelet', () => {
  it('går att vinna med piltangenter och sparar rekordet', () => {
    start();
    press('ArrowLeft');
    seconds(3);
    press('ArrowLeft');
    expect(screen.getByText('Löst på 2 drag och 0:03. Nytt rekord!')).toBeTruthy();
    expect(value('Rekord')).toBe('2 drag, 0:03');

    seconds(5);
    expect(value('Tid')).toBe('0:03');
  });

  it('fortsätter där man var efter en omladdning', () => {
    const { unmount } = start();
    click(/^7,/);
    unmount();
    render(<App />);
    expect(value('Drag')).toBe('1');
    expect(screen.getByRole('button', { name: '7, rad 3, kolumn 1' })).toBeTruthy();
  });

  it('pausar klockan när fliken inte syns', () => {
    start();
    press('ArrowLeft');
    seconds(2);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    fireEvent(document, new Event('visibilitychange'));
    seconds(60);
    expect(value('Tid')).toBe('0:02');
  });

  it('flyttar inte brickor när pilarna används bland storlekarna', () => {
    start();
    press('ArrowLeft', screen.getByRole('radio', { name: '3×3' }));
    expect(value('Drag')).toBe('0');
  });

  // React avbryter glidningen om den flyttar brickornas element, så ordningen får aldrig ändras.
  it('behåller brickornas ordning i sidan när de flyttas', () => {
    const { container } = start([1, 2, 3, 4, 0, 5, 6, 7, 8]);
    const before = [...container.querySelectorAll('.tile')];
    for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']) press(key);
    expect(value('Drag')).toBe('4');
    const moved = new MutationObserver(() => {});
    moved.observe(container.querySelector('.board')!, { childList: true });
    press('ArrowDown');
    expect(moved.takeRecords()).toEqual([]);
    expect([...container.querySelectorAll('.tile')]).toEqual(before);
  });
});

describe('visa lösningen', () => {
  it('spelar upp den kortaste lösningen utan att ge rekord', () => {
    start();
    click('Visa lösningen');
    expect(screen.getByRole('button', { name: 'Stoppa' })).toBeTruthy();
    seconds(1);
    expect(screen.getByText(/Löst med hjälp av datorn/)).toBeTruthy();
    expect(value('Drag')).toBe('2');
    expect(value('Rekord')).toBe('Inget än');
  });

  it('finns bara för 3×3', () => {
    start();
    fireEvent.click(screen.getByRole('radio', { name: '4×4' }));
    expect(screen.queryByRole('button', { name: 'Visa lösningen' })).toBeNull();
  });
});
