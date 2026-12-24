import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

export const CUSTOMER_NAME_MAX_LENGTH = 80;
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;
const REQUIRED_LENGTH = 1;

const resources = {
	customerRequired: "forms.order.customerName.required",
	customerTooLong: "forms.order.customerName.tooLong",
	quantityInvalid: "forms.order.quantity.invalid",
} as const;

export const orderSchema = z.object({
	customerName: z
		.string()
		.trim()
		.min(REQUIRED_LENGTH, resources.customerRequired)
		.max(CUSTOMER_NAME_MAX_LENGTH, resources.customerTooLong),
	quantity: z
		.number({ error: resources.quantityInvalid })
		.int(resources.quantityInvalid)
		.min(MIN_QUANTITY, resources.quantityInvalid)
		.max(MAX_QUANTITY, resources.quantityInvalid),
});

export type OrderForm = z.infer<typeof orderSchema>;

export const ORDER_FORM_DEFAULTS: OrderForm = { customerName: "", quantity: MIN_QUANTITY };

/** New order form (O3); error messages are i18n keys translated by the fields. */
export const useOrderModel = (defaultValues: OrderForm = ORDER_FORM_DEFAULTS) =>
	useForm<OrderForm>({ defaultValues, mode: "onTouched", resolver: zodResolver(orderSchema) });
