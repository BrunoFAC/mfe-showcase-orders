import type { OrderDto } from "@apiClient";
import { describe, expect, it } from "vitest";
import { toOrderRow, toRetrieveOrdersInput } from "./orderList.mapper";

const ORDER: OrderDto = {
	createdAt: "2026-11-20T10:00:00.000Z",
	customerName: "Marta Costa",
	history: [],
	id: 1001,
	productId: 1,
	productName: "Wireless Keyboard",
	quantity: 2,
	status: "delivered",
	total: 99.8,
	unitPrice: 49.9,
};

describe("toOrderRow", () => {
	it("formats the order for the table", () => {
		expect(toOrderRow(ORDER)).toEqual({
			createdAt: expect.stringContaining("2026"),
			customerName: "Marta Costa",
			id: 1001,
			number: "#1001",
			productName: "Wireless Keyboard",
			quantity: "2",
			status: "delivered",
			total: expect.stringMatching(/^99,80\s€$/),
		});
	});

	it.each([
		[{ productName: null }, "productName"],
		[{ total: null }, "total"],
	] as const)("renders the placeholder for %o", (override, field) => {
		expect(toOrderRow({ ...ORDER, ...override })[field]).toBe("—");
	});
});

describe("toRetrieveOrdersInput", () => {
	it("sends only the pagination without filters", () => {
		expect(toRetrieveOrdersInput({ pageNumber: 1, status: null })).toEqual({
			pagination: { pageNumber: 1, pageSize: 10 },
		});
	});

	it("sends the product and status filters when set", () => {
		expect(toRetrieveOrdersInput({ pageNumber: 2, productId: 1, status: "pending" })).toEqual({
			pagination: { pageNumber: 2, pageSize: 10 },
			productId: 1,
			status: "pending",
		});
	});
});
