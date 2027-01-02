import type z4 from "zod/v4";
import type { DBUser } from "#/db/schema";
import type { PredictionResult } from "#/types/common";
import type { Team } from "#/types/enums";
import type { NewUserSchema } from "./users.schema";

export type NewUserValues = z4.infer<typeof NewUserSchema>;

export type UserStanding = Omit<DBUser, "createdAt" | "updatedAt"> & {
	rank: number;
	balance: number;
	doublesLeft: number;
	isPaid: boolean;
	selectedTeam: Team | null;
	last3Results: PredictionResult[];
	totalEarnings: number;
};
