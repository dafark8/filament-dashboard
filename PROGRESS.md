# Filament Dashboard — Progress

**Last updated:** 2026-05-30

## Where we are
- **Phase 0: Scaffold** — done.
- **Phase 1: Import & read-only views** — done.
- **Phase 3 (partial): Tabs + Register Print** — done.
  - Three views (AMS Slots, Inventory, Print Log) are now tabs instead of stacked cards.
  - Fourth tab: "Register Print" with item name, checkbox filament list (grouped AMS / Shelf), grams per spool, optional cost saved.
  - Data persists in `localStorage` after first load (seeded from `data/spools.js` + `data/prints.js`). Registering a print updates remaining grams and print count on the affected spools.

## How to view
Double-click `index.html`. Use the tabs at the top to switch views. Register Print tab lets you log a new print and have it show up immediately in AMS Slots, Inventory, and Print Log.

**To reset data to original:** open browser DevTools console and run:
```js
localStorage.removeItem('fd_seeded'); location.reload();
```

## What's next
- **Filament management** (Phase 3 continued):
  - Add a new spool to inventory.
  - Change spool status (Closed/New → Loaded, Loaded → Open, mark Finished).
  - Assign/move spools between AMS slots (assign actual slot 1–4 positions).
  - Edit spool details (brand, color, type, starting volume).
- **Phase 2: Stats + charts** (could interleave with filament management):
  - Total grams printed, per brand / per material.
  - Retail value saved total (already shown in Print Log tab header).
  - Burn rate trend.
- **Phase 4: Polish + Export/Import JSON**

## Roadmap
- Phase 0: Scaffold — done
- Phase 1: Import + read-only views — done
- Phase 2: Stats + charts — pending
- Phase 3: Interactive editing — in progress (tabs + register print done; filament management next)
- Phase 4: Polish + Export/Import JSON

## Key decisions made
- Stack: plain HTML/CSS/JS, no server, no build step.
- Persistence: `localStorage` (keys: `fd_spools`, `fd_prints`, `fd_seeded`). Seeded from `data/*.js` on first visit. Export/Import JSON backup comes in Phase 4.
- Data model: normalized — `spools` (one row per spool) and `prints` (with `usage: [{spoolId, grams}]` array for multi-spool prints).
- Cost math (`$/g`) is deferred. Only "retail value saved from build-vs-buy" is tracked per print.
- AMS slot order: Loaded spools sorted by `dateLoaded` ascending → slot 1, 2, 3. Physical slot assignment not tracked yet (Phase 3 filament management).
- Negative `remainingG` is allowed (Excel had -2.99g, -16.44g — starting estimates were off / includes purge).
- Register Print checklist shows all non-Finished spools. Loaded spools appear under "In AMS", Open/Closed-New under "Shelf".

## How to resume
- Open a new Claude session and say "continue the filament dashboard project."
