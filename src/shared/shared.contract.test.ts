import type { RequestHandler } from "msw";
import { getMenuContractViolations, MENU_CONTRACT_CONTEXTS } from "shared/helpers";
import { ModuleBoundary } from "shared/navigation";
import { ROLES } from "shared/stores";
import type { FederatedMenuBuilder, ScreensRecord } from "shared/types";
import { describe, expect, it } from "vitest";
import * as exposed from "./index";

/** Must match the host's `declare module "orders/shared"` (apps/host/src/types/federation.d.ts). */
type OrdersSharedContract = {
	ordersMenuBuilders: FederatedMenuBuilder[];
	ordersMockHandlers: RequestHandler[];
	ordersRoutes: ScreensRecord;
};

const contract: OrdersSharedContract = exposed;

describe("orders ./shared contract", () => {
	it("exposes routes, menu builders and mock handlers", () => {
		expect(Object.keys(contract).sort()).toEqual([
			"ordersMenuBuilders",
			"ordersMockHandlers",
			"ordersRoutes",
		]);
		expect(Array.isArray(contract.ordersMockHandlers)).toBe(true);
	});

	it("keeps menu identifiers unique, prefixed and every URL under /orders", () => {
		expect(
			getMenuContractViolations(contract.ordersMenuBuilders, {
				boundary: ModuleBoundary.orders,
				remote: "orders",
			}),
		).toEqual([]);
	});

	it("shows the Orders entry to every role, translated", () => {
		for (const context of MENU_CONTRACT_CONTEXTS) {
			const [builder] = contract.ordersMenuBuilders;
			expect(builder?.match(context)).toBe(
				Object.values(ROLES).includes(context.role ?? ROLES.viewer),
			);
			const [entry] = builder?.build(context).items[0]?.items ?? [];
			expect(entry?.text).toBe(context.language === "pt" ? "Encomendas" : "Orders");
		}
	});
});
