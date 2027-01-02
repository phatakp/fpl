import { eq } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import { tournaments } from "#/db/schema";
import type { NewTournamentValues } from "./tournaments.types";

export function buildDeactivateTournamentsQuery(
	executor: Pick<DbOrTx, "update">,
) {
	return executor
		.update(tournaments)
		.set({ isActive: false })
		.where(eq(tournaments.isActive, true));
}

export function buildInsertActiveTournamentQuery(
	input: NewTournamentValues,
	executor: Pick<DbOrTx, "insert">,
) {
	return executor
		.insert(tournaments)
		.values({
			id: `${input.code}-${input.season}`,
			name: input.name,
			code: input.code,
			season: input.season,
			isActive: true,
		})
		.returning();
}

export function buildActivateTournamentQuery(
	tournamentId: string,
	executor: Pick<DbOrTx, "update">,
) {
	return executor
		.update(tournaments)
		.set({
			isActive: true,
		})
		.where(eq(tournaments.id, tournamentId))
		.returning();
}
