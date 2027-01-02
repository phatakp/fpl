import { queryOptions, useQuery } from "@tanstack/react-query";
import { getUserById, getUserStandings } from "./users.functions";

export const USER_KEY = {
	all: ["users"] as const,
	standings: (tournamentId: string) => ["users", tournamentId] as const,
	user: (tournamentId: string, userId: string) =>
		["users", tournamentId, userId] as const,
};

// Options

export const userStandings = (tournamentId: string) =>
	queryOptions({
		queryKey: USER_KEY.standings(tournamentId),
		queryFn: async () => getUserStandings({ data: { tournamentId } }),
		enabled: tournamentId.length > 5,
	});

export const user = (tournamentId: string, userId: string) =>
	queryOptions({
		queryKey: USER_KEY.user(tournamentId, userId),
		queryFn: async () => getUserById({ data: { tournamentId, userId } }),
		enabled: tournamentId.length > 5 && userId.startsWith("user_"),
	});

// Getter
export const useUserStandings = (tournamentId: string) =>
	useQuery(userStandings(tournamentId));

export const useGetUser = (tournamentId: string, userId: string) =>
	useQuery(user(tournamentId, userId));
