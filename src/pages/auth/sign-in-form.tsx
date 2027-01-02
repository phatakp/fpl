import { useSignIn } from "@clerk/tanstack-react-start";
import { MailIcon } from "lucide-react";
import { useAppForm } from "#/components/inputs/form/hooks";
import { Logo } from "#/components/logo";
import { errorToast, successToast } from "#/components/toast";
import { UserSchema } from "#/features/users/users.schema";
import { Route } from "#/routes/__root";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { GoogleSignInBtn } from "./google-signin-btn";

export function SignInForm() {
	const { tournament } = Route.useRouteContext();
	const { signIn } = useSignIn();

	const form = useAppForm({
		defaultValues: {
			email: "",
		},
		validators: {
			onSubmit: UserSchema.pick({ email: true }),
		},
		onSubmit: async ({ value }) => {
			const { error } = await signIn.create({ identifier: value.email });
			if (!error) {
				await signIn.emailCode.sendCode({ emailAddress: value.email });
				successToast("Check your email for the verification code.");
			} else {
				console.error(error);
				errorToast(error.message);
			}
		},
	});
	return (
		<div className="flex flex-col gap-6 mx-auto max-w-lg w-full px-4">
			<Card>
				<div className="flex w-full items-center justify-between px-4">
					<Logo name={tournament?.code} width={160} height={64} />
					<span className="text-2xl">{tournament?.id}</span>
				</div>
				<CardHeader className="py-6">
					<CardTitle className="text-center text-balance">
						Enter details to login to your account
					</CardTitle>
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
								{(field) => (
									<field.FormTextInput
										icon={<MailIcon className="size-4 text-muted-foreground" />}
										label="Email"
									/>
								)}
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
