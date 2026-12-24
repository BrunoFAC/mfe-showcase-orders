import { ROLES } from "shared/stores";
import { describe, expect, it } from "vitest";
import { ordersModule } from "./module.orders";

describe("ordersModule minimum roles (§12.5)", () => {
	it("opens list and detail to every role and create to operators and above", () => {
		const minRoles = Object.fromEntries(
			Object.entries(ordersModule).map(([key, { minRole }]) => [key, minRole]),
		);

		expect(minRoles).toEqual({
			home: ROLES.viewer,
			orderCreate: ROLES.operator,
			orderDetail: ROLES.viewer,
		});
	});
});
