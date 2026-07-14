# Heuristic Evaluation — Filament Dashboard

**Date:** 2026-07-08
**Target:** `filament-dashboard/index.html`
**Framework:** Nielsen's 10 Usability Heuristics
**Evaluator:** Claude

---

## Summary Grades

| Category | Grade | Primary Driver |
|---|---|---|
| Perception | **B** | Clean layout; Swap CTA buried; empty slots are dead ends |
| Comprehension | **C+** | Edit Print added clarity; slot-number mismatch persists |
| Operation | **C** | Swap-to-Finished gap unresolved; Register Print has no date field |

---

## Unresolved Issues (flagged in prior review, still present)

| ID | Severity | Issue |
|---|---|---|
| C1 | **[3] Major** | Slot numbers (1–4) assigned by load order, not physical AMS position. Mismatch with machine labeling. |
| O1 | **[3] Major** | Swap modal always sets outgoing spool to "Open" — no option to mark Finished when emptied. Requires 3-step detour via Inventory → Edit. |
| C4 | [2] Minor | Two places use `alert()` (app.js lines 369, 715, 972) while rest of UI uses inline `.input-error` styles. |
| P1 | [2] Minor | "Register Print" tab is right-aligned, blue, bold — looks like a CTA button, behaves like a nav tab. |
| P2 | [2] Minor | "Swap Filament" button is ghost-styled and at the bottom of each slot card — visually subordinate to static metadata. |
| P3/O3 | [2] Minor | Empty AMS slots show no action path (e.g. "Load spool →"). Dead end. |
| P4 | [2] Minor | Delete in Print Log shows only "✕" — destructive scope (delete + return filament) only revealed in modal. |
| O2 | [2] Minor | Navigating away from Register Print mid-entry silently discards input. No draft persistence, no warning. |
| C2 | [2] Minor | "Closed/New" status label conflates two concepts. "Sealed" or "New" would be cleaner. |
| C3 | [2] Minor | Import and Export have identical visual weight; Import overwrites all data. |
| O4 | [2] Minor | No undo for deletion; Export is the only recovery path. |
| P5 | [1] Cosmetic | COLOR_MAP covers only 7 named colors; anything else renders as gray. |
| C5 | [1] Cosmetic | "Savings" column header has no currency indicator; cell values show "$" but the header doesn't. |

---

## New Issues (post–May 30 commits: sorting, Print Log search/edit)

**N1 — Register Print has no date field** `[2] Minor`
The form always logs the print as today's date (`todayISO()`), with no way to set a custom date at log time. Backdating requires finding the entry in Print Log → Edit. The Edit Print modal already has a date field — parity is missing in Register.

**N2 — Print Log search: savings total reflects all prints, not filtered results** `[2] Minor`
When a search is active, the summary reads: `"3 of 12 prints matching 'X' · $450.00 retail value saved"`. The $450 is cumulative across all 12 prints, not the 3 filtered ones. Users interpreting this as savings for a specific spool or item will be misled. (app.js lines 195–197.)

**N3 — Columns not visibly marked as sortable before interaction** `[2] Minor`
Sort arrows are hidden (`opacity: 0`) and only appear on hover. No signal that columns are sortable at all on first visit. Applies to both Inventory and Print Log tables.

**N4 — More than 4 spools can be set to "Loaded"** `[2] Minor`
Edit Spool allows setting any spool to "Loaded" regardless of how many are already loaded. The AMS view silently shows only the first 4 by `dateLoaded`. Extras remain "Loaded" in Inventory — a status that no longer reflects reality.

**N5 — Grams entry allows over-drawing a spool** `[1] Cosmetic`
Register Print accepts any positive grams value. A post-submission warning fires when `remainingG ≤ 0`, but no pre-submission guard exists. `remainingG` can go significantly negative with no clear correction path.

---

## Recommended Priority Order

1. **C1** — Physical AMS slot mapping *(investigate before building; may require data model change)*
2. **O1** — Swap modal: option to mark outgoing spool Finished
3. **N1** — Add date field to Register Print form
4. **C4** — Replace both `alert()` calls with inline error messages
5. **N2** — Fix savings total in Print Log search summary to reflect filtered results only
6. **N3** — Add persistent sort indicator so columns are visibly sortable by default
7. **N4** — Guard against marking more than 4 spools as Loaded simultaneously
8. Everything else at your discretion

---

## Severity Reference

| Score | Label | Meaning |
|---|---|---|
| 0 | No Issue | Compliance met |
| 1 | Cosmetic | Fix if time permits |
| 2 | Minor | Low priority fix |
| 3 | Major | High priority; meaningfully impedes real workflow |
| 4 | Catastrophe | Blocks user progression entirely |
