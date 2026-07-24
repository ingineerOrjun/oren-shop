"use client";

import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/profile/order-card";
import { ProfileCard } from "@/components/profile/profile-card";
import { Timeline } from "@/components/profile/timeline";
import { buildOrderTimeline, type OrderSummaryItem } from "@/domain/order";
import type { UserProfile } from "@/domain/user";

const user: UserProfile = {
  id: "u1",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  phone: "98xxxxxxxx",
  memberSince: "Jul 2026",
};

const orders: OrderSummaryItem[] = [
  {
    id: "o1",
    orderNumber: "OS-100234",
    status: "shipped",
    placedAt: "Jul 18, 2026",
    itemCount: 3,
    totalPaisa: 1219700,
    items: [
      { title: "Earbuds", imageUrl: "https://picsum.photos/seed/earbuds/48", quantity: 1 },
      { title: "Backpack", imageUrl: "https://picsum.photos/seed/bag/48", quantity: 2 },
    ],
  },
  {
    id: "o2",
    orderNumber: "OS-100198",
    status: "delivered",
    placedAt: "Jul 10, 2026",
    itemCount: 1,
    totalPaisa: 249900,
    items: [{ title: "Kettle", imageUrl: "https://picsum.photos/seed/kettle/48", quantity: 1 }],
  },
];

export function ProfileDemo() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-6">
        <ProfileCard user={user} action={<Button variant="outline" size="sm">Edit</Button>} />
        <div className="flex flex-col gap-3">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      </div>
      <div className="rounded-xl border p-5">
        <h3 className="mb-4 text-sm font-semibold">Order #OS-100234</h3>
        <Timeline steps={buildOrderTimeline("shipped", { pending: "Jul 18, 10:02", confirmed: "Jul 18, 11:20", processing: "Jul 18, 15:00", shipped: "Jul 19, 09:10" })} />
      </div>
    </div>
  );
}
