import { and, eq, getTableColumns, isNull, sql } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import {
	type DBPrediction,
	matches,
	predictions,
	teams,
	users,
} from "#/db/schema";
import type { Team } from "#/types/enums";
import type { NewPredictionValues, PredictionMatch } from "./predictions.types";

export function buildNewPrediction(
	data: NewPredictionValues,
	executor: Pick<DbOrTx, "insert">,
) {
	const now = new Date();
	return executor
		.insert(predictions)
		.values({
			...data,
			createdAt: now,
			updatedAt: now,
		})
		.onConflictDoUpdate({
			target: [predictions.matchId, predictions.userId],
			set: {
				selectedTeamCode: data.selectedTeamCode,
				stake: data.stake,
				isDouble: data.isDouble,
				updatedAt: now,
			},
		})
		.returning();
}

export function buildFinalPredictions(
	data: Pick<NewPredictionValues, "tournamentId">,
	executor: Pick<DbOrTx, "select" | "with" | "$with">,
) {
	return executor.$with("final_predictions").as(
		executor
			.select({
				userId: predictions.userId,
				selectedTeam: sql<Team | null>`${predictions.selectedTeamCode}`.as(
					"selected_team",
				),
			})
			.from(predictions)
			.where(
				and(
					eq(predictions.tournamentId, data.tournamentId),
					isNull(predictions.matchId),
				),
			),
	);
}

export function buildPredictions(
	data: Pick<DBPrediction, "tournamentId"> & {
		limit: number;
		offset: number;
	} & (
			| { filter: "user"; userId: string }
			| { filter: "match"; matchId: string }
		),
	executor: Pick<DbOrTx, "select">,
) {
	return executor
		.select({
			...getTableColumns(predictions),
			user: users,
			selectedTeam: teams,
			match: sql<PredictionMatch | null>`json_object('number',${matches.number},
                                                        'homeTeam',${matches.team1Code},
                                                        'awayTeam',${matches.team2Code})`
				.mapWith((val) => JSON.parse(val) as PredictionMatch | null)
				.as("match"),
		})
		.from(predictions)
		.innerJoin(users, eq(predictions.userId, users.id))
		.leftJoin(teams, eq(predictions.selectedTeamCode, teams.code))
		.leftJoin(matches, eq(predictions.matchId, matches.id))
		.where(
			and(
				eq(predictions.tournamentId, data.tournamentId),
				data.filter === "user"
					? eq(predictions.userId, data.userId)
					: eq(predictions.matchId, data.matchId),
			),
		)
		.limit(data.limit)
		.offset(data.offset);
}

export function buildPredictionsTotal(
	data: Pick<DBPrediction, "tournamentId"> &
		({ filter: "user"; userId: string } | { filter: "match"; matchId: string }),
	executor: Pick<DbOrTx, "select">,
) {
	return executor
		.select({
			totalRecords: sql<number>`count(*)`,
		})
		.from(predictions)
		.innerJoin(users, eq(predictions.userId, users.id))
		.leftJoin(teams, eq(predictions.selectedTeamCode, teams.code))
		.leftJoin(matches, eq(predictions.matchId, matches.id))
		.where(
			and(
				eq(predictions.tournamentId, data.tournamentId),
				data.filter === "user"
					? eq(predictions.userId, data.userId)
					: eq(predictions.matchId, data.matchId),
			),
		);
}
