import { ORDER_NUMBER_PREFIX } from "@constants";

/** Display number of an order ("#1001"). */
export const toOrderNumber = (orderId: number) => `${ORDER_NUMBER_PREFIX}${orderId}`;
