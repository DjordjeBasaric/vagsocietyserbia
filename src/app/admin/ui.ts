const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:pointer-events-none disabled:opacity-50";

export const ui = {
  primary: `${button} bg-black text-white hover:bg-neutral-700`,
  approve: `${button} bg-emerald-700 text-white hover:bg-emerald-800`,
  danger: `${button} bg-red-700 text-white hover:bg-red-800`,
  secondary: `${button} border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100`,
  dangerQuiet: `${button} border border-neutral-300 bg-white text-red-700 hover:border-red-300 hover:bg-red-50`,
  label: "mb-1.5 block text-sm font-medium text-neutral-900",
  input:
    "block min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 placeholder:text-neutral-500 focus:border-black focus:outline-none focus:ring-1 focus:ring-black",
  card: "rounded-xl border border-neutral-200 bg-white",
  empty: "rounded-xl border border-dashed border-neutral-300 px-6 py-14 text-center text-neutral-600",
};
