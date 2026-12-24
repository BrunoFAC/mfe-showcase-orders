import type { Pagination } from "shared/types";

/** RPC operations owned by the orders remote (§18.1). */
export const ORDERS_OPERATIONS = {
	createOrder: "CreateOrder",
	retrieveOrder: "RetrieveOrder",
	retrieveOrders: "RetrieveOrders",
	updateOrderStatus: "UpdateOrderStatus",
} as const;

/**
 * Catalog-owned endpoint used for product summaries (O3). Orders knows only the operation name,
 * never catalog code.
 */
export const CATALOG_PRODUCT_OPERATION = "RetrieveProduct";

export const ORDER_STATUS = {
	pending: "pending",
	confirmed: "confirmed",
	shipped: "shipped",
	delivered: "delivered",
	cancelled: "cancelled",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

const ORDER_STATUS_VALUES: readonly string[] = Object.values(ORDER_STATUS);

export const isOrderStatus = (value: unknown): value is OrderStatus =>
	typeof value === "string" && ORDER_STATUS_VALUES.includes(value);

export type OrderStatusEvent = { at: string; status: OrderStatus };

export type OrderDto = {
	createdAt: string;
	customerName: string;
	history: OrderStatusEvent[];
	id: number;
	productId: number;
	productName: string | null;
	quantity: number;
	status: OrderStatus;
	total: number | null;
	unitPrice: number | null;
};

export type RetrieveOrdersInputDto = {
	pagination: Pick<Pagination, "pageNumber" | "pageSize">;
	productId?: number;
	status?: OrderStatus;
};

export type RetrieveOrdersOutputDto = { items: OrderDto[]; pagination: Pagination };

export type RetrieveOrderInputDto = { orderId?: number };

export type CreateOrderInputDto = { customerName: string; productId: number; quantity: number };

export type UpdateOrderStatusInputDto = { orderId: number; status: OrderStatus };

/** The subset of the catalog product that orders reads (its own DTO, not catalog's type). */
export type ProductSummaryDto = {
	id: number;
	name: string | null;
	price: number | null;
	stock: number | null;
};

export type RetrieveProductSummaryInputDto = { productId?: number };
