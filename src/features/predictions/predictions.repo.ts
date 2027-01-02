import { and, eq, isNull } from "drizzle-orm";
import type { DbOrTx } from "#/db";
import { runAtomicBatch } from "#/db/batch";
import { mapDbError } from "#/db/errors";
import { type DBPrediction, predictions } from "#/db/schema";
import { PAGE_SIZE } from "#/lib/constants";
import type { Page } from "#/types/common";
import {
	buildNewPrediction,
	buildPredictions,
	buildPredictionsTotal,
} from "./predictions.builders";
import type { NewPredictionValues, Prediction } from "./predictions.types";

export async function addPrediction(
	data: NewPredictionValues,
	executor: Pick<DbOrTx, "insert">,
) {
	try {
		return await buildNewPrediction(data, executor).get();
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function updatePrediction(
	data: Omit<DBPrediction, "createdAt" | "updatedAt">,
	executor: Pick<DbOrTx, "update">,
) {
	try {
		const { userId, tournamentId, matchId, ...predictionData } = data;
		const whereClause = matchId
			? eq(predictions.matchId, matchId)
			: isNull(predictions.matchId);

		return await executor
			.update(predictions)
			.set({ ...predictionData, updatedAt: new Date() })
			.where(
				and(
					eq(predictions.userId, userId),
					eq(predictions.tournamentId, tournamentId),
					whereClause,
				),
			)
			.returning()
			.get();
	} catch (error) {
		throw mapDbError(error);
	}
}

export async function getPredictions(
	data: Pick<DBPrediction, "tournamentId"> & { page: number } & (
			| { filter: "user"; userId: string }
			| { filter: "match"; matchId: string }
		),
	executor: DbOrTx,
) {
	const page = Math.max(1, data.page);
	const pageSize = PAGE_SIZE;
	const offset = (page - 1) * pageSize;

	const [rows, [{ totalRecords }]] = await runAtomicBatch(
		[
			buildPredictions({ ...data, limit: pageSize, offset }, executor),
			buildPredictionsTotal(data, executor),
		],
		executor,
	);

	return {
		data: rows as Prediction[],
		meta: {
			totalRecords,
			page,
			pageSize: PAGE_SIZE,
			totalPages: Math.ceil(totalRecords / PAGE_SIZE),
		},
	} as Page<Prediction>;
}
