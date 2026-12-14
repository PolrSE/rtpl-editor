# AGENTS.md – rtpl-editor

Regler för AI-agenter (Claude Code m.fl.) och andra som ändrar i repot.

## Arbetsflöde

- **Gren och PR, aldrig direkt på `main`** (Kenny, 2026-12-14). Gör ändringen på en gren
  (`feature/…`, `fix/…`, `chore/…`), pusha grenen och öppna en pull request mot `main`.
  `main` byggs till GitHub Pages, så det som mergas går ut direkt.
- Kör `npm test` och `npm run build` före commit. `web/rtpl-editor.html` är byggd från
  `src/*.ts`, `web/app.js` och `web/index.src.html` och committas tillsammans med källorna.
- Uppdatera `README.md` när något ändras som en användare märker.

## Kunddata

Repot är publikt. Lägg aldrig in kundmallar, kundnamn eller annan kunddata: inte i kod, tester,
exempel, commit-meddelanden eller PR-texter. Exempelmallar byggs för hand i `src/examples.ts`.

## Språk

Svenska i UI, dokumentation, kommentarer och commit-meddelanden.
