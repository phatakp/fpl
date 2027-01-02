import { and, asc, desc, eq } from "drizzle-orm";
import { type DbOrTx, db } from "#/db";
import type { TeamStanding, TeamStandingFilter } from "./teams.types";

export async function getTeamStandings(
	data: TeamStandingFilter,
	executor: Pick<DbOrTx, "query"> = db,
) {
	return (await executor.query.teamStandings.findMany({
		where: (t) =>
			and(
				eq(t.tournamentId, data.tournamentId),
				data.groupName ? eq(t.groupName, data.groupName) : undefined,
			),
		orderBy: (t) => [
			asc(t.groupName),
			desc(t.points),
			desc(t.netRunRate),
			desc(t.won),
			asc(t.teamCode),
		],
	})) as TeamStanding[];
}
