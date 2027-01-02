import { createServerFn } from "@tanstack/react-start";
import { baseMiddleware } from "#/server/middlewares";
import * as teamsRepo from "./teams.repo";
import { TeamStandingFilterSchema } from "./teams.schema";

export const getTeamStandings = createServerFn()
	.middleware([baseMiddleware])
	.validator(TeamStandingFilterSchema)
	.handler(async ({ context, data }) => {
		return await teamsRepo.getTeamStandings(data, context.db);
	});
