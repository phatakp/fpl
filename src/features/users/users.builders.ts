import { asc, eq, lte, sql } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import { type DBUser, predictions, profiles, users } from "#/db/schema";
import type { PredictionResult } from "#/types/common";
import type { NewUserValues } from "./users.types";

export function buildSyncUserQuery(
	user: DBUser,
	executor: Pick<DbOrTx, "insert">,
) {
	return executor.insert(users).values(user).onConflictDoNothing();
}

export function buildInsertProfile(
	data: Pick<NewUserValues, "id" | "tournamentId">,
	executor: Pick<DbOrTx, "insert">,
) {
	return executor
		.insert(profiles)
		.values({ userId: data.id, tournamentId: data.tournamentId })
		.onConflictDoNothing();
}

export function buildRankSettled(
	data: Pick<NewUserValues, "tournamentId">,
	executor: Pick<DbOrTx, "select" | "$with">,
) {
	return executor.$with("ranked_settled").as(
		executor
			.select({
				userId: predictions.userId,
				status: sql<PredictionResult>`case
									when ${predictions.isSettled}='0' then '-'
									when ${predictions.earnings} < 0 then 'L'
									when ${predictions.earnings} > 0 then 'W'
									else 'D'
        							end`.as("status"),
				rn: sql<number>`row_number() over (
          partition by ${predictions.userId}
          order by ${predictions.isSettled} desc, ${predictions.userId} desc
        )`.as("rn"),
			})
			.from(predictions)
			.where(eq(predictions.tournamentId, data.tournamentId)),
	);
}

export function buildLast3(
	data: Pick<NewUserValues, "tournamentId">,
	executor: Pick<DbOrTx, "select" | "$with" | "with">,
) {
	const rankedSettled = buildRankSettled(data, executor);

	return executor
		.$with("last_3")
		.as(
			executor
				.with(rankedSettled)
				.select()
				.from(rankedSettled)
				.where(lte(rankedSettled.rn, 3))
				.orderBy(asc(rankedSettled.userId), asc(rankedSettled.rn)),
		);
}

export function buildRecentForm(
	data: Pick<NewUserValues, "tournamentId">,
	executor: Pick<DbOrTx, "select" | "$with" | "with">,
) {
	const last3 = buildLast3(data, executor);

	return executor.$with("recent_form").as(
		executor
			.with(last3)
			.select({
				userId: last3.userId,
				last3Results: sql<
					PredictionResult[]
				>`COALESCE(json_group_array(${last3.status}), '["-","-","-"]')`
					.mapWith((raw) => JSON.parse(raw) as PredictionResult[])
					.as("last_3_results"),
			})
			.from(last3)
			.groupBy(last3.userId),
	);
}
