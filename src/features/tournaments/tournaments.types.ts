import type z4 from "zod/v4";
import type { NewTournamentSchema } from "./tournaments.schema";

export type NewTournamentValues = z4.infer<typeof NewTournamentSchema>;
