import { GradientText } from "@animate-ui/react/primitives/texts/gradient";
import { Background } from "#/components/background";
import { Route } from "#/routes/__root";
import { NotAuthPage } from "../not-auth";

export function AdminPage() {
	const { auth } = Route.useRouteContext();
	if (!auth.user.isAdmin) return <NotAuthPage />;

	return (
		<Background>
			<div className="flex flex-col gap-6 container mx-auto items-center">
				<GradientText className="text-4xl font-semibold" text="Admin" neon />
			</div>
		</Background>
	);
}
