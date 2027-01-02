import { Background } from "#/components/background";
import { Spinner } from "#/components/ui/spinner";
import { useGetUser } from "#/features/users/users.queries";
import { Route } from "#/routes/__root";
import { NotAuthPage } from "../not-auth";
import { TeamStandings } from "./team-standings";
import { UserCard } from "./user-card";
import { UserStandings } from "./user-standings";

type Props = {
	userId: string;
};
export function DashboardPage({ userId }: Props) {
	const { tournament } = Route.useRouteContext();
	const { data: dbUser, isLoading } = useGetUser(tournament.id, userId);

	if (isLoading) return <Spinner />;
	if (!dbUser) return <NotAuthPage />;

	return (
		<Background className="items-start">
			<div className="grid md:grid-cols-5 gap-6 px-4 container py-8">
				<div className="md:col-span-3">
					<UserCard user={dbUser} />
					<UserStandings userId={userId} />
				</div>
				<div className="md:col-span-2">
					<TeamStandings />
				</div>
			</div>
		</Background>
	);
}
