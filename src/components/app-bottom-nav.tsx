import { Link } from "@tanstack/react-router";
import { CalendarHeart, Home, ShieldCheck, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppBottomNavProps = {
  active: "circle" | "mood" | "sprint" | "mentors";
};

const linkItems = [
  { label: "Circle", icon: Home, to: "/" as const, value: "circle" as const },
  { label: "Mood", icon: CalendarHeart, to: "/mood" as const, value: "mood" as const },
  { label: "Sprint", icon: UsersRound, to: "/sprint" as const, value: "sprint" as const },
  { label: "Mentors", icon: ShieldCheck, to: "/mentors" as const, value: "mentors" as const },
];

export function AppBottomNav({ active }: AppBottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden" aria-label="Main navigation">
      <div className="mx-auto grid h-20 max-w-md grid-cols-4 px-4 pb-[env(safe-area-inset-bottom)]">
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
      </div>
    </nav>
  );
}
