import type { ProductSummaryDto } from "@apiClient";
import { EMPTY_VALUE_PLACEHOLDER } from "shared/constants";
import { formatCurrency, formatNumber } from "shared/utils";

export type ProductSummary = { name: string; price: string; stock: string };

/** Product summary shown while creating an order, formatted for display. */
export const toProductSummary = (product: ProductSummaryDto): ProductSummary => ({
	name: product.name ?? EMPTY_VALUE_PLACEHOLDER,
	price: formatCurrency(product.price),
	stock: formatNumber(product.stock),
});
