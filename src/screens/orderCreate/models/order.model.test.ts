import { describe, expect, it } from "vitest";
import { orderSchema } from "./order.model";

const VALID = { customerName: "Rita", quantity: 2 };

const firstError = (value: unknown) => orderSchema.safeParse(value).error?.issues[0]?.message;

describe("orderSchema", () => {
	it("accepts a valid order and trims the customer name", () => {
		expect(orderSchema.parse({ ...VALID, customerName: "  Rita " }).customerName).toBe("Rita");
	});

	it.each([
		[{ customerName: "" }, "forms.order.customerName.required"],
		[{ customerName: "   " }, "forms.order.customerName.required"],
		[{ customerName: "x".repeat(81) }, "forms.order.customerName.tooLong"],
		[{ quantity: 0 }, "forms.order.quantity.invalid"],
		[{ quantity: 100 }, "forms.order.quantity.invalid"],
		[{ quantity: 1.5 }, "forms.order.quantity.invalid"],
		[{ quantity: Number.NaN }, "forms.order.quantity.invalid"],
	])("rejects %o with %s", (override, message) => {
		expect(firstError({ ...VALID, ...override })).toBe(message);
	});

	it.each([[{ quantity: 1 }], [{ quantity: 99 }], [{ customerName: "x".repeat(80) }]])(
		"accepts the boundary %o",
		(override) => {
			expect(orderSchema.safeParse({ ...VALID, ...override }).success).toBe(true);
		},
	);
});
