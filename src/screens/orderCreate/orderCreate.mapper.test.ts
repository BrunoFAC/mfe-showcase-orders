import { describe, expect, it } from "vitest";
import { toProductSummary } from "./orderCreate.mapper";

describe("toProductSummary", () => {
	it("formats the product summary", () => {
		expect(toProductSummary({ id: 1, name: "Desk Lamp", price: 34.9, stock: 22 })).toEqual({
			name: "Desk Lamp",
			price: expect.stringMatching(/^34,90\s€$/),
			stock: "22",
		});
	});

	it("renders placeholders for missing values", () => {
		expect(toProductSummary({ id: 1, name: null, price: null, stock: null })).toEqual({
			name: "—",
			price: "—",
			stock: "—",
		});
	});
});
