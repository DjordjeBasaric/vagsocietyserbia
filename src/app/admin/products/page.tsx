/* eslint-disable @next/next/no-img-element */
import { FiChevronDown, FiPlus } from "react-icons/fi";
import { AdminShell } from "@/app/admin/AdminShell";
import { ProductForm } from "@/app/admin/products/ProductForm";
import { ui } from "@/app/admin/ui";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

const summaryClass =
  "flex cursor-pointer list-none items-center gap-4 rounded-xl p-3 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-black [&::-webkit-details-marker]:hidden";

export default async function AdminProductsPage() {
  await requireAdmin("/admin/products");
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <AdminShell title="Proizvodi" active="products">
      {/* key: posle dodavanja se forma zatvara i prazni */}
      <details key={products.length} className={`group ${ui.card}`}>
        <summary className={summaryClass}>
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-black text-white">
            <FiPlus aria-hidden className="h-5 w-5" />
          </span>
          <span className="flex-1 font-semibold">Dodaj proizvod</span>
          <FiChevronDown aria-hidden className="h-5 w-5 transition group-open:rotate-180" />
        </summary>
        <ProductForm />
      </details>

      {products.length === 0 ? (
        <p className={`${ui.empty} mt-4`}>Još nema proizvoda.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {products.map((product) => (
            <li key={product.id}>
              <details className={`group ${ui.card}`}>
                <summary className={summaryClass}>
                  <img src={product.imageUrl} alt="" className="h-12 w-12 rounded-lg bg-neutral-100 object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{product.name}</span>
                    <span className="block text-sm text-neutral-700">
                      {formatPrice(product.priceCents)}
                      {product.isActive ? "" : ", sakriven"}
                    </span>
                  </span>
                  <span className="text-sm font-medium">Izmeni</span>
                  <FiChevronDown aria-hidden className="h-5 w-5 transition group-open:rotate-180" />
                </summary>
                <ProductForm product={product} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
