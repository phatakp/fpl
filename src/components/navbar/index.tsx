import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link, useLocation } from "@tanstack/react-router";
import {
	FingerprintIcon,
	ListCheckIcon,
	PieChartIcon,
	UserKeyIcon,
} from "lucide-react";
import { buttonVariants } from "#/components/ui/button";
import { TOURNAMENT } from "#/lib/constants";
import { cn } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { Logo } from "../logo";
import { ThemeSwitch } from "./theme-switch";

export function Navbar() {
	const { tournament, auth } = Route.useRouteContext();
	const location = useLocation();
	const path = location.pathname;

	return (
		<header
			className={cn(
				"sticky inset-x-0 top-0 z-99 px-4 items-center flex transition-colors duration-400 ease-in-out",
				"mb-0 motion-safe:supports-[animation-timeline:scroll()]:scroll-bg-fade",
			)}
		>
			<nav className="flex items-center justify-between container w-full h-full py-4">
				<Link
					to="/"
					className={cn(
						buttonVariants({
							variant: "link",
							className: "text-xl font-bold font-serif",
						}),
					)}
				>
					<Logo name={tournament?.code} />
					{tournament?.id}
				</Link>

				<div className="flex items-center justify-end gap-4 md:gap-8  flex-1">
					<div className="flex items-center gap-4 md:gap-8">
						<Show when={"signed-in"}>
							<Link
								to="/dashboard"
								className={cn(
									buttonVariants({
										variant: "link",
										className: "font-bold hidden md:flex text-base",
									}),
									!path.includes("dashboard") && "text-muted-foreground",
								)}
							>
								Dashboard
							</Link>
						</Show>

						<Link
							to="/matches"
							className={cn(
								buttonVariants({
									variant: "link",
									className: "font-bold hidden md:flex text-base",
								}),
								!path.includes("matches") && "text-muted-foreground",
							)}
						>
							Matches
						</Link>
					</div>
					<div className="flex items-center gap-4 md:gap-8">
						<ThemeSwitch />

						<Show when={"signed-in"}>
							<UserButton
								appearance={{
									elements: {
										userButtonPopoverActionButton:
											"bg-primary text-primary-foreground",
										userButtonPopoverCard: "bg-card",
										userButtonPopoverMain: "bg-card text-card-foreground",
									},
								}}
							>
								<UserButton.MenuItems>
									<UserButton.Link
										label="Dashboard"
										labelIcon={<PieChartIcon />}
										href="/dashboard"
									/>
									<UserButton.Link
										label="Matches"
										labelIcon={<ListCheckIcon />}
										href="/matches"
									/>
									{auth?.user?.isAdmin && (
										<UserButton.Link
											label="Admin"
											labelIcon={<UserKeyIcon />}
											href="/admin"
										/>
									)}
									<UserButton.Action label="signOut" />
								</UserButton.MenuItems>
							</UserButton>
						</Show>

						<Show when={"signed-out"}>
							<Link
								to="/sign-in/$"
								className={cn(buttonVariants({ size: "icon" }))}
							>
								<FingerprintIcon className="size-6" />
							</Link>
						</Show>
					</div>
				</div>
			</nav>
		</header>
	);
}
