import type z4 from "zod/v4";
import type { DBTeamStanding } from "#/db/schema";
import type { TeamStandingFilterSchema } from "./teams.schema";

export type TeamStanding = DBTeamStanding;
export type TeamStandingFilter = z4.infer<typeof TeamStandingFilterSchema>;
