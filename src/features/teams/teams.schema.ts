import { createSelectSchema } from "drizzle-zod";
import { teamStandings, teams } from "#/db/schema";

export const TeamSchema = createSelectSchema(teams);
export const TeamStandingSchema = createSelectSchema(teamStandings);
export const TeamStandingFilterSchema = TeamStandingSchema.pick({
	tournamentId: true,
	groupName: true,
});
