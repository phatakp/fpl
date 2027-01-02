import { createSelectSchema } from "drizzle-zod";
import { predictions } from "#/db/schema";

export const PredictionSchema = createSelectSchema(predictions);

export const NewPredictionSchema = PredictionSchema.pick({
	matchId: true,
	selectedTeamCode: true,
	userId: true,
	isDouble: true,
	stake: true,
	tournamentId: true,
});
