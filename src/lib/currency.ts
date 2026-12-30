"use client";

import { useCallback, useSyncExternalStore } from "react";
import { currencies, sample, type Currency } from "@/data/siteData";

/** The currency the visitor chose. Every price on the site, every form and every PDF link follows it, and it is remembered for the next visit. */
const KEY = "currency", FIRST: Currency = "USD";
const known = (x: string | null) => currencies.find((c) => c.code === x)?.code ?? FIRST;
let current: Currency | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((fn) => fn());

export function getCurrency(): Currency {
  if (typeof window === "undefined") return FIRST;
  if (!current) { try { current = known(localStorage.getItem(KEY)); } catch { current = FIRST; } }
  return current;
}
export function setCurrency(code: Currency) {
  current = code;
  try { localStorage.setItem(KEY, code); } catch {} // private windows may refuse; the choice then lasts for this page
  tell();
}
/** Chosen in another tab. */
const elsewhere = (e: StorageEvent) => { if (e.key === KEY) { current = known(e.newValue); tell(); } };
function subscribe(fn: () => void) {
  if (!listeners.size) window.addEventListener("storage", elsewhere);
  listeners.add(fn);
  return () => { listeners.delete(fn); if (!listeners.size) window.removeEventListener("storage", elsewhere); };
}
export const useCurrency = () => useSyncExternalStore(subscribe, getCurrency, () => FIRST);

/** Prints a made-up amount from the previews in the chosen currency. Not for our own prices: those are in `pricing`. */
export function useSample() {
  const code = useCurrency();
  return useCallback((n: number) => sample(n, code), [code]);
}
