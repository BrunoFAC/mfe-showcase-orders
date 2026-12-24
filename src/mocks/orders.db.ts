import {
	type CreateOrderInputDto,
	ORDER_STATUS,
	type OrderDto,
	type OrderStatus,
	type RetrieveOrdersInputDto,
	type RetrieveOrdersOutputDto,
} from "@apiClient";
import { toOrderTotal } from "@utils";
import { ORDER_FIXTURES, type OrderRecord } from "./orders.fixtures";

export type ProductSnapshot = { name: string | null; price: number | null };

const FIRST_PAGE = 1;
const NO_ID = 0;
const ID_STEP = 1;

const cloneFixtures = (): OrderRecord[] =>
	ORDER_FIXTURES.map((entry) => ({
		...entry,
		history: entry.history.map((event) => ({ ...event })),
	}));

// Module state: orders persist during the browser session (§18.2).
const state = { orders: cloneFixtures() };

const now = () => new Date().toISOString();
const newestFirst = (left: OrderDto, right: OrderDto) => right.id - left.id;
const find = (orderId: number) => state.orders.find((entry) => entry.id === orderId);

/** The response shape of a stored order: the owner stays inside the mock API. */
export const toOrderDto = ({ createdBy: _createdBy, ...order }: OrderRecord): OrderDto => order;

/** In-memory orders table of the orders mock API. */
export const ordersDb = {
	create: (
		{ customerName, productId, quantity }: CreateOrderInputDto,
		product: ProductSnapshot,
		createdBy: string,
	): OrderRecord => {
		const id = Math.max(NO_ID, ...state.orders.map((entry) => entry.id)) + ID_STEP;
		const createdAt = now();
		const created: OrderRecord = {
			createdAt,
			createdBy,
			customerName,
			history: [{ at: createdAt, status: ORDER_STATUS.pending }],
			id,
			productId,
			productName: product.name,
			quantity,
			status: ORDER_STATUS.pending,
			total: product.price === null ? null : toOrderTotal(product.price, quantity),
			unitPrice: product.price,
		};
		state.orders = [created, ...state.orders];
		return created;
	},
	find,
	/** One page of orders; `ownerId` restricts it to that employee's orders (omitted = all). */
	list: (
		{ pagination, productId, status }: RetrieveOrdersInputDto,
		ownerId?: string,
	): RetrieveOrdersOutputDto => {
		const filtered = state.orders
			.filter(
				(entry) =>
					(!ownerId || entry.createdBy === ownerId) &&
					(!status || entry.status === status) &&
					(!productId || entry.productId === productId),
			)
			.sort(newestFirst);
		const start = (pagination.pageNumber - FIRST_PAGE) * pagination.pageSize;
		return {
			items: filtered.slice(start, start + pagination.pageSize).map(toOrderDto),
			pagination: { ...pagination, totalItems: filtered.length },
		};
	},
	reset: () => {
		state.orders = cloneFixtures();
	},
	updateStatus: (orderId: number, status: OrderStatus): OrderRecord | undefined => {
		const current = find(orderId);
		if (!current) return undefined;
		const updated = { ...current, history: [...current.history, { at: now(), status }], status };
		state.orders = state.orders.map((entry) => (entry.id === orderId ? updated : entry));
		return updated;
	},
};
