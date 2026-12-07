# Heuristic Evaluation v2 — Filament Dashboard

**Date:** 2026-12-07  
**Target:** local `filament-dashboard/index.html` (working copy, includes uncommitted changes)  
**Framework:** Nielsen's 10 Usability Heuristics, grouped Perception / Comprehension / Operation  
**Evaluator:** Claude. Note: the same evaluator built several of the changes reviewed here, so independence on those is limited.  
**Compares to:** `heuristic-review.md` (v1, 2026-07-08). v1 files are unchanged. Join on **Issue ID** to compare.

---

## Summary Grades

| Category | v1 | v2 | Primary Driver |
|---|---|---|---|
| Perception | B | **B** | Low flag and Load Filament remove the dead ends. Remaining: Register tab styling, buried Swap, unmapped colors. |
| Comprehension | C+ | **B-** | Slot numbers now match the printer. Remaining: unfiltered savings total, slot context in Swap/Inventory, chart gaps. |
| Operation | C | **C+** | Date field, inline errors and slot guard help. Remaining: no Finished option on swap, and data lives in one browser (R1). |

Grades are the evaluator's judgment on the v1 scale, not a calibrated score.

## v1 → v2 at a glance

| Measure | Count |
|---|---|
| v1 findings | 18 |
| Fixed since v1 | 6 (C1, C4, N1, N4, P3, N5) |
| Withdrawn | 1 (N3, per owner) |
| Carried open from v1 | 11 |
| New in v2 | 9 (7 open, 2 fixed in the same cycle: V1, F2) |
| **Open now** | **18** — 2 Major, 11 Minor, 5 Cosmetic |

---

## Backlog — Recommended Priority Order

1. **O1** — Swap modal: option to mark the outgoing spool Finished
2. **R1** — Data retention and hosting: decide path (needs owner answers on devices, audience, sign-in, public vs private)
3. **N2** — Print Log search: savings total should follow the filter
4. **S1** — Show the slot in the Swap modal; add a Slot column to Inventory
5. **G1** — Weekly chart: include empty weeks
6. **K1** — Non-mouse way to reorder slots (Edit Spool Slot field or move buttons)
7. **A1** — ARIA roles for tabs; announce save; label the search box
8. Everything else at your discretion: P1, P2, P4, C2, C3, O4, O2, P5, C5, F1, F3

**R1 (data retention) was added to the backlog on 2026-12-07.** Open decisions before it can be scoped:

1. Devices: only this Mac, or also a phone / second computer?
2. Audience: just you, or others?
3. Sign-in: is a one-time Google sign-in per device acceptable?
4. Public vs private: portfolio material, or personal data?

Candidate options discussed: (A) GitHub Pages only, no sync; (B) Pages + Firebase; (C) Pages + Supabase; (D) data in a GitHub file via API (not recommended: token exposure). Free-tier terms need to be verified at signup.

---

## Open Findings

| ID | Sev | Category | Issue | vs v1 |
|---|---|---|---|---|
| O1 | [3] Major | Operation | Swap always sets the outgoing spool to Open | Unchanged |
| R1 | [3] Major | Operation | Data lives in one browser only; no backup or sync | New |
| C2 | [2] Minor | Comprehension | 'Closed/New' conflates two concepts | Unchanged |
| C3 | [2] Minor | Comprehension | Import and Export have equal visual weight | Unchanged |
| G1 | [2] Minor | Comprehension | Weekly chart omits empty weeks | New |
| N2 | [2] Minor | Comprehension | Print Log search shows the unfiltered savings total | Unchanged |
| S1 | [2] Minor | Comprehension | Swap modal and Inventory don't show slot context | New |
| A1 | [2] Minor | Operation | Tabs lack ARIA roles; success message not announced | New |
| K1 | [2] Minor | Operation | Slot reordering is mouse-only; drag grip barely visible | New |
| O4 | [2] Minor | Operation | No undo for deletion or for an accidental drag | Unchanged |
| P1 | [2] Minor | Perception | Register Print tab styled like a button | Unchanged |
| P2 | [2] Minor | Perception | Swap Filament is visually subordinate | Unchanged |
| P4 | [2] Minor | Perception | Delete ✕ hides its scope | Unchanged |
| C5 | [1] Cosmetic | Comprehension | Savings column header has no currency indicator | Unchanged |
| O2 | [1] Cosmetic | Operation | Register Print input is lost on page reload | Severity lowered |
| F1 | [1] Cosmetic | Perception | Print Log dates wrap; date inputs unstyled | New |
| F3 | [1] Cosmetic | Perception | Page overflows sideways at 390px wide | New |
| P5 | [1] Cosmetic | Perception | COLOR_MAP covers only 7 colors | Unchanged |

## New in v2 (detail)

**R1 — Data lives in one browser only; no backup or sync** `[3] Major` — Open  
*What:* All spools and prints (115 prints, 18 spools) are stored in this browser's localStorage. Clearing site data, changing browser or device, or resetting the profile loses everything. Export is manual and the app never shows when you last exported.  
*So what:* Months of history rest on one browser profile. A hosted copy would start empty on every other device. Recovery depends on an export the user may not have made recently.  
*Now what:* Choose a hosting + persistence path (candidate: GitHub Pages for hosting, a free cloud database such as Firebase for data, localStorage kept as a local cache). Interim: show a 'last exported' date and prompt after N days.  
*Status note:* New. Added to backlog by owner 2026-12-07. Pending decisions: devices, who sees it, sign-in, public vs private.

**V1 — No low-filament signal** `[3] Major` — Fixed  
*What:* Ender White showed 80g of 1000g with the same blue bar as a full spool. Nothing flagged a spool about to run out.  
*So what:* The core job of the tool is knowing what is left. Running out mid-print wastes time and filament.  
*Now what:* Flag spools under a threshold with a badge and a distinct bar color on AMS and Register Print.  
*Status note:* Found and fixed in the same cycle. Amber Low badge, plus amber bar on AMS, for spools under 100g (AMS Slots and Register Print). Threshold is LOW_STOCK_G in app.js.

**K1 — Slot reordering is mouse-only; drag grip barely visible** `[2] Minor` — Open  
*What:* Reordering works only by mouse drag. The grip glyph is very faint, and there is no keyboard or button alternative. Edit Spool has no Slot field.  
*So what:* Keyboard users cannot reorder; mouse users rely on the hint line to discover it. (Desktop-only MVP, so low urgency.)  
*Now what:* Add a Slot dropdown to Edit Spool or small move-left/right buttons on each card; make the grip more visible.  
*Status note:* New.

**S1 — Swap modal and Inventory don't show slot context** `[2] Minor` — Open  
*What:* The Swap modal says what is being removed but not which slot the new spool will take. The Inventory table has no Slot column, so a Loaded spool's position is only visible on the AMS tab.  
*So what:* Now that slots are meaningful, the places that change them should show them.  
*Now what:* Name the slot in the Swap modal ('Loading into Slot 2') and add a Slot column to Inventory.  
*Status note:* New.

**G1 — Weekly chart omits empty weeks** `[2] Minor` — Open  
*What:* Weekly Activity only plots weeks with prints, so the gap from Aug 17 to Nov 23 disappears and bars look adjacent.  
*So what:* Understates how long the printer sat idle and makes trends read as continuous.  
*Now what:* Plot every week in the range, showing zero weeks as empty bars.  
*Status note:* New.

**A1 — Tabs lack ARIA roles; success message not announced** `[2] Minor` — Open  
*What:* The tab bar has no tablist/tab/tabpanel roles or aria-selected. The 'Print logged' message is not a live region. The Print Log search box has no label (placeholder only).  
*So what:* Screen-reader users cannot tell which tab is active or hear that a print saved.  
*Now what:* Add role=tablist/tab/tabpanel and aria-selected, role=status on the success message, and an aria-label on the search box.  
*Status note:* New.

**F1 — Print Log dates wrap; date inputs unstyled** `[1] Cosmetic` — Open  
*What:* Every Print Log date wraps onto two lines ('Dec 7, / 2026'). Native date inputs in Register and the modals render in a different font and height than text inputs.  
*So what:* Rows are taller than needed and forms look slightly inconsistent.  
*Now what:* Keep dates on one line (no-wrap or a shorter format) and style date inputs to match.  
*Status note:* New.

**F2 — Remaining grams formatted inconsistently** `[1] Cosmetic` — Fixed  
*What:* Remaining grams showed as '80' in Inventory, '80.00g' on AMS and '1827g' on Stats.  
*So what:* Mixed precision looks like different numbers and invites mistrust.  
*Now what:* Standardize on one decimal everywhere.  
*Status note:* Fixed 2026-12-07. fmtG, the Inventory Remaining column and the Stats Remaining card all show one decimal.

**F3 — Page overflows sideways at 390px wide** `[1] Cosmetic` — Open  
*What:* At a 390px viewport the page scrolls horizontally.  
*So what:* Only matters if the tool is used on a phone, which the owner has scoped out for MVP.  
*Now what:* Defer. Revisit if hosting online makes phone use likely (see R1).  
*Status note:* New. Out of MVP scope (desktop only).

## Changed v1 findings (detail)

**O2 — Register Print input is lost on page reload** — Severity lowered 2 -> 1 and finding corrected. v1 said navigating away discards input; tested 2026-12-07: switching tabs keeps it. Only a page reload loses it.

**O4 — No undo for deletion or for an accidental drag** — Unchanged; scope widened. Drag-to-reorder (new) also has no undo, though a drag is easy to reverse by hand.

**P5 — COLOR_MAP covers only 7 colors** — Slightly worse: 3 of the 10 color names in the current data (Dark Green, Rainbow-Purple, Rainbow Green) fall back to gray.

---

## Fixed Since v1

| ID | Issue | Severity (before fix) | Resolution |
|---|---|---|---|
| C1 | Slot numbers don't match physical AMS position | [3] | Fixed 2026-12-07. Each loaded spool saves a physical slot (1-4); cards drag to reorder; old data migrated from load-date order so nothing shifted. |
| N1 | Register Print has no date field | [2] | Fixed 2026-12-07. 'Date printed' field defaults to today. Also fixed todayISO() using the UTC date (evening entries were stamped tomorrow). |
| C4 | alert() popups inconsistent with inline errors | [2] | Fixed 2026-12-07. All three alert() calls replaced by inline error messages (Register, Edit Print, Swap). |
| N4 | More than 4 spools can be set to Loaded | [2] | Fixed 2026-12-07. Add Spool and Edit Spool block a 5th Loaded spool with an inline message pointing to Swap. |
| P3 | Empty AMS slots are dead ends | [2] | Fixed 2026-12-07. Empty slots show a Load Filament button that opens a picker; the chosen spool takes that slot. |
| N5 | Grams entry allows over-drawing a spool | [1] | Resolved 2026-12-07 by owner decision: a pre-save 'will go negative' warning plus a Low flag under 100g (AMS + Register). Not a hard block, by design (negative grams are allowed). |
| V1 | No low-filament signal | [3] | Found and fixed in the same cycle. Amber Low badge, plus amber bar on AMS, for spools under 100g (AMS Slots and Register Print). Threshold is LOW_STOCK_G in app.js. |
| F2 | Remaining grams formatted inconsistently | [1] | Fixed 2026-12-07. fmtG, the Inventory Remaining column and the Stats Remaining card all show one decimal. |

## Withdrawn

**N3 — Sort arrows hidden until hover** — Withdrawn per owner review 2026-12-07 (owner judged the arrows visible and this not valid). Evaluator observation, recorded for comparison: the active column's arrow is always visible; other columns show no arrow until hover (CSS opacity 0).

---

## Comparison Notes

- Files: `filament-dashboard-heuristic-findings-v2-2026-12-07.csv` keeps the v1 column order, then adds `Version`, `First Seen`, `Status` (Open / Fixed / Withdrawn), `v1 Severity`, `Change Note`.
- `Severity` is the current severity for Open items and the severity before the fix for Fixed / Withdrawn items.
- v1 CSV has 18 rows; v2 has 27 (18 + 9 new). All v1 Issue IDs are preserved.
- Severity scale unchanged: 3 Major, 2 Minor, 1 Cosmetic.

## Method

- Walked every tab and modal in Chrome with the 2026-12-07 export loaded; checked each v1 finding against the code; ran targeted tests (tab-switch input retention, search savings total, 390px overflow, ARIA probes).
- Not tested: real-mouse drag in a headed browser (synthetic drag events only), screen readers, other browsers.
