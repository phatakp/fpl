/** biome-ignore-all lint/suspicious/noArrayIndexKey: <N/A> */
import { GradientText } from "@animate-ui/react/primitives/texts/gradient";

import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Amount } from "#/components/amount";
import { Logo } from "#/components/logo";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader } from "#/components/ui/card";
import { useUpdatePaid } from "#/features/users/users.mutations";
import type { UserStanding } from "#/features/users/users.types";
import { cn } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Team } from "#/types/enums";
import { ProfileForm } from "../profile/profile-form";
import { PredResult } from "./pred-result";

type Props = {
	user: UserStanding;
};

export function UserCard({ user }: Props) {
	const { auth, tournament } = Route.useRouteContext();
	const { mutate: updatePaid } = useUpdatePaid();

	return (
		<Card className="relative w-full shadow-2xl p-0 rounded-b-none">
			<CardHeader className="overflow-hidden relative p-0 card-img h-40 md:h-60 rounded-t-lg">
				<div className="absolute inset-0 bottom-0 backdrop-blur-xl mask-t-from-0% mask-t-to-70%"></div>
			</CardHeader>
			<CardContent className="z-10 -mt-12 md:-mt-24">
				<div className="flex flex-col justify-center items-center pb-4">
					<div className="flex flex-col items-center justify-center">
						<TeamLogo team={user.selectedTeam ?? undefined} />
						<UserName name={user.name} />
					</div>

					<div className="py-8 flex flex-wrap gap-6 md:gap-16 justify-between items-center md:justify-around w-full">
						<UserRank rank={user.rank} />
						<UserPoints user={user} />
						<UserDoubles doubles={user.doublesLeft} />
						<UserForm user={user} />
					</div>
					<div className="flex justify-center items-center gap-4">
						{user.id === auth.userId && (
							<Button
								asModal
								modalContent={<ProfileForm user={user} asModal />}
								modalTitle="Update Profile"
							>
								Update Team
							</Button>
						)}
						{auth.user?.isAdmin && !user.isPaid && (
							<Button
								variant={"destructive"}
								onClick={() =>
									updatePaid({
										data: { tournamentId: tournament.id, userId: user.id },
									})
								}
							>
								Mark as Paid
							</Button>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

function TeamLogo({ team }: { team?: Team }) {
	return (
		<>
			<Logo name={team} width={120} height={120} className="hidden md:flex" />
			<Logo name={team} width={90} height={90} className="md:hidden" />
		</>
	);
}

function UserName({ name }: { name: string }) {
	const [firstName, lastName] = name.split(" ");
	return (
		<div className="flex flex-col justify-center items-center md:justify-start md:flex-row md:items-end md:gap-4">
			<GradientText
				className="text-3xl md:text-5xl font-semibold"
				text={firstName ?? ""}
				neon
			/>
			<GradientText
				className="text-xl md:text-5xl font-semibold"
				text={lastName ?? ""}
				neon
			/>
		</div>
	);
}

function UserRank({ rank }: { rank: number }) {
	return (
		<div className="flex flex-col items-end text-right">
			<div className="flex items-center text-2xl">
				#
				<Amount amount={rank} containerClass="justify-start" />
			</div>
			<span className="text-muted-foreground text-sm">Rank</span>
		</div>
	);
}

function UserPoints({ user }: { user: UserStanding }) {
	return (
		<div className="flex flex-col items-end text-right">
			<div className="flex items-center gap-2">
				<Amount amount={user.balance} containerClass="justify-start" animate />
				{user.totalEarnings !== 0 && (
					<div className="flex items-center">
						{user.totalEarnings < 0 ? (
							<ChevronDownIcon className="text-destructive" />
						) : (
							<ChevronUpIcon className="text-success" />
						)}
						<Amount
							amount={Math.abs(user.totalEarnings)}
							containerClass="justify-start"
							className={cn(
								"text-sm",
								user.totalEarnings < 0 ? "text-destructive" : "text-success",
							)}
						/>
					</div>
				)}
			</div>
			<span className="text-muted-foreground text-sm">Total Points</span>
		</div>
	);
}

function UserDoubles({ doubles }: { doubles: number }) {
	return (
		<div className="flex flex-col items-end text-right">
			<Amount amount={doubles} containerClass="justify-start" />
			<span className="text-muted-foreground text-sm">Doubles Left</span>
		</div>
	);
}

function UserForm({ user }: { user: UserStanding }) {
	return (
		<div className="flex flex-col items-center gap-1 w-full md:w-fit mx-auto md:mx-0">
			<div className="flex items-center gap-2">
				{user.last3Results.map((r, i) => (
					<PredResult key={i} status={r} />
				))}
			</div>
			<span className="text-muted-foreground text-sm">Current Form</span>
		</div>
	);
}
