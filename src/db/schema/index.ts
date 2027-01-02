import { relations } from "drizzle-orm";
import { matches, matchScores } from "./matches";
import { predictions } from "./predictions";
import { teamStandings, teams, tournamentTeams } from "./teams";
import { tournaments } from "./tournaments";
import { profiles, users } from "./users";

export {
	users,
	profiles,
	tournaments,
	teams,
	teamStandings,
	tournamentTeams,
	matches,
	matchScores,
	predictions,
};

// Relations
export const userRelations = relations(users, ({ many }) => ({
	teams: many(teams),
	predictions: many(predictions),
	profiles: many(profiles),
}));

export const tournamentsRelations = relations(tournaments, ({ many }) => ({
	teams: many(tournamentTeams),
	standings: many(teamStandings),
	matches: many(matches),
	profiles: many(profiles),
	predictions: many(predictions),
}));

export const profileRelations = relations(profiles, ({ one }) => ({
	tournament: one(tournaments, {
		fields: [profiles.tournamentId],
		references: [tournaments.id],
	}),
	user: one(users, {
		fields: [profiles.userId],
		references: [users.id],
	}),
}));

export const teamRelations = relations(teams, ({ many }) => ({
	homeMatches: many(matches, { relationName: "home" }),
	awayMatches: many(matches, { relationName: "away" }),
	standings: many(teamStandings),
	tournaments: many(tournaments),
	matchScores: many(matchScores),
	predictions: many(predictions),
}));

export const tournamentTeamsRelations = relations(
	tournamentTeams,
	({ one }) => ({
		tournament: one(tournaments, {
			fields: [tournamentTeams.tournamentId],
			references: [tournaments.id],
		}),
		team: one(teams, {
			fields: [tournamentTeams.teamCode],
			references: [teams.code],
		}),
	}),
);

export const teamStandingsRelations = relations(teamStandings, ({ one }) => ({
	tournament: one(tournaments, {
		fields: [teamStandings.tournamentId],
		references: [tournaments.id],
	}),
	team: one(teams, {
		fields: [teamStandings.teamCode],
		references: [teams.code],
	}),
}));

export const matchRelations = relations(matches, ({ one, many }) => ({
	tournament: one(tournaments, {
		fields: [matches.tournamentId],
		references: [tournaments.id],
	}),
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

export const matchScoresRelations = relations(matchScores, ({ one }) => ({
	match: one(matches, {
		fields: [matchScores.matchId],
		references: [matches.id],
	}),
	team: one(teams, {
		fields: [matchScores.teamCode],
		references: [teams.code],
	}),
}));

export const predictionsRelations = relations(predictions, ({ one }) => ({
	tournament: one(tournaments, {
		fields: [predictions.tournamentId],
		references: [tournaments.id],
	}),
	match: one(matches, {
		fields: [predictions.matchId],
		references: [matches.id],
	}),
	user: one(users, {
		fields: [predictions.userId],
		references: [users.id],
	}),
	selectedTeam: one(teams, {
		fields: [predictions.selectedTeamCode],
		references: [teams.code],
	}),
}));

//DBTypes
export type DBTournament = typeof tournaments.$inferSelect;
export type DBTeam = typeof teams.$inferSelect;
export type DBTeamStanding = typeof teamStandings.$inferSelect;
export type DBUser = typeof users.$inferSelect;
export type DBProfile = typeof profiles.$inferSelect;
export type DBMatch = typeof matches.$inferSelect;
export type DBMatchScore = typeof matchScores.$inferSelect;
export type DBPrediction = typeof predictions.$inferSelect;
