import { useTranslationOrders } from "@hooks";
import {
	AppButton,
	AppCard,
	AppCardSkeleton,
	AppEmptyState,
	AppPageLayout,
	AppSimpleGrid,
	PermissionGate,
	QueryState,
} from "shared/components";
import { ROLES } from "shared/stores";
import { OrderFormBlock, ProductSummaryBlock } from "./blocks";
import { useOrderCreateHelper } from "./orderCreate.helper";

const resources = {
	noProductAction: "screens.orderCreate.noProduct.action",
	noProductDescription: "screens.orderCreate.noProduct.description",
	noProductTitle: "screens.orderCreate.noProduct.title",
	notFound: "screens.orderCreate.notFound",
	title: "screens.orderCreate.title",
} as const;

/** Create order (O3), operator+ only; the product comes from ?productId=. */
export function OrderCreateScreen() {
	const { t } = useTranslationOrders();
	const helper = useOrderCreateHelper();

	return (
		<AppPageLayout title={t(resources.title)}>
			<PermissionGate minimum={ROLES.operator}>
				{helper.productId === undefined ? (
					<AppEmptyState
						action={
							<AppButton onClick={helper.onGoToCatalog}>{t(resources.noProductAction)}</AppButton>
						}
						description={t(resources.noProductDescription)}
						title={t(resources.noProductTitle)}
					/>
				) : (
					<QueryState
						emptyTitle={t(resources.notFound)}
						isEmpty={!helper.product}
						query={helper.productQuery}
						skeleton={<AppCardSkeleton />}
					>
						{helper.product && (
							<AppSimpleGrid cols={{ base: 1, md: 2 }}>
								<ProductSummaryBlock product={helper.product} />
								<AppCard>
									<OrderFormBlock
										isSubmitting={helper.isSubmitting}
										onCancel={helper.onCancel}
										onSubmit={helper.onSubmit}
									/>
								</AppCard>
							</AppSimpleGrid>
						)}
					</QueryState>
				)}
			</PermissionGate>
		</AppPageLayout>
	);
}
