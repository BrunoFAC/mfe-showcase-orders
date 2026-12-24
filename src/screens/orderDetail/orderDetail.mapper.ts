import type { OrderDto } from "@apiClient";
import { toOrderNumber } from "@utils";
import { EMPTY_VALUE_PLACEHOLDER } from "shared/constants";
import { formatCurrency, formatDate, formatNumber } from "shared/utils";
import type { OrderDetail } from "./orderDetail.types";

const HISTORY_KEY_SEPARATOR = "-";

/** Maps an order from the service into the detail view, already formatted for display. */
export const toOrderDetail = (order: OrderDto): OrderDetail => ({
	createdAt: formatDate(order.createdAt),
	customerName: order.customerName,
	history: order.history.map((event, index) => ({
		at: formatDate(event.at),
		id: `${index}${HISTORY_KEY_SEPARATOR}${event.status}`,
		status: event.status,
	})),
	id: order.id,
	number: toOrderNumber(order.id),
	productId: order.productId,
	productName: order.productName ?? EMPTY_VALUE_PLACEHOLDER,
	quantity: formatNumber(order.quantity),
	status: order.status,
	total: formatCurrency(order.total),
	unitPrice: formatCurrency(order.unitPrice),
});
