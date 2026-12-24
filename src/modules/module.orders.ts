import { type ComponentType, lazy } from "react";
import { ROLES } from "shared/stores";
import type { AppScreen } from "shared/types";
import { Paths } from "../utils";

type OrdersModule = {
	home: AppScreen;
	orderCreate: AppScreen;
	orderDetail: AppScreen;
};

/**
 * Lazy route component loaded from one screen file, so each screen gets its own chunk. Never import the
 * screens barrel here: one dynamic import of it would put every screen in the same chunk.
 */
const lazyScreen = <TName extends string, TModule extends Record<TName, ComponentType>>(
	load: () => Promise<TModule>,
	screenName: TName,
) => lazy(() => load().then((module) => ({ default: module[screenName] })));

/** Orders routes with the lowest role allowed on each (§12.5); the host enforces `minRole`. */
export const ordersModule: OrdersModule = {
	home: {
		Component: lazyScreen(() => import("../screens/orderList/orderListScreen"), "OrderListScreen"),
		minRole: ROLES.viewer,
		path: Paths.home,
	},
	orderCreate: {
		Component: lazyScreen(
			() => import("../screens/orderCreate/orderCreateScreen"),
			"OrderCreateScreen",
		),
		minRole: ROLES.operator,
		path: Paths.orderCreate,
	},
	orderDetail: {
		Component: lazyScreen(
			() => import("../screens/orderDetail/orderDetailScreen"),
			"OrderDetailScreen",
		),
		minRole: ROLES.viewer,
		path: Paths.orderDetail,
	},
};
