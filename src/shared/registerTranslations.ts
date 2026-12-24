import { localI18n, ORDERS_NAMESPACE } from "@i18n";
import { registerNamespace } from "shared/i18n";

// The remote registers its namespace when its "./shared" module is evaluated (§22).
registerNamespace(ORDERS_NAMESPACE, localI18n);
