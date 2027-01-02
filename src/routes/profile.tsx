import { createFileRoute, redirect } from "@tanstack/react-router";
import { ProfilePage } from "#/pages/profile";

export const Route = createFileRoute("/profile")({
	loader: async ({ context }) => {
		if (context.dbUser?.selectedTeam) {
			throw redirect({
				to: "/dashboard/{-$userId}",
				params: { userId: context.dbUser.id },
			});
		}
	},
	component: ProfilePage,
});
