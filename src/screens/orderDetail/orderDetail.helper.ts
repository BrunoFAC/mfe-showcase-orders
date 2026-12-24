import type { OrderStatus } from "@apiClient";
import { CATALOG_PRODUCT_DETAIL_PATH, ORDER_ID_PARAM, PRODUCT_ID_PARAM } from "@constants";
import { useRetrieveOrder, useUpdateOrderStatus } from "@hooks";
import { getNextStatuses, Paths } from "@utils";
import { useSearchParams } from "react-router";
import { useHasRole } from "shared/hooks";
import { ModuleBoundary, useNavigation } from "shared/navigation";
import { ROLES } from "shared/stores";
import { toPositiveInteger } from "shared/utils";
import { toOrderDetail } from "./orderDetail.mapper";

const NO_TRANSITIONS: readonly OrderStatus[] = [];

/** Order detail (O2, O4): the order, its timeline and the status changes the role may make. */
export const useOrderDetailHelper = () => {
	const [searchParams] = useSearchParams();
	const orderId = toPositiveInteger(searchParams.get(ORDER_ID_PARAM));
	const orderQuery = useRetrieveOrder({ orderId });
	const updateStatus = useUpdateOrderStatus();
	const canChangeStatus = useHasRole(ROLES.operator);
	const { navigate } = useNavigation();

	const order = orderQuery.data?.data ? toOrderDetail(orderQuery.data.data) : undefined;

	const onChangeStatus = async (status: OrderStatus) => {
		if (orderId === undefined) return;
		try {
			await updateStatus.mutateAsync({ orderId, status });
		} catch {
			// The global error toast already explains the failure.
			return;
		}
	};

	return {
		isUpdating: updateStatus.isPending,
		isValidId: orderId !== undefined,
		nextStatuses: order && canChangeStatus ? getNextStatuses(order.status) : NO_TRANSITIONS,
		onBack: () => void navigate(Paths.home),
		onChangeStatus: (status: OrderStatus) => void onChangeStatus(status),
		onOpenProduct: () => {
			if (!order) return;
			void navigate(
				`${ModuleBoundary.catalog}/${CATALOG_PRODUCT_DETAIL_PATH}?${PRODUCT_ID_PARAM}=${order.productId}`,
			);
		},
		order,
		orderQuery,
	};
};
