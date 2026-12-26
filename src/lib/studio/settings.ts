import "server-only";
import { company, config, site } from "@/data/siteData";
import { requireUser } from "./auth";
import { query, tx } from "./db";
import { docNumber, financialYear, today, type Settings } from "./gst";

const defaults: Settings = {
  name: site.legalName, address: `${company.area}, ${company.city}, ${company.region}, ${company.country}`, email: config.email, phone: "", gstin: "", state: "29", lut: "", sac: "", gst: 18, bank: "",
  quoteTerms: "40% at kickoff, 30% when you can try it on a private link, 30% at handover.\nHosting, app store fees, payment gateway fees and other third-party services are extra unless listed above.",
  invoiceTerms: "", dueDays: 7, validDays: 15,
};

export async function getSettings(): Promise<Settings> {
  await requireUser();
  const [row] = await query<{ data: Partial<Settings> }>("select data from studio_settings where id = 1");
  return { ...defaults, ...row?.data };
}
export async function saveSettings(data: Settings) {
  await requireUser();
  await query("insert into studio_settings (id, data) values (1, $1) on conflict (id) do update set data = $1", [data]);
}

/** The number the next invoice gets this financial year. */
export async function nextInvoice() {
  await requireUser();
  const year = financialYear(today());
  const [row] = await query<{ last: number }>("select last from counters where kind = 'invoice' and year = $1", [year]);
  const next = (row?.last ?? 0) + 1;
  return { next, year, shown: docNumber("invoice", year, next) };
}
/** Only forwards, so a number can never be used twice. False when it is too low. */
export async function skipToInvoice(next: number): Promise<boolean> {
  await requireUser();
  return tx(async (c) => {
    const { rowCount } = await c.query("insert into counters (kind, year, last) values ('invoice', $1, $2) on conflict (kind, year) do update set last = $2 where counters.last <= $2", [financialYear(today()), next - 1]);
    return Boolean(rowCount);
  });
}
