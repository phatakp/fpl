import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { format } from "date-fns";
import { config } from "dotenv";
import { TEAM } from "#/lib/constants";
import { db } from ".";
import {
	type DBTeam,
	matches,
	matchScores,
	predictions,
	profiles,
	teamStandings,
	teams,
	tournaments,
	tournamentTeams,
	users,
} from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

const TEAMS = Object.values(TEAM);

async function read(fileName: string) {
	const filePath = join(process.cwd(), "src/db/data", fileName);
	const rawData = await readFile(filePath, "utf-8");
	return JSON.parse(rawData);
}

async function seedTournaments() {
	await db
		.insert(tournaments)
		.values([
			{
				id: "IPL-2027",
				code: "IPL",
				season: 2027,
				name: "Indian Premier League",
				isActive: true,
			},
			{
				id: "IPL-2026",
				code: "IPL",
				season: 2026,
				name: "Indian Premier League",
				isActive: false,
			},
		])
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

async function seedUsers() {
	const now = new Date();

	const values = [
		{
			id: "user_3BZHUwB8To8GAYft9fm3R8GVV0Q",
			email: "piccadillycultural@gmail.com",
			name: "Piccadilly Cultural",
			createdAt: now,
			updatedAt: now,
		},
		{
			id: "user_39HbKO6wf2oK7kg49e0aglXUVJk",
			email: "praveenphatak409@gmail.com",
			name: "Praveen409 Phatak",
			createdAt: now,
			updatedAt: now,
		},
		{
			id: "user_39HaAPQfEC4xKuvpzJfCzHuWwfw",
			email: "praveenphatak09@gmail.com",
			name: "Praveen09 Phatak",
			createdAt: now,
			updatedAt: now,
		},
		{
			id: "user_39HYEO2dIBvnMCiLMHsy19J25TX",
			email: "praveenphatak@gmail.com",
			name: "Praveen Phatak",
			createdAt: now,
			updatedAt: now,
		},
		{
			id: "user_3913HDm2Ps4ugAR0RVrA443KqlO",
			email: "praveenphatakk@gmail.com",
			name: "Praveen Phatakk",
			createdAt: now,
			updatedAt: now,
		},
	];
	await db.insert(users).values(values).onConflictDoNothing();
	await db
		.insert(profiles)
		.values(values.map((v) => ({ userId: v.id, tournamentId: "IPL-2027" })))
		.onConflictDoNothing();
	await db
		.insert(predictions)
		.values(
			values.map((v) => ({
				userId: v.id,
				tournamentId: "IPL-2027",
				stake: 500,
				selectedTeamCode: TEAMS[Math.floor(Math.random() * TEAMS.length)],
			})),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Users ${values.length} records.`);
}

async function seedMatches() {
	const values = [];
	const scores = [];
	let number = 0;
	for (const team1 of TEAMS) {
		for (const team2 of TEAMS) {
			if (team1 !== team2 && values.length <= 70) {
				number++;
				const matchId = crypto.randomUUID();
				values.push({
					number,
					tournamentId: "IPL-2027",
					team1Code: team1,
					team2Code: team2,
					date: format(
						new Date(Date.now() + Math.floor(Math.random() * 1000000000)),
						"yyyy-MM-dd",
					),
					time: "19:30",
					id: matchId,
					venue: `Stadium ${number}`,
					minBetAmt: 50,
				});
				scores.push({
					matchId,
					teamCode: team1,
					maxBalls: 120,
				});
				scores.push({
					matchId,
					teamCode: team2,
					balls: 0,
					maxBalls: 120,
				});
			}
		}
	}

	await db.insert(matches).values(values).onConflictDoNothing();
	await db.insert(matchScores).values(scores).onConflictDoNothing();
	console.log(`Successfully seeded Matches ${values.length} records.`);
}

async function seed() {
	try {
		console.log("Started Seeding...");
		// await seedTournaments();
		// await seedTeams();
		await seedUsers();
		await seedMatches();
	} catch (error) {
		console.error("Error seeding database:", error);
		process.exit(1);
	}
}

seed();
