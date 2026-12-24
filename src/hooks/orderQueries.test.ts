import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRetrieveOrder } from "./useRetrieveOrder";
import { useRetrieveOrders } from "./useRetrieveOrders";
import { useRetrieveProductSummary } from "./useRetrieveProductSummary";

const mocks = vi.hoisted(() => ({ useFetchQuery: vi.fn() }));

vi.mock("shared/fetch", async (importOriginal) => ({
	...(await importOriginal<typeof import("shared/fetch")>()),
	useFetchQuery: mocks.useFetchQuery,
}));

const lastOptions = () => mocks.useFetchQuery.mock.calls[0]?.[0];

describe("orders query hooks", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.useFetchQuery.mockReturnValue({});
	});

	it("useRetrieveOrders sends the filters and pagination to RetrieveOrders", () => {
		const input = { pagination: { pageNumber: 1, pageSize: 10 }, status: "pending" } as const;
		renderHook(() => useRetrieveOrders(input));
		expect(lastOptions()).toMatchObject({
			data: input,
			key: "retrieveOrders",
			method: "POST",
			namespace: "acmeApi",
			path: "/api/rpc/RetrieveOrders",
		});
		expect(lastOptions().onError()).toBe(true);
	});

	it.each([
		[{ orderId: 1001 }, true],
		[{ orderId: 0 }, false],
		[undefined, false],
	] as const)("useRetrieveOrder is enabled only with an order id (%o)", (data, enabled) => {
		renderHook(() => useRetrieveOrder(data));
		expect(lastOptions()).toMatchObject({ key: "retrieveOrder", path: "/api/rpc/RetrieveOrder" });
		expect(lastOptions().options.enabled).toBe(enabled);
		expect(lastOptions().data).toEqual(enabled ? data : undefined);
	});

	it.each([
		[{ productId: 1 }, true],
		[{ productId: undefined }, false],
	] as const)(
		"useRetrieveProductSummary calls the catalog endpoint only with a product id (%o)",
		(data, enabled) => {
			renderHook(() => useRetrieveProductSummary(data));
			expect(lastOptions()).toMatchObject({
				key: "retrieveProductSummary",
				namespace: "acmeApi",
				path: "/api/rpc/RetrieveProduct",
			});
			expect(lastOptions().options.enabled).toBe(enabled);
			expect(lastOptions().onError()).toBe(true);
		},
	);
});
