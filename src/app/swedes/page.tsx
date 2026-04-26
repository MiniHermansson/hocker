import { PageHeader } from "@/components/PageHeader";
import { TeamLogo } from "@/components/TeamLogo";
import { getSwedishPlayersByTeam } from "@/lib/nhl/swedes";
import { TEAM_NAMES } from "@/lib/nhl/teams";
import type { TeamAbbrev } from "@/lib/nhl/types";

export const revalidate = 300;

export default async function SwedesPage() {
  const grouped = await getSwedishPlayersByTeam();
  const teams = (Object.keys(grouped) as TeamAbbrev[])
    .filter((t) => grouped[t].length > 0)
    .sort((a, b) => TEAM_NAMES[a].localeCompare(TEAM_NAMES[b]));

  const total = teams.reduce((sum, t) => sum + grouped[t].length, 0);

  return (
    <>
      <PageHeader
        title="Swedes in the NHL"
        subtitle={`${total} Swedish players across ${teams.length} teams`}
      />

      {teams.length === 0 && <p className="text-muted">No Swedish players found.</p>}

      <div className="space-y-8">
        {teams.map((team) => (
          <section key={team}>
            <div className="flex items-center gap-3 mb-3">
              <TeamLogo abbrev={team} size={32} />
              <h2 className="text-xl font-bold">{TEAM_NAMES[team]}</h2>
              <span className="text-xs text-muted">
                {grouped[team].length} {grouped[team].length === 1 ? "player" : "players"}
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-border bg-surface">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-3">Player</th>
                    <th className="text-left px-4 py-3">Pos</th>
                    <th className="text-right px-4 py-3 tabular-nums">GP</th>
                    <th className="text-right px-4 py-3 tabular-nums">G</th>
                    <th className="text-right px-4 py-3 tabular-nums">A</th>
                    <th className="text-right px-4 py-3 tabular-nums">P</th>
                    <th className="text-right px-4 py-3 tabular-nums">+/−</th>
                    <th className="text-right px-4 py-3 tabular-nums">PIM</th>
                    <th className="text-right px-4 py-3 tabular-nums">SOG</th>
                    <th className="text-right px-4 py-3">Stats</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped[team].map((p, i) => (
                    <tr
                      key={p.id}
                      className={i % 2 === 0 ? "" : "bg-white/[0.02]"}
                    >
                      <td className="px-4 py-2.5">
                        <span className="font-medium">{p.firstName} {p.lastName}</span>
                        {p.sweaterNumber !== undefined && (
                          <span className="text-muted ml-2">#{p.sweaterNumber}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-muted">{p.position}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p.stats?.gamesPlayed ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p.stats?.goals ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p.stats?.assists ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{p.stats?.points ?? "—"}</td>
                      <td className={`px-4 py-2.5 text-right tabular-nums ${plusMinusClass(p.stats?.plusMinus)}`}>
                        {p.stats?.plusMinus !== undefined ? formatPlusMinus(p.stats.plusMinus) : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p.stats?.pim ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p.stats?.shots ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right text-xs text-muted">
                        {p.statsSource === "playoffs" ? "Playoffs" : p.statsSource === "regularSeason" ? "Regular" : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function plusMinusClass(v?: number): string {
  if (v === undefined) return "";
  if (v > 0) return "text-positive";
  if (v < 0) return "text-negative";
  return "";
}

function formatPlusMinus(v: number): string {
  return v > 0 ? `+${v}` : `${v}`;
}
