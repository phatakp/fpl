import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { useGetTeamStandings } from "#/features/teams/teams.queries";
import { Route } from "#/routes/__root";
import { TeamStandingRow } from "./team-standing-row";

export function TeamStandings() {
	const { tournament } = Route.useRouteContext();
	const { data: standings = [], isLoading } = useGetTeamStandings({
		tournamentId: tournament.id,
		groupName: null,
	});
	if (isLoading) return <div>Loading...</div>;

	return (
		<Card className="bg-background p-0">
			<CardContent className="px-0">
				<div className="flex flex-col w-full">
					<div className="grid grid-cols-12 gap-2 border-b p-4 w-full items-center bg-secondary text-secondary-foreground rounded-t-lg">
						<span className="col-span-2 md:col-span-1">#</span>
						<span className="col-span-4 md:col-span-3">Team</span>
						<span className="col-span-2 text-right">P</span>
						<span className="col-span-2 text-right hidden md:grid">W</span>
						<span className="col-span-2 text-right">Pts</span>
						<span className="col-span-2 text-right">NRR</span>
					</div>
					{standings.map((team, i) => (
						<TeamStandingRow key={team.teamCode} team={team} rank={i + 1} />
					))}
				</div>
			</CardContent>
		</Card>
	);
}
