import {
	ORDERS_OPERATIONS,
	type RetrieveOrdersInputDto,
	type RetrieveOrdersOutputDto,
} from "@apiClient";
import { keepPreviousData } from "@tanstack/react-query";
import { API_NAMESPACE } from "shared/constants";
import { toRpcPath, useFetchQuery } from "shared/fetch";
import type { ResponseMessage } from "shared/types";

export const RETRIEVE_ORDERS_QUERY_KEY = "retrieveOrders";

/** Paginated orders, optionally filtered by status and product. */
export const useRetrieveOrders = (data: RetrieveOrdersInputDto) =>
	useFetchQuery<RetrieveOrdersInputDto, ResponseMessage<RetrieveOrdersOutputDto>>({
		data,
		key: RETRIEVE_ORDERS_QUERY_KEY,
		method: "POST",
		namespace: API_NAMESPACE,
		onError: () => true,
		options: { placeholderData: keepPreviousData },
		path: toRpcPath(ORDERS_OPERATIONS.retrieveOrders),
	});
