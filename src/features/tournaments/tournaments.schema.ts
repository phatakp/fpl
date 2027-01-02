import { createSelectSchema } from "drizzle-zod";
import { tournaments } from "#/db/schema";

export const TournamentSchema = createSelectSchema(tournaments);
export const NewTournamentSchema = TournamentSchema.omit({ id: true });
