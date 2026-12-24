import { localI18n } from "@i18n";
import { Paths, RELATED_PATHS_ORDERS, toOrdersPath } from "@utils";
import { IconShoppingCart } from "shared/icons";
import { ROLES } from "shared/stores";
import type { FederatedMenuBuilder } from "shared/types";

const MENU_ROLES = [ROLES.viewer, ROLES.operator, ROLES.admin] as const;
const MENU_ID = "orders";
const ORDERS_IDENTIFIER = "orders-orders";

/** Orders lateral menu. URLs are absolute (boundary-prefixed) because the host renders the menu. */
export const ordersMenuBuilders: FederatedMenuBuilder[] = [
	{
		build: ({ language }) => {
			const dictionary = localI18n[language];

			return {
				isMenuStatic: false,
				items: [
					{
						items: [
							{
								icon: IconShoppingCart,
								identifier: ORDERS_IDENTIFIER,
								subMenu: {
									blocks: [
										{
											relatedPaths: RELATED_PATHS_ORDERS.map(toOrdersPath),
											text: dictionary["lateralMenu.orders.list"],
											url: toOrdersPath(Paths.home),
										},
									],
								},
								text: dictionary["lateralMenu.orders"],
							},
						],
					},
				],
			};
		},
		id: MENU_ID,
		match: ({ role }) => MENU_ROLES.some((allowed) => allowed === role),
	},
];
