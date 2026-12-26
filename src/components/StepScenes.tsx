import type { CSSProperties } from "react";

/** Order in which a part appears, in tenths of a second (see .scene in pages.css). */
const at = (t: number) => ({ "--t": t }) as CSSProperties;

/** One small drawing per project step. Parts stay hidden until the step's card is reached, then build up in order. */
export const stepScenes = [
  // Discovery call: a question, an answer, and someone typing.
  <>
    <path className="pop" style={at(0)} d="M12 14h92a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H34l-14 12V54h-8A10 10 0 0 1 2 44V24a10 10 0 0 1 10-10z" />
    <path className="draw" style={at(3)} pathLength={1} d="M18 29h66M18 40h42" />
    <path className="pop fill" style={at(7)} d="M96 74h92a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-6v12l-14-12H96a10 10 0 0 1-10-10V84a10 10 0 0 1 10-10z" />
    {[122, 142, 162].map((x, i) => <circle key={x} className="typing" style={at(10 + i * 1.5)} cx={x} cy="94" r="4.5" />)}
  </>,
  // Scope & quote: the page fills with lines, then gets its tick.
  <>
    <path className="draw" style={at(0)} pathLength={1} d="M50 6h74l26 26v102H50zM124 6v26h26" />
    {[48, 64, 80].map((y, i) => <path key={y} className="draw" style={at(5 + i * 2)} pathLength={1} d={`M66 ${y}h${[66, 52, 60][i]}`} />)}
    <path className="draw" style={at(11)} pathLength={1} d="M66 108h28" />
    <circle className="pop fill" style={at(13)} cx="146" cy="108" r="22" />
    <path className="draw tick" style={at(16)} pathLength={1} d="M136 108l7 8 14-16" />
  </>,
  // Design: a wireframe is drawn, then a cursor drops colour into it.
  <>
    <rect className="draw" style={at(0)} pathLength={1} x="14" y="10" width="172" height="120" rx="10" />
    <path className="draw" style={at(4)} pathLength={1} d="M14 32h172" />
    <rect className="pop fill" style={at(12)} x="28" y="46" width="70" height="70" rx="8" />
    <rect className="draw" style={at(6)} pathLength={1} x="28" y="46" width="70" height="70" rx="8" />
    <path className="draw" style={at(8)} pathLength={1} d="M114 56h56M114 72h40" />
    <rect className="draw" style={at(10)} pathLength={1} x="114" y="92" width="46" height="22" rx="11" />
    <path className="cursor" style={at(8)} d="M84 90l22 8-9 5-5 9z" />
  </>,
  // Build & integrate: blocks plug into one centre.
  <>
    <path className="draw" style={at(4)} pathLength={1} d="M80 58L48 30" />
    <path className="draw" style={at(6)} pathLength={1} d="M120 58l32-28" />
    <path className="draw" style={at(8)} pathLength={1} d="M80 86l-32 26" />
    <path className="draw" style={at(10)} pathLength={1} d="M120 86l32 26" />
    <rect className="pop fill" style={at(0)} x="74" y="46" width="52" height="52" rx="12" />
    <path className="draw tick" style={at(3)} pathLength={1} d="M93 62l-9 10 9 10M107 62l9 10-9 10" />
    {[[14, 10], [152, 10], [14, 98], [152, 98]].map(([x, y], i) => <rect key={`${x}-${y}`} className="pop" style={at(7 + i * 2)} x={x} y={y} width="34" height="34" rx="9" />)}
  </>,
  // Launch & support: the rocket leaves the ground.
  <>
    <path className="draw" style={at(0)} pathLength={1} d="M20 130h160" />
    <g className="rocket" style={at(4)}>
      <path className="fill" d="M100 14c18 14 24 38 18 62H82c-6-24 0-48 18-62z" />
      <path d="M82 62L66 80l16 4M118 62l16 18-16 4" />
      <circle className="tick" cx="100" cy="46" r="7" />
    </g>
    <path className="draw" style={at(8)} pathLength={1} d="M92 122V92" />
    <path className="draw" style={at(9)} pathLength={1} d="M108 122V92" />
    <path className="draw" style={at(10)} pathLength={1} d="M100 128V98" />
    {[[36, 36], [160, 28], [150, 96], [46, 92]].map(([x, y], i) => <path key={x} className="pop" style={at(12 + i)} d={`M${x} ${y - 6}v12M${x - 6} ${y}h12`} />)}
  </>,
];
