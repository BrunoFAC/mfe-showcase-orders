import { ORDER_STATUS, type OrderStatus } from "@apiClient";

/** O4: pending → confirmed → shipped → delivered; cancellation only before shipping. */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
	[ORDER_STATUS.pending]: [ORDER_STATUS.confirmed, ORDER_STATUS.cancelled],
	[ORDER_STATUS.confirmed]: [ORDER_STATUS.shipped, ORDER_STATUS.cancelled],
	[ORDER_STATUS.shipped]: [ORDER_STATUS.delivered],
	[ORDER_STATUS.delivered]: [],
	[ORDER_STATUS.cancelled]: [],
};

/** Statuses an order can move to from `status`. */
export const getNextStatuses = (status: OrderStatus) => ORDER_STATUS_TRANSITIONS[status];

export const canTransition = (from: OrderStatus, to: OrderStatus) =>
	ORDER_STATUS_TRANSITIONS[from].includes(to);

const CENTS = 100;

/** Line total rounded to cents. */
export const toOrderTotal = (unitPrice: number, quantity: number) =>
	Math.round(unitPrice * quantity * CENTS) / CENTS;
