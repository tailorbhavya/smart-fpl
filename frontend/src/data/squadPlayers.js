// TEMPORARY PLAYER LIST for the squad builder. It is not live data and clubs may be out of date.
// The Players page data only has midfielders and forwards, so this adds goalkeepers and
// defenders. Replace this file with real FPL data later; the squad builder only needs
// { id, name, fullName, club, clubShort, pos } for each player.
import { getClub } from "./fixtures.js";
import { PLAYERS } from "./players.js";

export const POSITION_LABELS = {
  GK: "Goalkeeper",
  DEF: "Defender",
  MID: "Midfielder",
  FWD: "Forward",
};

// [id, full name, short name, club code, position]
const MORE_PLAYERS = [
  ["raya", "David Raya", "Raya", "ARS", "GK"],
  ["alisson", "Alisson Becker", "Alisson", "LIV", "GK"],
  ["pickford", "Jordan Pickford", "Pickford", "EVE", "GK"],
  ["sanchez", "Robert Sanchez", "Sanchez", "CHE", "GK"],
  ["vicario", "Guglielmo Vicario", "Vicario", "TOT", "GK"],
  ["emi-martinez", "Emiliano Martinez", "E. Martinez", "AVL", "GK"],
  ["leno", "Bernd Leno", "Leno", "FUL", "GK"],

  ["saliba", "William Saliba", "Saliba", "ARS", "DEF"],
  ["gabriel", "Gabriel Magalhaes", "Gabriel", "ARS", "DEF"],
  ["timber", "Jurrien Timber", "Timber", "ARS", "DEF"],
  ["van-dijk", "Virgil van Dijk", "Van Dijk", "LIV", "DEF"],
  ["konate", "Ibrahima Konate", "Konate", "LIV", "DEF"],
  ["robertson", "Andrew Robertson", "Robertson", "LIV", "DEF"],
  ["gvardiol", "Josko Gvardiol", "Gvardiol", "MCI", "DEF"],
  ["dias", "Ruben Dias", "Dias", "MCI", "DEF"],
  ["james", "Reece James", "R. James", "CHE", "DEF"],
  ["colwill", "Levi Colwill", "Colwill", "CHE", "DEF"],
  ["cucurella", "Marc Cucurella", "Cucurella", "CHE", "DEF"],
  ["romero", "Cristian Romero", "Romero", "TOT", "DEF"],
  ["van-de-ven", "Micky van de Ven", "Van de Ven", "TOT", "DEF"],
  ["porro", "Pedro Porro", "Porro", "TOT", "DEF"],
  ["shaw", "Luke Shaw", "Shaw", "MUN", "DEF"],
  ["konsa", "Ezri Konsa", "Konsa", "AVL", "DEF"],

  ["odegaard", "Martin Odegaard", "Odegaard", "ARS", "MID"],
  ["rice", "Declan Rice", "Rice", "ARS", "MID"],
  ["mac-allister", "Alexis Mac Allister", "Mac Allister", "LIV", "MID"],
  ["szoboszlai", "Dominik Szoboszlai", "Szoboszlai", "LIV", "MID"],
  ["foden", "Phil Foden", "Foden", "MCI", "MID"],
  ["rodri", "Rodri", "Rodri", "MCI", "MID"],
  ["enzo", "Enzo Fernandez", "Enzo", "CHE", "MID"],
  ["maddison", "James Maddison", "Maddison", "TOT", "MID"],
  ["gordon", "Anthony Gordon", "Gordon", "NEW", "MID"],
  ["mbeumo", "Bryan Mbeumo", "Mbeumo", "MUN", "MID"],

  ["havertz", "Kai Havertz", "Havertz", "ARS", "FWD"],
  ["gakpo", "Cody Gakpo", "Gakpo", "LIV", "FWD"],
  ["wood", "Chris Wood", "Wood", "NFO", "FWD"],
  ["solanke", "Dominic Solanke", "Solanke", "TOT", "FWD"],
  ["mateta", "Jean-Philippe Mateta", "Mateta", "CRY", "FWD"],
  ["beto", "Beto", "Beto", "EVE", "FWD"],
  ["pedro", "Joao Pedro", "J. Pedro", "CHE", "FWD"],
];

// Midfielders and forwards already used on the Players page, plus the extra list above.
const fromPlayersPage = PLAYERS.map((p) => ({
  id: p.id,
  name: p.name,
  fullName: p.fullName,
  clubShort: p.teamShort,
  pos: p.pos,
}));
const extras = MORE_PLAYERS.map(([id, fullName, name, clubShort, pos]) => ({ id, name, fullName, clubShort, pos }));

export const SQUAD_PLAYERS = [...fromPlayersPage, ...extras]
  .map((player) => ({ ...player, club: getClub(player.clubShort).name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const PLAYER_BY_ID = Object.fromEntries(SQUAD_PLAYERS.map((player) => [player.id, player]));

export function buildSquadPlayers(apiPlayers = []) {
  return apiPlayers
    .map((player) => ({
      ...player,
      club: player.team,
      clubShort: player.teamShort,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function buildPlayerLookup(players = []) {
  return Object.fromEntries(
    players.map((player) => [player.id, player])
  );
}