import type { Order, OrderStatus } from "@prisma/client";
import { updateOrderStatus } from "@/app/actions/order-actions";
import { AdminShell } from "@/app/admin/AdminShell";
import { SubmitButton } from "@/app/admin/SubmitButton";
import { ui } from "@/app/admin/ui";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

const GROUPS: { status: OrderStatus; title: string }[] = [
  { status: "PENDING", title: "Na čekanju" },
  { status: "SHIPPED", title: "Poslate" },
  { status: "DECLINED", title: "Odbijene" },
];

function StatusButton({
  order,
  status,
  className,
  children,
}: {
  order: Order;
  status: OrderStatus;
  className: string;
  children: string;
}) {
  return (
    <form action={updateOrderStatus}>
      <input type="hidden" name="orderId" value={order.id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton className={className}>{children}</SubmitButton>
    </form>
  );
}

function OrderRow({ order }: { order: Order }) {
  return (
    <li className={`${ui.card} flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5`}>
      <div className="min-w-0">
        <p className="font-semibold">
          {order.quantity} × {order.productNameSnapshot}, {formatPrice(order.unitPriceCents * order.quantity)}
        </p>
        <p className="mt-1 break-words text-sm text-neutral-700">
          {order.fullName}, {order.shippingAddress}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-neutral-700">
          <a href={`tel:${order.phone}`} className="underline underline-offset-4">{order.phone}</a>
          <a href={`mailto:${order.email}`} className="break-all underline underline-offset-4">{order.email}</a>
          <span>{order.createdAt.toLocaleDateString("sr-Latn-RS", { timeZone: "Europe/Belgrade" })}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {order.status === "PENDING" ? (
          <>
            <StatusButton order={order} status="SHIPPED" className={ui.primary}>Označi kao poslato</StatusButton>
            <StatusButton order={order} status="DECLINED" className={ui.dangerQuiet}>Odbij</StatusButton>
          </>
        ) : (
          <StatusButton order={order} status="PENDING" className={ui.secondary}>Vrati na čekanje</StatusButton>
        )}
      </div>
    </li>
  );
}

export default async function AdminOrdersPage() {
  await requireAdmin("/admin/orders");
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <AdminShell title="Narudžbine" active="orders">
      {orders.length === 0 ? (
        <p className={ui.empty}>Još nema narudžbina.</p>
      ) : (
        <div className="space-y-8">
          {GROUPS.map((group) => {
            const rows = orders.filter((order) => order.status === group.status);
            if (rows.length === 0) return null;
            return (
              <section key={group.status}>
                <h2 className="mb-3 text-lg font-semibold">
                  {group.title} ({rows.length})
                </h2>
                <ul className="space-y-3">
                  {rows.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
