# N-puzzle

Ett glidpussel i webbläsaren, som de gamla femtonspelen i fickformat. Byggt med React, TypeScript och Vite.

[![Spela live](https://img.shields.io/badge/Spela%20live-npuzzle.onrender.com-b4281e?style=for-the-badge)](https://npuzzle.onrender.com)

![Spelet med ett blandat 4×4-bräde](docs/spel.jpg)

- Fyra storlekar, från 3×3 till 6×6. Varje storlek har sitt eget pågående spel.
- Tryck på en bricka eller använd piltangenterna. En hel rad kan flyttas på en gång.
- Spelet och rekorden sparas i webbläsaren, så inget försvinner vid omladdning.
- **Visa lösningen** räknar ut den kortaste vägen för 3×3 och spelar upp den.
- Blandningen ger alltid ett pussel som går att lösa.
- Ljust och mörkt läge efter datorns inställning. Fungerar med skärmläsare.

## Så hittar datorn den kortaste lösningen

Lösaren i `src/solver.ts` använder A*, en sökning som undersöker det mest lovande läget först. För varje läge
räknar den ihop gjorda drag och det minsta antal drag som kan återstå, alltså hur långt brickorna har kvar
till sina platser. Uppskattningen är aldrig för hög, och därför är den första lösningen också den kortaste.

Ett 3×3-pussel har 181 440 möjliga lägen och kräver högst 31 drag. Ett 4×4-pussel har över tio biljoner lägen, så där
räcker inte metoden till och knappen visas inte.

## Kom igång

```bash
npm install
npm run dev
```

Öppna sedan http://localhost:5173.

## Tester

```bash
npm run lint
npm test
```

De 38 testerna täcker reglerna, lösaren, det som sparas och själva gränssnittet. GitHub Actions kör typkontroll,
kodkontroll, tester och bygge vid varje uppladdning.

## Koden

| Fil | Innehåll |
| --- | --- |
| `src/puzzle.ts` | Reglerna: blanda, flytta och känna igen ett löst bräde |
| `src/solver.ts` | Sökningen efter den kortaste lösningen |
| `src/game.ts` | Spelets läge: drag, tid, ångra och rekord |
| `src/storage.ts` | Sparar i webbläsaren och hoppar över trasiga data |
| `src/App.tsx`, `src/Board.tsx` | Det som syns på skärmen |
