import { trips } from "../data/content";
import { useSeen } from "../hooks/seen";
/** Drag error before and after giving each solver the documented trip location. Axis starts at zero. */
export function TripChart() {
  const max = 0.009, p = (v: number) => (v / max) * 100, [ref, seen] = useSeen<HTMLElement>();
  return (
    <figure className={"trip " + seen} ref={ref}>
      {trips.rows.map(r => (
        <div className="trip-row" key={r.name}>
          <div className="trip-head"><strong>{r.name}</strong><span>{r.change}</span></div>
          <div className="bar before" style={{ width: p(r.before) + "%" }}><i>Trip unknown</i><b>{(r.before * 1000).toFixed(2)}</b></div>
          <div className="bar after" style={{ width: p(r.after) + "%" }}><i>Trip given</i><b>{(r.after * 1000).toFixed(2)}</b></div>
          <small>{r.ci}</small>
        </div>
      ))}
      <figcaption>Drag error (RMSE, 10⁻³ C<sub>D</sub>), averaged by airfoil family. 455 observations, nine families.</figcaption>
    </figure>
  );
}
