import type { OrderDto, OrderStatus, RetrieveOrdersInputDto } from "@apiClient";
import { toOrderNumber } from "@utils";
import { DEFAULT_PAGE_SIZE, EMPTY_VALUE_PLACEHOLDER } from "shared/constants";
import { formatCurrency, formatDate, formatNumber } from "shared/utils";
import type { OrderRow } from "./orderList.types";

export type OrderListQuery = { pageNumber: number; productId?: number; status: OrderStatus | null };

/** Maps an order from the service into a table row, already formatted for display. */
export const toOrderRow = (order: OrderDto): OrderRow => ({
	createdAt: formatDate(order.createdAt),
	customerName: order.customerName,
	id: order.id,
	number: toOrderNumber(order.id),
	productName: order.productName ?? EMPTY_VALUE_PLACEHOLDER,
	quantity: formatNumber(order.quantity),
	status: order.status,
	total: formatCurrency(order.total),
});

/** RetrieveOrders input: only the filters that are set, plus the page. */
export const toRetrieveOrdersInput = ({
	pageNumber,
	productId,
	status,
}: OrderListQuery): RetrieveOrdersInputDto => ({
	pagination: { pageNumber, pageSize: DEFAULT_PAGE_SIZE },
	...(productId ? { productId } : {}),
	...(status ? { status } : {}),
});
