import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

function createDb() {
	const url = process.env.TURSO_DATABASE_URL;
	const authToken = process.env.TURSO_AUTH_TOKEN;
	if (!url) throw new Error("TURSO_DATABASE_URL is required");
	if (!authToken) throw new Error("TURSO_AUTH_TOKEN is required");
	const client = createClient({ url, authToken });
	return drizzle({ client, schema });
}

const globalForDb = globalThis as unknown as {
	__db?: ReturnType<typeof createDb>;
};

export const db = globalForDb.__db ?? createDb();
if (process.env.NODE_ENV !== "production") {
	globalForDb.__db = db;
}

export type DbClient = typeof db;
export type DbOrTx = Pick<
	DbClient,
	"select" | "insert" | "update" | "delete" | "batch" | "query" | "transaction"
>;
