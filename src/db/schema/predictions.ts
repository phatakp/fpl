import { sql } from "drizzle-orm";
import {
	check,
	integer,
	primaryKey,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";
import { timestamps } from "./common";
import { matches } from "./matches";
import { teams } from "./teams";
import { tournaments } from "./tournaments";
import { users } from "./users";

export const predictions = sqliteTable(
	"predictions",
	{
		matchId: text("match_id").references(() => matches.id, {
			onDelete: "cascade",
		}),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		selectedTeamCode: text("selected_team_code").references(() => teams.code, {
			onDelete: "cascade",
		}),

		tournamentId: text("tournament_id")
			.notNull()
			.references(() => tournaments.id, { onDelete: "cascade" }),

		isDouble: integer("is_double", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isSettled: integer("is_settled", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		stake: integer("stake").notNull().default(0),
		earnings: integer("earnings").notNull().default(0),
		...timestamps(),
	},
	(t) => [
		primaryKey({ columns: [t.matchId, t.userId] }),
		check("prediction_amt_check", sql`${t.stake} >= 0`),
	],
);
