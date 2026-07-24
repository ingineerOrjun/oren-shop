import { redirect } from "next/navigation";

/**
 * `/account` — until full accounts land (M3), the account area is order history.
 * Redirect there so the header "Account" action and post-purchase links resolve.
 */
export default function AccountPage() {
  redirect("/account/orders");
}
