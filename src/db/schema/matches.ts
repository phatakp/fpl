import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { MATCH_STATUS, MATCH_TYPE } from "#/lib/constants";
import type { MatchStatus, MatchType } from "#/types/enums";
import { isEnumCheck } from "./common";
import { teams } from "./teams";
import { tournaments } from "./tournaments";

export const matches = sqliteTable(
	"matches",
	{
		id: text("id").notNull().primaryKey(),
		number: integer("number").notNull(),
		tournamentId: text("tournament_id")
			.notNull()
			.references(() => tournaments.id, {
				onDelete: "cascade",
			}),
		team1Code: text("team1_code").references(() => teams.code, {
			onDelete: "restrict",
		}),
		team2Code: text("team2_code").references(() => teams.code, {
			onDelete: "restrict",
		}),
		date: text("date").notNull(),
		time: text("time").notNull(),
		venue: text("venue").notNull(),
		minBetAmt: integer("min_bet_amt").notNull(),
		isDoublePlayed: integer("is_double_played", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		status: text("status", {
			enum: Object.values(MATCH_STATUS) as [MatchStatus, ...MatchStatus[]],
		})
			.$type<MatchStatus>() // Type safety
			.notNull()
			.default(MATCH_STATUS.SCHEDULED),
		type: text("type", {
			enum: Object.values(MATCH_TYPE) as [MatchType, ...MatchType[]],
		})
			.$type<MatchType>() // Type safety
			.notNull()
			.default(MATCH_TYPE.LEAGUE),
	},
	(t) => [
		uniqueIndex("matches_tournament_number_uq").on(t.tournamentId, t.number),
		index("matches_tournament_status_idx").on(t.tournamentId, t.status),
		check("matches_min_bet_positive", sql`${t.minBetAmt} > 0`),
		check("match_status_check", isEnumCheck(t.status, MATCH_STATUS)),
		check("match_type_check", isEnumCheck(t.type, MATCH_TYPE)),
		check(
			"match_distinct_teams_check",
			sql`${t.team1Code} IS NULL OR ${t.team2Code} IS NULL OR ${t.team1Code} <> ${t.team2Code}`,
		),
	],
);

export const matchScores = sqliteTable(
	"match_scores",
	{
		matchId: text("match_id")
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		teamCode: text("team_code")
			.notNull()
			.references(() => teams.code, { onDelete: "restrict" }),
		isBatFirst: integer("is_bat_first", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isWinner: integer("is_winner", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		runs: integer("runs").notNull().default(0),
		balls: integer("balls").notNull().default(0),
		maxBalls: integer("max_balls").notNull(),
		wickets: integer("wickets").notNull().default(0),
	},
	(t) => [
		primaryKey({ columns: [t.matchId, t.teamCode] }),
		uniqueIndex("match_scores_one_batted_first_uq")
			.on(t.matchId)
			.where(sql`${t.isBatFirst} = 1`),
		uniqueIndex("match_scores_one_winner_uq")
			.on(t.matchId)
			.where(sql`${t.isWinner} = 1`),
		check("match_score_runs_check", sql`${t.runs} >= 0`),
		check(
			"match_score_balls_check",
			sql`${t.balls} BETWEEN 0 AND ${t.maxBalls}`,
		),
		check("match_score_wickets_check", sql`${t.wickets} BETWEEN 0 AND 10`),
	],
);
