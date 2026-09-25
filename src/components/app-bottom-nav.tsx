import { Link } from "@tanstack/react-router";
import { CalendarHeart, Home, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppBottomNavProps = {
  active: "circle" | "mood";
  onSprintClick: () => void;
};

const linkItems = [
  { label: "Circle", icon: Home, to: "/" as const, value: "circle" as const },
  { label: "Mood", icon: CalendarHeart, to: "/mood" as const, value: "mood" as const },
];

export function AppBottomNav({ active, onSprintClick }: AppBottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden" aria-label="Main navigation">
      <div className="mx-auto grid h-20 max-w-md grid-cols-3 px-4 pb-[env(safe-area-inset-bottom)]">
        {linkItems.map(({ label, icon: Icon, to, value }) => (
          <Button
            key={value}
            asChild
            variant="ghost"
            className={cn("h-full flex-col gap-1 rounded-none text-xs shadow-none", active === value ? "text-primary" : "text-muted-foreground")}
          >
            <Link to={to} aria-current={active === value ? "page" : undefined}>
              <Icon className="size-5" />
              {label}
            </Link>
          </Button>
        ))}
        <Button type="button" variant="ghost" onClick={onSprintClick} className="h-full flex-col gap-1 rounded-none text-xs text-muted-foreground shadow-none">
          <UsersRound className="size-5" />
          Sprint
        </Button>
      </div>
    </nav>
  );
}