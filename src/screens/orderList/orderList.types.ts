import type { OrderStatus } from "@apiClient";

export type OrderRow = {
	createdAt: string;
	customerName: string;
	id: number;
	number: string;
	productName: string;
	quantity: string;
	status: OrderStatus;
	total: string;
};

export const ORDER_LIST_COLUMN_IDS = {
	actions: "actions",
	createdAt: "createdAt",
	customer: "customer",
	number: "number",
	product: "product",
	quantity: "quantity",
	status: "status",
	total: "total",
} as const;
