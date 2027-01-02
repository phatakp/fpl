import { sql } from "drizzle-orm";
import {
	check,
	customType,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";
import { TEAM } from "#/lib/constants";
import type { Team } from "#/types/enums";
import { isEnumCheck } from "./common";
import { tournaments } from "./tournaments";

const nrr = customType<{ data: number; driverData: number }>({
	dataType() {
		return "integer";
	},
	toDriver(value) {
		const scaled = Math.round(value * 1000);
		return scaled === 0 ? 0 : scaled;
	},
	fromDriver(value) {
		return value / 1000;
	},
});

export const teams = sqliteTable(
	"teams",
	{
		code: text("code", {
			enum: Object.values(TEAM) as [Team, ...Team[]],
		})
			.$type<Team>() // Type safety
			.notNull()
			.primaryKey(),
		name: text("name").notNull(),
	},
	(t) => [check("team_code_check", isEnumCheck(t.code, TEAM))],
);

export const tournamentTeams = sqliteTable(
	"tournament_teams",
	{
		tournamentId: text("tournament_id")
			.notNull()
			.references(() => tournaments.id, {
				onDelete: "cascade",
			}),
		teamCode: text("team_code")
			.notNull()
			.references(() => teams.code, {
				onDelete: "cascade",
			}),
	},
	(t) => [primaryKey({ columns: [t.tournamentId, t.teamCode] })],
);

export const teamStandings = sqliteTable(
	"team_standings",
	{
		tournamentId: text("tournament_id")
			.notNull()
			.references(() => tournaments.id, { onDelete: "cascade" }),
		teamCode: text("team_code")
			.notNull()
			.references(() => teams.code, { onDelete: "cascade" }),
		groupName: text("group_name"), // e.g., "Group A" for World Cup; null for single-table leagues
		played: integer("played").notNull().default(0),
		won: integer("won").notNull().default(0),
		lost: integer("lost").notNull().default(0),
		noResult: integer("no_result").notNull().default(0),
		points: integer("points").notNull().default(0),
		runsScored: integer("runs_scored").notNull().default(0),
		ballsFaced: integer("balls_faced").notNull().default(0), // use full quota balls if team was all out
		runsAgainst: integer("runs_against").notNull().default(0),
		ballsBowled: integer("balls_bowled").notNull().default(0), // use full quota balls if opponent was all out
		netRunRate: nrr("net_run_rate").notNull().default(0),
	},
	(table) => [
		primaryKey({ columns: [table.tournamentId, table.teamCode] }),
		index("team_standings_sort_idx").on(
			table.tournamentId,
			table.groupName,
			table.points,
			table.netRunRate,
		),
		check(
			"standings_counts_non_negative",
			sql`${table.played} >= 0 AND ${table.won} >= 0 AND ${table.lost} >= 0  AND ${table.noResult} >= 0 AND ${table.points} >= 0`,
		),
		check(
			"standings_played_matches_sum",
			sql`${table.played} = ${table.won} + ${table.lost}  + ${table.noResult}`,
		),
		check(
			"standings_nrr_totals_non_negative",
			sql`${table.runsScored} >= 0 AND ${table.ballsFaced} >= 0 AND ${table.runsAgainst} >= 0 AND ${table.ballsBowled} >= 0`,
		),
	],
);
