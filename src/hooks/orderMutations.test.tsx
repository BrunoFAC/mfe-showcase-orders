import { act, renderHook } from "@testing-library/react";
import { createHookTestQueryClient, QueryClientTestProvider } from "@tests";
import type { PropsWithChildren } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCreateOrder } from "./useCreateOrder";
import { useUpdateOrderStatus } from "./useUpdateOrderStatus";

const mocks = vi.hoisted(() => ({
	mutateAsync: vi.fn(),
	// Same object on every call, like the real useToast.
	toast: { hide: vi.fn(), show: vi.fn() },
	useFetchMutation: vi.fn(),
}));

vi.mock("shared/fetch", async (importOriginal) => ({
	...(await importOriginal<typeof import("shared/fetch")>()),
	useFetchMutation: mocks.useFetchMutation,
}));

vi.mock("shared/hooks", async (importOriginal) => ({
	...(await importOriginal<typeof import("shared/hooks")>()),
	useToast: () => mocks.toast,
}));

const ORDER = { id: 1013, status: "confirmed" };
const RESPONSE = { data: ORDER, metadata: { correlationId: "c-1" } };

type MutationHook = () => { mutateAsync: unknown };

const MUTATION_HOOKS: [string, MutationHook, string, string][] = [
	["useCreateOrder", useCreateOrder, "createOrder", "/api/rpc/CreateOrder"],
	["useUpdateOrderStatus", useUpdateOrderStatus, "updateOrderStatus", "/api/rpc/UpdateOrderStatus"],
];

const renderWithClient = <T,>(hook: () => T) => {
	const client = createHookTestQueryClient();
	const invalidate = vi.spyOn(client, "invalidateQueries");
	const wrapper = ({ children }: PropsWithChildren) => (
		<QueryClientTestProvider client={client}>{children}</QueryClientTestProvider>
	);
	return { client, invalidate, ...renderHook(hook, { wrapper }) };
};

describe("orders mutation hooks", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.mutateAsync.mockResolvedValue(RESPONSE);
		mocks.useFetchMutation.mockImplementation(() => ({ mutateAsync: mocks.mutateAsync }));
	});

	it.each(MUTATION_HOOKS)("%s calls %s with the global loader", (_, hook, key, path) => {
		renderWithClient(hook);
		const options = mocks.useFetchMutation.mock.calls[0]?.[0];
		expect(options).toMatchObject({
			key,
			method: "POST",
			namespace: "acmeApi",
			path,
			showLoading: true,
		});
		expect(options.onError()).toBe(true);
	});

	it.each(MUTATION_HOOKS)("%s keeps mutateAsync stable across rerenders", (_, hook) => {
		const { rerender, result } = renderWithClient(hook);
		const first = result.current.mutateAsync;
		rerender();
		expect(result.current.mutateAsync).toBe(first);
	});

	it("create caches the new order and invalidates the list", async () => {
		const { client, invalidate, result } = renderWithClient(useCreateOrder);
		await act(() =>
			result.current.mutateAsync({ customerName: "Rita", productId: 1, quantity: 2 }),
		);

		expect(client.getQueryData(["retrieveOrder", { orderId: 1013 }])).toEqual(RESPONSE);
		expect(invalidate).toHaveBeenCalledWith({ queryKey: ["retrieveOrders"] });
		expect(mocks.toast.show).toHaveBeenCalledWith({
			feedbackStatus: "success",
			title: "Encomenda criada",
		});
	});

	it("status change updates the detail cache from the response", async () => {
		const { client, invalidate, result } = renderWithClient(useUpdateOrderStatus);
		await act(() => result.current.mutateAsync({ orderId: 1013, status: "confirmed" }));

		expect(client.getQueryData(["retrieveOrder", { orderId: 1013 }])).toEqual(RESPONSE);
		expect(invalidate).toHaveBeenCalledWith({ queryKey: ["retrieveOrders"] });
		expect(mocks.toast.show).toHaveBeenCalledWith({
			feedbackStatus: "success",
			title: "Estado da encomenda atualizado",
		});
	});
});
