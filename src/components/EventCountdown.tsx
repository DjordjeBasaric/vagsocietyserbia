"use client";

import * as React from "react";
import { EVENT_START } from "@/lib/event";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const START = new Date(EVENT_START).getTime();
const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}
const getMinutesLeft = () => Math.ceil((START - Date.now()) / MINUTE);
// Na serveru se vreme ne računa, da se HTML poklopi sa klijentom
const getServerMinutesLeft = () => null;

export function EventCountdown() {
  const { language } = useLanguage();
  const minutesLeft = React.useSyncExternalStore<number | null>(
    subscribe,
    getMinutesLeft,
    getServerMinutesLeft
  );

  if (minutesLeft !== null && minutesLeft <= 0) return null;

  const parts = [
    { key: "days", value: minutesLeft === null ? null : Math.floor(minutesLeft / 1440) },
    { key: "hours", value: minutesLeft === null ? null : Math.floor((minutesLeft % 1440) / 60) },
    { key: "minutes", value: minutesLeft === null ? null : minutesLeft % 60 },
  ];

  return (
    <dl className="flex gap-8 text-white md:gap-10">
      {parts.map((part) => (
        <div key={part.key} className="flex flex-col-reverse">
          <dt className="text-sm text-white/80">
            {t(`home.countdown.${part.key}`, language)}
          </dt>
          <dd className="text-4xl font-semibold tabular-nums md:text-5xl">
            {part.value ?? "–"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
