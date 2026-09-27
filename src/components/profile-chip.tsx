import { useMemo } from "react";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

// Anonymous identity rotates daily so nothing about a student is permanent.
const DAILY_NAMES = [
  "Quiet Comet",
  "Silver Leaf",
  "Steady Fox",
  "Calm River",
  "Brave Sparrow",
  "Misty Pine",
  "Golden Hour",
  "Soft Thunder",
  "Patient Ember",
  "North Star",
] as const;

type Role = "fighter" | "survivor";

export function getDailyAlias(date = new Date()): string {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start) / 86_400_000);
  return DAILY_NAMES[dayOfYear % DAILY_NAMES.length] ?? "Quiet Comet";
}

type ProfileChipProps = {
  role?: Role;
  className?: string;
};

export function ProfileChip({ role = "fighter", className }: ProfileChipProps) {
  const alias = useMemo(() => getDailyAlias(), []);
  const isSurvivor = role === "survivor";

  return (
    <div className={cn("flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1", className)}>
      <div className="grid size-7 place-items-center rounded-full bg-avatar text-xs font-bold text-avatar-foreground" aria-hidden="true">
        {alias.charAt(0)}
      </div>
      <div className="leading-tight">
        <p className="text-xs font-semibold text-foreground">{alias}</p>
        <p className={cn("flex items-center gap-1 text-[10px] font-semibold", isSurvivor ? "text-mentor" : "text-muted-foreground")}>
          {isSurvivor ? <ShieldCheck className="size-3" aria-hidden="true" /> : null}
          {isSurvivor ? "Survivor" : "Fighter"}
        </p>
      </div>
    </div>
  );
}
