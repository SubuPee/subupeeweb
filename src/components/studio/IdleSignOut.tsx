"use client";

import { useEffect, useState, useTransition } from "react";
import { leave, stay } from "@/app/studio/actions";
import { IDLE_MINUTES } from "@/lib/studio/labels";

const LIMIT = IDLE_MINUTES * 60_000, WARN = 60_000, KEY = "studio-active";
const USED = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "studio-busy"];

/**
 * Signs out after IDLE_MINUTES without use. The server ends the session by itself too, so while someone is
 * typing this tells it once a minute that they are still here. All tabs share one clock.
 */
export default function IdleSignOut() {
  const [soon, setSoon] = useState(false), [, go] = useTransition();
  useEffect(() => {
    let mine = Date.now(), told = mine, warned = false, gone = false;
    const last = () => { try { return Math.max(mine, Number(localStorage.getItem(KEY)) || 0); } catch { return mine; } };
    const used = () => {
      const now = Date.now();
      // Waking a laptop with the mouse must not count as use when the time was already up.
      if (now - last() >= LIMIT) return check();
      if (now - mine < 1000 && !warned) return;
      mine = now;
      try { localStorage.setItem(KEY, String(now)); } catch {}
      if (warned) check();
    };
    function check() {
      if (gone) return;
      const now = Date.now(), at = last(), idle = now - at;
      if (idle >= LIMIT) {
        gone = true;
        go(async () => { try { await leave(false); } catch (e) { if (String((e as { digest?: string })?.digest).startsWith("NEXT_")) throw e; location.replace("/studio/sign-in"); } });
        return;
      }
      const late = idle >= LIMIT - WARN;
      // A quote or invoice that is being written saves itself now.
      if (late && !warned) dispatchEvent(new Event("studio-leaving"));
      if (late !== warned) setSoon((warned = late));
      if (at > told && now - told >= 60_000) { told = now; go(async () => { await stay(); }); }
    }
    try { localStorage.setItem(KEY, String(mine)); } catch {}
    const timer = setInterval(check, 1000);
    USED.forEach((e) => addEventListener(e, used, { passive: true }));
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); USED.forEach((e) => removeEventListener(e, used)); document.removeEventListener("visibilitychange", check); };
  }, []);
  return <div className="st-idle" role="status">{soon && <p><b>Signing you out in less than a minute.</b> Tap or press any key to stay.</p>}</div>;
}
