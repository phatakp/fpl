import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "dotenv";
import { db } from ".";
import {
	type DBTeam,
	teamStandings,
	teams,
	tournaments,
	tournamentTeams,
} from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

async function read(fileName: string) {
	const filePath = join(process.cwd(), "src/db/data", fileName);
	const rawData = await readFile(filePath, "utf-8");
	return JSON.parse(rawData);
}

async function seedTournaments() {
	await db
		.insert(tournaments)
		.values({
			id: "IPL-2027",
			code: "IPL",
			season: 2027,
			name: "Indian Premier League",
		})
		.onConflictDoNothing();
	console.log(`Successfully seeded Tournament records.`);
}

async function seedTeams() {
	const records: DBTeam[] = await read("teams.json");
	await db.insert(teams).values(records).onConflictDoNothing();

	const tournamentTeamRecords = records.map((r) => ({
		tournamentId: "IPL-2027",
		teamCode: r.code,
	}));

	await db
		.insert(tournamentTeams)
		.values(tournamentTeamRecords)
		.onConflictDoNothing();
	await db
		.insert(teamStandings)
		.values(tournamentTeamRecords)
		.onConflictDoNothing();
	console.log(`Successfully seeded Teams ${records.length} records.`);
}

async function seed() {
	try {
		console.log("Started Seeding...");
		await seedTournaments();
		await seedTeams();
	} catch (error) {
		console.error("Error seeding database:", error);
		process.exit(1);
	}
}

seed();
