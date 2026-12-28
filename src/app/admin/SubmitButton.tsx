"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function SubmitButton({
  className,
  pendingLabel = "Čuvam...",
  confirmText,
  children,
}: {
  className: string;
  pendingLabel?: string;
  /** Ako je zadato, pre slanja se traži potvrda. */
  confirmText?: string;
  children: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(event) => {
        if (confirmText && !window.confirm(confirmText)) event.preventDefault();
      }}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
