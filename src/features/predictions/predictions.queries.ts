import { queryOptions } from "@tanstack/react-query";
import {
	getMatchPredictions,
	getUserPredictions,
} from "./predictions.functions";

export const PREDICTION_KEY = {
	all: ["predictions"] as const,
	user: (tournamentId: string, userId: string, page: number) =>
		["predictions", "user", tournamentId, userId, page] as const,
	match: (tournamentId: string, matchId: string, page: number) =>
		["predictions", "match", tournamentId, matchId, page] as const,
};

export const userPredictions = (data: {
	tournamentId: string;
	userId: string;
	page: number;
}) =>
	queryOptions({
		queryKey: PREDICTION_KEY.user(data.tournamentId, data.userId, data.page),
		queryFn: async () => getUserPredictions({ data }),
	});

export const matchPredictions = (data: {
	tournamentId: string;
	matchId: string;
	page: number;
}) =>
	queryOptions({
		queryKey: PREDICTION_KEY.match(data.tournamentId, data.matchId, data.page),
		queryFn: async () => getMatchPredictions({ data }),
	});
