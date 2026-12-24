import { ORDER_STATUS_LABEL_KEYS } from "@constants";
import { useTranslationOrders } from "@hooks";
import { AppCard, AppStack, AppTimeline, AppTitle } from "shared/components";
import type { OrderHistoryEntry } from "../orderDetail.types";

export type OrderTimelineBlockProps = { history: OrderHistoryEntry[] };

const resources = { title: "screens.orderDetail.timeline" } as const;
const LAST_OFFSET = 1;

/** Status history of the order (O2), oldest first. */
export function OrderTimelineBlock({ history }: OrderTimelineBlockProps) {
	const { t } = useTranslationOrders();
	const items = history.map((entry) => ({
		description: entry.at,
		id: entry.id,
		title: t(ORDER_STATUS_LABEL_KEYS[entry.status]),
	}));

	return (
		<AppCard>
			<AppStack gap="md">
				<AppTitle order={2} size="h4">
					{t(resources.title)}
				</AppTitle>
				<AppTimeline
					activeIndex={items.length - LAST_OFFSET}
					items={items}
					testId="order-timeline"
				/>
			</AppStack>
		</AppCard>
	);
}
