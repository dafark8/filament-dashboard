// Print log — migrated from "Filament Tracking.xlsx" (Active and Available sheet, rows 13+).
// Each print: one item, optional savingsUSD (build-vs-buy), and a usage array of {spoolId, grams}.
// Multi-spool prints get multiple usage entries. spoolId matches data/spools.js.

window.PRINTS = [
  { id: 1,  date: "2026-05-16", item: "Benchy",                                                       savingsUSD: null, usage: [{ spoolId: 1, grams: 11.6 }] },
  { id: 2,  date: "2026-05-16", item: "Scraper",                                                      savingsUSD: 2,    usage: [{ spoolId: 12, grams: 2.45 }] },
  { id: 3,  date: "2026-05-16", item: "Spool Holder",                                                 savingsUSD: null, usage: [{ spoolId: 12, grams: 5.14 }] },
  { id: 4,  date: "2026-05-16", item: "Spool Holder",                                                 savingsUSD: null, usage: [{ spoolId: 12, grams: 5.14 }] },
  { id: 5,  date: "2026-05-16", item: "Poop Chute",                                                   savingsUSD: null, usage: [{ spoolId: 11, grams: 120.85 }] },
  { id: 6,  date: "2026-05-17", item: "Riser and Calibration Test",                                   savingsUSD: null, usage: [{ spoolId: 12, grams: 177.93 }] },
  { id: 7,  date: "2026-05-17", item: "Napkin Holder",                                                savingsUSD: 10,   usage: [{ spoolId: 10, grams: 121.98 }] },
  { id: 8,  date: "2026-05-19", item: "Dessicate Holders and Lid",                                    savingsUSD: null, usage: [] },
  { id: 9,  date: "2026-05-19", item: "Sample Swatches",                                              savingsUSD: null, usage: [{ spoolId: 1, grams: 3.92 }, { spoolId: 11, grams: 3.92 }, { spoolId: 12, grams: 3.92 }] },
  { id: 10, date: "2026-05-19", item: "Brio Lego Train Cars x3",                                      savingsUSD: 15,   usage: [{ spoolId: 1, grams: 31.63 }, { spoolId: 12, grams: 11.09 }] },
  { id: 11, date: "2026-05-20", item: "Gridfinity Baseplate 1/4",                                     savingsUSD: 2,    usage: [{ spoolId: 11, grams: 25.29 }] },
  { id: 12, date: "2026-05-20", item: "Gridfinity Baseplate 2/4",                                     savingsUSD: 2,    usage: [{ spoolId: 11, grams: 25.29 }] },
  { id: 13, date: "2026-05-20", item: "Gridfinity Baseplate 3/4",                                     savingsUSD: 2,    usage: [{ spoolId: 11, grams: 25.29 }] },
  { id: 14, date: "2026-05-20", item: "Gridfinity Baseplate 4/4",                                     savingsUSD: 2,    usage: [{ spoolId: 11, grams: 25.29 }] },
  { id: 15, date: "2026-05-20", item: "Gridfinity 2*7",                                               savingsUSD: 5,    usage: [{ spoolId: 11, grams: 195.14 }] },
  { id: 16, date: "2026-05-20", item: "Gridfinity 4*4*10",                                            savingsUSD: 5,    usage: [{ spoolId: 11, grams: 148.4 }] },
  { id: 17, date: "2026-05-21", item: "Assorted Items: Color Swatch, Cord Holder, Cord Pull, SIM Cover", savingsUSD: 5, usage: [{ spoolId: 2, grams: 17.81 }] },
  { id: 18, date: "2026-05-21", item: "P1S Accessory Tool Organizer",                                 savingsUSD: null, usage: [{ spoolId: 2, grams: 135.76 }, { spoolId: 11, grams: 72.11 }] },
  { id: 19, date: "2026-05-22", item: "Gridfinity 4*6*10",                                            savingsUSD: 5,    usage: [{ spoolId: 11, grams: 165.0 }] },
  { id: 20, date: "2026-05-23", item: "Spool Weight",                                                 savingsUSD: null, usage: [{ spoolId: 2, grams: 60.0 }, { spoolId: 11, grams: 60.0 }] },
  { id: 21, date: "2026-05-23", item: "Lightning and Mater Cutters",                                  savingsUSD: 10,   usage: [{ spoolId: 11, grams: 40.87 }] },
  { id: 22, date: "2026-05-24", item: "Google Home Mount",                                            savingsUSD: 10,   usage: [{ spoolId: 11, grams: 50.0 }] },
  { id: 23, date: "2026-05-24", item: "Google Mesh Stand",                                            savingsUSD: 10,   usage: [{ spoolId: 11, grams: 31.54 }] },
  { id: 24, date: "2026-05-28", item: "AMS Feeder",                                                   savingsUSD: null, usage: [{ spoolId: 2, grams: 34.62 }] },
  { id: 25, date: "2026-05-28", item: "Cardboard Tools",                                              savingsUSD: 55,   usage: [{ spoolId: 1, grams: 71.83 }, { spoolId: 12, grams: 128.77 }] },
  { id: 26, date: "2026-05-29", item: "P1S Tools",                                                    savingsUSD: null, usage: [{ spoolId: 2, grams: 29.18 }, { spoolId: 3, grams: 1.0 }] },
  { id: 27, date: "2026-05-29", item: "Google Home Mount x2",                                         savingsUSD: 20,   usage: [{ spoolId: 2, grams: 96.75 }] },
];
