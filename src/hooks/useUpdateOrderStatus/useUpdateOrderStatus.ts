import {
	ORDERS_OPERATIONS,
	type OrderDto,
	type RetrieveOrdersOutputDto,
	type UpdateOrderStatusInputDto,
} from "@apiClient";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { API_NAMESPACE, FEEDBACK_STATUS } from "shared/constants";
import { applyOptimisticUpdate, toRpcPath, useFetchMutation } from "shared/fetch";
import { useToast } from "shared/hooks";
import type { ResponseMessage } from "shared/types";
import { RETRIEVE_ORDER_QUERY_KEY } from "../useRetrieveOrder";
import { RETRIEVE_ORDERS_QUERY_KEY } from "../useRetrieveOrders";
import { useTranslationOrders } from "../useTranslationOrders";

export const UPDATE_ORDER_STATUS_KEY = "updateOrderStatus";

type OrderResponse = ResponseMessage<OrderDto>;
type OrdersResponse = ResponseMessage<RetrieveOrdersOutputDto>;

const resources = { updated: "toasts.orderStatusUpdated" } as const;

/**
 * Changes an order's status (O4) optimistically: the detail and any cached list page show the new
 * status while the request runs, and roll back if it fails. Once it settles, the detail takes the
 * response (with its new history entry) and both are invalidated. The success toast waits for the response.
 */
export function useUpdateOrderStatus() {
	const queryClient = useQueryClient();
	const toast = useToast();
	const { t } = useTranslationOrders();

	const mutation = useFetchMutation<UpdateOrderStatusInputDto, OrderResponse>({
		key: UPDATE_ORDER_STATUS_KEY,
		method: "POST",
		namespace: API_NAMESPACE,
		onError: () => true,
		path: toRpcPath(ORDERS_OPERATIONS.updateOrderStatus),
		showLoading: true,
	});

	const mutateAsyncRef = useRef(mutation.mutateAsync);
	mutateAsyncRef.current = mutation.mutateAsync;

	const mutateAsync = useCallback(
		async (input: UpdateOrderStatusInputDto) => {
			const { orderId, status } = input;
			const detailKey = [RETRIEVE_ORDER_QUERY_KEY, { orderId }];
			const listKey = [RETRIEVE_ORDERS_QUERY_KEY];
			const withStatus = (order: OrderDto): OrderDto =>
				order.id === orderId ? { ...order, status } : order;

			const rollbacks = await Promise.all([
				applyOptimisticUpdate<OrderResponse>(queryClient, detailKey, (current) =>
					current.data ? { ...current, data: withStatus(current.data) } : current,
				),
				applyOptimisticUpdate<OrdersResponse>(queryClient, listKey, (current) =>
					current.data
						? { ...current, data: { ...current.data, items: current.data.items.map(withStatus) } }
						: current,
				),
			]);

			try {
				const response = await mutateAsyncRef.current(input);
				queryClient.setQueryData(detailKey, response);
				toast.show({ feedbackStatus: FEEDBACK_STATUS.success, title: t(resources.updated) });
				return response;
			} catch (error) {
				for (const rollback of rollbacks) rollback();
				throw error;
			} finally {
				void queryClient.invalidateQueries({ queryKey: detailKey });
				void queryClient.invalidateQueries({ queryKey: listKey });
			}
		},
		[queryClient, t, toast],
	);

	return { ...mutation, mutateAsync };
}
