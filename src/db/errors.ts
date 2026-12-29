export type AppDbErrorCode =
	| "UNIQUE_VIOLATION"
	| "FOREIGN_KEY_VIOLATION"
	| "CHECK_VIOLATION"
	| "NOT_NULL_VIOLATION"
	| "DB_BUSY"
	| "DB_UNKNOWN";

export class AppDbError extends Error {
	readonly code: AppDbErrorCode;
	readonly constraint?: string;

	constructor(code: AppDbErrorCode, message: string, constraint?: string) {
		super(message);
		this.name = "AppDbError";
		this.code = code;
		this.constraint = constraint;
	}
}

interface RawDriverError {
	code?: unknown;
	extendedCode?: unknown;
	message?: unknown;
	cause?: unknown;
}

function unwrapDriverError(error: unknown): { code?: string; message: string } {
	let current: unknown = error;
	let fallbackMessage = "";

	for (
		let depth = 0;
		depth < 5 && current && typeof current === "object";
		depth++
	) {
		const record = current as RawDriverError;
		if (typeof record.message === "string" && !fallbackMessage) {
			fallbackMessage = record.message;
		}
		const rawCode =
			typeof record.extendedCode === "string"
				? record.extendedCode
				: typeof record.code === "string"
					? record.code
					: undefined;

		if (rawCode?.startsWith("SQLITE_")) {
			return {
				code: rawCode,
				message:
					typeof record.message === "string" ? record.message : fallbackMessage,
			};
		}
		current = record.cause;
	}

	return { message: fallbackMessage };
}

function extractConstraintTarget(message: string): string | undefined {
	const match = message.match(/constraint failed:\s*([^\s,]+)/i);
	return match?.[1];
}

export function mapDbError(error: unknown): AppDbError {
	if (error instanceof AppDbError) return error;

	const { code, message } = unwrapDriverError(error);
	const constraint = extractConstraintTarget(message);

	if (
		code === "SQLITE_CONSTRAINT_UNIQUE" ||
		code === "SQLITE_CONSTRAINT_PRIMARYKEY"
	) {
		return new AppDbError(
			"UNIQUE_VIOLATION",
			"A record with this value already exists.",
			constraint,
		);
	}
	if (code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
		return new AppDbError(
			"FOREIGN_KEY_VIOLATION",
			"Referenced record does not exist.",
			constraint,
		);
	}
	if (code === "SQLITE_CONSTRAINT_CHECK") {
		return new AppDbError(
			"CHECK_VIOLATION",
			"Input violates a database rule.",
			constraint,
		);
	}
	if (code === "SQLITE_CONSTRAINT_NOTNULL") {
		return new AppDbError(
			"NOT_NULL_VIOLATION",
			"A required field is missing.",
			constraint,
		);
	}
	if (code === "SQLITE_BUSY" || code === "SQLITE_LOCKED") {
		return new AppDbError(
			"DB_BUSY",
			"Database is temporarily busy. Please retry.",
		);
	}

	if (code === "SQLITE_CONSTRAINT" || !code) {
		if (/UNIQUE constraint failed/i.test(message)) {
			return new AppDbError(
				"UNIQUE_VIOLATION",
				"A record with this value already exists.",
				constraint,
			);
		}
		if (/PRIMARY KEY constraint failed/i.test(message)) {
			return new AppDbError(
				"UNIQUE_VIOLATION",
				"A record with this value already exists.",
				constraint,
			);
		}
		if (/FOREIGN KEY constraint failed/i.test(message)) {
			return new AppDbError(
				"FOREIGN_KEY_VIOLATION",
				"Referenced record does not exist.",
				constraint,
			);
		}
		if (/CHECK constraint failed/i.test(message)) {
			return new AppDbError(
				"CHECK_VIOLATION",
				"Input violates a database rule.",
				constraint,
			);
		}
		if (/NOT NULL constraint failed/i.test(message)) {
			return new AppDbError(
				"NOT_NULL_VIOLATION",
				"A required field is missing.",
				constraint,
			);
		}
	}

	return new AppDbError("DB_UNKNOWN", "Unexpected database error.");
}
