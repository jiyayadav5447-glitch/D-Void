import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { DashboardPreview } from "@/components/dashboard-preview";
import { DashboardAccessDenied } from "@/components/dashboard-access-denied";
import { fetchMyBadge } from "@/components/mentors/mentors-data";

export const Route = createFileRoute("/mentor-dashboard")({
  head: () => ({ meta: [
    { title: "Mentor dashboard — D-Void" },
    { name: "description", content: "D-Void mentor workspace for verified survivors: conversations, reviewed points and playbooks." },
    { property: "og:title", content: "Mentor dashboard — D-Void" },
    { property: "og:description", content: "A private mentoring workspace for verified survivors on D-Void." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: MentorDashboardPage,
});

// Only verified survivors (badge = "survivor") may enter. Everyone else sees
// an access-denied screen; signed-out visitors are sent to /auth.
function MentorDashboardPage() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate({ to: "/auth", replace: true });
      else setSignedIn(true);
    });
  }, [navigate]);

  const badge = useQuery({ queryKey: ["myBadge"], queryFn: fetchMyBadge, enabled: signedIn === true });

  if (!signedIn || badge.isPending) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground"><Loader2 className="size-6 animate-spin" aria-label="Loading" /></div>;
  }
  if (badge.data !== "survivor") return <DashboardAccessDenied kind="mentor" />;
  return <DashboardPreview kind="mentor" />;
}
