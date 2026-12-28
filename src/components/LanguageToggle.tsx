"use client";

import { useLanguage } from "@/lib/language-context";
import { FiGlobe } from "react-icons/fi";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => setLanguage(language === "sr" ? "en" : "sr")}
      className="inline-flex h-11 min-w-11 items-center justify-center rounded-full text-black/75 transition hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-current dark:text-white/85 dark:hover:bg-white/15 dark:hover:text-white gap-2 px-3 text-sm font-medium"
      aria-label={language === "sr" ? "Switch to English" : "Prebaci na srpski"}
      title={language === "sr" ? "English" : "Srpski"}
    >
      <FiGlobe className="h-5 w-5" aria-hidden />
      <span>{language === "sr" ? "SR" : "EN"}</span>
    </button>
  );
}
