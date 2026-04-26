import { PageHeader } from "@/components/PageHeader";
import { TeamLogo } from "@/components/TeamLogo";
import { getLastNightSwedes } from "@/lib/nhl/last-night";

export const revalidate = 600;

export default async function LastNightPage() {
  const { date, stats } = await getLastNightSwedes();
  const dateLabel = new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <>
      <PageHeader title="Swedes — Last night" subtitle={dateLabel} />

      {stats.length === 0 ? (
        <p className="text-muted">No Swedish players appeared in the last completed slate.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3">Player</th>
                <th className="text-left px-4 py-3">Team</th>
                <th className="text-left px-4 py-3">Game</th>
                <th className="text-right px-4 py-3 tabular-nums">G</th>
                <th className="text-right px-4 py-3 tabular-nums">A</th>
                <th className="text-right px-4 py-3 tabular-nums">P</th>
                <th className="text-right px-4 py-3 tabular-nums">+/−</th>
                <th className="text-right px-4 py-3 tabular-nums">SOG</th>
                <th className="text-right px-4 py-3 tabular-nums">TOI</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s, i) => (
                <tr key={`${s.gameId}-${s.playerId}`} className={i % 2 === 0 ? "" : "bg-white/[0.02]"}>
                  <td className="px-4 py-2.5">
                    <span className="font-medium">{s.firstName} {s.lastName}</span>
                    <span className="text-muted ml-2 text-xs">{s.position}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-2">
                      <TeamLogo abbrev={s.team} size={20} />
                      <span className="font-semibold">{s.team}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-muted">
                    <span className="inline-flex items-center gap-1">
                      {s.isHome ? "vs" : "@"} {s.opponent}
                      <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-bold ${s.result === "W" ? "bg-positive/20 text-positive" : "bg-negative/20 text-negative"}`}>
                        {s.result}
                      </span>
                      <span className="ml-1 tabular-nums">{s.scoreLine}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.goals}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.assists}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{s.points}</td>
                  <td className={`px-4 py-2.5 text-right tabular-nums ${s.plusMinus > 0 ? "text-positive" : s.plusMinus < 0 ? "text-negative" : ""}`}>
                    {s.plusMinus > 0 ? `+${s.plusMinus}` : s.plusMinus}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.sog}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.toi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
