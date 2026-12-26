import DotField from "../DotField";
import { guarantees } from "@/data/siteData";

export default function TeamTrust() {
  return (
    <section id="working-with-us" className="section wrap">
      <div className="head">
        <p className="kicker">Working with us</p>
        <h2 className="title" data-split>Talk to engineers. <span className="dim">No one in between.</span></h2>
        <p className="head-text dim" data-reveal>The people who scope your product also build it and support it.</p>
      </div>
      <div className="guar dark">
        <div className="guar-side">
          <h3 data-split>The studio <span className="dim">guarantee.</span></h3>
          <DotField shape="mark" className="guar-mark" mode="fluid" live fit="contain" step={7} radius={2.1} introDelay={0.1} />
        </div>
        <ol className="guar-list">
          {guarantees.map((g, i) => (
            <li key={g.title} className="guar-row" data-card>
              <span className="guar-num">{String(i + 1).padStart(2, "0")}</span>
              <div><b>{g.title}</b><p>{g.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
