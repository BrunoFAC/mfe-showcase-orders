import { OrderStatusTag } from "@components";
import { useTranslationOrders } from "@hooks";
import { AppButton, AppTable, type AppTableColumn } from "shared/components";
import { ORDER_LIST_COLUMN_IDS, type OrderRow } from "../orderList.types";

export type OrderTableBlockProps = {
	onOpenOrder: (orderId: number) => void;
	rows: OrderRow[];
};

const resources = {
	actions: "orders.fields.actions",
	caption: "screens.orderList.caption",
	createdAt: "orders.fields.createdAt",
	customer: "orders.fields.customer",
	number: "orders.fields.number",
	open: "orders.actions.open",
	openNamed: "orders.actions.openNamed",
	product: "orders.fields.product",
	quantity: "orders.fields.quantity",
	status: "orders.fields.status",
	total: "orders.fields.total",
} as const;

/** Orders table; each row opens its detail. */
export function OrderTableBlock({ onOpenOrder, rows }: OrderTableBlockProps) {
	const { t } = useTranslationOrders();

	const columns: AppTableColumn<OrderRow>[] = [
		{ header: t(resources.number), id: ORDER_LIST_COLUMN_IDS.number, render: (row) => row.number },
		{
			header: t(resources.product),
			id: ORDER_LIST_COLUMN_IDS.product,
			render: (row) => row.productName,
		},
		{
			header: t(resources.customer),
			id: ORDER_LIST_COLUMN_IDS.customer,
			render: (row) => row.customerName,
		},
		{
			header: t(resources.quantity),
			id: ORDER_LIST_COLUMN_IDS.quantity,
			render: (row) => row.quantity,
		},
		{ header: t(resources.total), id: ORDER_LIST_COLUMN_IDS.total, render: (row) => row.total },
		{
			header: t(resources.status),
			id: ORDER_LIST_COLUMN_IDS.status,
			render: (row) => <OrderStatusTag status={row.status} />,
		},
		{
			header: t(resources.createdAt),
			id: ORDER_LIST_COLUMN_IDS.createdAt,
			render: (row) => row.createdAt,
		},
		{
			header: t(resources.actions),
			id: ORDER_LIST_COLUMN_IDS.actions,
			render: (row) => (
				<AppButton
					aria-label={t(resources.openNamed, { number: row.number })}
					onClick={() => onOpenOrder(row.id)}
					size="xs"
					variant="light"
				>
					{t(resources.open)}
				</AppButton>
			),
		},
	];

	return (
		<AppTable
			caption={t(resources.caption)}
			columns={columns}
			getRowKey={(row) => row.id}
			rows={rows}
		/>
	);
}
