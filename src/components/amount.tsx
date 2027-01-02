import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { IndianRupee } from "lucide-react";
import { amountFormatter, cn } from "@/lib/utils";

type Props = {
	amount: number;
	className?: string;
	containerClass?: string;
	iconClass?: string;
	decimalClass?: string;
	decimals?: number;
	animate?: boolean;
};

export function Amount({
	amount,
	className,
	containerClass,
	iconClass,
	decimalClass,
	decimals = 0,
	animate = false,
}: Props) {
	const formattedAmount = amountFormatter(amount, decimals).toString();
	let integerPart: string | undefined;
	let decimalPart: string | undefined;
	if (formattedAmount.includes(".")) {
		const [i, d] = formattedAmount.split(".");
		integerPart = i;
		decimalPart = d;
	}
	return (
		<div
			className={cn(
				"flex items-center justify-end text-inherit",
				containerClass,
			)}
		>
			<IndianRupee
				className={cn("size-3.5 text-muted-foreground hidden", iconClass)}
			/>
			{integerPart && decimalPart ? (
				<div className="flex items-center">
					<span
						className={cn(
							"font-extrabold text-3xl tabular-nums font-serif",
							className,
						)}
					>
						{integerPart}
					</span>
					<span
						className={cn(
							"font-extrabold text-lg tabular-nums text-muted-foreground font-serif",
							decimalClass,
						)}
					>
						.{decimalPart}
					</span>
				</div>
			) : animate ? (
				<CountingNumber
					number={amount}
					inView
					decimalPlaces={decimals}
					thousandSeparator={","}
					className={cn(
						"font-extrabold font-serif text-3xl tabular-nums",
						className,
					)}
				/>
			) : (
				<span
					className={cn(
						"font-extrabold font-serif text-3xl tabular-nums",
						className,
					)}
				>
					{amountFormatter(amount, decimals)}
				</span>
			)}
		</div>
	);
}
