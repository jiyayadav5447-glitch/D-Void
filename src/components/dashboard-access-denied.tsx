import { Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

// Shown when a signed-in user opens a dashboard they are not authorized for:
// mentor dashboard requires a verified survivor badge, admin dashboard
// requires an institute admin account.
export function DashboardAccessDenied({ kind }: { kind: "mentor" | "admin" }) {
  const mentor = kind === "mentor";
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <Lock className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-display text-xl font-bold text-foreground">
        {mentor ? "Verified mentors only" : "Institute admins only"}
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {mentor
          ? "This dashboard opens only for accounts verified as survivors. Apply from the Mentors tab and an institute reviewer will verify you."
          : "This dashboard opens only for registered institute admin accounts. Register your institute from the Batch & institute page."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button asChild variant="outline"><Link to="/"><ArrowLeft />Back to app</Link></Button>
        <Button asChild><Link to={mentor ? "/mentors" : "/institute"}>{mentor ? "Apply to be a mentor" : "Register an institute"}</Link></Button>
      </div>
    </div>
  );
}
