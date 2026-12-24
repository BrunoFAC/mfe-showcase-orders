import { screen } from "@testing-library/react";
import { renderScreen } from "@tests";
import { Suspense } from "react";
import { describe, expect, it } from "vitest";
import { ordersModule } from "./module.orders";

const ROUTES = Object.entries(ordersModule);
/** The first lazy import transforms the whole screens barrel (Mantine included) under Vitest. */
const LAZY_LOAD_TIMEOUT_MS = 10_000;

describe("ordersModule contract", () => {
	it.each(ROUTES)("%s declares a relative segment", (_, { path }) => {
		expect(path.startsWith("/")).toBe(false);
	});

	it.each(ROUTES)("%s lazy-loads a screen component", async (_, { Component }) => {
		renderScreen(
			<Suspense fallback={null}>
				<Component />
			</Suspense>,
			{ path: "/orders?orderId=1001&productId=1" },
		);
		expect(
			await screen.findByRole("heading", { level: 1 }, { timeout: LAZY_LOAD_TIMEOUT_MS }),
		).toBeInTheDocument();
	});
});
