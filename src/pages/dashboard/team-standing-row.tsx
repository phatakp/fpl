import { Amount } from "#/components/amount";
import { Logo } from "#/components/logo";
import type { TeamStanding } from "#/features/teams/teams.types";
import { cn } from "#/lib/utils";

type TeamStandingRowProps = {
	team: TeamStanding;
	rank: number;
};

export function TeamStandingRow({ team, rank }: TeamStandingRowProps) {
	return (
		<div
			className={cn(
				"grid grid-cols-12 gap-2 border-b p-4 w-full items-center",
				rank === 4 && "border-primary",
			)}
		>
			<div className="col-span-2 md:col-span-1">
				<Amount
					amount={rank}
					className={cn("text-xl md:text-2xl", rank < 5 && "text-primary")}
					containerClass="justify-start"
				/>
			</div>
			<div className="flex items-center gap-2 col-span-4 md:col-span-3">
				<Logo name={team.teamCode} />
				<span>{team.teamCode}</span>
			</div>

			<div className="col-span-2 text-right">
				<Amount amount={team.played} className={cn("text-xl md:text-2xl")} />
			</div>
			<div className="col-span-2 text-right hidden md:grid">
				<Amount amount={team.won} className={cn("text-xl md:text-2xl")} />
			</div>
			<div className="col-span-2 text-right">
				<Amount amount={team.points} className={cn("text-xl md:text-2xl")} />
			</div>
			<div className="col-span-2 text-right">
				<Amount
					amount={team.netRunRate}
					decimals={3}
					decimalClass="text-xs md:text-sm"
					className={cn("text-xs md:text-sm text-muted-foreground")}
				/>
			</div>
		</div>
	);
}
