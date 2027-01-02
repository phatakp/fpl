import { useAppForm } from "#/components/inputs/form/hooks";
import { useCreateTournament } from "#/features/tournaments/tournaments.mutations";
import { NewTournamentSchema } from "#/features/tournaments/tournaments.schema";
import type { NewTournamentValues } from "#/features/tournaments/tournaments.types";
import { TOURNAMENT } from "#/lib/constants";
import { getEnumOptions } from "#/lib/utils";

export function TournamentForm() {
	const { mutate: add } = useCreateTournament();
	const form = useAppForm({
		defaultValues: {
			name: "",
			code: TOURNAMENT.IPL,
			season: 0,
			isActive: false,
		} as NewTournamentValues,
		validators: { onSubmit: NewTournamentSchema },
		onSubmit: async ({ value }) => {
			add({ data: value });
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.AppForm>
				<div className="flex flex-col gap-6">
					<div className="flex gap-6">
						<form.AppField name="code">
							{(field) => (
								<field.FormSelectInput
									label={"Type"}
									entity=""
									options={getEnumOptions(TOURNAMENT)}
								/>
							)}
						</form.AppField>

						<form.AppField name="season">
							{(field) => (
								<field.FormTextInput label={"Season"} type="number" />
							)}
						</form.AppField>
					</div>

					<form.AppField name="name">
						{(field) => <field.FormTextInput label={"Name"} />}
					</form.AppField>

					<form.AppField name="isActive">
						{(field) => <field.BooleanInput label={"Activate"} />}
					</form.AppField>

					<form.SubmitButton className="w-full" label="Submit" />
				</div>
			</form.AppForm>
		</form>
	);
}
