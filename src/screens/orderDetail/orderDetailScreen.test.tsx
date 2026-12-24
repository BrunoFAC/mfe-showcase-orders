import { ordersDb } from "@mocks";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LOCATION_TEST_ID, renderScreen } from "@tests";
import { ROLES } from "shared/stores";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OrderDetailScreen } from "./orderDetailScreen";

const detailPath = (orderId: number | string) => `/orders/order-detail?orderId=${orderId}`;
const RETRIEVE_ORDER_PATH = "/RetrieveOrder";

describe("OrderDetailScreen", () => {
	it("shows the order and its status timeline", async () => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(1002) });

		expect(await screen.findByRole("heading", { name: "#1002" })).toBeInTheDocument();
		const timeline = screen.getByTestId("order-timeline");
		expect(within(timeline).getByText("Pendente")).toBeInTheDocument();
		expect(within(timeline).getByText("Confirmada")).toBeInTheDocument();
		expect(within(timeline).getByText("Enviada")).toBeInTheDocument();
	});

	it("offers only the valid next statuses and updates the status", async () => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(1004) });

		await userEvent.click(await screen.findByRole("textbox", { name: "Novo estado" }));
		const options = (await screen.findAllByRole("option")).map((option) => option.textContent);
		expect(options).toEqual(["Confirmada", "Cancelada"]);

		await userEvent.click(screen.getByRole("option", { name: "Confirmada" }));
		await userEvent.click(screen.getByRole("button", { name: "Atualizar estado" }));

		await waitFor(() => expect(screen.getByTestId("order-status")).toHaveTextContent("Confirmada"));
		expect(ordersDb.find(1004)?.status).toBe("confirmed");
	});

	it.each([
		["a viewer", ROLES.viewer, 1004],
		["a delivered order", ROLES.operator, 1001],
	])("shows no status change for %s", async (_, role, orderId) => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(orderId), role });

		expect(await screen.findByRole("heading", { name: `#${orderId}` })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Atualizar estado" })).not.toBeInTheDocument();
	});

	it("opens the product in the catalog (cross-remote)", async () => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(1001) });

		await userEvent.click(await screen.findByRole("button", { name: "Ver produto" }));

		await waitFor(() =>
			expect(screen.getByTestId(LOCATION_TEST_ID)).toHaveTextContent(
				"/catalog/product-detail?productId=1",
			),
		);
	});
});

describe("OrderDetailScreen resource security (§12.5)", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("shows not found for an unknown order", async () => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(9999) });
		expect(await screen.findByTestId("not-found")).toBeInTheDocument();
	});

	it.each([ROLES.viewer, ROLES.operator])(
		"shows not found for another employee's order as %s, without its data",
		async (role) => {
			renderScreen(<OrderDetailScreen />, { path: detailPath(1011), role });

			expect(await screen.findByTestId("not-found")).toBeInTheDocument();
			expect(screen.queryByText("#1011")).not.toBeInTheDocument();
			expect(screen.queryByText("Beatriz Carvalho")).not.toBeInTheDocument();
		},
	);

	it("shows any employee's order to an admin", async () => {
		renderScreen(<OrderDetailScreen />, { path: detailPath(1011), role: ROLES.admin });
		expect(await screen.findByRole("heading", { name: "#1011" })).toBeInTheDocument();
	});

	it.each(["abc", "0", "-5", "1.5", ""])(
		"shows not found without a request for orderId=%s",
		async (orderId) => {
			const fetchSpy = vi.spyOn(globalThis, "fetch");
			renderScreen(<OrderDetailScreen />, { path: detailPath(orderId) });

			expect(await screen.findByTestId("not-found")).toBeInTheDocument();
			const requested = fetchSpy.mock.calls.map(([input]) =>
				input instanceof Request ? input.url : String(input),
			);
			expect(requested.some((url) => url.endsWith(RETRIEVE_ORDER_PATH))).toBe(false);
		},
	);
});
