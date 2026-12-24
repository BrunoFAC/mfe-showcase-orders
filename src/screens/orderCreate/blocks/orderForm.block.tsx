import { useTranslationOrders } from "@hooks";
import { Controller } from "react-hook-form";
import { AppButton, AppGroup, AppInput, AppNumberInput, AppStack } from "shared/components";
import { useUnsavedChangesGuard } from "shared/hooks";
import { MAX_QUANTITY, MIN_QUANTITY, type OrderForm, useOrderModel } from "../models/order.model";

export type OrderFormBlockProps = {
	isSubmitting: boolean;
	onCancel: () => void;
	/** Creates and navigates; a rejection keeps the user on the form (the error toast explains). */
	onSubmit: (values: OrderForm) => Promise<void>;
};

const resources = {
	cancel: "forms.order.cancel",
	customer: "orders.fields.customer",
	quantity: "orders.fields.quantity",
	submit: "forms.order.submit",
} as const;

const toNumberOrNaN = (value: number | string) => (typeof value === "number" ? value : Number.NaN);
const toNumberInputValue = (value: number) => (Number.isNaN(value) ? "" : value);

/** Customer and quantity of a new order (O3); guards unsaved changes. */
export function OrderFormBlock({ isSubmitting, onCancel, onSubmit }: OrderFormBlockProps) {
	const { t } = useTranslationOrders();
	const model = useOrderModel();
	const guard = useUnsavedChangesGuard(model.formState.isDirty);
	const translate = (message?: string) => (message ? t(message) : undefined);

	const submit = model.handleSubmit(async (values) => {
		try {
			await guard.runWithoutGuard(() => onSubmit(values));
		} catch {
			return;
		}
	});

	return (
		<form noValidate onSubmit={(event) => void submit(event)}>
			<AppStack gap="md">
				<Controller
					control={model.control}
					name="customerName"
					render={({ field, fieldState }) => (
						<AppInput
							{...field}
							error={translate(fieldState.error?.message)}
							label={t(resources.customer)}
							required
						/>
					)}
				/>
				<Controller
					control={model.control}
					name="quantity"
					render={({ field, fieldState }) => (
						<AppNumberInput
							allowDecimal={false}
							error={translate(fieldState.error?.message)}
							label={t(resources.quantity)}
							max={MAX_QUANTITY}
							min={MIN_QUANTITY}
							name={field.name}
							onBlur={field.onBlur}
							onChange={(value) => field.onChange(toNumberOrNaN(value))}
							ref={field.ref}
							required
							value={toNumberInputValue(field.value)}
						/>
					)}
				/>
				<AppGroup justify="flex-end">
					<AppButton onClick={onCancel} variant="default">
						{t(resources.cancel)}
					</AppButton>
					<AppButton loading={isSubmitting} type="submit">
						{t(resources.submit)}
					</AppButton>
				</AppGroup>
			</AppStack>
		</form>
	);
}
