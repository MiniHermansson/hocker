import { GameCard } from "@/components/GameCard";
import { PageHeader } from "@/components/PageHeader";
import { getUpcomingDays } from "@/lib/nhl/schedule";
import { formatDayLabel } from "@/lib/date";

export const revalidate = 300;

export default async function SchedulePage() {
  const days = await getUpcomingDays(7);

  return (
    <>
      <PageHeader title="Schedule" subtitle="Upcoming NHL games for the next 7 days" />
      {days.length === 0 && (
        <p className="text-muted">No upcoming games found.</p>
      )}
      <div className="space-y-8">
        {days.map((day) => (
          <section key={day.date}>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-xl font-bold">{formatDayLabel(day.date)}</h2>
              <span className="text-xs text-muted">
                {day.numberOfGames} {day.numberOfGames === 1 ? "game" : "games"}
              </span>
            </div>
            {day.games.length === 0 ? (
              <p className="text-sm text-muted">No games scheduled.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {day.games.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
