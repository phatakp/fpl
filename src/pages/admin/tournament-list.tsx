import { useQuery } from "@tanstack/react-query";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { useActivateTournament } from "#/features/tournaments/tournaments.mutations";
import { tournaments } from "#/features/tournaments/tournaments.queries";
import { TournamentForm } from "./tournament-form";

export default function TournamentList() {
	const { data: list = [], isLoading } = useQuery(tournaments);

	const { mutate: activate } = useActivateTournament();

	if (isLoading) return <Spinner />;
	return (
		<div className="w-full max-w-md mx-auto">
			<h2 className="text-xl font-semibold font-serif">Tournaments</h2>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Name</TableHead>
						<TableHead className="text-right">Action</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{list.map((t) => (
						<TableRow key={t.id}>
							<TableCell>{t.id}</TableCell>
							<TableCell className="text-right">
								{t.isActive ? (
									<Badge variant={"success"}>Active</Badge>
								) : (
									<Button size={"sm"} onClick={() => activate({ data: t.id })}>
										Activate
									</Button>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
				<TableFooter>
					<Button
						asModal
						modalContent={<TournamentForm />}
						modalTitle="Add Tournament"
					>
						Add
					</Button>
				</TableFooter>
			</Table>
		</div>
	);
}
