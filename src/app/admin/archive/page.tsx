import Link from "next/link";
import { AdminShell } from "@/app/admin/AdminShell";
import {
  loadRegistrations,
  type RegistrationSearchParams,
} from "@/app/admin/registrations/load-registrations";
import { RegistrationsClient } from "@/app/admin/registrations/RegistrationsClient";
import { ui } from "@/app/admin/ui";
import { prisma } from "@/lib/db";
import { CURRENT_EVENT_YEAR } from "@/lib/event";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminArchivePage(props: { searchParams: RegistrationSearchParams }) {
  await requireAdmin("/admin/archive");
  const params = await props.searchParams;
  const years = (
    await prisma.eventRegistration.groupBy({
      by: ["eventYear"],
      where: { eventYear: { lt: CURRENT_EVENT_YEAR } },
      orderBy: { eventYear: "desc" },
    })
  ).map((row) => row.eventYear);

  if (years.length === 0) {
    return (
      <AdminShell title="Arhiva" active="archive">
        <p className={ui.empty}>Arhiva je prazna. Ovde stižu prijave kada skup prođe.</p>
      </AdminShell>
    );
  }

  const requested = Number(params.year);
  const year = years.includes(requested) ? requested : years[0];
  // Bez izbora se otvaraju odobrene: u arhivi se najčešće traži ko je bio na skupu
  const data = await loadRegistrations(year, { ...params, status: params.status ?? "approved" });

  return (
    <AdminShell title={`Arhiva, skup ${year}`} active="archive">
      {years.length > 1 ? (
        <nav aria-label="Godina skupa" className="mb-4 flex flex-wrap gap-2">
          {years.map((item) => (
            <Link
              key={item}
              href={`/admin/archive?year=${item}`}
              aria-current={item === year ? "page" : undefined}
              className={item === year ? ui.primary : ui.secondary}
            >
              {item}
            </Link>
          ))}
        </nav>
      ) : null}
      <RegistrationsClient key={year} data={data} readOnly />
    </AdminShell>
  );
}
