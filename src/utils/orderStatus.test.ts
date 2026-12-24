import { describe, expect, it } from "vitest";
import { canTransition, getNextStatuses, toOrderTotal } from "./orderStatus";

describe("order status transitions", () => {
	it.each([
		["pending", ["confirmed", "cancelled"]],
		["confirmed", ["shipped", "cancelled"]],
		["shipped", ["delivered"]],
		["delivered", []],
		["cancelled", []],
	] as const)("%s → %o", (status, expected) => {
		expect(getNextStatuses(status)).toEqual(expected);
	});

	it.each([
		["pending", "shipped", false],
		["shipped", "cancelled", false],
		["delivered", "pending", false],
		["confirmed", "shipped", true],
	] as const)("%s to %s allowed: %s", (from, to, expected) => {
		expect(canTransition(from, to)).toBe(expected);
	});
});

describe("toOrderTotal", () => {
	it.each([
		[49.9, 2, 99.8],
		[0.1, 3, 0.3],
		[12.9, 6, 77.4],
	])("%d × %i = %d", (unitPrice, quantity, expected) => {
		expect(toOrderTotal(unitPrice, quantity)).toBe(expected);
	});
});
