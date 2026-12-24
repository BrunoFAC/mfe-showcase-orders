import type { OrderStatus } from "@apiClient";

/** Query parameter carrying the order id (/orders/order-detail?orderId=1001). */
export const ORDER_ID_PARAM = "orderId";

/** Query parameter carrying the product id (filter on the list, source of a new order). */
export const PRODUCT_ID_PARAM = "productId";

/** Segment of the catalog product detail; orders knows only this string, never catalog code (§14). */
export const CATALOG_PRODUCT_DETAIL_PATH = "product-detail";

/** Displayed before an order id ("#1001"). */
export const ORDER_NUMBER_PREFIX = "#";

/** i18n keys of the order statuses (orders namespace). */
export const ORDER_STATUS_LABEL_KEYS: Record<OrderStatus, string> = {
	cancelled: "orders.status.cancelled",
	confirmed: "orders.status.confirmed",
	delivered: "orders.status.delivered",
	pending: "orders.status.pending",
	shipped: "orders.status.shipped",
};
