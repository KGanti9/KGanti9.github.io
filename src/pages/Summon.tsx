import { useCallback, useEffect, useRef, useState } from "react";
import { person, summon } from "../data/content";
import { draftLink, KEY, sendMail } from "../mail";

const Q = summon.questions, N = Q.length;
const valid = (k: string, v: string) => k === "email" ? /^\S+@\S+\.\S+$/.test(v) : k === "long" ? v.length >= 10 : !!v;

/** One question at a time. Step 0 is the opening, 1 to N are questions, N + 1 is the review, N + 2 is done. */
export function Summon() {
  const [step, setStep] = useState(0), [a, setA] = useState<Record<string, string>>({}), [err, setErr] = useState(""), [state, setState] = useState<"idle" | "sending" | "failed" | "drafted">("idle"), [back, setBack] = useState(false);
  const box = useRef<HTMLDivElement>(null), trap = useRef<HTMLInputElement>(null), moved = useRef(false), timer = useRef(0);
  const q = Q[step - 1], val = q ? a[q.key] ?? "" : "";

  const go = useCallback((to: number) => { clearTimeout(timer.current); moved.current = true; setErr(""); setBack(b => (to < step ? true : to > step ? false : b)); setStep(to); }, [step]);
  const next = useCallback((v = val) => {
    if (q && !valid(q.kind, v.trim())) { setErr(q.error); box.current?.querySelector<HTMLElement>("input,textarea")?.focus(); return; }
    go(step + 1);
  }, [q, val, step, go]);
  const choose = useCallback((o: string) => { setA(x => ({ ...x, [q.key]: o })); setErr(""); clearTimeout(timer.current); timer.current = window.setTimeout(() => go(step + 1), 260); }, [q, step, go]);

  // Move focus with the question so keyboard and screen-reader users land in the right place.
  useEffect(() => { if (moved.current) box.current?.querySelector<HTMLElement>("input:not(.hp),textarea,[data-focus]")?.focus({ preventScroll: true }); }, [step]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (q?.kind !== "choice") return;
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      const i = e.key.length === 1 ? e.key.toLowerCase().charCodeAt(0) - 97 : -1; if (q.options![i]) { e.preventDefault(); choose(q.options![i]); }
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [q, choose]);

  const subject = `Summon: ${a.topic ?? ""}, from ${a.name ?? ""}`, body = `${a.message ?? ""}\n\n${a.name ?? ""}\n${a.email ?? ""}`;
  const send = async () => {
    if (trap.current?.value) return go(N + 2);
    setState("sending");
    if (await sendMail({ subject, from_name: a.name, name: a.name, email: a.email, topic: a.topic, message: a.message })) { setState("idle"); go(N + 2); } else setState("failed");
  };
  const done = step === N + 2, at = Math.min(step, N + 1) / (N + 1);

  return (
    <div className={"wrap summon" + (back ? " back" : "")}>
      <div className={"flight" + (done ? " gone" : "")} role="progressbar" aria-label="Form progress" aria-valuemin={0} aria-valuemax={N} aria-valuenow={Math.min(Math.max(step - 1, 0), N)}>
        <i style={{ transform: `scaleX(${at})` }} />
        <span style={{ left: `calc((100% - 74px) * ${at})` }}><svg viewBox="0 0 74 22" width="74" height="22" aria-hidden="true"><path d="M73 11C66 7 60 7 55 7H14L5 1H1V21H5L14 15H55C60 15 66 15 73 11Z" /></svg></span>
      </div>
      <div className="ask" ref={box} key={step}>
        {step === 0 && <><h1>{summon.title}</h1><p className="lede">{summon.intro}</p><button className="btn main" onClick={() => go(1)} data-cursor="Start">Start</button></>}
        {q && <form noValidate onSubmit={e => { e.preventDefault(); next(); }}>
          <h1 className="vh">Summon {person.name}</h1><p className="count">Question {step} of {N}</p>
          <h2 id="ask" tabIndex={q.kind === "choice" ? -1 : undefined} data-focus={q.kind === "choice" || undefined}>{q.kind === "choice" ? q.ask : <label htmlFor="answer">{q.ask}</label>}</h2>
          {q.hint && <p className="meta" id="hint">{q.hint}</p>}
          {q.kind === "choice" ? <div className="opts" role="group" aria-labelledby="ask">{q.options!.map((o, i) => <button type="button" key={o} aria-pressed={val === o} onClick={() => choose(o)}><kbd aria-hidden="true">{String.fromCharCode(65 + i)}</kbd>{o}</button>)}</div>
            : q.kind === "long" ? <textarea id="answer" name={q.key} rows={4} value={val} aria-invalid={!!err} aria-describedby={err ? "err" : "hint"} onChange={e => { setA({ ...a, [q.key]: e.target.value }); setErr(""); }} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); next(); } }} />
              : <input id="answer" name={q.key} type={q.kind} autoComplete={q.auto} value={val} aria-invalid={!!err} aria-describedby={err ? "err" : "hint"} onChange={e => { setA({ ...a, [q.key]: e.target.value }); setErr(""); }} />}
          <p className="err" id="err" role="alert">{err}</p>
          <div className="cta">{(q.kind !== "choice" || val) && <button className="btn main" type="submit">Next</button>}<button className="btn" type="button" onClick={() => go(step - 1)}>Back</button>
            <span className="keys">{q.kind === "long" ? "Ctrl or ⌘ + Enter to continue" : q.kind === "choice" ? "Press a letter to choose" : "Press Enter to continue"}</span></div>
        </form>}
        {step === N + 1 && <div><h1 className="vh">Summon {person.name}</h1><h2 tabIndex={-1} data-focus>Ready to send?</h2>
          <dl className="review">{Q.map((x, i) => <div key={x.key}><dt>{x.ask}</dt><dd>{a[x.key]}</dd><dd><button className="plain" onClick={() => go(i + 1)} aria-label={`Change your answer to: ${x.ask}`}>Change</button></dd></div>)}</dl>
          <input ref={trap} className="hp" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" />
          <div className="cta">{KEY ? <button className="btn main" onClick={send} disabled={state === "sending"} data-cursor="Send">{state === "sending" ? "Sending" : "Send it"}</button>
            : <a className="btn main" href={draftLink(subject, body)} onClick={() => setState("drafted")} data-cursor="Email">Open in your email app</a>}<button className="btn" onClick={() => go(N)}>Back</button></div>
          <p className="sent-note" role="status">{state === "failed" && <>That didn't send, and your answers are still here. Try again, or <a href={draftLink(subject, body)}>email them to me</a>.</>}
            {state === "drafted" && <>Press Send in your email app to finish. If nothing opened, write to <a href={"mailto:" + person.email}>{person.email}</a>.</>}</p></div>}
        {done && <><h1 tabIndex={-1} data-focus>Summons received</h1><p className="lede">Thanks, {a.name}. I'll reply to {a.email}.</p><button className="btn" onClick={() => { setA({}); go(0); }}>Send another</button></>}
      </div>
    </div>
  );
}
