// Spool inventory — migrated from "Filament Tracking.xlsx" (Active and Available sheet).
// One row per physical spool. status values: Loaded | Open | Closed/New | Finished.
// remainingG can be slightly negative (Excel had -2.99g, -16.44g) — starting estimates were off / includes purge.
// extrasOnShelf = number of duplicate unopened spools of the same brand+color+type sitting on the shelf.

window.SPOOLS = [
  { id: 1,  brand: "Bambu",     color: "Green",  type: "PLA Basic",   status: "Loaded",     dateLoaded: "2026-05-16", dateCompleted: null,         startingVolumeG: 325,  remainingG: 202.02, numberOfPrints: 4,  extrasOnShelf: 1 },
  { id: 2,  brand: "Inland",    color: "Green",  type: "PLA+",        status: "Loaded",     dateLoaded: "2026-05-21", dateCompleted: null,         startingVolumeG: 1000, remainingG: 619.88, numberOfPrints: 6,  extrasOnShelf: 0 },
  { id: 3,  brand: "Bambu",     color: "White",  type: "PLA Basic",   status: "Loaded",     dateLoaded: "2026-05-29", dateCompleted: null,         startingVolumeG: 1000, remainingG: 998,    numberOfPrints: 1,  extrasOnShelf: 0 },
  { id: 4,  brand: "Bambu",     color: "Black",  type: "PLA Basic",   status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 5,  brand: "Bambu",     color: "Grey",   type: "PLA Basic",   status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 6,  brand: "Polymaker", color: "Black",  type: "PLA Pro",     status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 7,  brand: "Polymaker", color: "White",  type: "PLA Pro",     status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 8,  brand: "Polymaker", color: "Blue",   type: "PLA Pro",     status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 9,  brand: "Polymaker", color: "Red",    type: "PLA Pro",     status: "Closed/New", dateLoaded: null,         dateCompleted: null,         startingVolumeG: 1000, remainingG: 1000,   numberOfPrints: 0,  extrasOnShelf: 0 },
  { id: 10, brand: "Bambu",     color: "White",  type: "PLA Support", status: "Open",       dateLoaded: "2026-05-16", dateCompleted: null,         startingVolumeG: 250,  remainingG: 127.02, numberOfPrints: 1,  extrasOnShelf: 0 },
  { id: 11, brand: "Inland",    color: "Grey",   type: "PLA+",        status: "Finished",   dateLoaded: "2026-05-16", dateCompleted: "2026-05-24", startingVolumeG: 1000, remainingG: -2.99,  numberOfPrints: 14, extrasOnShelf: 0 },
  { id: 12, brand: "Bambu",     color: "Orange", type: "PLA Basic",   status: "Finished",   dateLoaded: "2026-05-16", dateCompleted: "2026-05-29", startingVolumeG: 325,  remainingG: -16.44, numberOfPrints: 7,  extrasOnShelf: 0 },
];
