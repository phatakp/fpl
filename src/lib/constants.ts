export const PAGE_SIZE = 10;

export const TOURNAMENT = {
	IPL: "IPL",
	WORLDCUP: "WC",
	BBL: "BBL",
} as const;

export const TEAM = {
	CSK: "CSK",
	RCB: "RCB",
	RR: "RR",
	SRH: "SRH",
	PBKS: "PBKS",
	MI: "MI",
	DC: "DC",
	KKR: "KKR",
	LSG: "LSG",
	GT: "GT",
} as const;

export const MATCH_TYPE = {
	LEAGUE: "league",
	QUALIFIER1: "qualifier1",
	QUALIFIER2: "qualifier2",
	ELIMINATOR: "eliminator",
	FINAL: "final",
} as const;

export const MATCH_STATUS = {
	SCHEDULED: "scheduled",
	COMPLETED: "completed",
	ABANDONED: "abandoned",
	LIVE: "live",
} as const;
