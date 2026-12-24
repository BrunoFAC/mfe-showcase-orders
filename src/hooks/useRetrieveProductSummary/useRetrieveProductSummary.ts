import {
	CATALOG_PRODUCT_OPERATION,
	type ProductSummaryDto,
	type RetrieveProductSummaryInputDto,
} from "@apiClient";
import { API_NAMESPACE } from "shared/constants";
import { toRpcPath, useFetchQuery } from "shared/fetch";
import type { ResponseMessage } from "shared/types";

export const RETRIEVE_PRODUCT_SUMMARY_QUERY_KEY = "retrieveProductSummary";

/** Product summary for a new order: orders' own call to the catalog API endpoint (O3). */
export const useRetrieveProductSummary = (data?: RetrieveProductSummaryInputDto) => {
	const hasProductId = Boolean(data?.productId);
	const requestData = hasProductId ? data : undefined;

	return useFetchQuery<
		RetrieveProductSummaryInputDto | undefined,
		ResponseMessage<ProductSummaryDto>
	>({
		data: requestData,
		key: RETRIEVE_PRODUCT_SUMMARY_QUERY_KEY,
		method: "POST",
		namespace: API_NAMESPACE,
		onError: () => true,
		options: { enabled: hasProductId },
		path: toRpcPath(CATALOG_PRODUCT_OPERATION),
	});
};
