import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	ScriptOnce,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Navbar } from "#/components/navbar";
import { ReactHotToast } from "#/components/toast";
import { getActiveTournament } from "#/features/tournaments/tournaments.functions";
import { getUserById } from "#/features/users/users.functions";
import type { UserStanding } from "#/features/users/users.types";
import { getThemeServerFn } from "#/integrations/theme";
import { ThemeProvider } from "#/integrations/theme/provider";
import { cn } from "#/lib/utils";
import { getLoggedInUser } from "#/server/middlewares";
import ClerkProvider from "@/integrations/clerk/provider";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";
import appCss from "@/styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Fantasy Premier League",
			},
		],
		links: [
			{
				rel: "icon",
				href: "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E",
			},
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	beforeLoad: async () => {
		let dbUser: UserStanding | null = null;
		const [theme, tournament, auth] = await Promise.all([
			getThemeServerFn(),
			getActiveTournament(),
			getLoggedInUser(),
		]);
		if (auth.user?.id) {
			dbUser = await getUserById({
				data: { userId: auth.user.id, tournamentId: tournament?.id ?? "" },
			});
		}
		return { theme, tournament, auth, dbUser };
	},
	shellComponent: RootDocument,
});

const systemThemeScript = `
  (function() {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved = isDark ? "dark" : "light";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);
    root.style.colorScheme = resolved;
  })();
`;

function RootDocument({ children }: { children: React.ReactNode }) {
	const { theme } = Route.useRouteContext();

	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={theme === "dark" ? "dark" : "light"}
			style={{ colorScheme: theme }}
		>
			<head>
				<HeadContent />
				{<ScriptOnce>{systemThemeScript}</ScriptOnce>}
			</head>
			<body>
				<ThemeProvider defaultTheme={theme}>
					<ClerkProvider>
						<div
							className={cn(
								"relative w-full flex flex-col antialiased min-h-screen",
							)}
						>
							<Navbar />
							{children}
							<ReactHotToast />
						</div>
						<TanStackDevtools
							config={{
								position: "bottom-right",
							}}
							plugins={[
								{
									name: "Tanstack Router",
									render: <TanStackRouterDevtoolsPanel />,
								},
								TanStackQueryDevtools,
							]}
						/>
					</ClerkProvider>
				</ThemeProvider>
				<Scripts />
			</body>
		</html>
	);
}
