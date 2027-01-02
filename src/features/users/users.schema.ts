import { createSelectSchema } from "drizzle-zod";
import z4 from "zod/v4";
import { profiles, users } from "#/db/schema";
import { TEAM } from "#/lib/constants";

export const UserSchema = createSelectSchema(users);
export const ProfileSchema = createSelectSchema(profiles);
export const NewUserSchema = UserSchema.omit({
	createdAt: true,
	updatedAt: true,
}).extend({
	team: z4.enum(Object.values(TEAM)),
	tournamentId: z4.string(),
	asModal: z4.boolean().optional(),
});
