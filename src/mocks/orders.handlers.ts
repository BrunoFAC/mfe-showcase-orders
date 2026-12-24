import { CATALOG_PRODUCT_OPERATION, ORDER_STATUS, ORDERS_OPERATIONS } from "@apiClient";
import { canTransition } from "@utils";
import { HTTP_STATUS } from "shared/constants";
import { toRpcPath } from "shared/fetch";
import {
	AUTHORIZATION_HEADER,
	mockError,
	mockResponse,
	requireRole,
	rpcHandler,
	withValidInput,
} from "shared/mocks";
import { ROLES, type SessionClaims } from "shared/stores";
import { z } from "zod";
import { ordersDb, toOrderDto } from "./orders.db";
import type { OrderRecord } from "./orders.fixtures";

const CUSTOMER_NAME_MAX_LENGTH = 80;
const MAX_QUANTITY = 99;
const MAX_PAGE_SIZE = 100;
const MIN_ONE = 1;
const JSON_HEADERS = { "Content-Type": "application/json" };
const ORDER_NOT_FOUND = { code: "ORDER_NOT_FOUND", message: "Order not found" };
const PRODUCT_NOT_FOUND = { code: "PRODUCT_NOT_FOUND", message: "Product not found" };
const INVALID_TRANSITION = {
	code: "INVALID_STATUS_TRANSITION",
	message: "Status change not allowed",
};

const statusSchema = z
	.enum(Object.values(ORDER_STATUS) as [string, ...string[]])
	.pipe(z.custom<(typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]>());

const retrieveOrdersSchema = z.object({
	pagination: z.object({
		pageNumber: z.number().int().min(MIN_ONE),
		pageSize: z.number().int().min(MIN_ONE).max(MAX_PAGE_SIZE),
	}),
	productId: z.number().int().positive().optional(),
	status: statusSchema.optional(),
});
const orderIdSchema = z.object({ orderId: z.number().int().positive() });
const createOrderSchema = z.object({
	customerName: z.string().trim().min(MIN_ONE).max(CUSTOMER_NAME_MAX_LENGTH),
	productId: z.number().int().positive(),
	quantity: z.number().int().min(MIN_ONE).max(MAX_QUANTITY),
});
const updateStatusSchema = orderIdSchema.extend({ status: statusSchema });
const productResponseSchema = z.object({
	data: z.object({ name: z.string().nullable(), price: z.number().nullable() }),
});

/**
 * Service-to-service call to the catalog API (same mock worker), never a catalog code import. The
 * caller's Authorization header is forwarded, so the catalog applies its own role check.
 */
const fetchProductSnapshot = async (baseUrl: string, productId: number, authorization?: string) => {
	const response = await fetch(new URL(toRpcPath(CATALOG_PRODUCT_OPERATION), baseUrl), {
		body: JSON.stringify({ data: { productId } }),
		headers: authorization
			? { ...JSON_HEADERS, [AUTHORIZATION_HEADER]: authorization }
			: JSON_HEADERS,
		method: "POST",
	});
	if (!response.ok) return undefined;
	const parsed = productResponseSchema.safeParse(await response.json());
	return parsed.success ? parsed.data.data : undefined;
};

/** Below admin, an employee sees only the orders they created (§12.5); admin sees all. */
const ownerFilterOf = (session: SessionClaims) =>
	session.role === ROLES.admin ? undefined : session.employeeId;

/** The order, only when the caller may see it: another employee's order is reported as missing. */
const findVisibleOrder = (orderId: number, session: SessionClaims): OrderRecord | undefined => {
	const order = ordersDb.find(orderId);
	const ownerFilter = ownerFilterOf(session);
	return order && (!ownerFilter || order.createdBy === ownerFilter) ? order : undefined;
};

// Same answer for "does not exist" and "not yours", so the API never reveals other employees' orders.
const orderNotFound = () => mockError(HTTP_STATUS.notFound, [ORDER_NOT_FOUND]);

/** Mock handlers of the orders operations, backed by the in-memory orders DB (role + owner checks). */
export const ordersHandlers = [
	rpcHandler(ORDERS_OPERATIONS.retrieveOrders, (request) =>
		requireRole(request, ROLES.viewer, (session) =>
			withValidInput(retrieveOrdersSchema, request.data, (input) =>
				mockResponse(ordersDb.list(input, ownerFilterOf(session))),
			),
		),
	),
	rpcHandler(ORDERS_OPERATIONS.retrieveOrder, (request) =>
		requireRole(request, ROLES.viewer, (session) =>
			withValidInput(orderIdSchema, request.data, ({ orderId }) => {
				const order = findVisibleOrder(orderId, session);
				return order ? mockResponse(toOrderDto(order)) : orderNotFound();
			}),
		),
	),
	rpcHandler(ORDERS_OPERATIONS.createOrder, (request) =>
		requireRole(request, ROLES.operator, (session) =>
			withValidInput(createOrderSchema, request.data, async (input) => {
				const product = await fetchProductSnapshot(
					request.url,
					input.productId,
					request.authorization,
				);
				if (!product) return mockError(HTTP_STATUS.notFound, [PRODUCT_NOT_FOUND]);
				return mockResponse(toOrderDto(ordersDb.create(input, product, session.employeeId)));
			}),
		),
	),
	rpcHandler(ORDERS_OPERATIONS.updateOrderStatus, (request) =>
		requireRole(request, ROLES.operator, (session) =>
			withValidInput(updateStatusSchema, request.data, ({ orderId, status }) => {
				const order = findVisibleOrder(orderId, session);
				if (!order) return orderNotFound();
				if (!canTransition(order.status, status)) {
					return mockError(HTTP_STATUS.badRequest, [INVALID_TRANSITION]);
				}
				const updated = ordersDb.updateStatus(orderId, status);
				return updated ? mockResponse(toOrderDto(updated)) : orderNotFound();
			}),
		),
	),
];
