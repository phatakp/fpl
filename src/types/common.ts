export type SelectOption = { label: string; value: string | undefined };
export type PredictionResult = "W" | "L" | "D" | "-";

export type PageMeta = {
	totalRecords: number;
	page: number;
	pageSize: number;
	totalPages: number;
};

export type Page<T> = {
	data: T[];
	meta: PageMeta;
};
