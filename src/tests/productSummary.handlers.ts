import { CATALOG_PRODUCT_OPERATION } from "@apiClient";
import { HTTP_STATUS } from "shared/constants";
import { mockError, mockResponse, rpcHandler, withValidInput } from "shared/mocks";
import { z } from "zod";

/** The one catalog product the orders tests know (the real catalog API is another repo). */
export const TEST_PRODUCT = {
	categoryId: "electronics",
	id: 1,
	name: "Wireless Keyboard",
	price: 49.9,
	status: "active",
	stock: 35,
	updatedAt: "2026-11-02T09:30:00.000Z",
};

const productIdSchema = z.object({ productId: z.number() });

/** Test-only stand-in for the catalog's RetrieveProduct endpoint; never shipped in ./shared. */
export const productSummaryTestHandlers = [
	rpcHandler(CATALOG_PRODUCT_OPERATION, ({ data }) =>
		withValidInput(productIdSchema, data, ({ productId }) =>
			productId === TEST_PRODUCT.id ? mockResponse(TEST_PRODUCT) : mockError(HTTP_STATUS.notFound),
		),
	),
];
