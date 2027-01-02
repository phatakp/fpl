import {
	integer,
	primaryKey,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";
import { timestamps } from "./common";
import { tournaments } from "./tournaments";

export const users = sqliteTable("users", {
	id: text("id").notNull().primaryKey(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	imageUrl: text("image_url"),
	isAdmin: integer("is_admin", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(false), // 0 = false, 1 = true
	...timestamps(),
});

export const profiles = sqliteTable(
	"profiles",
	{
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		tournamentId: text("tournament_id")
			.notNull()
			.references(() => tournaments.id, { onDelete: "cascade" }),
		doubles: integer("doubles").notNull().default(5),
		balance: integer("balance").notNull().default(0),
		isPaid: integer("is_paid", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
	},
	(t) => [primaryKey({ columns: [t.tournamentId, t.userId] })],
);
