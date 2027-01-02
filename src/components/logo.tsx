import { Image } from "@unpic/react";
import { TEAM } from "#/lib/constants";
import { cn } from "#/lib/utils";
import type { Team } from "#/types/enums";

type LogoProps = {
	name?: string;
	className?: string;
	width?: number;
	height?: number;
};

export function Logo({ name, className, width, height }: LogoProps) {
	if (name && Object.values(TEAM).includes(name as Team))
		return (
			<Image
				src={`https://res.cloudinary.com/dgpvaaxwq/image/upload/v1772012848/${name}_team.avif`}
				width={width ?? 32}
				height={height ?? 32}
				className={cn(className)}
			/>
		);

	if (name === "IPL")
		return (
			<Image
				src={`https://res.cloudinary.com/dgpvaaxwq/image/upload/v1772012842/logo_ipl.avif`}
				width={width ?? 80}
				height={height ?? 32}
				className={cn(className)}
			/>
		);

	if (name === "game")
		return (
			<Image
				src={`https://res.cloudinary.com/dgpvaaxwq/image/upload/v1798718936/game_jmkyhd.svg`}
				width={width ?? 80}
				height={height ?? 32}
				className={cn(className)}
			/>
		);

	return (
		<Image
			src={`https://res.cloudinary.com/dgpvaaxwq/image/upload/v1772012851/undefined_team.avif`}
			width={width ?? 32}
			height={height ?? 32}
			className={cn(className)}
		/>
	);
}
