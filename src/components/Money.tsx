"use client";

import { currencies, inCurrency, type Currency } from "@/data/siteData";
import { setCurrency, useCurrency, useSample } from "@/lib/currency";

/** A made-up amount from a preview, in the chosen currency. */
export const Money = ({ n }: { n: number }) => <>{useSample()(n)}</>;

/** Text with {n} in it, such as "{15000}+ extra", with each figure in the chosen currency. */
export const InCurrency = ({ text }: { text: string }) => <>{inCurrency(text, useCurrency())}</>;

/** The small currency menu in the header, on every page. */
export function CurrencySelect({ className = "" }: { className?: string }) {
  const code = useCurrency();
  return (
    <select className={`control cur-select ${className}`} aria-label="Currency" value={code} onChange={(e) => setCurrency(e.target.value as Currency)}>
      {currencies.map((c) => <option key={c.code} value={c.code}>{c.tab}</option>)}
    </select>
  );
}
