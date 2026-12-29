import { sql } from "drizzle-orm";
import {
	check,
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { timestamps } from "./common";
import { matches } from "./matches";
import { teams } from "./teams";
import { users } from "./users";

export const predictions = sqliteTable(
	"predictions",
	{
		id: text("id").notNull().primaryKey(),
		matchId: integer("match_id").references(() => matches.id, {
			onDelete: "cascade",
		}),
		selectedTeamCode: text("selected_team_code").references(() => teams.code, {
			onDelete: "cascade",
		}),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),

		isDouble: integer("is_double", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		stake: integer("stake").notNull(),
		earnings: integer("earnings").notNull().default(0),
		...timestamps(),
	},
	(t) => [
		uniqueIndex("prediction_unq_idx").on(t.matchId, t.userId),
		check("prediction_amt_check", sql`${t.stake} >= 0`),
	],
);
