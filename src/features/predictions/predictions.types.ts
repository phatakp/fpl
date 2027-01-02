import type z4 from "zod/v4";
import type { DBPrediction, DBTeam, DBUser } from "#/db/schema";
import type { NewPredictionSchema } from "./predictions.schema";

export type NewPredictionValues = z4.infer<typeof NewPredictionSchema>;
export type PredictionMatch = {
	number: number;
	homeTeam: string;
	awayTeam: string;
};

export type Prediction = DBPrediction & {
	selectedTeam: DBTeam | null;
	user: DBUser;
	match: PredictionMatch | null;
};
