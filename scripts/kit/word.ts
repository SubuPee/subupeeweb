/** Letterhead and proposal, editable in Word. Run: npm run generate:kit */
import { writeFileSync } from "node:fs";
import { AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, HeightRule, ImageRun, LevelFormat, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TabStopType, TextRun, VerticalAlign, WidthType } from "docx";
import { steps } from "../../src/data/siteData";
import { address, BLUE, details, DIR, email, host, INK, legalName, LOGO, logoSvg, OFFICE_FONT, payments, png, run } from "./shared";

const blue = "0022FF", dim = "5C5C5C", line = "DEDEDE", WIDE = 9500, MARGIN = 1203; // A4 is 11906 wide
/** Text with every [blank] tinted, so none is missed. */
const runs = (value: string, o: object = {}) => value.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => new TextRun({ text: t, ...o, ...(t.startsWith("[") ? { shading: { type: ShadingType.CLEAR, fill: "E6E9FF", color: "auto" } } : {}) }));
const para = (value: string, o: { size?: number; color?: string; bold?: boolean; after?: number; before?: number; keepNext?: boolean } = {}) =>
  new Paragraph({ children: runs(value, { size: o.size, color: o.color, bold: o.bold }), spacing: { after: o.after ?? 140, before: o.before ?? 0 }, keepNext: o.keepNext });
const h = (value: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(value)] });
const item = (value: string) => new Paragraph({ numbering: { reference: "points", level: 0 }, children: runs(value), spacing: { after: 80 } });

const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, hair = { style: BorderStyle.SINGLE, size: 6, color: line };
function table(widths: number[], head: string[], rows: string[][], rightLast = false, signing = false) {
  const cell = (value: string, i: number, bold: boolean, color?: string, size?: number) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.TOP, margins: { top: 110, bottom: 110, left: i ? 120 : 0, right: 120 }, borders: { top: none, left: none, right: none, bottom: hair },
    children: [new Paragraph({ children: runs(value, { bold, color, size }), keepNext: signing, alignment: rightLast && i === widths.length - 1 ? AlignmentType.RIGHT : AlignmentType.LEFT, spacing: { after: 0 } })],
  });
  return new Table({
    width: { size: WIDE, type: WidthType.DXA }, columnWidths: widths, borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
    rows: [new TableRow({ tableHeader: true, cantSplit: true, children: head.map((t, i) => cell(t, i, true, blue, 18)) }), ...rows.map((r) => new TableRow({ cantSplit: true, height: signing && !r[1] ? { value: 760, rule: HeightRule.ATLEAST } : undefined, children: r.map((t, i) => cell(t, i, i === 0)) }))],
  });
}

async function build() {
  const logo = await png(logoSvg(BLUE, INK), 1200);
  const picture = (height: number) => new ImageRun({ type: "png", data: logo, transformation: { width: Math.round((LOGO.w * height) / 35), height }, altText: { name: "Logo", title: "Subupee", description: "Subupee logo" } });
  const base = {
    creator: legalName,
    styles: {
      default: {
        document: { run: { font: OFFICE_FONT, size: 22, color: "111111" }, paragraph: { spacing: { line: 290 } } },
        title: { run: { font: OFFICE_FONT, size: 84, bold: true, color: "0A0A0A", characterSpacing: -40 }, paragraph: { spacing: { before: 0, after: 200, line: 240 } } },
        heading1: { run: { font: OFFICE_FONT, size: 34, bold: true, color: "0A0A0A", characterSpacing: -10 }, paragraph: { spacing: { before: 420, after: 140 }, keepNext: true } },
      },
    },
    numbering: { config: [{ reference: "points", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } }, run: { color: blue } } }] }] },
  };
  const page = { size: { width: 11906, height: 16838 }, margin: { top: 1900, bottom: 1500, left: MARGIN, right: MARGIN, header: 850, footer: 620 } };
  const right = [{ type: TabStopType.RIGHT, position: WIDE }];
  const small = { size: 17, color: dim };
  const header = () => new Header({ children: [new Paragraph({ tabStops: right, children: [picture(24), new TextRun({ text: `\t${host}  |  ${email}`, ...small })] })] });
  const foot = (end: TextRun[]) => new Footer({ children: [new Paragraph({ tabStops: right, border: { top: { ...hair, space: 8 } }, children: [new TextRun({ text: `${legalName}, ${address}`, ...small }), new TextRun({ text: "\t", ...small }), ...end] })] });

  const letter = new Document({ ...base, title: "Subupee letterhead", sections: [{
    properties: { page }, headers: { default: header() }, footers: { default: foot([new TextRun({ text: "GSTIN: ", ...small }), ...runs(details.gstin, small)]) },
    children: [
      para("[Date]", { after: 360 }), para("[Recipient name]", { after: 0 }), para("[Company]", { after: 0 }), para("[Address]", { after: 360 }),
      para("Dear [Recipient name],", { after: 200 }), para("[Write your letter here.]", { after: 360 }), para("Kind regards,", { after: 760 }),
      para(details.name, { bold: true, after: 0 }), para(details.title, { color: dim, after: 0 }), para(legalName, { color: dim }),
    ],
  }] });

  const box = (children: Paragraph[], fill: string) => new Table({ width: { size: WIDE, type: WidthType.DXA }, columnWidths: [WIDE], borders: { top: none, bottom: none, left: none, right: none }, rows: [new TableRow({ children: [new TableCell({ width: { size: WIDE, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill, color: "auto" }, margins: { top: 200, bottom: 160, left: 260, right: 260 }, children })] })] });
  const third = [3500, 3000, 3000];
  const proposal = new Document({ ...base, title: "Project proposal", sections: [
    { properties: { page: { ...page, margin: { ...page.margin, top: 1100 } } }, children: [
      new Paragraph({ children: [picture(34)], spacing: { after: 4300 } }),
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("Project proposal")] }),
      para("[Project name]", { size: 36, bold: true, after: 100 }), para("For [Client company]", { size: 28, color: dim, after: 2600 }),
      table(third, ["Prepared by", "Date", "Valid until"], [[`${details.name}, ${details.title}`, "[Date]", "[Date, for example 30 days later]"]]),
      para(`${legalName}  |  ${email}  |  ${details.phone}`, { color: dim, size: 20, before: 240 }),
    ] },
    { properties: { page }, headers: { default: header() }, footers: { default: foot([new TextRun({ children: ["Page ", PageNumber.CURRENT], ...small })]) }, children: [
      box([para("Before you send this: delete this box", { bold: true, after: 80 }), para("Fill in every tinted [blank]. Delete rows you do not need. Ask a lawyer to check section 8 before you use it for the first time.", { after: 40 })], "E6E9FF"),
      h("1. What you need"),
      para("[Client company] wants to [main goal, in one sentence]. Today, [the problem, in the client\u2019s own words]."),
      para("This project is a success when [a result both sides can check]."),
      h("2. What we will build"),
      table([3200, 6300], ["Part", "What is included"], [["[Web store]", "[Pages, features and who uses them]"], ["[Admin dashboard]", "[What your team can manage]"], ["[Mobile apps]", "[Android, iOS or both, and their main screens]"], ["[Integrations]", "[Payment gateway, delivery company and other systems]"]]),
      h("3. What is not included"),
      para("These are not part of this price. We can quote for them separately.", { keepNext: true }),
      item("[For example: product photos, writing or translation]"), item("[For example: moving old order history]"), item("Hosting, domain, app store and payment gateway fees, which you pay directly."),
      h("4. How we will work"),
      table([2700, 4900, 1900], ["Step", "What happens", "When"], steps.slice(2).map((s) => [s.title, s.text, "[Dates]"])),
      para("The dates start once we have your first payment and the items in section 7. They pause while we wait for you or another company.", { before: 180, color: dim, size: 20 }),
      h("5. Price"),
      table([6700, 2800], ["Item", "Amount"], [["[Web store and admin dashboard]", "[Amount]"], ["[Mobile apps]", "[Amount]"], ["[Integrations]", "[Amount]"], ["Taxes, if they apply", "[Amount or \u201cNone\u201d]"], ["Total", "[Currency and total]"]], true),
      h("6. Payments"),
      table([1500, 3000, 2700, 2300], ["Share", "When", "What it covers", "Amount"], payments.map(([a, b], i) => [a, b, ["Starting the work", "A version you can try", "Handing it all over"][i], "[Amount]"]), true),
      para("Each invoice is due within [number] days.", { before: 180 }),
      h("7. What we need from you"),
      item("One person who can answer questions and approve work."), item("Your logo, brand colours, texts and pictures."), item("Product data: names, prices, photos and stock."), item("Accounts for hosting, payments and app stores, opened in your company\u2019s name."),
      h("8. Terms"),
      ...([
        ["Changes.", "Work outside section 2 needs a written quote that you approve first."],
        ["Approval.", "You have [number] working days to check each delivery. We fix anything that does not match section 2."],
        ["Ownership.", "Code and designs made only for you become yours once they are paid for in full. If we use our ready-made store base, you get its source code and a permanent right to use, change and host it for your business. The base itself stays ours. Open-source and other third-party parts keep their own licences."],
        ["Support.", "After launch we fix faults in our work for [number] days at no extra cost."],
        ["App stores.", "We prepare and submit your apps. Apple and Google make the final decision."],
        ["Confidentiality.", "Both sides keep private information private. A signed NDA, if there is one, also applies."],
        ["Stopping early.", "Either side can end the project with [number] days\u2019 written notice. You pay for the work done until then, and we hand over what you have paid for."],
        ["Liability.", "[To be written by your lawyer.]"],
        ["Law.", "This agreement follows the laws of [place], and its courts decide any dispute."],
      ] as const).map(([a, b]) => new Paragraph({ children: [new TextRun({ text: `${a} `, bold: true }), ...runs(b)], spacing: { after: 130 } })),
      h("9. Agreement"),
      para("By signing, both sides agree to this proposal.", { keepNext: true }),
      table([1700, 3900, 3900], ["", legalName, "[Client company]"], [["Name", details.name, "[Name]"], ["Job title", details.title, "[Job title]"], ["Signature", "", ""], ["Date", "", ""]], false, true),
    ] },
  ] });
  await Promise.all(([["Subupee-Letterhead.docx", letter], ["Subupee-Proposal-Template.docx", proposal]] as const).map(async ([name, d]) => { writeFileSync(`${DIR}/${name}`, await Packer.toBuffer(d)); console.log(`${DIR}/${name}`); }));
}
run(build());
