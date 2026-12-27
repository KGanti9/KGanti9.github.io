import { useEffect, useRef, useState, type FormEvent } from "react";
import { ResumeButton } from "../components/Smart";
import { person, summon } from "../data/content";
import { draftLink, KEY, sendMail } from "../mail";

type F = "name" | "email" | "message";
const rules: Record<F, (v: string) => string> = {
  name: v => v ? "" : "Enter your name.",
  email: v => /^\S+@\S+\.\S+$/.test(v) ? "" : "Enter an email address like name@example.com.",
  message: v => v.length >= 10 ? "" : "Write a message of at least 10 characters.",
};
const KEYS = Object.keys(rules) as F[], EMPTY = { name: "", email: "", message: "", topic: summon.topics[0] };
const STATUS = { idle: "Ready", sending: "Sending", failed: "Not sent", draft: "Draft", sent: "Sent" };

export function Summon() {
  const [a, setA] = useState(EMPTY), [err, setErr] = useState<Partial<Record<F, string>>>({}), [state, set] = useState<keyof typeof STATUS>("idle"), [copied, setCopied] = useState("");
  const thanks = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (state === "sent") thanks.current?.focus(); }, [state]);
  const link = draftLink(`Summon: ${a.topic}, from ${a.name.trim()}`, `${a.message.trim()}\n\n${a.name.trim()}\n${a.email.trim()}`);
  // The rocket moves along as each field becomes valid.
  const at = state === "sent" ? 1 : KEYS.filter(k => !rules[k](a[k].trim())).length / KEYS.length;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    const bad = Object.fromEntries(KEYS.map(k => [k, rules[k](a[k].trim())]).filter(x => x[1])) as typeof err; setErr(bad);
    const first = KEYS.find(k => bad[k]); if (first) return form.querySelector<HTMLElement>("#c-" + first)?.focus();
    if (new FormData(form).get("website")) return set("sent");
    if (!KEY) { set("draft"); location.href = link; return; }
    set("sending");
    set(await sendMail({ subject: `Summon: ${a.topic}, from ${a.name.trim()}`, from_name: a.name.trim(), name: a.name.trim(), email: a.email.trim(), topic: a.topic, message: a.message.trim() }) ? "sent" : "failed");
  };
  const field = (k: F, label: string, type: string) => {
    const p = { id: "c-" + k, name: k, value: a[k], "aria-invalid": !!err[k], "aria-describedby": err[k] ? "e-" + k : undefined,
      onChange: (e: { target: { value: string } }) => { setA({ ...a, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: undefined }); } };
    return <div className="f"><label htmlFor={p.id}>{label}</label>{type === "area" ? <textarea rows={6} {...p} /> : <input type={type} autoComplete={k} {...p} />}{err[k] && <p id={"e-" + k} className="err">{err[k]}</p>}</div>;
  };
  const copy = () => navigator.clipboard.writeText(person.email).then(() => setCopied("Copied"), () => setCopied("Couldn't copy"));

  return (
    <div className="wrap page"><h1>{summon.title}</h1><p className="lede">{summon.intro}</p>
      <div className="call">
        <div className="panel" data-mode={KEY ? "send" : "draft"}>
          <div className="p-head">
            <div className={"flight" + (state === "sent" ? " gone" : "")} aria-hidden="true"><i style={{ transform: `scaleX(${at})` }} /><span style={{ left: `calc((100% - 74px) * ${at})` }}><svg viewBox="0 0 74 22" width="74" height="22"><path d="M73 11C66 7 60 7 55 7H14L5 1H1V21H5L14 15H55C60 15 66 15 73 11Z" /></svg></span></div>
            <b className={state === "sent" ? "ok" : state === "failed" ? "bad" : ""}>{STATUS[state]}</b>
          </div>
          {state === "sent" ? <div className="sent"><h2 ref={thanks} tabIndex={-1}>Summons received</h2><p>Thanks, {a.name.trim()}. I'll reply to {a.email.trim()}.</p><button className="btn" onClick={() => { setA(EMPTY); set("idle"); }}>Send another</button></div>
            : <form noValidate onSubmit={submit}>
              {field("name", "Your name", "text")}{field("email", "Your email", "email")}
              <fieldset><legend>What's it about?</legend><div className="chips">{summon.topics.map(t => <label key={t}><input type="radio" name="topic" value={t} checked={a.topic === t} onChange={() => setA({ ...a, topic: t })} /><span>{t}</span></label>)}</div></fieldset>
              {field("message", "Message", "area")}
              <input className="hp" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" />
              <button type="submit" className="btn main" disabled={state === "sending"} data-cursor="Summon">{state === "sending" ? "Sending" : "Summon"}</button>
              <p className="sent-note" role="status">{state === "failed" && <>That didn't send, and your message is still here. Try again, or <a href={link}>email it to me</a>.</>}
                {state === "draft" && <>Press Send in your email app to finish. If nothing opened, <a href={link}>open the draft again</a> or write to {person.email}.</>}</p>
            </form>}
        </div>
        <ul className="lines">
          <li><a href={"mailto:" + person.email} data-cursor="Email">{person.email}</a><button className="plain" onClick={copy} aria-label="Copy email address">{copied || "Copy"}</button></li>
          <li><a href={person.github} data-cursor="Open">GitHub</a></li>
          <li><ResumeButton className="plain">Resume (PDF)</ResumeButton></li>
        </ul>
      </div>
      <span role="status" className="vh">{copied}</span>
    </div>
  );
}
