import { useNavigate } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";
import { Amount } from "#/components/amount";
import { Logo } from "#/components/logo";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { UserStanding } from "#/features/users/users.types";
import { cn } from "#/lib/utils";

type StandingRowProps = {
	user: UserStanding;
	isTop?: boolean;
};

export function StandingRow({ user }: StandingRowProps) {
	const navigate = useNavigate();

	return (
		<Button
			variant="ghost"
			className="flex flex-col border-b py-4 w-full h-auto justify-start items-start"
			onClick={() =>
				navigate({ to: "/dashboard/{-$userId}", params: { userId: user.id } })
			}
		>
			<div className="flex gap-4 w-full items-center">
				<Amount amount={user.rank} className={cn("text-xl md:text-3xl")} />
				<div className="flex flex-col flex-1 gap-1">
					<div className="flex justify-between">
						<div className="flex items-center gap-4">
							<Logo name={user.selectedTeam ?? undefined} />
							<div className="flex flex-col gap-2">
								<span className={"text-base"}>{user.name}</span>
								<UserBalance user={user} />
							</div>
						</div>
						<UserEarnings totalEarnings={user.totalEarnings} />
					</div>
				</div>
			</div>
		</Button>
	);
}

function UserEarnings({ totalEarnings }: { totalEarnings: number }) {
	return (
		<div className="flex items-center">
			<Amount
				amount={Math.abs(totalEarnings)}
				className={cn(
					"text-xl md:text-3xl",
					totalEarnings < 0 ? "text-destructive" : "text-success",
				)}
			/>
			<ChevronRightIcon className="text-muted-foreground size-3.5" />
		</div>
	);
}

function UserBalance({ user }: { user: UserStanding }) {
	return (
		<Badge
			className={cn("rounded-sm")}
			variant={user.balance < 0 ? "destructive" : "success"}
		>
			<span
				className={cn(
					"text-xs",
					user.balance < 0
						? "text-destructive-foreground"
						: "text-success-foreground",
				)}
			>
				Total Points
			</span>
			<Amount
				amount={Math.abs(user.balance)}
				className={cn(
					"text-sm",
					user.balance < 0
						? "text-destructive-foreground"
						: "text-success-foreground",
				)}
			/>
		</Badge>
	);
}
