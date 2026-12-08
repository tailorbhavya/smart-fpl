
const CLUB_METADATA = [
  {
    slug: "arsenal",
    short: "ARS",
    name: "Arsenal",
    fullName: "Arsenal FC",
    stadium: "Emirates Stadium",
    colour: "#db0007",
    textColour: "#ffffff",
  },
  {
    slug: "aston-villa",
    short: "AVL",
    name: "Aston Villa",
    fullName: "Aston Villa FC",
    stadium: "Villa Park",
    colour: "#670e36",
    textColour: "#ffffff",
  },
  {
    slug: "bournemouth",
    short: "BOU",
    name: "Bournemouth",
    fullName: "AFC Bournemouth",
    stadium: "Vitality Stadium",
    colour: "#da291c",
    textColour: "#ffffff",
  },
  {
    slug: "brentford",
    short: "BRE",
    name: "Brentford",
    fullName: "Brentford FC",
    stadium: "Gtech Community Stadium",
    colour: "#e30613",
    textColour: "#ffffff",
  },
  {
    slug: "brighton",
    short: "BHA",
    name: "Brighton",
    fullName: "Brighton & Hove Albion FC",
    stadium: "American Express Stadium",
    colour: "#0057b8",
    textColour: "#ffffff",
  },
  {
    slug: "chelsea",
    short: "CHE",
    name: "Chelsea",
    fullName: "Chelsea FC",
    stadium: "Stamford Bridge",
    colour: "#034694",
    textColour: "#ffffff",
  },
  {
    slug: "coventry-city",
    short: "COV",
    name: "Coventry City",
    fullName: "Coventry City FC",
    stadium: "Coventry Building Society Arena",
    colour: "#87ceeb",
    textColour: "#172b4d",
  },
  {
    slug: "crystal-palace",
    short: "CRY",
    name: "Crystal Palace",
    fullName: "Crystal Palace FC",
    stadium: "Selhurst Park",
    colour: "#1b458f",
    textColour: "#ffffff",
  },
  {
    slug: "everton",
    short: "EVE",
    name: "Everton",
    fullName: "Everton FC",
    stadium: "Hill Dickinson Stadium",
    colour: "#003399",
    textColour: "#ffffff",
  },
  {
    slug: "fulham",
    short: "FUL",
    name: "Fulham",
    fullName: "Fulham FC",
    stadium: "Craven Cottage",
    colour: "#ffffff",
    textColour: "#111111",
  },
  {
    slug: "hull-city",
    short: "HUL",
    name: "Hull City",
    fullName: "Hull City AFC",
    stadium: "MKM Stadium",
    colour: "#f5a12d",
    textColour: "#111111",
  },
  {
    slug: "ipswich-town",
    short: "IPS",
    name: "Ipswich Town",
    fullName: "Ipswich Town FC",
    stadium: "Portman Road",
    colour: "#0044aa",
    textColour: "#ffffff",
  },
  {
    slug: "leeds-united",
    short: "LEE",
    name: "Leeds United",
    fullName: "Leeds United FC",
    stadium: "Elland Road",
    colour: "#ffffff",
    textColour: "#1d428a",
  },
  {
    slug: "liverpool",
    short: "LIV",
    name: "Liverpool",
    fullName: "Liverpool FC",
    stadium: "Anfield",
    colour: "#c8102e",
    textColour: "#ffffff",
  },
  {
    slug: "manchester-city",
    short: "MCI",
    name: "Manchester City",
    fullName: "Manchester City FC",
    stadium: "Etihad Stadium",
    colour: "#6cabdd",
    textColour: "#0b2545",
  },
  {
    slug: "manchester-united",
    short: "MUN",
    name: "Manchester United",
    fullName: "Manchester United FC",
    stadium: "Old Trafford",
    colour: "#da291c",
    textColour: "#ffffff",
  },
  {
    slug: "newcastle-united",
    short: "NEW",
    name: "Newcastle United",
    fullName: "Newcastle United FC",
    stadium: "St James' Park",
    colour: "#111111",
    textColour: "#ffffff",
  },
  {
    slug: "nottingham-forest",
    short: "NFO",
    name: "Nottingham Forest",
    fullName: "Nottingham Forest FC",
    stadium: "City Ground",
    colour: "#dd0000",
    textColour: "#ffffff",
  },
  {
    slug: "sunderland",
    short: "SUN",
    name: "Sunderland",
    fullName: "Sunderland AFC",
    stadium: "Stadium of Light",
    colour: "#eb172b",
    textColour: "#ffffff",
  },
  {
    slug: "tottenham-hotspur",
    short: "TOT",
    name: "Tottenham Hotspur",
    fullName: "Tottenham Hotspur FC",
    stadium: "Tottenham Hotspur Stadium",
    colour: "#132257",
    textColour: "#ffffff",
  },
];

// Default visual metadata for unknown clubs.
const DEFAULT_METADATA = {
  stadium: "Unknown stadium",
  colour: "#8c7a66",
  textColour: "#ffffff",
};

// Temporary export for backward compatibility.
export const TEAMS = CLUB_METADATA;

// Generate a URL-friendly team name.
function createSlug(name) {
  return name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Combine backend teams with local visual metadata.
export function buildTeams(apiTeams = []) {
  return apiTeams
    .map((apiTeam) => {
      const metadata = CLUB_METADATA.find(
        (team) => team.short === apiTeam.teamShort
      );

      return {
        slug: metadata?.slug ?? createSlug(apiTeam.team),
        short: apiTeam.teamShort,
        name: metadata?.name ?? apiTeam.team,
        fullName: metadata?.fullName ?? apiTeam.team,

        stadium:
          metadata?.stadium ?? DEFAULT_METADATA.stadium,

        colour:
          metadata?.colour ?? DEFAULT_METADATA.colour,

        textColour:
          metadata?.textColour ?? DEFAULT_METADATA.textColour,

        code: apiTeam.code ?? null,
        crest: apiTeam.crest ?? null,

        fixtures: apiTeam.fixtures ?? [],
        fullFixtures: apiTeam.fullFixtures ?? [],
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Find a team using its URL slug.
export function getTeam(slug, teams = TEAMS) {
  return teams.find((team) => team.slug === slug);
}

// Find a club using its abbreviation.
export function getClub(short, teams = TEAMS) {
  const abbreviation = short ?? "UNK";

  return (
    teams.find((team) => team.short === abbreviation) ?? {
      slug: createSlug(abbreviation),
      short: abbreviation,
      name: abbreviation,
      fullName: abbreviation,
      ...DEFAULT_METADATA,
      code: null,
      crest: null,
      fixtures: [],
      fullFixtures: [],
    }
  );
}

// Temporary compatibility functions.
// Prevent old imports from breaking during migration.

export const CURRENT_GW = null;

export const getFixtures = () => [];

export const getNextFixtures = () => [];

export const getLastResult = () => undefined;

export const getLiveMatch = () => null;