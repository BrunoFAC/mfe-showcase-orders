import { ModuleBoundary } from "shared/navigation";

/**
 * Route segments used INSIDE the orders remote. They must NOT start with "/".
 * Empty string = the remote home, mounted at the boundary.
 */
export const Paths = {
	home: "",
	orderCreate: "order-create",
	orderDetail: "order-detail",
} as const;

export type OrdersPath = (typeof Paths)[keyof typeof Paths];

/**
 * Prefixes a remote-local segment with the orders boundary.
 * Used by the menu and by links into orders from other apps.
 */
export const toOrdersPath = (path: OrdersPath) =>
	path ? `${ModuleBoundary.orders}/${path}` : ModuleBoundary.orders;

/** Screens that keep "Orders" highlighted in the lateral menu. */
export const RELATED_PATHS_ORDERS: readonly OrdersPath[] = [
	Paths.home,
	Paths.orderCreate,
	Paths.orderDetail,
];
