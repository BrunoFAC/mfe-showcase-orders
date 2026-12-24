import "./test.server";
import { localI18n, ORDERS_NAMESPACE } from "@i18n";
import { ordersDb } from "@mocks";
import { useOrderListStore } from "@store";
import { registerNamespace } from "shared/i18n";
import { afterEach } from "vitest";
import { setupTestEnvironment } from "./setupTestEnvironment";

setupTestEnvironment();
registerNamespace(ORDERS_NAMESPACE, localI18n);

afterEach(() => {
	ordersDb.reset();
	useOrderListStore.getState().reset();
});
