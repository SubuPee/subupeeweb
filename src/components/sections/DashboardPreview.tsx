"use client";

import { useState } from "react";
import { consoles } from "@/data/previews";
import { dashboardDemos } from "@/data/siteData";
import DemoActions from "../DemoActions";
import DashboardScreen from "./DashboardScreens";

export default function DashboardPreview() {
  const [i, setI] = useState(0);
  const c = consoles[i];
  return (
    <div className="dash">
      <div className="dash-side">
        <div className="dash-list" role="group" aria-label="Choose a dashboard">
          {consoles.map((x, n) => (
            <button key={x.id} type="button" aria-pressed={n === i} onClick={() => setI(n)}><span>{String(n + 1).padStart(2, "0")}</span>{" "}<b>{x.name}</b></button>
          ))}
        </div>
        <div className="dash-about" key={c.id}>
          <p>{c.text}</p>
          <DemoActions demo={dashboardDemos[c.id]} name={c.name} label="Request Sandbox Login" prefill={{ path: "suite", modules: ["web", "admin", "payments"], request: `Sandbox login for the ${c.name}` }} />
        </div>
      </div>
      <DashboardScreen key={c.id} c={c} />
    </div>
  );
}
