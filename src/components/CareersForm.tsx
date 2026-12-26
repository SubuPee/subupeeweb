"use client";

import { useState, type FormEvent } from "react";
import { careers, retention } from "@/data/siteData";
import { sendLead } from "@/lib/actions";
import { Field, Honeypot, PrivacyLink, SubmitButton, type FieldErrors } from "./LeadFields";
import { Mark } from "./ui";

/** The badge fills in as the person types. */
export default function CareersForm() {
  const [name, setName] = useState("");
  const [role, setRole] = useState(careers.roles[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "");
    setBusy(true); setError(""); setFields({});
    const res = await sendLead({ leadType: "careers", name, email: get("email"), role, link: get("link"), notes: get("notes"), trap: get("trap") });
    setBusy(false);
    if (res.ok) setDone(true);
    else { setError(res.error); setFields(res.fields ?? {}); }
  }

  const shown = name.trim() || "Your name";
  return (
    <div className="car-grid" id="say-hello">
      <div className="car-badge" aria-hidden="true">
        <Mark />
        <p><b className={shown.length > 18 ? "is-long" : ""}>{shown}</b><br />{role}</p>
      </div>
      {done ? (
        <div className="car-form car-done" role="status"><h2>Thank you. <span className="dim">We have it.</span></h2><p>We will write to you if a role fits. You will also get a short email from us now.</p></div>
      ) : (
        <form className="car-form" onSubmit={submit}>
          <h2>Tell us about you.</h2>
          <div className="form-row">
            <Field label="Name" name="name" required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={fields.name} />
            <Field label="Email" name="email" type="email" required autoComplete="email" error={fields.email} />
          </div>
          <label className="field"><span>What you do</span><select name="role" value={role} onChange={(e) => setRole(e.target.value)}>{careers.roles.map((r) => <option key={r}>{r}</option>)}</select></label>
          <Field label="Link to your work" name="link" inputMode="url" maxLength={300} placeholder="Portfolio, GitHub or LinkedIn" autoComplete="url" error={fields.link} />
          <label className="field"><span>A few words about your work<small> (optional)</small></span><textarea name="notes" rows={4} maxLength={4000} /></label>
          <Honeypot />
          <SubmitButton busy={busy}>Send</SubmitButton>
          <p className="form-note dim" role="status">{error ? <span className="field-error">{error}</span> : <>For people aged 18 or over. We use this only to consider you for work, and delete it after {retention.careers} months at most. See our <PrivacyLink />.</>}</p>
        </form>
      )}
    </div>
  );
}
