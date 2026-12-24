import { TEST_API_BASE_URL } from "@tests";
import { EMPLOYEE_FIXTURE } from "shared/mocks";
import { encodeSessionToken, ROLES, type Role } from "shared/stores";
import { describe, expect, it } from "vitest";
import { ordersDb } from "./orders.db";
import { OTHER_EMPLOYEE_ID } from "./orders.fixtures";

type RpcBody = {
	data?: Record<string, unknown>;
	metadata: { errors?: { code: string }[] };
};

const tokenFor = (role: Role, employeeId: string = EMPLOYEE_FIXTURE.id) =>
	encodeSessionToken({ employeeId, role });

const post = async (
	operation: string,
	data: unknown,
	token: string | null = tokenFor(ROLES.admin),
) => {
	const headers: Record<string, string> = { "Content-Type": "application/json" };
	if (token) headers.Authorization = `Bearer ${token}`;
	const response = await fetch(`${TEST_API_BASE_URL}/api/rpc/${operation}`, {
		body: JSON.stringify({ data }),
		headers,
		method: "POST",
	});
	return { body: (await response.json()) as RpcBody, status: response.status };
};

const FIRST_PAGE = { pageNumber: 1, pageSize: 10 };
const ALL_ORDERS_PAGE = { pageNumber: 1, pageSize: 100 };

describe("ordersHandlers", () => {
	it("lists newest first and filters by status and product", async () => {
		const all = await post("RetrieveOrders", { pagination: FIRST_PAGE });
		const pending = await post("RetrieveOrders", { pagination: FIRST_PAGE, status: "pending" });
		const keyboard = await post("RetrieveOrders", { pagination: FIRST_PAGE, productId: 1 });

		expect(all.body.data).toMatchObject({ pagination: { totalItems: 12 } });
		expect(pending.body.data).toMatchObject({ pagination: { totalItems: 4 } });
		expect(keyboard.body.data).toMatchObject({ items: [{ id: 1004 }, { id: 1001 }] });
	});

	it("creates an order from the catalog product summary (service call)", async () => {
		const created = await post("CreateOrder", { customerName: "Rita", productId: 1, quantity: 3 });

		expect(created.body.data).toMatchObject({
			id: 1013,
			productName: "Wireless Keyboard",
			status: "pending",
			total: 149.7,
			unitPrice: 49.9,
		});
	});

	it("allows only valid status transitions", async () => {
		const confirmed = await post("UpdateOrderStatus", { orderId: 1004, status: "confirmed" });
		const skipped = await post("UpdateOrderStatus", { orderId: 1004, status: "delivered" });

		expect(confirmed.body.data).toMatchObject({ status: "confirmed" });
		expect(ordersDb.find(1004)?.history.map((event) => event.status)).toEqual([
			"pending",
			"confirmed",
		]);
		expect(skipped.status).toBe(400);
	});

	it("never exposes the owner of an order", async () => {
		const detail = await post("RetrieveOrder", { orderId: 1001 });
		const list = await post("RetrieveOrders", { pagination: FIRST_PAGE });

		expect(detail.body.data).not.toHaveProperty("createdBy");
		expect(list.body.data?.items).toEqual(
			expect.arrayContaining([expect.not.objectContaining({ createdBy: expect.anything() })]),
		);
	});

	it.each([
		["RetrieveOrder", { orderId: 9999 }, 404],
		["CreateOrder", { customerName: "Rita", productId: 999, quantity: 1 }, 404],
		["CreateOrder", { customerName: "", productId: 1, quantity: 0 }, 400],
		["UpdateOrderStatus", { orderId: 1001, status: "unknown" }, 400],
	])("%s with %o answers %i", async (operation, data, status) => {
		expect((await post(operation, data)).status).toBe(status);
	});
});

describe("ordersHandlers security (§29)", () => {
	it.each([[null], ["fake-token"], ["mock.E001.superuser"]])(
		"answers 401 without a valid session token (%s)",
		async (token) => {
			expect((await post("RetrieveOrders", { pagination: FIRST_PAGE }, token)).status).toBe(401);
		},
	);

	it.each([
		["CreateOrder", { customerName: "Rita", productId: 1, quantity: 1 }],
		["UpdateOrderStatus", { orderId: 1004, status: "confirmed" }],
	])("answers 403 to a viewer calling %s", async (operation, data) => {
		expect((await post(operation, data, tokenFor(ROLES.viewer))).status).toBe(403);
		expect(ordersDb.find(1004)?.status).toBe("pending");
	});

	it.each([
		[ROLES.viewer, 10],
		[ROLES.operator, 10],
		[ROLES.admin, 12],
	])("lists only the caller's own orders below admin (%s sees %i)", async (role, total) => {
		const page = await post("RetrieveOrders", { pagination: ALL_ORDERS_PAGE }, tokenFor(role));
		const ids = ((page.body.data?.items ?? []) as { id: number }[]).map(({ id }) => id);

		expect(page.body.data).toMatchObject({ pagination: { totalItems: total } });
		if (role !== ROLES.admin) expect(ids).not.toContain(1011);
	});

	it.each([
		["RetrieveOrder", { orderId: 1011 }, ROLES.viewer],
		["RetrieveOrder", { orderId: 1011 }, ROLES.operator],
		["UpdateOrderStatus", { orderId: 1011, status: "shipped" }, ROLES.operator],
	])("answers 404 to %s on another employee's order as %s", async (operation, data, role) => {
		expect((await post(operation, data, tokenFor(role))).status).toBe(404);
		expect(ordersDb.find(1011)?.status).toBe("confirmed");
	});

	it("answers the same for a missing order and another employee's order", async () => {
		const missing = await post("RetrieveOrder", { orderId: 9999 }, tokenFor(ROLES.operator));
		const notMine = await post("RetrieveOrder", { orderId: 1011 }, tokenFor(ROLES.operator));

		expect(notMine.status).toBe(missing.status);
		expect(notMine.body.metadata.errors).toEqual(missing.body.metadata.errors);
	});

	it("lets an admin open and update any employee's order", async () => {
		expect((await post("RetrieveOrder", { orderId: 1011 })).status).toBe(200);
		expect((await post("UpdateOrderStatus", { orderId: 1011, status: "shipped" })).status).toBe(
			200,
		);
	});

	it("makes a created order its creator's: other employees get 404", async () => {
		const created = await post(
			"CreateOrder",
			{ customerName: "Rita", productId: 1, quantity: 1 },
			tokenFor(ROLES.operator, OTHER_EMPLOYEE_ID),
		);
		const orderId = created.body.data?.id;

		expect((await post("RetrieveOrder", { orderId }, tokenFor(ROLES.operator))).status).toBe(404);
		expect(
			(await post("RetrieveOrder", { orderId }, tokenFor(ROLES.viewer, OTHER_EMPLOYEE_ID))).status,
		).toBe(200);
	});
});
