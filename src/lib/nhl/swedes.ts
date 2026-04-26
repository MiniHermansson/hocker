import { nhl } from "./client";
import { TEAMS } from "./teams";
import type {
  PlayerSubSeasonStats,
  RosterPlayer,
  StatsGoalieSummaryRow,
  StatsSkaterSummaryRow,
  TeamAbbrev,
} from "./types";

const TEAM_SET = new Set<string>(TEAMS);

function currentSeasonId(): number {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  return m >= 9 ? y * 10000 + (y + 1) : (y - 1) * 10000 + y;
}

function primaryTeam(teamAbbrevs: string): TeamAbbrev | undefined {
  for (const t of teamAbbrevs.split(",").map((s) => s.trim()).reverse()) {
    if (TEAM_SET.has(t)) return t as TeamAbbrev;
  }
  return undefined;
}

function splitName(full: string): { firstName: string; lastName: string } {
  const idx = full.indexOf(" ");
  if (idx === -1) return { firstName: full, lastName: "" };
  return { firstName: full.slice(0, idx), lastName: full.slice(idx + 1) };
}

async function mapLimit<T, U>(items: T[], limit: number, fn: (x: T) => Promise<U>): Promise<U[]> {
  const out: U[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const idx = i++;
      if (idx >= items.length) return;
      out[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return out;
}

export interface SwedishPlayer {
  id: number;
  team: TeamAbbrev;
  firstName: string;
  lastName: string;
  position: string;
  sweaterNumber?: number;
  headshot?: string;
  stats?: PlayerSubSeasonStats;
  statsSource: "regularSeason" | "playoffs" | "none";
}

interface SwedeBase {
  id: number;
  team: TeamAbbrev;
  firstName: string;
  lastName: string;
  position: string;
}

function skaterStats(row: StatsSkaterSummaryRow): PlayerSubSeasonStats {
  return {
    gamesPlayed: row.gamesPlayed,
    goals: row.goals,
    assists: row.assists,
    points: row.points,
    plusMinus: row.plusMinus,
    pim: row.penaltyMinutes,
    shots: row.shots,
    powerPlayGoals: row.ppGoals,
  };
}

interface SwedeIndex {
  bases: Map<number, SwedeBase>;
  regularSkater: Map<number, StatsSkaterSummaryRow>;
  playoffSkater: Map<number, StatsSkaterSummaryRow>;
  regularGoalie: Map<number, StatsGoalieSummaryRow>;
  playoffGoalie: Map<number, StatsGoalieSummaryRow>;
}

async function fetchSwedeIndex(): Promise<SwedeIndex> {
  const seasonId = currentSeasonId();
  const [skReg, skPo, goReg, goPo] = await Promise.all([
    nhl.skaterSummary({ seasonId, gameTypeId: 2, nationalityCode: "SWE" }),
    nhl.skaterSummary({ seasonId, gameTypeId: 3, nationalityCode: "SWE" }),
    nhl.goalieSummary({ seasonId, gameTypeId: 2, nationalityCode: "SWE" }),
    nhl.goalieSummary({ seasonId, gameTypeId: 3, nationalityCode: "SWE" }),
  ]);

  const bases = new Map<number, SwedeBase>();
  const regularSkater = new Map<number, StatsSkaterSummaryRow>();
  const playoffSkater = new Map<number, StatsSkaterSummaryRow>();
  const regularGoalie = new Map<number, StatsGoalieSummaryRow>();
  const playoffGoalie = new Map<number, StatsGoalieSummaryRow>();

  for (const row of skReg.data) regularSkater.set(row.playerId, row);
  for (const row of skPo.data) playoffSkater.set(row.playerId, row);
  for (const row of goReg.data) regularGoalie.set(row.playerId, row);
  for (const row of goPo.data) playoffGoalie.set(row.playerId, row);

  const setBase = (playerId: number, teamAbbrevs: string, fullName: string, position: string) => {
    if (bases.has(playerId)) return;
    const team = primaryTeam(teamAbbrevs);
    if (!team) return;
    const { firstName, lastName } = splitName(fullName);
    bases.set(playerId, { id: playerId, team, firstName, lastName, position });
  };

  for (const row of skPo.data) setBase(row.playerId, row.teamAbbrevs, row.skaterFullName, row.positionCode);
  for (const row of goPo.data) setBase(row.playerId, row.teamAbbrevs, row.goalieFullName, "G");
  for (const row of skReg.data) setBase(row.playerId, row.teamAbbrevs, row.skaterFullName, row.positionCode);
  for (const row of goReg.data) setBase(row.playerId, row.teamAbbrevs, row.goalieFullName, "G");

  return { bases, regularSkater, playoffSkater, regularGoalie, playoffGoalie };
}

async function fetchRosterIndex(): Promise<Map<number, RosterPlayer>> {
  const results = await mapLimit(TEAMS, 6, async (team) => {
    try {
      const r = await nhl.roster(team);
      return [...r.forwards, ...r.defensemen, ...r.goalies];
    } catch {
      return [] as RosterPlayer[];
    }
  });
  const map = new Map<number, RosterPlayer>();
  for (const players of results) {
    for (const p of players) map.set(p.id, p);
  }
  return map;
}

export async function getSwedishPlayersByTeam(): Promise<Record<TeamAbbrev, SwedishPlayer[]>> {
  const [index, rosterIndex] = await Promise.all([fetchSwedeIndex(), fetchRosterIndex()]);

  const grouped = {} as Record<TeamAbbrev, SwedishPlayer[]>;
  for (const base of index.bases.values()) {
    const playoffSk = index.playoffSkater.get(base.id);
    const playoffGo = index.playoffGoalie.get(base.id);
    const regularSk = index.regularSkater.get(base.id);
    const regularGo = index.regularGoalie.get(base.id);

    const playoffStats = playoffSk
      ? skaterStats(playoffSk)
      : playoffGo && playoffGo.gamesPlayed > 0
        ? ({ gamesPlayed: playoffGo.gamesPlayed } as Partial<PlayerSubSeasonStats> as PlayerSubSeasonStats)
        : undefined;
    const regularStats = regularSk
      ? skaterStats(regularSk)
      : regularGo
        ? ({ gamesPlayed: regularGo.gamesPlayed } as Partial<PlayerSubSeasonStats> as PlayerSubSeasonStats)
        : undefined;

    const usePlayoff = playoffStats && playoffStats.gamesPlayed > 0;
    const stats = usePlayoff ? playoffStats : regularStats;
    const statsSource: SwedishPlayer["statsSource"] = usePlayoff
      ? "playoffs"
      : regularStats
        ? "regularSeason"
        : "none";

    const roster = rosterIndex.get(base.id);
    const player: SwedishPlayer = {
      id: base.id,
      team: base.team,
      firstName: roster?.firstName.default ?? base.firstName,
      lastName: roster?.lastName.default ?? base.lastName,
      position: roster?.positionCode ?? base.position,
      sweaterNumber: roster?.sweaterNumber,
      headshot: roster?.headshot,
      stats,
      statsSource,
    };

    if (!grouped[base.team]) grouped[base.team] = [];
    grouped[base.team].push(player);
  }

  for (const team of Object.keys(grouped) as TeamAbbrev[]) {
    grouped[team].sort((a, b) => (b.stats?.points ?? 0) - (a.stats?.points ?? 0));
  }
  return grouped;
}

export async function getSwedishPlayerIds(): Promise<Map<number, { team: TeamAbbrev; firstName: string; lastName: string }>> {
  const index = await fetchSwedeIndex();
  const map = new Map<number, { team: TeamAbbrev; firstName: string; lastName: string }>();
  for (const base of index.bases.values()) {
    map.set(base.id, { team: base.team, firstName: base.firstName, lastName: base.lastName });
  }
  return map;
}
