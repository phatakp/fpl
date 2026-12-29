import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "./common";

export const users = sqliteTable("users", {
	id: text("id").notNull().primaryKey(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	imageUrl: text("image_url"),
	isAdmin: integer("is_admin", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(false), // 0 = false, 1 = true
	doubles: integer("doubles").notNull(),
	...timestamps(),
});
