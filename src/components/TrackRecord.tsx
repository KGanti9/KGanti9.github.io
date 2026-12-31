import { useState } from "react";
import { milestones as all } from "../data/content";
import { useSeen } from "../hooks/seen";

/** A staircase with one step per milestone. Hover, tap or focus a step to read it. */
export function TrackRecord() {
  const [at, setAt] = useState(all.length - 1), [ref, seen] = useSeen<HTMLElement>(), cur = all[at];
  return (
    <section className="wrap record" ref={ref} aria-labelledby="record-h">
      <div className="record-head"><h2 id="record-h">Track record</h2><p className="fine">Each step is one milestone. Hover or tap one.</p></div>
      <div className="record-now"><p className="meta">{cur.when}</p><p className="record-what">{cur.what}</p></div>
      <div className={"stairs " + seen}>
        {all.map((m, i) => (
          <button key={m.what} aria-label={`${m.when}: ${m.what}`} aria-pressed={i === at} onClick={() => setAt(i)} onFocus={() => setAt(i)} onPointerEnter={() => setAt(i)}>
            <i style={{ height: ((i + 1) / all.length) * 100 + "%" }}><b /></i>
            {all[i - 1]?.year !== m.year && <span>{m.year}</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
