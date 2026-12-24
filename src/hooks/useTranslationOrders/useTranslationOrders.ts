import { ORDERS_NAMESPACE } from "@i18n";
import { useTranslation } from "react-i18next";

/** Translation hook bound to the orders namespace. */
export const useTranslationOrders = () => useTranslation(ORDERS_NAMESPACE);
