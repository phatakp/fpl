import { queryOptions, useQuery } from "@tanstack/react-query";
import { getTeamStandings } from "./teams.functions";
import type { TeamStandingFilter } from "./teams.types";

export const TEAM_KEY = {
	all: ["teams"] as const,
	standings: (data: TeamStandingFilter) =>
		["teams", "standings", data.tournamentId, data.groupName] as const,
};

export const standings = (data: TeamStandingFilter) =>
	queryOptions({
		queryKey: TEAM_KEY.standings(data),
		queryFn: async () => getTeamStandings({ data }),
	});

export const useGetTeamStandings = (data: TeamStandingFilter) =>
	useQuery(standings(data));
