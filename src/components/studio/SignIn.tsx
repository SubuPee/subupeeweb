"use client";

import { useActionState, useState } from "react";
import { checkCode, requestCode, type SignInState } from "@/app/studio/actions";

const start: SignInState = { step: "email" };
export default function SignIn() {
  const [again, setAgain] = useState(0);
  return <Steps key={again} restart={() => setAgain(again + 1)} />;
}
function Steps({ restart }: { restart: () => void }) {
  const [ask, askAction, asking] = useActionState(requestCode, start);
  const [check, checkAction, checking] = useActionState(checkCode, start);
  if (ask.step === "email") {
    return (
      <form action={askAction}>
        <h1 className="st-title">Studio</h1>
        <p className="dim">For the Subupee team. We send a code to your email, so there is no password.</p>
        <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" autoFocus defaultValue={ask.email} /></label>
        <button className="st-btn is-main" disabled={asking}>{asking ? "One moment…" : "Send me a code"}</button>
        <p className="field-error" role="alert">{ask.error}</p>
      </form>
    );
  }
  return (
    <form action={checkAction}>
      <h1 className="st-title">Check your email</h1>
      <p className="dim">If {ask.email} may sign in, an 8-digit code is on its way. It works for 10 minutes. Not there? Look in spam.</p>
      <label className="field"><span>Code</span><input name="code" className="st-code" inputMode="numeric" autoComplete="one-time-code" required maxLength={12} placeholder="0000 0000" autoFocus /></label>
      <div className="st-actions"><button className="st-btn is-main" disabled={checking}>{checking ? "Checking…" : "Sign in"}</button><button type="button" className="st-link" onClick={restart}>Start again</button></div>
      <p className="field-error" role="alert">{check.error}</p>
    </form>
  );
}
