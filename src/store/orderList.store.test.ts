import { initialSessionState, ROLES, useSessionStore } from "shared/stores";
import { beforeEach, describe, expect, it } from "vitest";
import { initialOrderListState, useOrderListStore } from "./orderList.store";

describe("useOrderListStore", () => {
	beforeEach(() => {
		useOrderListStore.setState(initialOrderListState);
		useSessionStore.setState({ ...initialSessionState, activeRole: ROLES.operator });
	});

	it("goes back to the first page when the status filter changes", () => {
		useOrderListStore.getState().setPageNumber(2);
		useOrderListStore.getState().setStatus("pending");
		expect(useOrderListStore.getState()).toMatchObject({ pageNumber: 1, status: "pending" });
	});

	it("resets when the active role changes", () => {
		useOrderListStore.getState().setStatus("shipped");
		useSessionStore.getState().clearActiveRole();
		expect(useOrderListStore.getState()).toMatchObject(initialOrderListState);
	});
});
