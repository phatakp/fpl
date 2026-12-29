import type {
	MATCH_STATUS,
	MATCH_TYPE,
	TEAM,
	TOURNAMENT,
} from "#/lib/constants";

export type Tournament = (typeof TOURNAMENT)[keyof typeof TOURNAMENT];
export type Team = (typeof TEAM)[keyof typeof TEAM];
export type MatchType = (typeof MATCH_TYPE)[keyof typeof MATCH_TYPE];
export type MatchStatus = (typeof MATCH_STATUS)[keyof typeof MATCH_STATUS];
