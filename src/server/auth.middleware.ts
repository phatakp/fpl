import { auth } from "@clerk/tanstack-react-start/server";
import { createMiddleware } from "@tanstack/react-start";
import { db } from "@/db";

export interface AuthContext {
	userId: string;
	db: typeof db;
}

async function resolveSessionUserId(): Promise<string | null> {
	// Replace with your auth provider lookup (e.g., auth() from Clerk server SDK)
	const { userId } = await auth();
	return userId;
}

export const requireAuthMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next }) => {
	const userId = await resolveSessionUserId();
	if (!userId) {
		throw new Error("UNAUTHORIZED");
	}

	return next({
		context: {
			userId,
			db,
		} satisfies AuthContext,
	});
});
