import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "#/pages/dashboard";
import { NotAuthPage } from "#/pages/not-auth";

export const Route = createFileRoute("/dashboard/{-$userId}")({
	component: RouteComponent,
});

function RouteComponent() {
	const { userId } = Route.useParams();
	const { auth } = Route.useRouteContext();

	if (!auth.userId) return <NotAuthPage />;
	return <DashboardPage userId={userId ?? auth.userId} />;
}
