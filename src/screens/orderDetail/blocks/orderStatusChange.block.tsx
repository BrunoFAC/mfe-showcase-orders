import { isOrderStatus, type OrderStatus } from "@apiClient";
import { ORDER_STATUS_LABEL_KEYS } from "@constants";
import { useTranslationOrders } from "@hooks";
import { useState } from "react";
import { AppButton, AppCard, AppGroup, AppSelect, AppStack, AppTitle } from "shared/components";

export type OrderStatusChangeBlockProps = {
	isUpdating: boolean;
	nextStatuses: readonly OrderStatus[];
	onChangeStatus: (status: OrderStatus) => void;
};

const resources = {
	label: "screens.orderDetail.changeStatus.label",
	submit: "screens.orderDetail.changeStatus.submit",
	title: "screens.orderDetail.changeStatus.title",
} as const;

/** Status change (O4): only the valid next statuses are offered. */
export function OrderStatusChangeBlock({
	isUpdating,
	nextStatuses,
	onChangeStatus,
}: OrderStatusChangeBlockProps) {
	const { t } = useTranslationOrders();
	const [selected, setSelected] = useState<OrderStatus | null>(null);
	const options = nextStatuses.map((status) => ({
		label: t(ORDER_STATUS_LABEL_KEYS[status]),
		value: status,
	}));

	return (
		<AppCard>
			<AppStack gap="md">
				<AppTitle order={2} size="h4">
					{t(resources.title)}
				</AppTitle>
				<AppGroup align="flex-end" gap="sm">
					<AppSelect
						data={options}
						label={t(resources.label)}
						onChange={(value) => setSelected(isOrderStatus(value) ? value : null)}
						value={selected}
					/>
					<AppButton
						disabled={!selected}
						loading={isUpdating}
						onClick={() => {
							if (selected) onChangeStatus(selected);
						}}
					>
						{t(resources.submit)}
					</AppButton>
				</AppGroup>
			</AppStack>
		</AppCard>
	);
}
