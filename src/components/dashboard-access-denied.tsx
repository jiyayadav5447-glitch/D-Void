import { Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InstituteRegisterForm, MentorRequestForm } from "@/components/dashboard-access-forms";

// Shown when a signed-in user opens a dashboard they are not authorized for.
// Each screen offers the unlock action right here: register an institute
// (admin) or submit a mentor verification request (mentor).
export function DashboardAccessDenied({ kind }: { kind: "mentor" | "admin" }) {
  return (
    <div className="flex min-h-screen flex-col items-center px-6 py-14">
      <div className="w-full max-w-sm">
        <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <Lock className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-foreground">
          {kind === "mentor" ? "Verified mentors only" : "Institute admins only"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {kind === "mentor"
            ? "This dashboard opens only for accounts verified as survivors. Send a verification request below — an institute reviewer will verify you."
            : "This dashboard opens only for institute admin accounts. Register your institute below to unlock it instantly."}
        </p>
        <div className="mt-6">{kind === "mentor" ? <MentorRequestForm /> : <InstituteRegisterForm />}</div>
        <Button asChild variant="ghost" className="mt-6 w-full text-muted-foreground">
          <Link to="/"><ArrowLeft />Back to app</Link>
        </Button>
      </div>
    </div>
  );
}

