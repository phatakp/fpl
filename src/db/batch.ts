import type { BatchItem, BatchResponse } from "drizzle-orm/batch";
import { mapDbError } from "./errors";
import type { DbOrTx } from "./index";

type SqliteBatchTuple = readonly [
	BatchItem<"sqlite">,
	...BatchItem<"sqlite">[],
];

export async function runAtomicBatch<const T extends SqliteBatchTuple>(
	queries: T,
	client: Pick<DbOrTx, "batch">,
): Promise<BatchResponse<T>> {
	try {
		return await client.batch(queries);
	} catch (error) {
		throw mapDbError(error);
	}
}
