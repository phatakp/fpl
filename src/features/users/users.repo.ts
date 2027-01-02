import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import { mapDbError } from "#/db/errors";
import {
	type DBPrediction,
	type DBProfile,
	type DBUser,
	predictions,
	profiles,
	users,
} from "#/db/schema";
import type { PredictionResult } from "#/types/common";
import { buildFinalPredictions } from "../predictions/predictions.builders";
import { updatePrediction } from "../predictions/predictions.functions";
import {
	buildLast3,
	buildRankSettled,
	buildRecentForm,
	buildSyncUserQuery,
} from "./users.builders";
import type { NewUserValues, UserStanding } from "./users.types";

export async function syncUser(user: DBUser, executor: Pick<DbOrTx, "insert">) {
	try {
		await buildSyncUserQuery(user, executor);
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function updateProfile(
	data: Pick<DBProfile, "userId" | "tournamentId"> &
		Pick<DBPrediction, "selectedTeamCode">,
	executor: Pick<DbOrTx, "update" | "query">,
) {
	try {
		const resp = await executor.query.users.findFirst({
			where: eq(users.id, data.userId),
			with: { predictions: true },
		});
		const prediction = resp?.predictions?.find(
			(p) => p.tournamentId === data.tournamentId && p.matchId === null,
		);
		if (!prediction)
			throw new Error("Prediction not found for user and tournament");

		return await updatePrediction({ data: { ...prediction, ...data } });
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function updateIsPaid(
	data: Pick<DBProfile, "userId" | "tournamentId">,
	executor: Pick<DbOrTx, "update">,
) {
	try {
		const { userId, tournamentId } = data;
		await executor
			.update(profiles)
			.set({
				isPaid: true,
				balance: sql<number>`${profiles.balance}+500`.mapWith(Number),
			})
			.where(
				and(
					eq(profiles.userId, userId),
					eq(profiles.tournamentId, tournamentId),
				),
			)
			.returning()
			.get();
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function getUserStandings(
	data: Pick<NewUserValues, "tournamentId">,
	executor: Pick<DbOrTx, "select" | "with" | "$with">,
) {
	try {
		const totalSettledExpr = sql<number>`coalesce(sum(${predictions.earnings}), 0)`;
		const rankedSettled = buildRankSettled(data, executor);
		const last3 = buildLast3(data, executor);
		const recentForm = buildRecentForm(data, executor);
		const finalPredictions = buildFinalPredictions(
			{ tournamentId: data.tournamentId },
			executor,
		);

		const rows = await executor
			.with(rankedSettled, last3, recentForm, finalPredictions)
			.select({
				rank: sql<number>`dense_rank() over (order by ${totalSettledExpr} desc)`.as(
					"rank",
				),
				id: users.id,
				name: users.name,
				email: users.email,
				imageUrl: users.imageUrl,
				isAdmin: users.isAdmin,
				balance: profiles.balance,
				doublesLeft: profiles.doubles,
				selectedTeam: finalPredictions.selectedTeam,
				last3Results: recentForm.last3Results,
				isPaid: profiles.isPaid,
				totalEarnings: sql<number>`coalesce(sum(${predictions.earnings}), 0)`
					.mapWith(Number)
					.as("total_earnings"),
			})
			.from(users)
			.innerJoin(profiles, and(eq(profiles.userId, users.id)))
			.leftJoin(
				finalPredictions,

				eq(finalPredictions.userId, users.id),
			)
			.leftJoin(
				predictions,

				eq(predictions.userId, users.id),
			)
			.leftJoin(recentForm, eq(recentForm.userId, users.id))
			.where(eq(profiles.tournamentId, data.tournamentId))
			.groupBy(
				users.id,
				users.name,
				users.email,
				users.imageUrl,
				users.isAdmin,
				profiles.balance,
				profiles.doubles,
				profiles.isPaid,
				sql`${finalPredictions.selectedTeam}`,
				sql`${recentForm.last3Results}`,
			)
			.orderBy(desc(totalSettledExpr), asc(users.name), asc(users.id));

		return rows.map((row) => {
			let last3Results = row.last3Results ?? [];
			if (last3Results.length < 3) {
				last3Results = last3Results.concat(
					Array(3 - last3Results.length).fill("-"),
				);
			}
			return {
				...row,
				last3Results: last3Results as PredictionResult[],
			} as UserStanding;
		});
	} catch (error) {
		throw mapDbError(error);
	}
}
