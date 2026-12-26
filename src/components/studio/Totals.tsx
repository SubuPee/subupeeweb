import { amount, quantity, secondHalf, type DocData, type Totals as T } from "@/lib/studio/gst";

export default function Totals({ t, data, home }: { t: T; data: Pick<DocData, "currency" | "discount">; home: string }) {
  const c = data.currency, rows: [string, number][] = [["Taxable value", t.taxable]];
  if (t.discount) rows.unshift(["Before discount", t.gross], [`Discount, ${quantity(data.discount)}%`, -t.discount]);
  if (t.mode === "split") rows.push(["CGST", t.cgst], [secondHalf(home), t.sgst]);
  else rows.push([t.mode === "lut" ? "IGST, under LUT" : "IGST", t.igst]);
  return <dl className="st-totals">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{amount(v, c)}</dd></div>)}<div className="is-total"><dt>Total</dt><dd>{amount(t.total, c)}</dd></div></dl>;
}
