import { useTranslationOrders } from "@hooks";
import { AppCard, AppStack, AppText, AppTitle } from "shared/components";
import type { ProductSummary } from "../orderCreate.mapper";

export type ProductSummaryBlockProps = { product: ProductSummary };

const resources = {
	price: "orders.fields.price",
	product: "orders.fields.product",
	stock: "orders.fields.stock",
} as const;

/** The product being ordered (read from the catalog API). */
export function ProductSummaryBlock({ product }: ProductSummaryBlockProps) {
	const { t } = useTranslationOrders();
	const fields = [
		{ label: t(resources.price), value: product.price },
		{ label: t(resources.stock), value: product.stock },
	];

	return (
		<AppCard>
			<AppStack gap="sm">
				<AppText c="dimmed" size="sm">
					{t(resources.product)}
				</AppText>
				<AppTitle order={2} size="h4">
					{product.name}
				</AppTitle>
				{fields.map((field) => (
					<div key={field.label}>
						<AppText c="dimmed" size="sm">
							{field.label}
						</AppText>
						<AppText fw={500}>{field.value}</AppText>
					</div>
				))}
			</AppStack>
		</AppCard>
	);
}
