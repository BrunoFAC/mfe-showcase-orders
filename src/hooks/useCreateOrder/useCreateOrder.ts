import { type CreateOrderInputDto, ORDERS_OPERATIONS, type OrderDto } from "@apiClient";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { API_NAMESPACE, FEEDBACK_STATUS } from "shared/constants";
import { toRpcPath, useFetchMutation } from "shared/fetch";
import { useToast } from "shared/hooks";
import type { ResponseMessage } from "shared/types";
import { RETRIEVE_ORDER_QUERY_KEY } from "../useRetrieveOrder";
import { RETRIEVE_ORDERS_QUERY_KEY } from "../useRetrieveOrders";
import { useTranslationOrders } from "../useTranslationOrders";

export const CREATE_ORDER_KEY = "createOrder";

const resources = { created: "toasts.orderCreated" } as const;

/** Creates an order; caches its detail from the response and invalidates the list. */
export function useCreateOrder() {
	const queryClient = useQueryClient();
	const toast = useToast();
	const { t } = useTranslationOrders();

	const mutation = useFetchMutation<CreateOrderInputDto, ResponseMessage<OrderDto>>({
		key: CREATE_ORDER_KEY,
		method: "POST",
		namespace: API_NAMESPACE,
		onError: () => true,
		path: toRpcPath(ORDERS_OPERATIONS.createOrder),
		showLoading: true,
	});

	const mutateAsyncRef = useRef(mutation.mutateAsync);
	mutateAsyncRef.current = mutation.mutateAsync;

	const mutateAsync = useCallback(
		async (input: CreateOrderInputDto) => {
			const response = await mutateAsyncRef.current(input);
			if (response.data) {
				queryClient.setQueryData(
					[RETRIEVE_ORDER_QUERY_KEY, { orderId: response.data.id }],
					response,
				);
			}
			void queryClient.invalidateQueries({ queryKey: [RETRIEVE_ORDERS_QUERY_KEY] });
			toast.show({ feedbackStatus: FEEDBACK_STATUS.success, title: t(resources.created) });
			return response;
		},
		[queryClient, t, toast],
	);

	return { ...mutation, mutateAsync };
}
