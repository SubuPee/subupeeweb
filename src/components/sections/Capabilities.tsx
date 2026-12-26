import Link from "next/link";
import { capabilities } from "@/data/siteData";
import { Arrow } from "../ui";
import { capabilityArt } from "./CapabilityArt";

const KIND = ["web", "app", "api", "pay"];

export default function Capabilities() {
  return (
    <section id="services" className="caps dark">
      <div className="wrap">
        <div className="head">
          <p className="kicker">Beyond templates</p>
          <h2 className="title" data-split>Built to your spec. <span className="dim">By the same engineers.</span></h2>
        </div>
        <div className="caps-grid" data-grid>
          {capabilities.map((c, i) => (
            <Link key={c.title} href={c.href} className={`cap cap-${KIND[i]}`} data-card>
              <div className="cap-copy">
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <p className="cap-stack">{c.stack.join(", ")}</p>
              </div>
              <div className="cap-art" aria-hidden="true">{capabilityArt[i]}</div>
              <span className="cap-go" aria-hidden="true"><Arrow /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
