import { createFileRoute } from "@tanstack/react-router";
import { DashboardPreview } from "@/components/dashboard-preview";

export const Route = createFileRoute("/admin-dashboard")({
  head: () => ({ meta: [
    { title: "Institute admin dashboard preview — D-Void" },
    { name: "description", content: "View D-Void institute tools for batch codes, anonymous wellbeing totals, mentor applications and safety flags." },
    { property: "og:title", content: "Institute admin dashboard preview — D-Void" },
    { property: "og:description", content: "An institute workspace for student wellbeing and mentor review on D-Void." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <DashboardPreview kind="admin" />,
});