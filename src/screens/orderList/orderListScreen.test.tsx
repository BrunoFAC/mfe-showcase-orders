import { useOrderListStore } from "@store";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LOCATION_TEST_ID, renderScreen } from "@tests";
import { ROLES } from "shared/stores";
import { describe, expect, it } from "vitest";
import { OrderListScreen } from "./orderListScreen";

const LIST_PATH = "/orders";
const TABLE_NAME = "Lista de encomendas";

const orderNumbers = async () => {
	const table = await screen.findByRole("table", { name: TABLE_NAME });
	return within(table)
		.getAllByRole("row")
		.slice(1)
		.map((row) => within(row).getAllByRole("cell")[0]?.textContent);
};

describe("OrderListScreen", () => {
	it("lists every order newest first with pagination for an admin", async () => {
		renderScreen(<OrderListScreen />, { path: LIST_PATH, role: ROLES.admin });

		expect(await screen.findByRole("cell", { name: "#1012" })).toBeInTheDocument();
		expect((await orderNumbers()).slice(0, 2)).toEqual(["#1012", "#1011"]);
		expect(screen.getByRole("navigation", { name: "Paginação" })).toBeInTheDocument();
	});

	it("lists only the operator's own orders (§12.5)", async () => {
		renderScreen(<OrderListScreen />, { path: LIST_PATH, role: ROLES.operator });

		expect(await screen.findByRole("cell", { name: "#1010" })).toBeInTheDocument();
		const numbers = await orderNumbers();
		expect(numbers[0]).toBe("#1010");
		expect(numbers).not.toContain("#1012");
		expect(numbers).not.toContain("#1011");
	});

	it("filters by status and keeps the filter in the list store", async () => {
		renderScreen(<OrderListScreen />, { path: LIST_PATH });

		await userEvent.click(await screen.findByRole("textbox", { name: "Estado" }));
		await userEvent.click(await screen.findByRole("option", { name: "Pendente" }));

		await waitFor(async () => expect(await orderNumbers()).toEqual(["#1010", "#1006", "#1004"]));
		expect(useOrderListStore.getState().status).toBe("pending");
	});

	it("filters by the product from the URL and offers to show all orders", async () => {
		renderScreen(<OrderListScreen />, { path: `${LIST_PATH}?productId=1` });

		await waitFor(async () => expect(await orderNumbers()).toEqual(["#1004", "#1001"]));
		await userEvent.click(screen.getByRole("button", { name: "Ver todas" }));

		await waitFor(() =>
			expect(screen.getByTestId(LOCATION_TEST_ID)).toHaveTextContent(/^\/orders$/),
		);
	});

	it("opens the order detail", async () => {
		renderScreen(<OrderListScreen />, { path: LIST_PATH });

		await userEvent.click(await screen.findByRole("button", { name: "Ver encomenda #1010" }));

		await waitFor(() =>
			expect(screen.getByTestId(LOCATION_TEST_ID)).toHaveTextContent(
				"/orders/order-detail?orderId=1010",
			),
		);
	});
});
