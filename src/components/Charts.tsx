import { closure, intervals } from "../data/content";
import { useSeen } from "../hooks/seen";
import { RocketDrawing } from "./RocketDrawing";
import { TripChart } from "./TripChart";

const Bar = ({ label, v, max, on }: { label: string; v: number; max: number; on?: boolean }) =>
  <div className={"bar " + (on ? "after" : "before")} style={{ width: (v / max) * 100 + "%" }}><i>{label}</i><b>{v.toFixed(2)}</b></div>;

function Intervals() {
  const [ref, seen] = useSeen<HTMLElement>();
  return <figure className={"trip " + seen} ref={ref}>{intervals.map(([n, a, b, c]) => <div className="trip-row" key={n}><div className="trip-head"><strong>{n}</strong><span>{c}</span></div><Bar label="Scaled by drag" v={a} max={36} /><Bar label="Scaled by transition" v={b} max={36} on /></div>)}
    <figcaption>Mean width of 90% prediction intervals, in 10⁻³ C<sub>D</sub>. Narrower is better.</figcaption></figure>;
}
function Closure() {
  return <figure className="closure"><table><thead><tr><th scope="col">Method</th><th scope="col">Drag error</th><th scope="col">Improved, of 77</th></tr></thead>
    <tbody>{closure.map(([n, e, w]) => <tr key={n} className={n.startsWith("Guarded") ? "mine" : ""}><th scope="row">{n}</th><td>{e.toFixed(2)}</td><td>{w === null ? "Baseline" : <span><b>{w}</b><i style={{ width: (w / 77) * 100 + "%" }} /></span>}</td></tr>)}</tbody></table>
    <figcaption>Drag error is RMSE in 10⁻³ C<sub>D</sub>, averaged by group, over 1,329 observations.</figcaption></figure>;
}
export function Fig({ id }: { id: "rocket" | "trips" | "intervals" | "closure" }) {
  return id === "rocket" ? <RocketDrawing /> : id === "trips" ? <TripChart /> : id === "intervals" ? <Intervals /> : <Closure />;
}
