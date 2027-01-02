import { createServerFn } from "@tanstack/react-start";
import z4 from "zod/v4";
import { requireAuthMiddleware } from "#/server/middlewares";
import * as predRepo from "./predictions.repo";
import { PredictionSchema } from "./predictions.schema";

export const getUserPredictions = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(
		PredictionSchema.pick({ tournamentId: true, userId: true }).extend({
			page: z4.number(),
		}),
	)
	.handler(async ({ data, context }) => {
		return await predRepo.getPredictions(
			{ ...data, filter: "user" },
			context.db,
		);
	});

export const getMatchPredictions = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(
		PredictionSchema.pick({ tournamentId: true }).extend({
			page: z4.number(),
			matchId: z4.string(),
		}),
	)
	.handler(async ({ data, context }) => {
		return await predRepo.getPredictions(
			{ ...data, filter: "match" },
			context.db,
		);
	});

export const updatePrediction = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(PredictionSchema.omit({ createdAt: true, updatedAt: true }))
	.handler(async ({ data, context }) => {
		return await predRepo.updatePrediction(data, context.db);
	});
