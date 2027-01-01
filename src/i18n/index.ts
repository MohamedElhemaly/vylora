import ar from "./ar.json";
import en from "./en.json";
import type { Locale } from "@/lib/constants";

export type Dictionary = typeof ar;

const dictionaries: Record<Locale, Dictionary> = { ar, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] || ar;
}
