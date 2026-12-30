"use client";

import { inCurrency } from "@/data/siteData";
import { useCurrency, useSample } from "@/lib/currency";

/** A made-up amount from a preview, in the chosen currency. */
export const Money = ({ n }: { n: number }) => <>{useSample()(n)}</>;

/** Text with {n} in it, such as "{15000}+ extra", with each figure in the chosen currency. */
export const InCurrency = ({ text }: { text: string }) => <>{inCurrency(text, useCurrency())}</>;
