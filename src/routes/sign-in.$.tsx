import { useSignIn } from "@clerk/tanstack-react-start";
import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { AuthPage } from "#/pages/auth";
import { SignInForm } from "#/pages/auth/sign-in-form";
import { VerifySignInForm } from "#/pages/auth/verify-signin-form";

export const Route = createFileRoute("/sign-in/$")({
	component: RouteComponent,
});

function RouteComponent() {
	const { signIn } = useSignIn();
	return (
		<AuthPage>
			{signIn.status === "needs_first_factor" ? (
				<VerifySignInForm />
			) : (
				<SignInForm />
			)}

			<div className="flex items-center gap-4 text-sm text-muted-foreground bg-background">
				Don't have an account?{" "}
				<Link
					to="/sign-up/$"
					className={cn(buttonVariants({ variant: "link" }))}
				>
					Sign Up
				</Link>
			</div>
		</AuthPage>
	);
}
