import { createFileRoute } from "@tanstack/react-router";
import { getDashboardData } from "@backend";
import { AdminDashboard } from "@frontend/pages/AdminDashboard";
import { pageHead } from "@/lib/workshop";

export const Route = createFileRoute("/admin")({
  loader: () => getDashboardData(),
  head: () =>
    pageHead(
      "Admin Dashboard",
      "Manage workshop registrations, venue time slots, and studio sessions for THE CANDLE JAR.",
    ),
  component: AdminRoute,
});

function AdminRoute() {
  const data = Route.useLoaderData();
  return (
    <AdminDashboard
      initialRegistrations={data.registrations}
      initialVenues={data.venues}
      workshopFee={data.workshopFee}
    />
  );
}
