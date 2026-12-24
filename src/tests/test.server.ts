import { ordersHandlers } from "@mocks";
import { sharedHandlers } from "shared/mocks";
import { createTestServer } from "./createTestServer";
import { productSummaryTestHandlers } from "./productSummary.handlers";

/** MSW server of the orders tests: shared data, the orders API and a test stand-in for catalog. */
export const ordersTestServer = createTestServer(
	...sharedHandlers,
	...ordersHandlers,
	...productSummaryTestHandlers,
);
