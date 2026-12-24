import type { OrderStatus } from "@apiClient";
import { ORDER_STATUS_LABEL_KEYS } from "@constants";
import { useTranslationOrders } from "@hooks";
import { AppTag } from "shared/components";

export type OrderStatusTagProps = { status: OrderStatus };

const STATUS_COLORS: Record<OrderStatus, string> = {
	cancelled: "gray",
	confirmed: "blue",
	delivered: "teal",
	pending: "yellow",
	shipped: "indigo",
};

/** Order status as a coloured tag. */
export function OrderStatusTag({ status }: OrderStatusTagProps) {
	const { t } = useTranslationOrders();

	return (
		<AppTag color={STATUS_COLORS[status]} testId="order-status">
			{t(ORDER_STATUS_LABEL_KEYS[status])}
		</AppTag>
	);
}
