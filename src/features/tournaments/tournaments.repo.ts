import { eq } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import { runAtomicBatch } from "#/db/batch";
import { mapDbError } from "#/db/errors";
import { tournaments } from "#/db/schema";
import {
	buildActivateTournamentQuery,
	buildDeactivateTournamentsQuery,
	buildInsertActiveTournamentQuery,
} from "./tournaments.builders";
import type { NewTournamentValues } from "./tournaments.types";

export async function getActiveTournament(executor: Pick<DbOrTx, "query">) {
	try {
		const resp = await executor.query.tournaments.findFirst({
			where: (t) => eq(t.isActive, true),
		});
		if (!resp) throw new Error("No active tournament found");
		return resp;
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function getTournaments(executor: Pick<DbOrTx, "query">) {
	return await executor.query.tournaments.findMany();
}

export async function insertTournament(
	data: NewTournamentValues,
	executor: DbOrTx,
) {
	if (data.isActive) {
		const [, [created]] = await runAtomicBatch(
			[
				buildDeactivateTournamentsQuery(executor),
				buildInsertActiveTournamentQuery(data, executor),
			],
			executor,
		);
		return created;
	}
	return await executor
		.insert(tournaments)
		.values({ ...data, id: `${data.code}-${data.season}`, isActive: false })
		.returning()
		.get();
}

export async function activateTournament(data: string, executor: DbOrTx) {
	const [, [updated]] = await runAtomicBatch(
		[
			buildDeactivateTournamentsQuery(executor),
			buildActivateTournamentQuery(data, executor),
		],
		executor,
	);
	return updated;
}
