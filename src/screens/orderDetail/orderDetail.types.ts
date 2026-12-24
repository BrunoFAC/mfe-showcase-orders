import type { OrderStatus } from "@apiClient";

export type OrderHistoryEntry = { at: string; id: string; status: OrderStatus };

export type OrderDetail = {
	createdAt: string;
	customerName: string;
	history: OrderHistoryEntry[];
	id: number;
	number: string;
	productId: number;
	productName: string;
	quantity: string;
	status: OrderStatus;
	total: string;
	unitPrice: string;
};
