# N-puzzle

Ett glidpussel (15-puzzle och liknande) byggt med React, TypeScript och Vite, med mörkt tema.

[![Spela live](https://img.shields.io/badge/%E2%96%B6%20Spela%20live-npuzzle.onrender.com-7c5cff?style=for-the-badge)](https://npuzzle.onrender.com)

- Välj storlek 3×3 till 6×6
- Klicka på rutor eller använd piltangenterna
- Räknar drag och tid
- Blandningen ger alltid ett lösbart pussel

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

Spelets regler ligger i `src/puzzle.ts` och testas i `src/puzzle.test.ts`. GitHub Actions kör typkontroll,
kodkontroll, tester och bygge vid varje uppladdning.
