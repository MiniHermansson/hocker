import Link from "next/link";

const links = [
  { href: "/schedule", label: "Schedule" },
  { href: "/live", label: "Live" },
  { href: "/swedes", label: "Swedes" },
  { href: "/swedes/last-night", label: "Last Night" },
  { href: "/teams", label: "Teams" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-bg/80 border-b border-border">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-6">
        <Link href="/schedule" className="font-black tracking-tight text-lg">
          <span className="text-accent">hocker</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-1.5 rounded-md text-muted hover:text-fg hover:bg-surface transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
