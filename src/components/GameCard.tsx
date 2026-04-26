import { TeamLogo } from "./TeamLogo";
import { formatGameTime } from "@/lib/date";
import type { ScheduleGame } from "@/lib/nhl/types";

const STATE_LABEL: Record<string, string> = {
  FUT: "Scheduled",
  PRE: "Pre-game",
  LIVE: "LIVE",
  CRIT: "LIVE",
  OFF: "Final",
  FINAL: "Final",
};

export function GameCard({ game }: { game: ScheduleGame }) {
  const { awayTeam, homeTeam, gameState, startTimeUTC } = game;
  const isFinal = gameState === "OFF" || gameState === "FINAL";
  const isLive = gameState === "LIVE" || gameState === "CRIT";
  const showScores = isFinal || isLive;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 hover:bg-surface-2 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <Row team={awayTeam.abbrev} score={awayTeam.score} showScore={showScores} logo={awayTeam.logo} />
        <div className="text-xs text-muted text-right shrink-0">
          {isLive && <span className="inline-flex items-center gap-1.5 text-accent font-semibold"><span className="live-dot inline-block w-2 h-2 rounded-full bg-accent" />LIVE</span>}
          {isFinal && <span className="text-muted">{STATE_LABEL[gameState]}</span>}
          {gameState === "FUT" && <span>{formatGameTime(startTimeUTC)}</span>}
          {gameState === "PRE" && <span className="text-warn">Pre-game</span>}
        </div>
      </div>
      <div className="mt-2">
        <Row team={homeTeam.abbrev} score={homeTeam.score} showScore={showScores} logo={homeTeam.logo} />
      </div>
      {game.venue?.default && (
        <div className="mt-3 text-xs text-muted truncate">{game.venue.default}</div>
      )}
    </div>
  );
}

function Row({
  team,
  score,
  showScore,
  logo,
}: {
  team: string;
  score?: number;
  showScore: boolean;
  logo?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <TeamLogo abbrev={team} src={logo} size={28} />
        <span className="font-semibold tracking-wide">{team}</span>
      </div>
      {showScore && (
        <span className="text-2xl font-bold tabular-nums">{score ?? 0}</span>
      )}
    </div>
  );
}
