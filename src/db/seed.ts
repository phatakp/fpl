import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "dotenv";
import { db } from ".";
import { type DBTeam, teams } from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

async function read(fileName: string) {
	const filePath = join(process.cwd(), "src/db/data", fileName);
	const rawData = await readFile(filePath, "utf-8");
	return JSON.parse(rawData);
}

async function seedTeams() {
	const records: Pick<DBTeam, "code" | "name">[] = await read("teams.json");
	await db
		.insert(teams)
		.values(
			records.map((d) => ({
				...d,
				won: 0,
				played: 0,
				lost: 0,
				noResult: 0,
				points: 0,
			})),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Teams ${records.length} records.`);
}

async function seed() {
	try {
		console.log("Started Seeding...");
		await seedTeams();
	} catch (error) {
		console.error("Error seeding database:", error);
		process.exit(1);
	}
}

seed();
