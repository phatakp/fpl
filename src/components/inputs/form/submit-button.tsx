import type { VariantProps } from "class-variance-authority";
import type { PropsWithChildren } from "react";
import { Button, type buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useFormContext } from "./hooks";

export function SubmitButton({
	label,
	className,
	variant = "default",
}: PropsWithChildren & {
	label: string;
	className?: string;
	isLoading?: boolean;
	variant?: VariantProps<typeof buttonVariants>["variant"];
}) {
	const form = useFormContext();

	return (
		<form.Subscribe
			selector={(state) => ({
				isSubmitting: state.isSubmitting,
				canSubmit: state.canSubmit,
			})}
		>
			{({ isSubmitting, canSubmit }) => (
				<Button
					type="submit"
					variant={variant}
					isLoading={isSubmitting}
					disabled={!canSubmit}
					className={cn(className)}
				>
					{isSubmitting ? (
						<Skeleton className="w-full h-10 min-w-25 font-serif" />
					) : (
						label
					)}
				</Button>
			)}
		</form.Subscribe>
	);
}
