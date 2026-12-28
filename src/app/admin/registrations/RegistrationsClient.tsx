"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiArrowLeft, FiCheck, FiSearch, FiTruck, FiX } from "react-icons/fi";
import { decideRegistration, type Decision } from "@/app/actions/registration-actions";
import type {
  RegistrationItem,
  RegistrationsData,
} from "@/app/admin/registrations/load-registrations";
import { PhotoViewer } from "@/app/admin/registrations/PhotoViewer";
import { ui } from "@/app/admin/ui";

const TABS = [
  { status: "PENDING", param: "pending", label: "Na čekanju", empty: "Nema prijava na čekanju." },
  { status: "APPROVED", param: "approved", label: "Odobrene", empty: "Nema odobrenih prijava." },
  { status: "DECLINED", param: "declined", label: "Odbijene", empty: "Nema odbijenih prijava." },
] as const;

const STATUS_STYLE = {
  PENDING: { label: "Na čekanju", className: "bg-amber-100 text-amber-900" },
  APPROVED: { label: "Odobrena", className: "bg-emerald-100 text-emerald-900" },
  DECLINED: { label: "Odbijena", className: "bg-red-100 text-red-900" },
} as const;

type Notice = { tone: "success" | "warning" | "error"; text: string };

const NOTICE_STYLE = {
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "border-red-300 bg-red-50 text-red-900",
};

const formatDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString("sr-Latn-RS", {
    timeZone: "Europe/Belgrade",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });

export function RegistrationsClient({
  data,
  readOnly = false,
}: {
  data: RegistrationsData;
  readOnly?: boolean;
}) {
  const { registrations, counts, status, nextTake } = data;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, startLoading] = React.useTransition();
  const [isDeciding, startDeciding] = React.useTransition();
  const [query, setQuery] = React.useState(data.query);
  const [notice, setNotice] = React.useState<Notice | null>(null);
  const [pendingDecision, setPendingDecision] = React.useState<Decision | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);
  const listScroll = React.useRef(0);

  // Izabrana prijava je u adresi, pa dugme „nazad“ na telefonu vraća na spisak
  const openId = searchParams.get("id");
  const opened = registrations.find((item) => item.id === openId) ?? null;
  const selected = opened ?? registrations[0] ?? null;
  const activeTab = TABS.find((tab) => tab.status === status) ?? TABS[0];

  const buildUrl = React.useCallback(
    (changes: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const search = params.toString();
      return search ? `${pathname}?${search}` : pathname;
    },
    [pathname, searchParams]
  );

  const load = (changes: Record<string, string | null>) =>
    startLoading(() => router.replace(buildUrl(changes), { scroll: false }));

  // Pretraga ide na server (kroz sve prijave) kad se kucanje zaustavi
  React.useEffect(() => {
    const next = query.trim();
    if (next === data.query) return;
    const timer = setTimeout(() => {
      startLoading(() =>
        router.replace(buildUrl({ q: next, id: null, take: null }), { scroll: false })
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [query, data.query, buildUrl, router]);

  const openRegistration = (id: string) => {
    setNotice(null);
    const url = buildUrl({ id });
    if (window.matchMedia("(min-width: 1024px)").matches) {
      window.history.replaceState(null, "", url);
      return;
    }
    listScroll.current = window.scrollY;
    window.history.pushState(null, "", url);
    window.scrollTo(0, 0);
  };

  const closeRegistration = () => {
    window.history.replaceState(null, "", buildUrl({ id: null }));
    requestAnimationFrame(() => window.scrollTo(0, listScroll.current));
  };

  const askDecision = (decision: Decision) => {
    setPendingDecision(decision);
    dialogRef.current?.showModal();
  };

  const confirmDecision = (item: RegistrationItem, decision: Decision) => {
    const index = registrations.findIndex((row) => row.id === item.id);
    const next = registrations[index + 1] ?? registrations[index - 1] ?? null;

    startDeciding(async () => {
      let result;
      try {
        result = await decideRegistration(item.id, item.status, decision);
      } catch {
        result = {
          ok: false,
          emailSent: false,
          message: "Nema odgovora od servera. Osvežite stranicu da proverite da li je odluka sačuvana.",
        };
      }
      dialogRef.current?.close();

      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        router.refresh();
        return;
      }

      const verb = decision === "APPROVED" ? "odobrena" : "odbijena";
      setNotice(
        result.emailSent
          ? { tone: "success", text: `${item.name}: prijava je ${verb} i mejl je poslat.` }
          : {
              tone: "warning",
              text: `${item.name}: prijava je ${verb}, ali mejl nije poslat. Javite se učesniku na ${item.email}.`,
            }
      );
      // Odmah prelazi na sledeću prijavu
      router.replace(buildUrl({ id: opened && next ? next.id : null }), { scroll: false });
      router.refresh();
      if (opened) window.scrollTo(0, 0);
    });
  };

  return (
    <div>
      <div className={`${opened ? "hidden lg:block" : ""} mb-4 space-y-3`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Status prijava" className="grid grid-cols-3 gap-1 rounded-xl bg-neutral-200/70 p-1 lg:w-[27rem]">
            {TABS.map((tab) => {
              const isActive = tab.status === status;
              return (
                <button
                  key={tab.status}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setNotice(null);
                    load({ status: tab.param, id: null, take: null });
                  }}
                  className={`min-h-11 rounded-lg px-1 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-black ${
                    isActive ? "bg-white text-black shadow-sm" : "text-neutral-700 hover:text-black"
                  }`}
                >
                  {tab.label} <span className="tabular-nums">({counts[tab.status]})</span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 lg:flex-1 lg:justify-end">
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <FiSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
              <input
                type="search"
                aria-label="Pretraži prijave po imenu, emailu, telefonu, automobilu, mestu ili opisu"
                placeholder="Pretraži prijave"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={`${ui.input} pl-10`}
              />
            </div>
            <div className="w-32 shrink-0">
            <select
              aria-label="Redosled"
              value={data.oldestFirst ? "oldest" : "newest"}
              onChange={(event) =>
                load({ sort: event.target.value === "oldest" ? "oldest" : null, id: null })
              }
              className={ui.input}
            >
              <option value="newest">Najnovije</option>
              <option value="oldest">Najstarije</option>
            </select>
            </div>
          </div>
        </div>
      </div>

      <div role="status" aria-live="polite">
        {notice ? (
          <div className={`mb-4 flex items-center justify-between gap-3 rounded-xl border py-1 pl-4 pr-1 text-sm ${NOTICE_STYLE[notice.tone]}`}>
            <p className="py-2">{notice.text}</p>
            <button type="button" aria-label="Zatvori poruku" onClick={() => setNotice(null)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-black/5">
              <FiX aria-hidden className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      {!selected ? (
        <p className={ui.empty}>
          {data.query
            ? `Nema rezultata za „${data.query}“ u ovoj grupi. Pogledajte brojeve u ostalim grupama.`
            : activeTab.empty}
        </p>
      ) : (
        <div
          aria-busy={isLoading}
          className={`grid items-start gap-5 transition-opacity lg:grid-cols-[22rem_minmax(0,1fr)] ${isLoading ? "opacity-60" : ""}`}
        >
          <div
            className={`${opened ? "hidden lg:block" : ""} ${ui.card} overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto`}
          >
            <ul className="divide-y divide-neutral-200">
              {registrations.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openRegistration(item.id)}
                    aria-current={item.id === selected.id ? "true" : undefined}
                    className={`flex w-full items-center gap-3 p-3 text-left transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black ${
                      item.id === selected.id ? "lg:bg-neutral-100" : "hover:bg-neutral-50"
                    }`}
                  >
                    <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                      {item.images[0] ? (
                        <Image src={item.images[0].url} alt="" fill sizes="80px" className="object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{item.carModel}</span>
                      <span className="block truncate text-sm text-neutral-700">{item.name}</span>
                      <span className="flex items-center gap-2 text-sm text-neutral-600">
                        <span className="truncate">{item.city}</span>
                        <span className="shrink-0">{formatDate(item.createdAt)}</span>
                      </span>
                    </span>
                    {item.arrivingWithTrailer ? (
                      <FiTruck role="img" aria-label="Dolazi sa prikolicom" className="h-5 w-5 shrink-0 text-neutral-600" />
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
            {nextTake ? (
              <div className="border-t border-neutral-200 p-3">
                <button type="button" onClick={() => load({ take: String(nextTake) })} disabled={isLoading} className={`${ui.secondary} w-full`}>
                  {isLoading ? "Učitavam..." : `Učitaj još (${registrations.length} od ${counts[status]})`}
                </button>
              </div>
            ) : null}
          </div>

          <RegistrationDetail
            key={selected.id}
            item={selected}
            readOnly={readOnly}
            isDeciding={isDeciding}
            onBack={closeRegistration}
            onDecide={askDecision}
            className={opened ? "" : "hidden lg:block"}
          />
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="decision-title"
        onCancel={(event) => {
          if (isDeciding) event.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-neutral-900 backdrop:bg-black/50"
      >
        {selected && pendingDecision ? (
          <>
            <h2 id="decision-title" className="text-xl font-semibold">
              {pendingDecision === "APPROVED" ? "Odobriti prijavu?" : "Odbiti prijavu?"}
            </h2>
            <p className="mt-2 text-neutral-700">
              {selected.name}, {selected.carModel}
            </p>
            <p className="mt-2 text-neutral-700">
              {pendingDecision === "APPROVED" ? "Mejl sa potvrdom i cenovnikom smeštaja" : "Mejl o odbijanju"} odmah se
              šalje na <span className="break-all font-medium text-neutral-900">{selected.email}</span>.
              {selected.status !== "PENDING" ? " Učesnik je već dobio mejl o prethodnoj odluci." : ""}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => dialogRef.current?.close()} disabled={isDeciding} className={ui.secondary}>
                Otkaži
              </button>
              <button
                type="button"
                onClick={() => confirmDecision(selected, pendingDecision)}
                disabled={isDeciding}
                className={pendingDecision === "APPROVED" ? ui.approve : ui.danger}
              >
                {isDeciding ? "Šaljem..." : pendingDecision === "APPROVED" ? "Odobri i pošalji" : "Odbij i pošalji"}
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}

function RegistrationDetail({
  item,
  readOnly,
  isDeciding,
  onBack,
  onDecide,
  className,
}: {
  item: RegistrationItem;
  readOnly: boolean;
  isDeciding: boolean;
  onBack: () => void;
  onDecide: (decision: Decision) => void;
  className: string;
}) {
  const badge = STATUS_STYLE[item.status];
  const facts = [
    { label: "Mesto", value: `${item.city}, ${item.country}` },
    { label: "Prikolica", value: item.arrivingWithTrailer ? "Dolazi sa prikolicom" : "Ne" },
    { label: "Primljeno", value: formatDate(item.createdAt, true) },
    { label: "Jezik mejlova", value: item.language === "en" ? "Engleski" : "Srpski" },
  ];

  return (
    <article className={`${ui.card} ${className}`}>
      <div className="p-4 md:p-6">
        <button type="button" onClick={onBack} className={`${ui.secondary} mb-4 lg:hidden`}>
          <FiArrowLeft aria-hidden className="h-4 w-4" />
          Sve prijave
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold">{item.carModel}</h2>
            <p className="mt-1 text-neutral-700">
              {item.name},{" "}
              <a href={`mailto:${item.email}`} className="break-all underline decoration-neutral-400 underline-offset-4 hover:decoration-black">
                {item.email}
              </a>
              {item.phone ? (
                <>
                  ,{" "}
                  <a href={`tel:${item.phone.replace(/[^\d+]/g, "")}`} className="whitespace-nowrap underline decoration-neutral-400 underline-offset-4 hover:decoration-black">
                    {item.phone}
                  </a>
                </>
              ) : null}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${badge.className}`}>{badge.label}</span>
        </div>

        <div className="mt-5">
          <PhotoViewer images={item.images} />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-neutral-600">{fact.label}</dt>
              <dd className="mt-0.5 font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {item.additionalInfo ? (
          <div className="mt-6">
            <h3 className="text-sm text-neutral-600">O automobilu</h3>
            <p className="mt-1 max-w-prose whitespace-pre-line break-words">{item.additionalInfo}</p>
          </div>
        ) : null}
      </div>

      {readOnly ? null : (
        <div className="sticky bottom-0 z-10 flex gap-3 rounded-b-xl border-t border-neutral-200 bg-white p-4 md:px-6">
          {item.status !== "APPROVED" ? (
            <button type="button" onClick={() => onDecide("APPROVED")} disabled={isDeciding} className={`${item.status === "PENDING" ? ui.approve : ui.secondary} flex-1 sm:flex-none sm:px-8`}>
              <FiCheck aria-hidden className="h-5 w-5" />
              {item.status === "PENDING" ? "Odobri" : "Ipak odobri"}
            </button>
          ) : null}
          {item.status !== "DECLINED" ? (
            <button type="button" onClick={() => onDecide("DECLINED")} disabled={isDeciding} className={`${ui.dangerQuiet} flex-1 sm:flex-none sm:px-8`}>
              <FiX aria-hidden className="h-5 w-5" />
              {item.status === "PENDING" ? "Odbij" : "Ipak odbij"}
            </button>
          ) : null}
        </div>
      )}
    </article>
  );
}
