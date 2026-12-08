// PLACEHOLDER DATA ONLY - these are not real FPL statistics.
// It will be replaced with real data once an FPL data source is connected.

export const CURRENT_GW = 12; // last completed gameweek in the sample data

export const PLAYERS = [
  {
    id: "saka", name: "Saka", fullName: "Bukayo Saka", team: "Arsenal", teamShort: "ARS", pos: "MID",
    price: 10.2, ppg: 6.8, ownership: 42.1, points: 82, form: 7.4, goals: 8, assists: 6, minutes: 1040, starts: 12,
    xG: 7.2, xA: 5.1, shots: 38, bigChances: 9, keyPasses: 27, transfers: "+212k", bonus: 11, ict: 88.4,
    trend: [5, 9, 2, 12, 6, 13, 8, 12],
    fixtures: [
      { opp: "WHU", home: true, fdr: 2 }, { opp: "CHE", home: false, fdr: 4 }, { opp: "LIV", home: true, fdr: 4 },
      { opp: "BHA", home: false, fdr: 3 }, { opp: "MCI", home: true, fdr: 5 },
    ],
  },
  {
    id: "salah", name: "Salah", fullName: "Mohamed Salah", team: "Liverpool", teamShort: "LIV", pos: "MID",
    price: 13.6, ppg: 6.3, ownership: 38.4, points: 76, form: 6.1, goals: 7, assists: 9, minutes: 1080, starts: 12,
    xG: 6.5, xA: 8.2, shots: 44, bigChances: 8, keyPasses: 35, transfers: "+58k", bonus: 12, ict: 96.7,
    trend: [8, 2, 13, 5, 9, 6, 2, 11],
    fixtures: [
      { opp: "BUR", home: true, fdr: 2 }, { opp: "TOT", home: false, fdr: 4 }, { opp: "ARS", home: false, fdr: 4 },
      { opp: "WOL", home: true, fdr: 2 }, { opp: "EVE", home: false, fdr: 3 },
    ],
  },
  {
    id: "haaland", name: "Haaland", fullName: "Erling Haaland", team: "Man City", teamShort: "MCI", pos: "FWD",
    price: 14.9, ppg: 7.9, ownership: 58.3, points: 95, form: 8.2, goals: 13, assists: 2, minutes: 1015, starts: 12,
    xG: 11.8, xA: 1.6, shots: 54, bigChances: 17, keyPasses: 6, transfers: "+96k", bonus: 15, ict: 112.6,
    trend: [13, 2, 9, 15, 5, 12, 2, 13],
    fixtures: [
      { opp: "SUN", home: true, fdr: 2 }, { opp: "NEW", home: false, fdr: 3 }, { opp: "BOU", home: true, fdr: 2 },
      { opp: "ARS", home: false, fdr: 5 }, { opp: "LEE", home: true, fdr: 2 },
    ],
  },
  {
    id: "palmer", name: "Palmer", fullName: "Cole Palmer", team: "Chelsea", teamShort: "CHE", pos: "MID",
    price: 10.6, ppg: 6.1, ownership: 31.7, points: 73, form: 5.6, goals: 6, assists: 7, minutes: 1010, starts: 12,
    xG: 6.1, xA: 5.9, shots: 41, bigChances: 8, keyPasses: 33, transfers: "-48k", bonus: 9, ict: 94.2,
    trend: [6, 3, 11, 2, 8, 5, 9, 3],
    fixtures: [
      { opp: "FUL", home: true, fdr: 2 }, { opp: "ARS", home: true, fdr: 4 }, { opp: "BRE", home: false, fdr: 3 },
      { opp: "CRY", home: true, fdr: 3 }, { opp: "TOT", home: false, fdr: 4 },
    ],
  },
  {
    id: "watkins", name: "Watkins", fullName: "Ollie Watkins", team: "Aston Villa", teamShort: "AVL", pos: "FWD",
    price: 8.9, ppg: 5.2, ownership: 17.5, points: 62, form: 4.8, goals: 7, assists: 3, minutes: 1050, starts: 12,
    xG: 7.9, xA: 2.8, shots: 36, bigChances: 11, keyPasses: 12, transfers: "+31k", bonus: 7, ict: 71.5,
    trend: [2, 6, 9, 2, 5, 8, 2, 6],
    fixtures: [
      { opp: "NFO", home: true, fdr: 2 }, { opp: "MUN", home: false, fdr: 4 }, { opp: "WHU", home: true, fdr: 2 },
      { opp: "LIV", home: false, fdr: 5 }, { opp: "BOU", home: true, fdr: 2 },
    ],
  },
  {
    id: "bowen", name: "Bowen", fullName: "Jarrod Bowen", team: "West Ham", teamShort: "WHU", pos: "MID",
    price: 7.7, ppg: 4.9, ownership: 14.2, points: 59, form: 5.2, goals: 5, assists: 4, minutes: 1030, starts: 12,
    xG: 4.8, xA: 3.6, shots: 29, bigChances: 5, keyPasses: 24, transfers: "+19k", bonus: 6, ict: 64.8,
    trend: [3, 5, 2, 8, 6, 2, 9, 6],
    fixtures: [
      { opp: "ARS", home: false, fdr: 5 }, { opp: "BHA", home: true, fdr: 3 }, { opp: "AVL", home: false, fdr: 3 },
      { opp: "WOL", home: true, fdr: 2 }, { opp: "NEW", home: false, fdr: 4 },
    ],
  },
];
