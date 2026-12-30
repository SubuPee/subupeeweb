# Subupee Infotech website

Next.js (App Router), React and TypeScript, with GSAP and Lenis for motion.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run studio:db            # test database for /studio on this computer
npm run generate:pdf         # rebuild the blueprint PDF in public/
npm run generate:nda         # rebuild the mutual NDA in public/
npm run generate:kit         # logos, brand guide, cards, letterhead, signature, profile, deck and proposal in company-kit/ (not in Git)
npm run generate:video       # rebuild the 30-second promo in company-kit/video (about a minute, needs Google Chrome)
```

## Where things live

| Path | What it is |
|---|---|
| `src/data/siteData.ts` | Contact and company details, links, prices in five currencies, QR links, templates, case studies, FAQ |
| `src/data/previews.ts` | Sample figures inside the interactive previews |
| `src/components/sections/` | One file per home page section |
| `src/app/api/leads/route.ts` | Receives every form: validation, honeypot, rate limit |
| `src/lib/deliverLead.ts` | Emails each lead to the studio, thanks the visitor, optional webhook |
| `src/app/studio/`, `src/lib/studio/` | The private studio: enquiries, quotes, invoices, settings |
| `src/lib/studio/gst.ts` | All GST arithmetic, shared by the editor, the server and the PDF |
| `scripts/` | Writes the blueprint and NDA PDFs. Stops with an error if any text would overflow |
| `src/app/subupee-capability-summary.pdf/` | The PDF, generated from `siteData.ts` at build time |

## Studio

`/studio` is private and in no menu. You sign in with a code sent by email, so `GMAIL_APP_PASSWORD` must work.

1. In the Vercel project, open **Storage**, create a **Neon** database (region close to you, such as Singapore) and connect it to the project. That adds `DATABASE_URL`. If Vercel asks for a prefix, leave it empty.
2. `vercel.json` runs the server in Singapore (`sin1`), next to the database. Change both together.
   Deploy again. The tables are made on the first visit.
3. Open `/studio`, sign in, and fill in **Settings** first: GSTIN, address, SAC code, bank details, and a LUT number if you use one.
4. Have your accountant check one sample of each: same state, another state, and a client abroad.

- Only addresses in `STUDIO_EMAILS` get a code. Without it, only `LEADS_TO_EMAIL`. Removing one ends its sessions once the change is deployed.
- The studio signs you out after 6 minutes without use (`IDLE_MINUTES` in `src/lib/studio/labels.ts`), and when the browser closes. A minute before, it warns you and saves an open draft.
- An enquiry can be deleted from the list or from its own page. That does not cancel a booked call in the calendar.
- An invoice gets its number once and is then locked. To fix a mistake, cancel it and make a copy. If a client already has it, ask your accountant whether you need a credit note; the studio does not make those.
- Enquiries are deleted after the months in `retention` (`siteData.ts`), which the Privacy Policy also prints. Won ones, quotes and invoices stay. Emails in Gmail are not touched.
- A numbered quote or invoice has an "Email to client" box: it sends the PDF, after asking once more, and remembers the last time.
- If the database is down, forms still email you. If email is down, the studio marks the enquiry "Not emailed".

On your own computer, run `npm run studio:db` in one terminal, put the address it prints in `.env.local` as `DATABASE_URL`, then run `npm run dev`.

## Client portal

`/portal` is where clients follow their project. It is switched off, and shows "page not found", until `PORTAL_ENABLED=true` is set in Vercel and the site is deployed again. The same switch shows the portal parts of the Privacy Policy and Terms, so change the date in `src/data/legal.ts` that day. First have a lawyer read them, and move to a Vercel plan that allows business use.

- You run it from **Projects** in the studio: steps, updates, people, and which quotes and invoices are shared.
- A person can sign in as soon as you add their email, and loses access as soon as you remove it. No email goes to a client unless you choose it. With the portal off, updates still go out by email, without a link.
- Clients have their own tables and cookies (`portal_`), apart from the studio's. Every page, action and PDF goes through `access()` in `src/lib/portal/projects.ts`. Keep it that way.
- Files are in a private Vercel Blob store and have no public address. The browser sends a file with a signed link for that one file; the server then checks its size and how it really begins, and only then shows it. Downloads go through our own route and the same `access()` check. Allowed types and limits: `src/lib/studio/fileTypes.ts`. To try it here: `npm run studio:files`.
- Files are not scanned for viruses.
- A closed project is deleted after 12 months (`retention.projects` in `siteData.ts`). Quotes and invoices stay.
- We get an email when a client writes, at most one every 10 minutes until the project is opened in the studio. Approvals and change requests always send one.

## Before launch

1. Emails go out through the Google script when `GOOGLE_MEET_SCRIPT_URL` and `GOOGLE_MEET_SCRIPT_SECRET` are set; `GMAIL_APP_PASSWORD` for subupee@gmail.com is the backup way. Every form then emails the details there and a thank-you to the visitor (designs in `src/lib/greeting.ts` and `src/lib/leadEmail.ts`). Set up `scripts/google-meet.gs` and `GOOGLE_MEET_SCRIPT_URL` + `GOOGLE_MEET_SCRIPT_SECRET` to give every booking its own Google Meet link, sent in a second email (`src/lib/meetingEmail.ts`). Without it, or `LEADS_WEBHOOK_URL`, production answers forms with an error. In development, leads are printed to the terminal.
2. Set `NEXT_PUBLIC_CALENDLY_URL`. Until then visitors propose a time, which arrives as a lead.
3. In `siteData.ts`, paste `liveDemoUrl` / `loomVideoUrl` for the templates, `dashboardDemos` and `appDemos`, and add case study screenshots.
4. Set `NEXT_PUBLIC_WHATSAPP_NUMBER`. The floating button stays hidden without it.
5. In `siteData.ts`, fill in `company.registration` (GSTIN), `config.profiles` (LinkedIn, GitHub, X, Clutch) and `phoneTest` (APK and TestFlight links). Until then the QR codes open the web preview.
6. Have a lawyer review the NDA wording in `scripts/generate-nda-pdf.ts` and the Privacy Policy and Terms in `src/data/legal.ts`. Update them when the site starts using a new service that handles visitors' data.

Prices per currency are fixed amounts in `siteData.ts`, not live conversions. Run `npm run generate:pdf` after changing USD prices or contact details.

Every form posts JSON with a `leadType`: `project`, `booking`, `access`, `blueprint_download` or `careers`. If delivery fails, a blueprint visitor still gets the PDF; the failure is in the server log.

The rate limit is kept in memory per server instance. On a host that runs many instances, back it with a shared store.
