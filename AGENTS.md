# AGENTS.md – rtpl-editor

Regler för AI-agenter (Claude Code m.fl.) och andra som ändrar i repot.

## Arbetsflöde

- **Direkt på `main`, ingen gren eller PR** (Kenny, 2026-12-14). Committa och pusha till `main`.
  `main` byggs till GitHub Pages, så det som pushas går ut direkt.
- **"PR" från Kenny betyder "pusha"** (Kenny, 2026-12-14): committa och pusha det som är klart till
  `main`. Öppna ingen pull request.
- Kör `npm test` och `npm run build` före commit. `web/rtpl-editor.html` är byggd från
  `src/*.ts`, `web/app.js` och `web/index.src.html` och committas tillsammans med källorna.
- Uppdatera `README.md` när något ändras som en användare märker.

## Kunddata

Repot är publikt. Lägg aldrig in kundmallar, kundnamn eller annan kunddata: inte i kod, tester,
exempel, commit-meddelanden eller PR-texter. Exempelmallar byggs för hand i `src/examples.ts`.

## Språk

Svenska i UI, dokumentation, kommentarer och commit-meddelanden.
