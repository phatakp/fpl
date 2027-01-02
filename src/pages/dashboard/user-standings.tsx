import { Card, CardContent } from "#/components/ui/card";
import { useUserStandings } from "#/features/users/users.queries";
import { Route } from "#/routes/__root";
import { StandingRow } from "./standing-row";

type Props = {
	userId: string;
};
export function UserStandings({ userId }: Props) {
	const { tournament } = Route.useRouteContext();
	const { data: standings = [], isLoading } = useUserStandings(tournament.id);
	if (isLoading) return <div>Loading...</div>;

	return (
		<Card className="shadow-none border-none p-0 rounded-t-none">
			<CardContent className="p-0">
				<div className="flex flex-col w-full">
					{standings
						.filter((u) => u.id !== userId)
						.map((user) => (
							<StandingRow key={user.id} user={user} />
						))}
				</div>
			</CardContent>
		</Card>
	);
}
