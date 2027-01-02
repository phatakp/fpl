import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import z4 from "zod/v4";
import type { SelectOption } from "#/types/common";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatDate(date: Date | undefined) {
	if (!date) {
		return "";
	}
	return date.toLocaleDateString("en-US", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

export function isValidDate(date: Date | undefined) {
	if (!date) {
		return false;
	}
	return !Number.isNaN(date.getTime());
}

export function formatNrr(nrr: number): string {
	const safe = Object.is(nrr, -0) ? 0 : nrr;
	return `${safe >= 0 ? "+" : ""}${safe.toFixed(3)}`;
}

export function amountFormatter(val: number, decimalPlaces: number = 0) {
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		currencyDisplay: "code",
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces,
	})
		.formatToParts(val)
		.map((p) => (p.type !== "literal" && p.type !== "currency" ? p.value : ""))
		.join("");
}

export const capitalize = (s: string) => {
	if (!s || s?.length === 0) return s;
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export function getEnumOptions<T extends Record<string, string>>(
	enumObj: T,
	capital?: boolean,
): SelectOption[] {
	return (Object.values(enumObj) as [T[keyof T], ...T[keyof T][]]).map((o) => ({
		value: o,
		label: capital ? capitalize(o) : o,
	}));
}

export function extractMessages(errorValue: unknown): string[] {
	if (!errorValue) return [];

	if (typeof errorValue === "string") {
		const trimmed = errorValue.trim();
		// Detect stringified ZodError arrays like '[{"code":"invalid_type",...}]'
		if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
			try {
				const parsed = JSON.parse(trimmed);
				return extractMessages(parsed);
			} catch {
				// Not valid JSON, treat as normal string message
			}
		}
		return [errorValue];
	}

	if (Array.isArray(errorValue)) {
		return errorValue.flatMap(extractMessages);
	}

	if (typeof errorValue === "object") {
		// Handle Zod issue object: { message, path?: string[] }
		if ("message" in errorValue && typeof errorValue.message === "string") {
			const path =
				"path" in errorValue &&
				Array.isArray(errorValue.path) &&
				errorValue.path.length > 0
					? `${errorValue.path.join(".")}: `
					: "";
			return [`${path}${errorValue.message}`];
		}

		// Handle root pathless errors in form errorMap
		if ("" in errorValue) {
			return extractMessages((errorValue as Record<string, unknown>)[""]);
		}
	}

	return [];
}

// Helper for optional strings: accepts string | undefined, converts "" -> undefined
export const optionalString = z4
	.string()
	.transform((val) =>
		val === "" || ["undefined", "null"].includes(val) || !val ? undefined : val,
	)
	.optional();

// Helper for optional enums: accepts Enum | "" | undefined, converts "" -> undefined
export const optionalEnum = <T extends Record<string, string>>(enumObj: T) =>
	z4
		.union([z4.enum(Object.values(enumObj) as [T[keyof T], ...T[keyof T][]])])
		.transform((val) => (val === "" ? undefined : val))
		.optional();
