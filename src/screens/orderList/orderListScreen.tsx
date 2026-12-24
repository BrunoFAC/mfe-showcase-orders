import { useTranslationOrders } from "@hooks";
import { AppPageLayout, AppPagination, AppTableSkeleton, QueryState } from "shared/components";
import { OrderFiltersBlock, OrderTableBlock } from "./blocks";
import { useOrderListHelper } from "./orderList.helper";
import { ORDER_LIST_COLUMN_IDS } from "./orderList.types";

const resources = {
	empty: "screens.orderList.empty",
	title: "screens.orderList.title",
} as const;

const SINGLE_PAGE = 1;
const COLUMN_COUNT = Object.keys(ORDER_LIST_COLUMN_IDS).length;

/** Order list (O1): status filter, optional product filter from the URL, table and pagination. */
export function OrderListScreen() {
	const { t } = useTranslationOrders();
	const helper = useOrderListHelper();

	return (
		<AppPageLayout title={t(resources.title)}>
			<OrderFiltersBlock
				onClearProduct={helper.onClearProduct}
				onStatusChange={helper.onStatusChange}
				productId={helper.productId}
				status={helper.status}
			/>
			<QueryState
				emptyTitle={t(resources.empty)}
				isEmpty={helper.rows.length === 0}
				query={helper.ordersQuery}
				skeleton={<AppTableSkeleton columnCount={COLUMN_COUNT} />}
			>
				<OrderTableBlock onOpenOrder={helper.onOpenOrder} rows={helper.rows} />
				{helper.totalPages > SINGLE_PAGE && (
					<AppPagination
						onChange={helper.onPageChange}
						total={helper.totalPages}
						value={helper.pageNumber}
					/>
				)}
			</QueryState>
		</AppPageLayout>
	);
}
