import { ordersDb } from "@mocks";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LOCATION_TEST_ID, renderScreen } from "@tests";
import { ROLES } from "shared/stores";
import { describe, expect, it } from "vitest";
import { OrderCreateScreen } from "./orderCreateScreen";

const CREATE_PATH = "/orders/order-create?productId=1";

describe("OrderCreateScreen", () => {
	it("shows the product summary from the catalog API", async () => {
		renderScreen(<OrderCreateScreen />, { path: CREATE_PATH });

		expect(await screen.findByRole("heading", { name: "Wireless Keyboard" })).toBeInTheDocument();
		expect(screen.getByText(/^49,90\s€$/)).toBeInTheDocument();
	});

	it("validates the customer name and the quantity", async () => {
		renderScreen(<OrderCreateScreen />, { path: CREATE_PATH });

		const quantity = await screen.findByRole("textbox", { name: "Quantidade" });
		await userEvent.clear(quantity);
		await userEvent.click(screen.getByRole("button", { name: "Criar encomenda" }));

		expect(await screen.findByText("Indique o nome do cliente.")).toBeInTheDocument();
		expect(screen.getByText("Indique uma quantidade inteira entre 1 e 99.")).toBeInTheDocument();
	});

	it("creates the order and opens its detail", async () => {
		renderScreen(<OrderCreateScreen />, { path: CREATE_PATH });

		await userEvent.type(await screen.findByRole("textbox", { name: "Cliente" }), "Rita Lobo");
		const quantity = screen.getByRole("textbox", { name: "Quantidade" });
		await userEvent.clear(quantity);
		await userEvent.type(quantity, "3");
		await userEvent.click(screen.getByRole("button", { name: "Criar encomenda" }));

		await waitFor(() =>
			expect(screen.getByTestId(LOCATION_TEST_ID)).toHaveTextContent(
				"/orders/order-detail?orderId=1013",
			),
		);
		expect(ordersDb.find(1013)).toMatchObject({
			customerName: "Rita Lobo",
			productId: 1,
			quantity: 3,
		});
	});

	it("asks to pick a product when none is given", async () => {
		renderScreen(<OrderCreateScreen />, { path: "/orders/order-create" });

		await userEvent.click(await screen.findByRole("button", { name: "Ir para o catálogo" }));

		await waitFor(() =>
			expect(screen.getByTestId(LOCATION_TEST_ID)).toHaveTextContent(/^\/catalog$/),
		);
	});

	it("shows no permission to viewers", async () => {
		renderScreen(<OrderCreateScreen />, { path: CREATE_PATH, role: ROLES.viewer });
		expect(await screen.findByText("Sem permissão")).toBeInTheDocument();
	});
});
