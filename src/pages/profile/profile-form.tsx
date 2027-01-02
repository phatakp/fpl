import { useNavigate } from "@tanstack/react-router";
import { useAppForm } from "#/components/inputs/form/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	useCreateProfile,
	useUpdateProfile,
} from "#/features/users/users.mutations";
import { NewUserSchema } from "#/features/users/users.schema";
import type { NewUserValues, UserStanding } from "#/features/users/users.types";
import { TEAM } from "#/lib/constants";
import { getEnumOptions } from "#/lib/utils";
import { Route } from "#/routes/__root";

type Props = {
	user?: UserStanding;
	asModal?: boolean;
};
export function ProfileForm({ user, asModal }: Props) {
	const { auth, tournament } = Route.useRouteContext();
	const { mutateAsync: addProfile } = useCreateProfile();
	const { mutateAsync: updateProfile } = useUpdateProfile();
	const navigate = useNavigate();

	const form = useAppForm({
		defaultValues: {
			id: user?.id ?? auth.user?.id ?? "",
			name: user?.name ?? auth.user?.name ?? "",
			email: user?.email ?? auth.user?.email ?? "",
			imageUrl: user?.imageUrl ?? auth.user?.imageUrl ?? "",
			team: user?.selectedTeam ?? TEAM.CSK,
			tournamentId: tournament.id,
			isAdmin: user?.isAdmin ?? auth.user?.isAdmin,
		} as NewUserValues,
		validators: { onSubmit: NewUserSchema },
		onSubmit: async ({ value }) => {
			const resp = asModal
				? await updateProfile({
						data: {
							userId: value.id,
							tournamentId: value.tournamentId,
							selectedTeamCode: value.team,
						},
					})
				: await addProfile({ data: value });
			if (resp.selectedTeamCode) navigate({ to: "/dashboard/{-$userId}" });
		},
	});

	return (
		<Card className="w-full max-w-sm mx-auto">
			<CardHeader>
				<CardTitle>Create Profile for {tournament?.id}</CardTitle>
			</CardHeader>
			<CardContent>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}
				>
					<form.AppForm>
						<div className="flex flex-col gap-6">
							<form.AppField name="name">
								{(field) => <field.FormTextInput label={"Name"} disabled />}
							</form.AppField>

							<form.AppField name="team">
								{(field) => (
									<field.FormSelectInput
										label={`Choose Winner for ${tournament?.id}`}
										entity=""
										options={getEnumOptions(TEAM)}
									/>
								)}
							</form.AppField>

							<form.SubmitButton className="w-full" label="Submit" />
						</div>
					</form.AppForm>
				</form>
			</CardContent>
		</Card>
	);
}
