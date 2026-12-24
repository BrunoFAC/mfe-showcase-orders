import { ORDER_STATUS, type OrderDto, type OrderStatus } from "@apiClient";
import { toOrderTotal } from "@utils";
import { EMPLOYEE_FIXTURE } from "shared/mocks";

/** An order as the mock DB stores it: the DTO plus its owner, which never leaves the mock API. */
export type OrderRecord = OrderDto & { createdBy: string };

/** Another employee of the mock company: owns orders the session employee may not see (§12.5). */
export const OTHER_EMPLOYEE_ID = "E002";

const CREATED_AT = "2026-11-20T10:00:00.000Z";
const FORWARD_PATH: readonly OrderStatus[] = [
	ORDER_STATUS.pending,
	ORDER_STATUS.confirmed,
	ORDER_STATUS.shipped,
	ORDER_STATUS.delivered,
];

const toHistory = (status: OrderStatus) => {
	const path =
		status === ORDER_STATUS.cancelled
			? [ORDER_STATUS.pending, ORDER_STATUS.cancelled]
			: FORWARD_PATH.slice(0, FORWARD_PATH.indexOf(status) + 1);
	return path.map((entry) => ({ at: CREATED_AT, status: entry }));
};

const order = (
	id: number,
	productId: number,
	productName: string,
	unitPrice: number,
	quantity: number,
	customerName: string,
	status: OrderStatus,
	createdBy: string = EMPLOYEE_FIXTURE.id,
): OrderRecord => ({
	createdAt: CREATED_AT,
	createdBy,
	customerName,
	history: toHistory(status),
	id,
	productId,
	productName,
	quantity,
	status,
	total: toOrderTotal(unitPrice, quantity),
	unitPrice,
});

/**
 * Seed of the orders mock DB (product names and prices are snapshots taken at order time). The
 * session employee owns 1001-1010; another employee owns 1011-1012.
 */
export const ORDER_FIXTURES: OrderRecord[] = [
	order(1001, 1, "Wireless Keyboard", 49.9, 2, "Marta Costa", ORDER_STATUS.delivered),
	order(1002, 5, "The Pragmatic Programmer", 42, 1, "João Pereira", ORDER_STATUS.shipped),
	order(1003, 8, "Ceramic Coffee Mug", 12.9, 6, "Inês Rocha", ORDER_STATUS.confirmed),
	order(1004, 1, "Wireless Keyboard", 49.9, 1, "Pedro Silva", ORDER_STATUS.pending),
	order(1005, 12, "Running Shoes", 89.9, 1, "Sofia Pinto", ORDER_STATUS.cancelled),
	order(1006, 2, "Gaming Mouse", 39.5, 3, "Rui Santos", ORDER_STATUS.pending),
	order(1007, 16, "Building Blocks Set", 49, 2, "Carla Branco", ORDER_STATUS.confirmed),
	order(1008, 9, "Desk Lamp", 34.9, 1, "Tiago Lobo", ORDER_STATUS.delivered),
	order(1009, 4, "Noise Cancelling Headphones", 199, 1, "Ana Ferreira", ORDER_STATUS.shipped),
	order(1010, 13, "Water Bottle", 14.5, 4, "Miguel Moura", ORDER_STATUS.pending),
	order(
		1011,
		18,
		"Mechanical Keyboard",
		119,
		1,
		"Beatriz Carvalho",
		ORDER_STATUS.confirmed,
		OTHER_EMPLOYEE_ID,
	),
	order(
		1012,
		6,
		"Clean Architecture",
		37.5,
		2,
		"Luís Costa",
		ORDER_STATUS.pending,
		OTHER_EMPLOYEE_ID,
	),
];
