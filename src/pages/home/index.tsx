import { ShimmeringText } from "@animate-ui/react/primitives/texts/shimmering";
import { SwappingText } from "@animate-ui/react/primitives/texts/swapping";
import { FireworksBackground } from "#/components/animate-ui/backgrounds/fireworks";
import { Background } from "#/components/background";
import { TOURNAMENT } from "#/lib/constants";

type HomePageProps = {
	children?: React.ReactNode;
};

export function HomePage({ children }: HomePageProps) {
	return (
		<Background>
			<section className="relative h-full min-h-120 overflow-hidden">
				<FireworksBackground className="absolute inset-0" />
				<div className="flex flex-col gap-6 container mx-auto items-center">
					<ShimmeringText
						text="Fantasy"
						className="text-7xl font-extrabold font-serif"
						duration={1}
						color="var(--color-foreground)"
						shimmeringColor="var(--color-primary-foreground)"
					/>
					<ShimmeringText
						text="Premier"
						className="text-7xl font-extrabold font-serif"
						duration={1}
						color="var(--color-foreground)"
						shimmeringColor="var(--color-primary-foreground)"
					/>
					<ShimmeringText
						text="League"
						className="text-7xl font-extrabold font-serif"
						duration={1}
						color="var(--color-foreground)"
						shimmeringColor="var(--color-primary-foreground)"
					/>

					<span className="inline-grid justify-items-start text-4xl font-semibold text-primary">
						{Object.values(TOURNAMENT).map((word) => (
							<span
								key={word}
								aria-hidden="true"
								className="invisible col-start-1 row-start-1"
							>
								{word}
							</span>
						))}
						<span className="col-start-1 row-start-1 w-0 whitespace-nowrap">
							<SwappingText
								text={Object.values(TOURNAMENT)}
								direction={"up"}
								stagger={Number(0.07)}
								duration={Number(1000)}
							/>
						</span>
					</span>
				</div>
			</section>
		</Background>
	);
}
