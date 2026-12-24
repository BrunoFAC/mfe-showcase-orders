import type { OrderDto } from "@apiClient";
import { describe, expect, it } from "vitest";
import { toOrderDetail } from "./orderDetail.mapper";

const ORDER: OrderDto = {
	createdAt: "2026-11-20T10:00:00.000Z",
	customerName: "João Pereira",
	history: [
		{ at: "2026-11-20T10:00:00.000Z", status: "pending" },
		{ at: "2026-11-21T10:00:00.000Z", status: "confirmed" },
	],
	id: 1002,
	productId: 5,
	productName: "The Pragmatic Programmer",
	quantity: 1,
	status: "confirmed",
	total: 42,
	unitPrice: 42,
};

describe("toOrderDetail", () => {
	it("formats the order and keeps the history in order with unique keys", () => {
		const detail = toOrderDetail(ORDER);
		expect(detail).toMatchObject({
			number: "#1002",
			productId: 5,
			productName: "The Pragmatic Programmer",
			total: expect.stringMatching(/^42,00\s€$/),
		});
		expect(detail.history.map((entry) => entry.status)).toEqual(["pending", "confirmed"]);
		expect(new Set(detail.history.map((entry) => entry.id)).size).toBe(2);
	});

	it.each([
		[{ productName: null }, "productName"],
		[{ total: null }, "total"],
		[{ unitPrice: null }, "unitPrice"],
	] as const)("renders the placeholder for %o", (override, field) => {
		expect(toOrderDetail({ ...ORDER, ...override })[field]).toBe("—");
	});
});
