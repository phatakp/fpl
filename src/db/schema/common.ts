import { type AnyColumn, sql } from "drizzle-orm";
import { integer } from "drizzle-orm/sqlite-core";

export const timestamps = () => ({
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
});

export const isEnumCheck = (
	col: AnyColumn,
	enumObj: Record<string, string>,
	nullable = false,
) => {
	const colIdent = sql.raw(`"${col.name}"`);
	const values = sql.raw(
		Object.values(enumObj)
			.map((v) => `'${v.replace(/'/g, "''")}'`)
			.join(", "),
	);
	return nullable
		? sql`${colIdent} IS NULL OR ${colIdent} IN (${values})`
		: sql`${colIdent} IN (${values})`;
};
