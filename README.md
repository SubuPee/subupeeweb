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
- An invoice gets its number once and is then locked. To fix a mistake, cancel it and make a copy. If a client already has it, ask your accountant whether you need a credit note; the studio does not make those.
- Enquiries are deleted after the months in `retention` (`siteData.ts`), which the Privacy Policy also prints. Won ones, quotes and invoices stay. Emails in Gmail are not touched.
- If the database is down, forms still email you. If email is down, the studio marks the enquiry "Not emailed".

On your own computer, run `npm run studio:db` in one terminal, put the address it prints in `.env.local` as `DATABASE_URL`, then run `npm run dev`.

## Before launch

1. Set `GMAIL_APP_PASSWORD` for subupee@gmail.com. Every form then emails the details there and a thank-you to the visitor (designs in `src/lib/greeting.ts` and `src/lib/leadEmail.ts`). Set up `scripts/google-meet.gs` and `GOOGLE_MEET_SCRIPT_URL` + `GOOGLE_MEET_SCRIPT_SECRET` to give every booking its own Google Meet link, sent in a second email (`src/lib/meetingEmail.ts`). Without it, or `LEADS_WEBHOOK_URL`, production answers forms with an error. In development, leads are printed to the terminal.
2. Set `NEXT_PUBLIC_CALENDLY_URL`. Until then visitors propose a time, which arrives as a lead.
3. In `siteData.ts`, paste `liveDemoUrl` / `loomVideoUrl` for the templates, `dashboardDemos` and `appDemos`, and add case study screenshots.
4. Set `NEXT_PUBLIC_WHATSAPP_NUMBER`. The floating button stays hidden without it.
5. In `siteData.ts`, fill in `company.registration` (GSTIN), `config.profiles` (LinkedIn, GitHub, X, Clutch) and `phoneTest` (APK and TestFlight links). Until then the QR codes open the web preview.
6. Have a lawyer review the NDA wording in `scripts/generate-nda-pdf.ts` and the Privacy Policy and Terms in `src/data/legal.ts`. Update them when the site starts using a new service that handles visitors' data.

Prices per currency are fixed amounts in `siteData.ts`, not live conversions. Run `npm run generate:pdf` after changing USD prices or contact details.

Every form posts JSON with a `leadType`: `project`, `booking`, `access`, `blueprint_download` or `careers`. If delivery fails, a blueprint visitor still gets the PDF; the failure is in the server log.

The rate limit is kept in memory per server instance. On a host that runs many instances, back it with a shared store.
