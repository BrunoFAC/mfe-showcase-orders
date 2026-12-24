import { OrderStatusTag } from "@components";
import { useTranslationOrders } from "@hooks";
import {
	AppButton,
	AppCard,
	AppGroup,
	AppSimpleGrid,
	AppStack,
	AppText,
	AppTitle,
} from "shared/components";
import type { OrderDetail } from "../orderDetail.types";

export type OrderInfoBlockProps = { onOpenProduct: () => void; order: OrderDetail };

const resources = {
	createdAt: "orders.fields.createdAt",
	customer: "orders.fields.customer",
	openProduct: "screens.orderDetail.openProduct",
	product: "orders.fields.product",
	quantity: "orders.fields.quantity",
	total: "orders.fields.total",
	unitPrice: "orders.fields.unitPrice",
} as const;

/** Order fields, status and the link to the product in the catalog. */
export function OrderInfoBlock({ onOpenProduct, order }: OrderInfoBlockProps) {
	const { t } = useTranslationOrders();
	const fields = [
		{ label: t(resources.product), value: order.productName },
		{ label: t(resources.customer), value: order.customerName },
		{ label: t(resources.quantity), value: order.quantity },
		{ label: t(resources.unitPrice), value: order.unitPrice },
		{ label: t(resources.total), value: order.total },
		{ label: t(resources.createdAt), value: order.createdAt },
	];

	return (
		<AppCard>
			<AppStack gap="md">
				<AppGroup justify="space-between">
					<AppTitle order={2} size="h3">
						{order.number}
					</AppTitle>
					<OrderStatusTag status={order.status} />
				</AppGroup>
				<AppSimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
					{fields.map((field) => (
						<div key={field.label}>
							<AppText c="dimmed" size="sm">
								{field.label}
							</AppText>
							<AppText fw={500}>{field.value}</AppText>
						</div>
					))}
				</AppSimpleGrid>
				<AppGroup>
					<AppButton onClick={onOpenProduct} size="xs" variant="light">
						{t(resources.openProduct)}
					</AppButton>
				</AppGroup>
			</AppStack>
		</AppCard>
	);
}
