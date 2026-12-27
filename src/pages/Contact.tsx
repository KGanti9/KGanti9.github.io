import { useState, type FormEvent } from "react";
import { Smart } from "../components/Smart";
import { person } from "../data/content";
import { sendMail } from "../mail";
import { PREVIEW } from "../utils";
import { KEY } from "../mail";
type F = "name" | "email" | "subject" | "message";
const rules: Record<F, (v: string) => string> = {
  name: v => v ? "" : "Enter your name.", email: v => /^\S+@\S+\.\S+$/.test(v) ? "" : "Enter an email address like name@example.com.",
  subject: v => v ? "" : "Enter a subject.", message: v => v.length >= 10 ? "" : "Write a message of at least 10 characters.",
};
export function Contact() {
  const [err, setErr] = useState<Partial<Record<F, string>>>({}), [state, set] = useState<"idle" | "sending" | "sent" | "failed" | "preview">("idle"), [copied, setCopied] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget, d = new FormData(form), bad: typeof err = {};
    (Object.keys(rules) as F[]).forEach(k => { const m = rules[k](String(d.get(k) ?? "").trim()); if (m) bad[k] = m; });
    setErr(bad); const f = Object.keys(bad)[0]; if (f) { form.querySelector<HTMLElement>(`#c-${f}`)?.focus(); return; }
    if (d.get("botcheck")) return set("sent");
    if (!KEY) return set("preview");
    set("sending"); if (await sendMail(Object.fromEntries([...d].map(([k, v]) => [k, String(v)])))) { form.reset(); set("sent"); } else set("failed");
  };
  const copy = () => navigator.clipboard.writeText(person.email).then(() => setCopied("Copied"), () => setCopied("Copy failed. Select the address instead."));
  const field = (k: F, label: string, type = "text", auto = "off") => {
    const p = { id: "c-" + k, name: k, "aria-invalid": !!err[k], "aria-describedby": err[k] ? `e-${k}` : undefined, onInput: () => err[k] && setErr({ ...err, [k]: undefined }) };
    return <div className="f"><label htmlFor={"c-" + k}>{label}</label>{type === "area" ? <textarea rows={6} {...p} /> : <input type={type} autoComplete={auto} {...p} />}{err[k] && <p id={"e-" + k} className="err">{err[k]}</p>}</div>;
  };
  return (
    <div className="wrap page contact"><div><h1>Get in touch</h1><p className="lede">I'm glad to hear about engineering projects, research and internships.</p>
      <p className="mail"><a href={"mailto:" + person.email} data-cursor="Email">{person.email}</a></p><p className="links"><button className="plain" onClick={copy}>Copy address</button><a href={person.github} data-cursor="Open">GitHub</a><Smart to="/summon" label="Open">Answer four quick questions instead</Smart><span role="status">{copied}</span></p></div>
      {(KEY || PREVIEW) && <form noValidate onSubmit={submit}>{field("name", "Name", "text", "name")}{field("email", "Email", "email", "email")}{field("subject", "Subject")}{field("message", "Message", "area")}
        <input type="checkbox" name="botcheck" className="hp" tabIndex={-1} aria-hidden="true" />
        <button className="btn main" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}</button>
        <p role="status">{state === "sent" && "Message sent. Thank you."}{state === "failed" && <>That didn't send. Email <a href={"mailto:" + person.email}>{person.email}</a> instead.</>}{state === "preview" && "The form checks out. Sending starts on the live site."}</p></form>}</div>
  );
}
