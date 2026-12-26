import type { Metadata } from "next";
import SettingsForm from "@/components/studio/SettingsForm";
import { requireUser } from "@/lib/studio/auth";
import { getSettings, nextInvoice } from "@/lib/studio/settings";

export const metadata: Metadata = { title: "Settings" };
export const instant = false;

export default async function Page() {
  await requireUser();
  const [settings, next] = await Promise.all([getSettings(), nextInvoice()]);
  return <><div className="st-head"><h1 className="st-title">Settings</h1></div><SettingsForm saved={settings} next={next.next} year={next.year} /></>;
}
