import { useAuth } from "@clerk/tanstack-react-start";
import { useNavigate } from "@tanstack/react-router";
import { Background } from "#/components/background";

type AuthPageProps = {
	children?: React.ReactNode;
};

export function AuthPage({ children }: AuthPageProps) {
	const { isSignedIn } = useAuth();
	const navigate = useNavigate();

	if (isSignedIn) {
		navigate({ to: "/profile" });
		return;
	}

	return (
		<Background>
			<div className="flex flex-col items-center justify-center gap-6 min-h-screen">
				{children}
			</div>
		</Background>
	);
}
