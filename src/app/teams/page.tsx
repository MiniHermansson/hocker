import Image from "next/image";
import { PageHeader } from "@/components/PageHeader";
import { nhl } from "@/lib/nhl/client";
import type { StandingsTeam } from "@/lib/nhl/types";

export const revalidate = 300;

export default async function TeamsPage() {
  const data = await nhl.standingsNow();

  const byConference = new Map<string, StandingsTeam[]>();
  for (const t of data.standings) {
    const key = t.conferenceName ?? "League";
    if (!byConference.has(key)) byConference.set(key, []);
    byConference.get(key)!.push(t);
  }

  for (const list of byConference.values()) {
    list.sort((a, b) => a.leagueSequence - b.leagueSequence);
  }

  return (
    <>
      <PageHeader
        title="Teams"
        subtitle={`Standings as of ${new Date(data.standingsDateTimeUtc).toLocaleDateString()}`}
      />

      <div className="space-y-8">
        {[...byConference.entries()].map(([conf, teams]) => (
          <section key={conf}>
            <h2 className="text-xl font-bold mb-3">{conf}</h2>
            <div className="overflow-x-auto rounded-xl border border-border bg-surface">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-3 w-10">#</th>
                    <th className="text-left px-4 py-3">Team</th>
                    <th className="text-right px-4 py-3 tabular-nums">GP</th>
                    <th className="text-right px-4 py-3 tabular-nums">W</th>
                    <th className="text-right px-4 py-3 tabular-nums">L</th>
                    <th className="text-right px-4 py-3 tabular-nums">OTL</th>
                    <th className="text-right px-4 py-3 tabular-nums">PTS</th>
                    <th className="text-right px-4 py-3 tabular-nums">GF</th>
                    <th className="text-right px-4 py-3 tabular-nums">GA</th>
                    <th className="text-right px-4 py-3 tabular-nums">DIFF</th>
                    <th className="text-right px-4 py-3 tabular-nums">L10</th>
                    <th className="text-right px-4 py-3 tabular-nums">STK</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((t, i) => (
                    <tr key={t.teamAbbrev.default} className={i % 2 === 0 ? "" : "bg-white/[0.02]"}>
                      <td className="px-4 py-2.5 text-muted tabular-nums">{i + 1}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-3">
                          <Image src={t.teamLogo} alt={t.teamAbbrev.default} width={24} height={24} unoptimized />
                          <span className="font-semibold">{t.teamName.default}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.gamesPlayed}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.wins}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.losses}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.otLosses}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-bold">{t.points}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.goalFor}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.goalAgainst}</td>
                      <td className={`px-4 py-2.5 text-right tabular-nums ${t.goalDifferential > 0 ? "text-positive" : t.goalDifferential < 0 ? "text-negative" : ""}`}>
                        {t.goalDifferential > 0 ? `+${t.goalDifferential}` : t.goalDifferential}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-muted">
                        {t.l10Wins}-{t.l10Losses}-{t.l10OtLosses}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {t.streakCode && t.streakCount ? `${t.streakCode}${t.streakCount}` : "—"}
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
