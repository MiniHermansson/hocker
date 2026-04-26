import { PageHeader } from "@/components/PageHeader";
import { LiveScoreboard } from "@/components/LiveScoreboard";

export const dynamic = "force-dynamic";

export default function LivePage() {
  return (
    <>
      <PageHeader title="Live scores" subtitle="Tonight's games — auto-refreshes every 20 seconds" />
      <LiveScoreboard />
    </>
  );
}
