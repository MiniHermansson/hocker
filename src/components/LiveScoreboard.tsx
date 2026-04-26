"use client";

import { useEffect, useState } from "react";
import type { ScoreResponse, ScheduleGame } from "@/lib/nhl/types";
import { LiveGameCard } from "./LiveGameCard";

const REFRESH_MS = 20_000;

interface ApiResponse {
  ok: boolean;
  data?: ScoreResponse;
  error?: string;
}

export function LiveScoreboard() {
  const [score, setScore] = useState<ScoreResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/live", { cache: "no-store" });
        const json = (await res.json()) as ApiResponse;
        if (cancelled) return;
        if (json.ok && json.data) {
          setScore(json.data);
          setError(null);
          setUpdatedAt(new Date());
        } else {
          setError(json.error || "Failed to load");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Network error");
      }
    }

    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!score && !error) {
    return <p className="text-muted">Loading scores…</p>;
  }
  if (error && !score) {
    return <p className="text-negative">Error: {error}</p>;
  }

  const games = score?.games ?? [];
  const live = games.filter((g) => g.gameState === "LIVE" || g.gameState === "CRIT");
  const upcoming = games.filter((g) => g.gameState === "FUT" || g.gameState === "PRE");
  const final = games.filter((g) => g.gameState === "OFF" || g.gameState === "FINAL");

  return (
    <>
      <div className="flex items-center gap-2 text-xs text-muted mb-4">
        <span className="live-dot inline-block w-2 h-2 rounded-full bg-accent" />
        Auto-refresh every 20s
        {updatedAt && (
          <span className="ml-auto">
            Updated {updatedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" })}
          </span>
        )}
      </div>

      {games.length === 0 && <p className="text-muted">No games today.</p>}

      <Section title="Live now" games={live} emptyHint="No games in progress." />
      <Section title="Upcoming" games={upcoming} emptyHint={null} />
      <Section title="Final" games={final} emptyHint={null} />
    </>
  );
}

function Section({
  title,
  games,
  emptyHint,
}: {
  title: string;
  games: ScheduleGame[];
  emptyHint: string | null;
}) {
  if (games.length === 0 && !emptyHint) return null;
  return (
    <section className="mb-8">
      <h2 className="text-lg font-bold mb-3">{title}</h2>
      {games.length === 0 ? (
        <p className="text-sm text-muted">{emptyHint}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <LiveGameCard key={g.id} game={g} />
          ))}
        </div>
      )}
    </section>
  );
}
