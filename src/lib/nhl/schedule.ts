import { nhl } from "./client";
import { nhlToday } from "../date";
import type { GameDay } from "./types";

export async function getUpcomingDays(days = 7): Promise<GameDay[]> {
  const today = nhlToday();
  const first = await nhl.scheduleByDate(today);
  let weeks: GameDay[][] = [first.gameWeek];

  if (days > first.gameWeek.length) {
    const next = await nhl.scheduleByDate(first.nextStartDate);
    weeks.push(next.gameWeek);
  }

  const all = weeks.flat().filter((d) => d.date >= today);
  return all.slice(0, days);
}
