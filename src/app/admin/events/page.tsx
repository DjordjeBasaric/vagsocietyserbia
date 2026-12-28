import { AdminShell } from "@/app/admin/AdminShell";
import {
  loadRegistrations,
  type RegistrationSearchParams,
} from "@/app/admin/registrations/load-registrations";
import { RegistrationsClient } from "@/app/admin/registrations/RegistrationsClient";
import { CURRENT_EVENT_YEAR } from "@/lib/event";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage(props: { searchParams: RegistrationSearchParams }) {
  await requireAdmin("/admin/events");
  const data = await loadRegistrations(CURRENT_EVENT_YEAR, await props.searchParams);

  return (
    <AdminShell title={`Prijave za skup ${CURRENT_EVENT_YEAR}`} active="events">
      <RegistrationsClient data={data} />
    </AdminShell>
  );
}
