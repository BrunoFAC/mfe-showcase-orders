import type { OrderStatus } from "@apiClient";
import { StoreHelper } from "shared/helpers";
import { useSessionStore } from "shared/stores";

export type OrderListState = { pageNumber: number; status: OrderStatus | null };

type OrderListStore = OrderListState & {
	reset: () => void;
	setPageNumber: (pageNumber: number) => void;
	/** A new status filter always starts from the first page. */
	setStatus: (status: OrderStatus | null) => void;
};

const IDENTIFIER = "order-list-store";
const FIRST_PAGE = 1;

export const initialOrderListState: OrderListState = { pageNumber: FIRST_PAGE, status: null };

/** Status filter and page of the order list survive navigation to the detail and back. */
export const useOrderListStore = StoreHelper.createStore<OrderListStore>(
	(set) => ({
		...initialOrderListState,
		reset: () => set(() => initialOrderListState, false, `${IDENTIFIER}/reset`),
		setPageNumber: (pageNumber) =>
			set(
				(state) => {
					state.pageNumber = pageNumber;
				},
				false,
				`${IDENTIFIER}/setPageNumber`,
			),
		setStatus: (status) =>
			set(
				(state) => {
					state.status = status;
					state.pageNumber = FIRST_PAGE;
				},
				false,
				`${IDENTIFIER}/setStatus`,
			),
	}),
	{ name: "Orders | Order list" },
);

// Role switch or logout resets the remote's stores (§16).
useSessionStore.subscribe((state, previous) => {
	if (state.activeRole !== previous.activeRole) useOrderListStore.getState().reset();
});
