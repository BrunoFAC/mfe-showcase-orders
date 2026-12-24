import { ordersHandlers } from "@mocks";
import type { RequestHandler } from "msw";

/** Orders mock API, registered by the host worker once the remote loads (§18.2). */
export const ordersMockHandlers: RequestHandler[] = ordersHandlers;
