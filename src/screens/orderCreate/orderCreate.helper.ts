import { CATALOG_PRODUCT_DETAIL_PATH, ORDER_ID_PARAM, PRODUCT_ID_PARAM } from "@constants";
import { useCreateOrder, useRetrieveProductSummary } from "@hooks";
import { Paths } from "@utils";
import { useSearchParams } from "react-router";
import { ModuleBoundary, useNavigation } from "shared/navigation";
import { toPositiveInteger } from "shared/utils";
import type { OrderForm } from "./models/order.model";
import { toProductSummary } from "./orderCreate.mapper";

/** Create order (O3): product summary from the catalog API, then the new order's detail. */
export const useOrderCreateHelper = () => {
	const [searchParams] = useSearchParams();
	const productId = toPositiveInteger(searchParams.get(PRODUCT_ID_PARAM));
	const productQuery = useRetrieveProductSummary({ productId });
	const createOrder = useCreateOrder();
	const { navigate } = useNavigation();

	const product = productQuery.data?.data;
	const productPath = `${ModuleBoundary.catalog}/${CATALOG_PRODUCT_DETAIL_PATH}?${PRODUCT_ID_PARAM}=${productId}`;

	const onSubmit = async (values: OrderForm) => {
		if (productId === undefined) return;
		const response = await createOrder.mutateAsync({ ...values, productId });
		const orderId = response.data?.id;
		await navigate(orderId ? `${Paths.orderDetail}?${ORDER_ID_PARAM}=${orderId}` : Paths.home);
	};

	return {
		isSubmitting: createOrder.isPending,
		onCancel: () => void navigate(productId ? productPath : Paths.home),
		onGoToCatalog: () => void navigate(ModuleBoundary.catalog),
		onSubmit,
		product: product ? toProductSummary(product) : undefined,
		productId,
		productQuery,
	};
};
