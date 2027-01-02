import { queryOptions } from "@tanstack/react-query";
import { getTournaments } from "./tournaments.functions";

export const TOURNAMENT_KEY = {
	all: ["tournaments"] as const,
	list: ["tournaments", "list"] as const,
};

export const tournaments = queryOptions({
	queryKey: TOURNAMENT_KEY.list,
	queryFn: getTournaments,
});
