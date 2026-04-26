import { TeamLogo } from "./TeamLogo";
import { formatGameTime } from "@/lib/date";
import type { ScheduleGame } from "@/lib/nhl/types";

export function LiveGameCard({ game }: { game: ScheduleGame }) {
  const { awayTeam, homeTeam, gameState, periodDescriptor, clock } = game;
  const isLive = gameState === "LIVE" || gameState === "CRIT";
  const isFinal = gameState === "OFF" || gameState === "FINAL";
  const showScores = isLive || isFinal;

  let statusText = "";
  if (isLive && periodDescriptor) {
    const p = periodDescriptor.number;
    const periodLabel = periodDescriptor.periodType === "OT"
      ? "OT"
      : periodDescriptor.periodType === "SO"
      ? "SO"
      : `${ordinal(p)}`;
    statusText = clock?.inIntermission
      ? `INT ${periodLabel}`
      : `${periodLabel} ${clock?.timeRemaining ?? ""}`.trim();
  } else if (isFinal) {
    statusText = periodDescriptor?.periodType === "OT" ? "FINAL/OT"
      : periodDescriptor?.periodType === "SO" ? "FINAL/SO"
      : "FINAL";
  } else {
    statusText = formatGameTime(game.startTimeUTC);
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between mb-3">
        {isLive ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-accent">
            <span className="live-dot inline-block w-2 h-2 rounded-full bg-accent" />
            LIVE
          </span>
        ) : (
          <span className="text-xs text-muted">{isFinal ? "Final" : "Upcoming"}</span>
        )}
        <span className="text-xs font-semibold text-muted tabular-nums">{statusText}</span>
      </div>
      <Row team={awayTeam.abbrev} score={awayTeam.score} sog={awayTeam.sog} showScore={showScores} logo={awayTeam.logo} />
      <div className="my-2 border-t border-border/50" />
      <Row team={homeTeam.abbrev} score={homeTeam.score} sog={homeTeam.sog} showScore={showScores} logo={homeTeam.logo} />
    </div>
  );
}

function Row({
  team,
  score,
  sog,
  showScore,
  logo,
}: {
  team: string;
  score?: number;
  sog?: number;
  showScore: boolean;
  logo?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <TeamLogo abbrev={team} src={logo} size={28} />
        <span className="font-semibold tracking-wide">{team}</span>
        {typeof sog === "number" && (
          <span className="text-xs text-muted">SOG {sog}</span>
        )}
      </div>
      {showScore && (
        <span className="text-2xl font-bold tabular-nums">{score ?? 0}</span>
      )}
    </div>
  );
}

function ordinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}
