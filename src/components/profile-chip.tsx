import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, LogOut, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Sign-out hygiene: stop in-flight queries, drop cached protected data,
  // clear the session, then replace history so Back can't restore the app.
  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 transition-colors hover:bg-accent",
          className,
        )}
        aria-label={`${alias}, ${isSurvivor ? "Survivor" : "Fighter"} — account menu`}
      >
        <div
          className="grid size-7 place-items-center rounded-full bg-avatar text-xs font-bold text-avatar-foreground"
          aria-hidden="true"
        >
          {alias.charAt(0)}
        </div>
        <div className="text-left leading-tight">
          <p className="text-xs font-semibold text-foreground">{alias}</p>
          <p
            className={cn(
              "flex items-center gap-1 text-[10px] font-semibold",
              isSurvivor ? "text-mentor" : "text-muted-foreground",
            )}
          >
            {isSurvivor ? <ShieldCheck className="size-3" aria-hidden="true" /> : null}
            {isSurvivor ? "Survivor" : "Fighter"}
          </p>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigate({ to: "/institute" })}>
          <Building2 className="size-4" aria-hidden="true" />
          Batch code & institute
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
