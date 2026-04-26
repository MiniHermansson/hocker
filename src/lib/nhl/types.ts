export type TeamAbbrev =
  | "ANA" | "BOS" | "BUF" | "CGY" | "CAR" | "CHI" | "COL" | "CBJ"
  | "DAL" | "DET" | "EDM" | "FLA" | "LAK" | "MIN" | "MTL" | "NSH"
  | "NJD" | "NYI" | "NYR" | "OTT" | "PHI" | "PIT" | "SJS" | "SEA"
  | "STL" | "TBL" | "TOR" | "UTA" | "VAN" | "VGK" | "WSH" | "WPG";

export type GameState = "FUT" | "PRE" | "LIVE" | "CRIT" | "OFF" | "FINAL";

export interface LocalizedString { default: string; }

export interface TeamRef {
  id: number;
  abbrev: TeamAbbrev;
  placeName: LocalizedString;
  commonName?: LocalizedString;
  logo?: string;
  score?: number;
  sog?: number;
  record?: string;
}

export interface ScheduleGame {
  id: number;
  season: number;
  gameType: number;
  startTimeUTC: string;
  gameState: GameState;
  venue: LocalizedString;
  awayTeam: TeamRef;
  homeTeam: TeamRef;
  periodDescriptor?: { number: number; periodType: string };
  clock?: { timeRemaining: string; running: boolean; inIntermission: boolean };
}

export interface GameDay {
  date: string;
  dayAbbrev: string;
  numberOfGames: number;
  games: ScheduleGame[];
}

export interface ScheduleResponse {
  nextStartDate: string;
  previousStartDate: string;
  gameWeek: GameDay[];
}

export interface ScoreResponse {
  prevDate: string;
  currentDate: string;
  nextDate: string;
  games: ScheduleGame[];
}

export interface ScoreboardResponse {
  focusedDate: string;
  gamesByDate: { date: string; games: ScheduleGame[] }[];
}

export interface RosterPlayer {
  id: number;
  headshot: string;
  firstName: LocalizedString;
  lastName: LocalizedString;
  sweaterNumber?: number;
  positionCode: string;
  birthCountry: string;
  birthDate: string;
}

export interface RosterResponse {
  forwards: RosterPlayer[];
  defensemen: RosterPlayer[];
  goalies: RosterPlayer[];
}

export interface PlayerSubSeasonStats {
  gamesPlayed: number;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  pim: number;
  shots: number;
  powerPlayGoals: number;
}

export interface GoalieSubSeasonStats {
  gamesPlayed: number;
  gamesStarted: number;
  wins: number;
  losses: number;
  otLosses: number;
  shutouts: number;
  goalsAgainst: number;
  goalsAgainstAverage: number;
  saves: number;
  shotsAgainst: number;
  savePct: number;
}

export interface PlayerLandingResponse {
  playerId: number;
  currentTeamAbbrev: TeamAbbrev;
  firstName: LocalizedString;
  lastName: LocalizedString;
  birthCountry: string;
  position: string;
  sweaterNumber?: number;
  headshot: string;
  featuredStats?: {
    season: number;
    regularSeason?: { subSeason: PlayerSubSeasonStats; career?: PlayerSubSeasonStats };
    playoffs?: { subSeason: PlayerSubSeasonStats; career?: PlayerSubSeasonStats };
  };
}

export interface BoxscorePlayer {
  playerId: number;
  sweaterNumber: number;
  name: LocalizedString;
  position: string;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  pim: number;
  sog: number;
  toi: string;
  hits?: number;
  blockedShots?: number;
}

export interface BoxscoreResponse {
  id: number;
  gameState: GameState;
  awayTeam: TeamRef;
  homeTeam: TeamRef;
  playerByGameStats: {
    awayTeam: { forwards: BoxscorePlayer[]; defense: BoxscorePlayer[]; goalies: BoxscorePlayer[] };
    homeTeam: { forwards: BoxscorePlayer[]; defense: BoxscorePlayer[]; goalies: BoxscorePlayer[] };
  };
}

export interface StandingsTeam {
  teamAbbrev: LocalizedString;
  teamName: LocalizedString;
  teamLogo: string;
  conferenceAbbrev: string;
  conferenceName: string;
  divisionAbbrev: string;
  divisionName: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  otLosses: number;
  points: number;
  pointPctg: number;
  goalFor: number;
  goalAgainst: number;
  goalDifferential: number;
  streakCode?: string;
  streakCount?: number;
  leagueSequence: number;
  divisionSequence: number;
  l10Wins: number;
  l10Losses: number;
  l10OtLosses: number;
}

export interface StandingsResponse {
  standings: StandingsTeam[];
  standingsDateTimeUtc: string;
}

export interface StatsSkaterSummaryRow {
  playerId: number;
  skaterFullName: string;
  lastName: string;
  positionCode: string;
  teamAbbrevs: string;
  seasonId: number;
  gamesPlayed: number;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  penaltyMinutes: number;
  shots: number;
  ppGoals: number;
}

export interface StatsSkaterSummaryResponse {
  data: StatsSkaterSummaryRow[];
  total: number;
}

export interface StatsGoalieSummaryRow {
  playerId: number;
  goalieFullName: string;
  lastName: string;
  teamAbbrevs: string;
  seasonId: number;
  gamesPlayed: number;
}

export interface StatsGoalieSummaryResponse {
  data: StatsGoalieSummaryRow[];
  total: number;
}
