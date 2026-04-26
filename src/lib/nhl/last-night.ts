import { nhl } from "./client";
import { nhlYesterday } from "../date";
import { getSwedishPlayerIds } from "./swedes";
import type { TeamAbbrev } from "./types";

export interface LastNightStat {
  playerId: number;
  firstName: string;
  lastName: string;
  team: TeamAbbrev;
  opponent: TeamAbbrev;
  isHome: boolean;
  result: "W" | "L" | "OT" | "SO" | "—";
  scoreLine: string;
  position: string;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  sog: number;
  toi: string;
  gameId: number;
}

interface BoxScoreResult {
  gameId: number;
  awayAbbrev: TeamAbbrev;
  awayScore: number;
  homeAbbrev: TeamAbbrev;
  homeScore: number;
  awayWon: boolean;
  isOT: boolean;
  isSO: boolean;
}

export async function getLastNightSwedes(): Promise<{
  date: string;
  stats: LastNightStat[];
}> {
  const date = nhlYesterday();
  const score = await nhl.scoreByDate(date, true);
  const finals = score.games.filter(
    (g) => g.gameState === "OFF" || g.gameState === "FINAL",
  );

  const swedeMap = await getSwedishPlayerIds();
  if (swedeMap.size === 0 || finals.length === 0) {
    return { date, stats: [] };
  }

  const boxscores: ({ box: Awaited<ReturnType<typeof nhl.boxscore>>; meta: BoxScoreResult } | null)[] = [];
  for (let start = 0; start < finals.length; start += 4) {
    const batch = finals.slice(start, start + 4);
    const results = await Promise.all(batch.map(async (g) => {
      try {
        const b = await nhl.boxscore(g.id, true);
        const awayScore = b.awayTeam.score ?? 0;
        const homeScore = b.homeTeam.score ?? 0;
        const meta: BoxScoreResult = {
          gameId: b.id,
          awayAbbrev: b.awayTeam.abbrev,
          awayScore,
          homeAbbrev: b.homeTeam.abbrev,
          homeScore,
          awayWon: awayScore > homeScore,
          isOT: false,
          isSO: false,
        };
        return { box: b, meta };
      } catch {
        return null;
      }
    }));
    boxscores.push(...results);
  }

  const stats: LastNightStat[] = [];
  for (const entry of boxscores) {
    if (!entry) continue;
    const { box, meta } = entry;
    const awaySkaters = [
      ...box.playerByGameStats.awayTeam.forwards,
      ...box.playerByGameStats.awayTeam.defense,
    ];
    const homeSkaters = [
      ...box.playerByGameStats.homeTeam.forwards,
      ...box.playerByGameStats.homeTeam.defense,
    ];

    for (const p of awaySkaters) {
      const swede = swedeMap.get(p.playerId);
      if (!swede) continue;
      stats.push({
        playerId: p.playerId,
        firstName: swede.firstName,
        lastName: swede.lastName,
        team: meta.awayAbbrev,
        opponent: meta.homeAbbrev,
        isHome: false,
        result: meta.awayWon ? "W" : "L",
        scoreLine: `${meta.awayScore}-${meta.homeScore}`,
        position: p.position,
        goals: p.goals,
        assists: p.assists,
        points: p.points,
        plusMinus: p.plusMinus,
        sog: p.sog,
        toi: p.toi,
        gameId: meta.gameId,
      });
    }
    for (const p of homeSkaters) {
      const swede = swedeMap.get(p.playerId);
      if (!swede) continue;
      stats.push({
        playerId: p.playerId,
        firstName: swede.firstName,
        lastName: swede.lastName,
        team: meta.homeAbbrev,
        opponent: meta.awayAbbrev,
        isHome: true,
        result: meta.awayWon ? "L" : "W",
        scoreLine: `${meta.homeScore}-${meta.awayScore}`,
        position: p.position,
        goals: p.goals,
        assists: p.assists,
        points: p.points,
        plusMinus: p.plusMinus,
        sog: p.sog,
        toi: p.toi,
        gameId: meta.gameId,
      });
    }
  }

  stats.sort((a, b) => b.points - a.points || b.goals - a.goals);
  return { date, stats };
}
