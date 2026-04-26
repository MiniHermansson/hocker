import Image from "next/image";
import { teamLogo } from "@/lib/nhl/teams";
import type { TeamAbbrev } from "@/lib/nhl/types";

interface Props {
  abbrev: TeamAbbrev | string;
  size?: number;
  className?: string;
  src?: string;
}

export function TeamLogo({ abbrev, size = 32, className = "", src }: Props) {
  const url = src || teamLogo(abbrev as TeamAbbrev);
  return (
    <Image
      src={url}
      alt={`${abbrev} logo`}
      width={size}
      height={size}
      className={className}
      unoptimized
    />
  );
}
