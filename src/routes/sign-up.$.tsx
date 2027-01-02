import { useSignUp } from "@clerk/tanstack-react-start";
import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { AuthPage } from "#/pages/auth";
import { SignUpForm } from "#/pages/auth/sign-up-form";
import { VerifySignUpForm } from "#/pages/auth/verify-signup-form";

export const Route = createFileRoute("/sign-up/$")({
	component: RouteComponent,
});

function RouteComponent() {
	const { signUp } = useSignUp();
	return (
		<AuthPage>
			{signUp.status === "missing_requirements" &&
			signUp.unverifiedFields.includes("email_address") &&
			signUp.missingFields.length === 0 ? (
				<VerifySignUpForm />
			) : (
				<SignUpForm />
			)}

			<div className="flex items-center gap-4 text-sm text-muted-foreground">
				Already have an account?{" "}
				<Link
					to="/sign-in/$"
					className={cn(buttonVariants({ variant: "link" }))}
				>
					Sign In
				</Link>
			</div>
			{/* Required for sign-up flows. Clerk's bot sign-up protection is enabled by default */}
			<div id="clerk-captcha" />
		</AuthPage>
	);
}
