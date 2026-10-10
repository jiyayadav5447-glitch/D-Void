import { createFileRoute } from "@tanstack/react-router";
import { DashboardPreview } from "@/components/dashboard-preview";

export const Route = createFileRoute("/mentor-dashboard")({
  head: () => ({ meta: [
    { title: "Mentor dashboard preview — D-Void" },
    { name: "description", content: "View the D-Void mentor workspace for conversations, reviewed points and survivor playbooks." },
    { property: "og:title", content: "Mentor dashboard preview — D-Void" },
    { property: "og:description", content: "A private mentoring workspace for verified survivors on D-Void." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <DashboardPreview kind="mentor" />,
});