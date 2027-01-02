import { Background } from "#/components/background";
import { Route } from "#/routes/__root";
import { NotAuthPage } from "../not-auth";
import { ProfileForm } from "./profile-form";

export function ProfilePage() {
	const { auth } = Route.useRouteContext();
	if (!auth.user?.id) return <NotAuthPage />;

	return (
		<Background>
			<div className="flex flex-col gap-6 container mx-auto items-center">
				<ProfileForm />
			</div>
		</Background>
	);
}
