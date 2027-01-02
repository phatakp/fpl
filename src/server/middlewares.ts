import { auth } from "@clerk/tanstack-react-start/server";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { db } from "@/db";

export interface AuthUser {
	id: string;
	name: string;
	firstName: string;
	lastName: string;
	email: string;
	isAdmin: boolean;
	imageUrl: string | null;
}

export interface AuthContext {
	userId: string;
	user: AuthUser;
	db: typeof db;
}

export const getLoggedInUser = createServerFn({ method: "GET" }).handler(
	async () => {
		const { isAuthenticated, userId, sessionClaims } = await auth();
		return {
			isAuthenticated,
			userId,
			user: sessionClaims
				? ({
						id: userId,
						name: sessionClaims.name ?? null,
						firstName: sessionClaims.firstName ?? null,
						lastName: sessionClaims.lastName ?? null,
						email: sessionClaims.email ?? null,
						imageUrl: sessionClaims.imageUrl ?? null,
						isAdmin: sessionClaims.metadata?.role === "ADMIN",
					} as AuthUser)
				: null,
		};
	},
);

export const baseMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next }) => {
	const { userId, user } = await getLoggedInUser();

	return next({
		context: {
			userId: userId ?? null,
			user,
			db,
		},
	});
});

export const requireAuthMiddleware = createMiddleware({
	type: "function",
})
	.middleware([baseMiddleware])
	.server(async ({ next, context }) => {
		if (!context.userId || !context.user) {
			throw new Error("UNAUTHORIZED");
		}

		return next({
			context: context as AuthContext,
		});
	});

export const requireAdminMiddleware = createMiddleware({
	type: "function",
})
	.middleware([requireAuthMiddleware])
	.server(async ({ next, context }) => {
		if (!context.user?.isAdmin) {
			throw new Error("UNAUTHORIZED");
		}

		return next({
			context,
		});
	});
