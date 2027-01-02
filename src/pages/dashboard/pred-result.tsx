import { cn } from "#/lib/utils";

type PredResultProps = {
	status: string;
};

export function PredResult({ status }: PredResultProps) {
	return (
		<div
			className={cn(
				"size-8 flex items-center justify-center rounded-full border text-sm",
				status === "D" && "bg-secondary text-secondary-foreground",
				status === "W" && "bg-success text-success-foreground",
				status === "L" && "bg-destructive text-destructive-foreground",
				status === "-" && "bg-card text-card-foreground",
			)}
		>
			{status}
		</div>
	);
}
