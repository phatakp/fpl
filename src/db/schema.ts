import { type AnyColumn, relations, sql } from "drizzle-orm";
import {
	check,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { MATCH_STATUS, MATCH_TYPE, TEAM } from "#/lib/constants";
import type { MatchStatus, MatchType, Team } from "#/types/enums";

const timestamps = () => ({
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
});

const isEnumCheck = (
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
		played: integer("played").notNull(),
		won: integer("won").notNull(),
		lost: integer("lost").notNull(),
		noResult: integer("no_result").notNull(),
		points: integer("points").notNull(),
	},
	(t) => [check("team_code_check", isEnumCheck(t.code, TEAM))],
);

export const teamScores = sqliteTable(
	"team_scores",
	{
		teamCode: text("team_code").references(() => teams.code, {
			onDelete: "cascade",
		}),
		isAgainst: integer("is_against", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		runs: integer("runs").notNull(),
		balls: integer("balls").notNull(),
	},
	(t) => [
		primaryKey({ columns: [t.teamCode, t.isAgainst] }),
		check("team_score_runs_check", sql`${t.runs} >= 0`),
		check("team_score_balls_check", sql`${t.balls} >= 0`),
	],
);

export const users = sqliteTable("users", {
	id: text("id").notNull().primaryKey(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	imageUrl: text("image_url"),
	teamCode: text("team_code")
		.notNull()
		.references(() => teams.code, { onDelete: "cascade" }),
	isAdmin: integer("is_admin", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(false), // 0 = false, 1 = true
	doubles: integer("doubles").notNull(),
	...timestamps(),
});

export const matches = sqliteTable(
	"matches",
	{
		number: integer("number").notNull().primaryKey(),
		team1Code: text("team1_code").references(() => teams.code, {
			onDelete: "cascade",
		}),
		team2Code: text("team2_code").references(() => teams.code, {
			onDelete: "cascade",
		}),
		date: text("date").notNull(),
		time: text("time").notNull(),
		venue: text("venue").notNull(),
		minimum: integer("minimum").notNull(),
		double: integer("double").notNull(),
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
		matchNumber: integer("match_number")
			.notNull()
			.references(() => matches.number, { onDelete: "cascade" }),
		teamCode: text("team_code")
			.notNull()
			.references(() => teams.code, { onDelete: "cascade" }),
		isBatFirst: integer("is_bat_first", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isWinner: integer("is_winner", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		runs: integer("runs").notNull(),
		balls: integer("balls").notNull(),
		wickets: integer("wickets").notNull(),
	},
	(t) => [
		primaryKey({ columns: [t.matchNumber, t.teamCode] }),
		check("match_score_runs_check", sql`${t.runs} >= 0`),
		check(
			"match_score_balls_check",
			sql`${t.balls} >= 0 AND ${t.balls} <= 120`,
		),
		check(
			"match_score_wickets_check",
			sql`${t.wickets} >= 0 AND ${t.wickets} <= 10`,
		),
	],
);

export const predictions = sqliteTable(
	"predictions",
	{
		id: text("id").notNull().primaryKey(),
		matchNumber: integer("match_number").references(() => matches.number, {
			onDelete: "cascade",
		}),
		teamCode: text("team_code").references(() => teams.code, {
			onDelete: "cascade",
		}),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		isDouble: integer("is_double", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		amount: integer("amount").notNull(),
		earnings: integer("earnings").notNull().default(0),
	},
	(t) => [
		uniqueIndex("prediction_unq_idx").on(t.matchNumber, t.userId),
		check("prediction_amt_check", sql`${t.amount} >= 0`),
	],
);

// Relations
export const teamRelations = relations(teams, ({ many }) => ({
	homeMatches: many(matches, { relationName: "home" }),
	awayMatches: many(matches, { relationName: "away" }),
	users: many(users),
	scores: many(teamScores),
	predictions: many(predictions),
	matchScores: many(matchScores),
}));

export const teamScoreRelations = relations(teamScores, ({ one }) => ({
	team: one(teams, {
		fields: [teamScores.teamCode],
		references: [teams.code],
	}),
}));

export const userRelations = relations(users, ({ one, many }) => ({
	team: one(teams, {
		fields: [users.teamCode],
		references: [teams.code],
	}),
	predictions: many(predictions),
}));

export const matchRelations = relations(matches, ({ one, many }) => ({
	home: one(teams, {
		fields: [matches.team1Code],
		references: [teams.code],
		relationName: "home",
	}),
	away: one(teams, {
		fields: [matches.team2Code],
		references: [teams.code],
		relationName: "away",
	}),
	scores: many(matchScores),
	predictions: many(predictions),
}));

export const matchScoreRelations = relations(matchScores, ({ one }) => ({
	team: one(teams, {
		fields: [matchScores.teamCode],
		references: [teams.code],
	}),
	match: one(matches, {
		fields: [matchScores.matchNumber],
		references: [matches.number],
	}),
}));

export const predictionRelations = relations(predictions, ({ one }) => ({
	team: one(teams, {
		fields: [predictions.teamCode],
		references: [teams.code],
	}),
	match: one(matches, {
		fields: [predictions.matchNumber],
		references: [matches.number],
	}),
	user: one(users, {
		fields: [predictions.userId],
		references: [users.id],
	}),
}));

//DBTypes
export type DBTeam = typeof teams.$inferSelect;
export type DBTeamScore = typeof teamScores.$inferSelect;
export type DBUser = typeof users.$inferSelect;
export type DBMatch = typeof matches.$inferSelect;
export type DBMatchScore = typeof matchScores.$inferSelect;
export type DBPrediction = typeof predictions.$inferSelect;
