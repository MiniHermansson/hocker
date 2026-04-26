import type {
  ScheduleResponse,
  ScoreResponse,
  ScoreboardResponse,
  RosterResponse,
  PlayerLandingResponse,
  BoxscoreResponse,
  StandingsResponse,
  StatsSkaterSummaryResponse,
  StatsGoalieSummaryResponse,
  TeamAbbrev,
} from "./types";

const BASE = "https://api-web.nhle.com";
const STATS_BASE = "https://api.nhle.com/stats/rest/en";

const TTL = {
  schedule: 300,
  roster: 300,
  standings: 300,
  player: 300,
  stats: 300,
  liveScore: 10,
  finalGame: 3600,
} as const;

async function nhlFetchUrl<T>(url: string, revalidate: number): Promise<T> {
  let lastStatus = 0;
  let lastStatusText = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, {
      next: { revalidate },
      headers: { Accept: "application/json", "User-Agent": "hocker/0.1" },
    });
    if (res.ok) return res.json() as Promise<T>;
    lastStatus = res.status;
    lastStatusText = res.statusText;
    if (res.status !== 429 && res.status < 500) break;
    const retryAfter = Number(res.headers.get("retry-after"));
    const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : 400 * Math.pow(2, attempt);
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`NHL ${url} → ${lastStatus} ${lastStatusText}`);
}

function nhlFetch<T>(path: string, revalidate: number): Promise<T> {
  return nhlFetchUrl<T>(`${BASE}${path}`, revalidate);
}

interface StatsSummaryQuery {
  seasonId: number;
  gameTypeId: 2 | 3;
  nationalityCode: string;
}

function statsSummaryUrl(resource: "skater" | "goalie", q: StatsSummaryQuery): string {
  const params = new URLSearchParams({
    limit: "-1",
    cayenneExp: `seasonId=${q.seasonId} and gameTypeId=${q.gameTypeId} and nationalityCode='${q.nationalityCode}'`,
  });
  return `${STATS_BASE}/${resource}/summary?${params.toString()}`;
}

export const nhl = {
  scheduleByDate: (date: string) =>
    nhlFetch<ScheduleResponse>(`/v1/schedule/${date}`, TTL.schedule),

  scoreByDate: (date: string, isFinal: boolean) =>
    nhlFetch<ScoreResponse>(`/v1/score/${date}`, isFinal ? TTL.finalGame : TTL.liveScore),

  scoreNow: () => nhlFetch<ScoreResponse>(`/v1/score/now`, TTL.liveScore),

  scoreboardNow: () => nhlFetch<ScoreboardResponse>(`/v1/scoreboard/now`, TTL.liveScore),

  roster: (team: TeamAbbrev) =>
    nhlFetch<RosterResponse>(`/v1/roster/${team}/current`, TTL.roster),

  player: (id: number) =>
    nhlFetch<PlayerLandingResponse>(`/v1/player/${id}/landing`, TTL.player),

  boxscore: (gameId: number, isFinal: boolean) =>
    nhlFetch<BoxscoreResponse>(
      `/v1/gamecenter/${gameId}/boxscore`,
      isFinal ? TTL.finalGame : TTL.liveScore,
    ),

  standingsNow: () => nhlFetch<StandingsResponse>(`/v1/standings/now`, TTL.standings),

  skaterSummary: (q: StatsSummaryQuery) =>
    nhlFetchUrl<StatsSkaterSummaryResponse>(statsSummaryUrl("skater", q), TTL.stats),

  goalieSummary: (q: StatsSummaryQuery) =>
    nhlFetchUrl<StatsGoalieSummaryResponse>(statsSummaryUrl("goalie", q), TTL.stats),
};
