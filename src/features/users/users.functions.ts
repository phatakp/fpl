import { createServerFn } from "@tanstack/react-start";
import { runAtomicBatch } from "#/db/batch";
import type { DBPrediction } from "#/db/schema";
import {
	baseMiddleware,
	requireAdminMiddleware,
	requireAuthMiddleware,
} from "#/server/middlewares";
import { buildNewPrediction } from "@/features/predictions/predictions.builders";
import { PredictionSchema } from "../predictions/predictions.schema";
import { TournamentSchema } from "../tournaments/tournaments.schema";
import { buildInsertProfile, buildSyncUserQuery } from "./users.builders";
import * as usersRepo from "./users.repo";
import { NewUserSchema, ProfileSchema } from "./users.schema";

export const createProfile = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(NewUserSchema)
	.handler(async ({ context, data }) => {
		const { team, tournamentId, ...user } = data;

		const now = new Date();
		const [, , [createdPred]] = await runAtomicBatch(
			[
				buildSyncUserQuery(
					{ ...user, createdAt: now, updatedAt: now },
					context.db,
				),
				buildInsertProfile({ id: user.id, tournamentId }, context.db),
				buildNewPrediction(
					{
						userId: user.id,
						selectedTeamCode: team,
						matchId: null,
						isDouble: false,
						stake: 500,
						tournamentId,
					},
					context.db,
				),
			],
			context.db,
		);
		return createdPred as DBPrediction;
	});

export const getMe = createServerFn()
	.middleware([baseMiddleware])
	.validator(TournamentSchema.pick({ id: true }))
	.handler(async ({ context, data }) => {
		if (!context.userId || !data.id) return null;
		const standings = await usersRepo.getUserStandings(
			{ tournamentId: data.id },
			context.db,
		);
		return standings.find((u) => u.id === context.userId) ?? null;
	});

export const getUserById = createServerFn()
	.middleware([baseMiddleware])
	.validator(ProfileSchema.pick({ userId: true, tournamentId: true }))
	.handler(async ({ context, data }) => {
		if (!context.userId) return null;
		const standings = await usersRepo.getUserStandings(
			{ tournamentId: data.tournamentId },
			context.db,
		);
		return standings.find((u) => u.id === data.userId) ?? null;
	});

export const updateProfile = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(
		ProfileSchema.pick({ userId: true, tournamentId: true }).extend({
			...PredictionSchema.pick({ selectedTeamCode: true }).shape,
		}),
	)
	.handler(async ({ context, data }) => {
		return await usersRepo.updateProfile(data, context.db);
	});

export const updateIsPaid = createServerFn()
	.middleware([requireAdminMiddleware])
	.validator(ProfileSchema.pick({ userId: true, tournamentId: true }))
	.handler(async ({ context, data }) => {
		return await usersRepo.updateIsPaid(data, context.db);
	});

export const getUserStandings = createServerFn()
	.middleware([requireAuthMiddleware])
	.validator(ProfileSchema.pick({ tournamentId: true }))
	.handler(async ({ context, data }) => {
		return await usersRepo.getUserStandings(data, context.db);
	});
