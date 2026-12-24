import { ORDERS_OPERATIONS, type OrderDto, type RetrieveOrderInputDto } from "@apiClient";
import { API_NAMESPACE } from "shared/constants";
import { toRpcPath, useFetchQuery } from "shared/fetch";
import { isForbiddenError, isNotFoundError } from "shared/helpers";
import type { ResponseMessage } from "shared/types";

export const RETRIEVE_ORDER_QUERY_KEY = "retrieveOrder";

/**
 * One order; no request until the order id exists. 404 (missing or not the user's) and 403 are
 * screen-handled (not-found state, redirect home), so they never reach the global error toast.
 */
export const useRetrieveOrder = (data?: RetrieveOrderInputDto) => {
	const hasOrderId = Boolean(data?.orderId);
	const requestData = hasOrderId ? data : undefined;

	return useFetchQuery<RetrieveOrderInputDto | undefined, ResponseMessage<OrderDto>>({
		data: requestData,
		key: RETRIEVE_ORDER_QUERY_KEY,
		method: "POST",
		namespace: API_NAMESPACE,
		onError: (error) => !isNotFoundError(error) && !isForbiddenError(error),
		options: { enabled: hasOrderId },
		path: toRpcPath(ORDERS_OPERATIONS.retrieveOrder),
	});
};
