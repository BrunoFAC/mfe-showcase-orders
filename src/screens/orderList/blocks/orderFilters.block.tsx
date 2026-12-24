import { ORDER_STATUS, type OrderStatus } from "@apiClient";
import { ORDER_STATUS_LABEL_KEYS } from "@constants";
import { useTranslationOrders } from "@hooks";
import { AppButton, AppGroup, AppSelect, AppTag } from "shared/components";

export type OrderFiltersBlockProps = {
	onClearProduct: () => void;
	onStatusChange: (value: string | null) => void;
	productId?: number;
	status: OrderStatus | null;
};

const resources = {
	any: "screens.orderList.filters.any",
	clearProduct: "screens.orderList.clearProduct",
	filteredByProduct: "screens.orderList.filteredByProduct",
	status: "orders.fields.status",
} as const;

/** Status filter and, when the list came from a product, the product filter with a way out. */
export function OrderFiltersBlock({
	onClearProduct,
	onStatusChange,
	productId,
	status,
}: OrderFiltersBlockProps) {
	const { t } = useTranslationOrders();
	const statusOptions = Object.values(ORDER_STATUS).map((value) => ({
		label: t(ORDER_STATUS_LABEL_KEYS[value]),
		value,
	}));

	return (
		<AppGroup align="flex-end" gap="sm" wrap="wrap">
			<AppSelect
				clearable
				data={statusOptions}
				label={t(resources.status)}
				onChange={onStatusChange}
				placeholder={t(resources.any)}
				value={status}
			/>
			{productId !== undefined && (
				<AppGroup gap="xs">
					<AppTag size="lg">{t(resources.filteredByProduct, { productId })}</AppTag>
					<AppButton onClick={onClearProduct} size="xs" variant="subtle">
						{t(resources.clearProduct)}
					</AppButton>
				</AppGroup>
			)}
		</AppGroup>
	);
}
