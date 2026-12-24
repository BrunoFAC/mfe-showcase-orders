import { useTranslationOrders } from "@hooks";
import {
	AppButton,
	AppCardSkeleton,
	AppPageLayout,
	AppSimpleGrid,
	AppStack,
	QueryState,
	ResourceGuard,
} from "shared/components";
import { IconArrowLeft } from "shared/icons";
import { OrderInfoBlock, OrderStatusChangeBlock, OrderTimelineBlock } from "./blocks";
import { useOrderDetailHelper } from "./orderDetail.helper";

const resources = {
	back: "screens.orderDetail.back",
	notFound: "screens.orderDetail.notFound",
	title: "screens.orderDetail.title",
} as const;

const ICON_SIZE = 16;

/**
 * Order detail (O2, O4): fields, status timeline and, for operators, the status change. A bad id, a
 * missing order or another employee's order shows the same not-found state (§12.5).
 */
export function OrderDetailScreen() {
	const { t } = useTranslationOrders();
	const helper = useOrderDetailHelper();

	return (
		<ResourceGuard error={helper.orderQuery.error} isValidId={helper.isValidId}>
			<AppPageLayout
				actions={
					<AppButton
						leftSection={<IconArrowLeft size={ICON_SIZE} />}
						onClick={helper.onBack}
						variant="default"
					>
						{t(resources.back)}
					</AppButton>
				}
				title={t(resources.title)}
			>
				<QueryState
					emptyTitle={t(resources.notFound)}
					isEmpty={!helper.order}
					query={helper.orderQuery}
					skeleton={<AppCardSkeleton />}
				>
					{helper.order && (
						<AppStack gap="lg">
							<OrderInfoBlock onOpenProduct={helper.onOpenProduct} order={helper.order} />
							<AppSimpleGrid cols={{ base: 1, md: 2 }}>
								<OrderTimelineBlock history={helper.order.history} />
								{helper.nextStatuses.length > 0 && (
									<OrderStatusChangeBlock
										isUpdating={helper.isUpdating}
										key={helper.order.status}
										nextStatuses={helper.nextStatuses}
										onChangeStatus={helper.onChangeStatus}
									/>
								)}
							</AppSimpleGrid>
						</AppStack>
					)}
				</QueryState>
			</AppPageLayout>
		</ResourceGuard>
	);
}
