import { sql } from "drizzle-orm";
import {
	check,
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { TOURNAMENT } from "#/lib/constants";
import type { Tournament } from "#/types/enums";
import { isEnumCheck } from "./common";

export const tournaments = sqliteTable(
	"tournaments",
	{
		id: text("id").notNull().primaryKey(),
		name: text("name").notNull(),
		code: text("code", {
			enum: Object.values(TOURNAMENT) as [Tournament, ...Tournament[]],
		})
			.$type<Tournament>() // Type safety
			.notNull(),
		season: integer("season").notNull(),
		isActive: integer("is_active", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
	},
	(t) => [
		check("tournament_code_check", isEnumCheck(t.code, TOURNAMENT)),
		uniqueIndex("tournaments_one_active_uq")
			.on(t.isActive)
			.where(sql`${t.isActive} = 1`),
	],
);
