import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { DashboardPreview } from "@/components/dashboard-preview";
import { DashboardAccessDenied } from "@/components/dashboard-access-denied";
import { fetchMyInstitutes } from "@/components/institute/institute-data";

export const Route = createFileRoute("/admin-dashboard")({
  head: () => ({ meta: [
    { title: "Institute admin dashboard — D-Void" },
    { name: "description", content: "D-Void institute tools for batch codes, anonymous wellbeing totals, mentor applications and safety flags." },
    { property: "og:title", content: "Institute admin dashboard — D-Void" },
    { property: "og:description", content: "An institute workspace for student wellbeing and mentor review on D-Void." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminDashboardPage,
});

// Only institute admins may enter. Everyone else sees an access-denied
// screen; signed-out visitors are sent to /auth.
function AdminDashboardPage() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate({ to: "/auth", replace: true });
      else setSignedIn(true);
    });
  }, [navigate]);

  const insts = useQuery({ queryKey: ["insts"], queryFn: fetchMyInstitutes, enabled: signedIn === true });

  if (!signedIn || insts.isPending) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground"><Loader2 className="size-6 animate-spin" aria-label="Loading" /></div>;
  }
  if ((insts.data?.length ?? 0) === 0) return <DashboardAccessDenied kind="admin" />;
  return <DashboardPreview kind="admin" />;
}
