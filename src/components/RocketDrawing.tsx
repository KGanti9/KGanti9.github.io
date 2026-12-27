import { rocket as r } from "../data/content";

/** To-scale side view. All geometry comes from content.ts. */
export function RocketDrawing() {
  const k = 810 / r.length, x = (i: number) => 40 + i * k, c = 120, h = r.diameter * k / 2, end = x(r.length);
  const n = r.noseEnd, f = r.fin, b = r.bulge;
  const nose = `M${x(0)} ${c} C${x(n * .32)} ${c - h * .5} ${x(n * .63)} ${c - h} ${x(n)} ${c - h}`;
  const fin = (s: number) => `M${x(f.root)} ${c + s * h} L${x(f.tipFore)} ${c + s * f.span * k} L${x(f.tipAft)} ${c + s * f.span * k} L${end} ${c + s * h}`;
  const bulge = (s: number) => `M${x(b.start)} ${c + s * h} Q${x(b.start + 1)} ${c + s * b.height * k} ${x(b.flatStart)} ${c + s * b.height * k} L${x(b.flatEnd)} ${c + s * b.height * k} Q${x(b.end - .8)} ${c + s * b.height * k} ${x(b.end)} ${c + s * h}`;
  const Mark = ({ at, name, val, up }: { at: number; name: string; val: string; up: boolean }) => {
    const y = up ? 34 : 206;
    return <g className={name === "CG" ? "cg" : "cp"}>
      <line x1={x(at)} x2={x(at)} y1={up ? 44 : c + 9} y2={up ? c - 9 : 194} />
      <circle cx={x(at)} cy={c} r="7" />
      <text x={x(at) + (name === "CG" ? 7 : -7)} y={y + (up ? 0 : 6)} textAnchor={name === "CG" ? "end" : "start"}>{name} {val} in</text>
    </g>;
  };
  return (
    <svg className="rocket" viewBox="0 0 890 272" role="img" aria-label={`Side view of the rocket, ${r.length} inches long and ${r.diameter} inches in diameter. Center of gravity at ${r.cg} inches from the nose, center of pressure at ${r.cp} inches.`}>
      <path className="hull" d={`${nose} L${end} ${c - h} L${end} ${c + h} L${x(r.noseEnd)} ${c + h} C${x(n * .63)} ${c + h} ${x(n * .32)} ${c + h * .5} ${x(0)} ${c}Z`} />
      {[-1, 1].map(s => <g key={s}><path className="hull" d={fin(s)} /><path className="hull" d={bulge(s)} /></g>)}
      {[n, ...r.joints].map(j => <line className="joint" key={j} x1={x(j)} x2={x(j)} y1={c - h} y2={c + h} />)}
      <rect className="motor" x={x(r.motorStart)} y={c - h * .54} width={end - x(r.motorStart)} height={h * 1.08} />
      <line className="axis" x1="16" x2="874" y1={c} y2={c} />
      <Mark at={r.cg} name="CG" val={r.cg.toFixed(1)} up /><Mark at={r.cp} name="CP" val={r.cp.toFixed(1)} up />
      <g className="dim">
        <line x1={x(0)} x2={end} y1="222" y2="222" />
        <line x1={x(0)} x2={x(0)} y1="132" y2="230" /><line x1={end} x2={end} y1="180" y2="230" />
        <text x={x(r.length / 2)} y="257" textAnchor="middle">{r.length} in long, {r.diameter} in diameter</text>
      </g>
    </svg>
  );
}
