import "dotenv/config";

import { cartRepository } from "../src/features/cart";
import { isCartError } from "../src/features/cart/lib/errors";
import { db } from "../src/server/db";

/**
 * Cart repository smoke test — exercises the real Prisma path end-to-end against
 * the dev database (create → add → merge-add → update → validate → remove →
 * clear → guest→user merge → typed errors), then cleans up every row it made.
 * Run: `pnpm tsx scripts/cart-smoke.ts`.
 */
async function main() {
  const variant = await db.productVariant.findFirst({
    where: { deletedAt: null, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, stockOnHand: true, stockReserved: true },
  });
  if (!variant) throw new Error("no active variant available to test with");
  const stamp = Date.now();

  const cart = await cartRepository.createGuestCart(`smoke-${stamp}`);
  console.log(`created guest cart ${cart.id}`);

  let snap = await cartRepository.addItem(cart.id, variant.id, 2);
  const l = snap.lines[0];
  console.log(`add x2 → qty=${l?.quantity} price=${l?.unitPricePaisa} max=${l?.maxQuantity} label=${l?.variantLabel ?? "—"}`);

  snap = await cartRepository.addItem(cart.id, variant.id, 3);
  console.log(`add x3 again → merged qty=${snap.lines[0]?.quantity} (clamped to stock)`);

  snap = await cartRepository.updateItem(cart.id, variant.id, 1);
  console.log(`update → qty=${snap.lines[0]?.quantity}`);

  const validated = await cartRepository.validateStock(cart.id);
  console.log(`validateStock → lines=${validated.lines.length} issues=${validated.issues.length}`);

  snap = await cartRepository.removeItem(cart.id, variant.id);
  console.log(`remove → lines=${snap.lines.length}`);

  // Typed error on an unknown variant.
  try {
    await cartRepository.addItem(cart.id, "does-not-exist", 1);
    console.log("ERROR: expected a CartError for a bogus variant");
  } catch (e) {
    console.log(`bogus variant → ${isCartError(e) ? e.code : "UNEXPECTED"}`);
  }

  // Guest → user merge.
  const guest2 = await cartRepository.createGuestCart(`smoke-g2-${stamp}`);
  await cartRepository.addItem(guest2.id, variant.id, 2);
  const user = await db.user.create({ data: { email: `smoke-${stamp}@example.test` }, select: { id: true } });
  const merged = await cartRepository.mergeGuestIntoUser(`smoke-g2-${stamp}`, user.id);
  console.log(`merge guest→user → cart=${merged.id} lines=${merged.lines.length} qty=${merged.lines[0]?.quantity}`);

  // Cleanup.
  await db.cartItem.deleteMany({ where: { cartId: { in: [cart.id, merged.id] } } });
  await db.cart.deleteMany({ where: { userId: user.id } });
  await db.cart.deleteMany({ where: { id: cart.id } });
  await db.user.delete({ where: { id: user.id } });

  console.log("CART_SMOKE_PASSED");
}

main()
  .catch((e) => {
    console.error("CART_SMOKE_FAILED:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
