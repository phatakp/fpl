import { createServerFn } from "@tanstack/react-start";
import z4 from "zod/v4";
import { baseMiddleware, requireAdminMiddleware } from "#/server/middlewares";
import * as tournamentRepo from "./tournaments.repo";
import { NewTournamentSchema } from "./tournaments.schema";

export const getActiveTournament = createServerFn()
	.middleware([baseMiddleware])
	.handler(async ({ context }) => {
		return await tournamentRepo.getActiveTournament(context.db);
	});
export const getTournaments = createServerFn()
	.middleware([baseMiddleware])
	.handler(async ({ context }) => {
		return await tournamentRepo.getTournaments(context.db);
	});

export const addTournament = createServerFn()
	.middleware([requireAdminMiddleware])
	.validator(NewTournamentSchema)
	.handler(async ({ context, data }) => {
		return await tournamentRepo.insertTournament(data, context.db);
	});

export const activateTournament = createServerFn()
	.middleware([requireAdminMiddleware])
	.validator(z4.string())
	.handler(async ({ context, data }) => {
		return await tournamentRepo.activateTournament(data, context.db);
	});
