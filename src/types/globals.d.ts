declare global {
	interface JwtPayload {
		azp: string;
		exp: string;
		fva: string;
		iat: string;
		iss: string;
		nbf: string;
		sid: string;
		sub: string;
		v: string;
		fea: string;
	}

	interface CustomJwtSessionClaims {
		email?: string | null;
		imageUrl?: string | null;
		firstName?: string | null;
		lastName?: string | null;
		name?: string | null;
		metadata?: {
			role: "ADMIN" | undefined;
		};
	}
}

export {};
