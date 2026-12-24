import { isOrderStatus } from "@apiClient";
import { ORDER_ID_PARAM, PRODUCT_ID_PARAM } from "@constants";
import { useRetrieveOrders } from "@hooks";
import { useOrderListStore } from "@store";
import { Paths } from "@utils";
import { useSearchParams } from "react-router";
import { useNavigation } from "shared/navigation";
import { toPositiveInteger, toTotalPages } from "shared/utils";
import { toOrderRow, toRetrieveOrdersInput } from "./orderList.mapper";

const NO_PAGES = 0;

/** Order list (O1): stored status filter and page, optional ?productId= filter, rows and handlers. */
export const useOrderListHelper = () => {
	const [searchParams] = useSearchParams();
	const productId = toPositiveInteger(searchParams.get(PRODUCT_ID_PARAM));
	const status = useOrderListStore((store) => store.status);
	const pageNumber = useOrderListStore((store) => store.pageNumber);
	const setStatus = useOrderListStore((store) => store.setStatus);
	const setPageNumber = useOrderListStore((store) => store.setPageNumber);
	const ordersQuery = useRetrieveOrders(toRetrieveOrdersInput({ pageNumber, productId, status }));
	const { navigate } = useNavigation();

	const output = ordersQuery.data?.data;

	return {
		onClearProduct: () => void navigate(Paths.home),
		onOpenOrder: (orderId: number) =>
			void navigate(`${Paths.orderDetail}?${ORDER_ID_PARAM}=${orderId}`),
		onPageChange: setPageNumber,
		onStatusChange: (value: string | null) => setStatus(isOrderStatus(value) ? value : null),
		ordersQuery,
		pageNumber,
		productId,
		rows: output ? output.items.map(toOrderRow) : [],
		status,
		totalPages: output ? toTotalPages(output.pagination) : NO_PAGES,
	};
};
