import { createFileRoute } from "@tanstack/react-router";
import { getAdminSession, getDashboardData } from "@backend";
import { AdminDashboard } from "@frontend/pages/AdminDashboard";
import { AdminLogin } from "@frontend/pages/AdminLogin";
import { pageHead } from "@/lib/workshop";

export const Route = createFileRoute("/admin")({
  loader: async () => {
    const session = await getAdminSession();
    if (!session.authenticated) return { session, dashboard: null };
    return { session, dashboard: await getDashboardData() };
  },
  head: () => {
    const head = pageHead(
      "Admin Dashboard",
      "Manage workshop registrations, venue time slots, and studio sessions for THE CANDLE JAR.",
    );
    return { meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: AdminRoute,
});

function AdminRoute() {
  const { session, dashboard } = Route.useLoaderData();
  if (!dashboard) return <AdminLogin configured={session.configured} />;
  return (
    <AdminDashboard
      initialRegistrations={dashboard.registrations}
      initialVenues={dashboard.venues}
      workshopFee={dashboard.workshopFee}
    />
  );
}
