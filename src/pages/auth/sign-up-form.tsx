import { useSignUp } from "@clerk/tanstack-react-start";
import z4 from "zod/v4";
import { useAppForm } from "#/components/inputs/form/hooks";
import { errorToast, successToast } from "#/components/toast";
import { UserSchema } from "#/features/users/users.schema";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { GoogleSignInBtn } from "./google-signin-btn";

export function SignUpForm() {
	const { signUp } = useSignUp();
	const form = useAppForm({
		defaultValues: {
			email: "",
			firstName: "",
			lastName: "",
		},
		validators: {
			onSubmit: UserSchema.pick({ email: true }).extend({
				firstName: z4.string().min(2),
				lastName: z4.string().min(2),
			}),
		},
		onSubmit: async ({ value }) => {
			const { error } = await signUp.create({
				emailAddress: value.email,
				firstName: value.firstName,
				lastName: value.lastName,
			});
			if (!error) {
				await signUp.verifications.sendEmailCode();
				successToast("Check your email for the verification code.");
			} else {
				console.error(error);
				errorToast(error.message);
			}
		},
	});
	return (
		<div className="flex flex-col gap-6 mx-auto max-w-md w-full">
			<Card className="feature-card">
				<CardHeader>
					<CardTitle className="title">Sign Up</CardTitle>
					<CardDescription>
						Enter details to create your account
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						className="flex flex-col gap-8"
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
					>
						<form.AppForm>
							<form.ErrorMap />

							<form.AppField name={"email"}>
								{(field) => <field.FormTextInput label={"Email"} />}
							</form.AppField>

							<form.AppField name={"firstName"}>
								{(field) => <field.FormTextInput label={"First Name"} />}
							</form.AppField>

							<form.AppField name={"lastName"}>
								{(field) => <field.FormTextInput label={"Last Name"} />}
							</form.AppField>

							<form.SubmitButton label="Submit" className="w-full" />
						</form.AppForm>
					</form>
					<GoogleSignInBtn />
				</CardContent>
			</Card>
		</div>
	);
}
