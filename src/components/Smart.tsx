import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { person, resumes } from "../data/content";
import { base, PREVIEW } from "../utils";

/** Internal paths use the router, everything else is a plain link. */
export function Smart({ to, children, className, label }: { to: string; children: ReactNode; className?: string; label?: string }) {
  return to.startsWith("/") ? <Link to={to} className={className} data-cursor={label}>{children}</Link> : <a href={to} className={className} data-cursor={label}>{children}</a>;
}

export function ResumeButton({ className = "btn", children = "Download resume", file = resumes[0].file }: { className?: string; children?: ReactNode; file?: string }) {
  const [note, set] = useState(false);
  if (!PREVIEW) return <a className={className} href={base + file} download={`${person.name} resume.pdf`.replaceAll(" ", "-")} data-cursor="Download">{children}</a>;
  return <><button className={className} onClick={() => set(true)} data-cursor="Download">{children}</button><span role="status" className="note">{note && "The PDF downloads on the live site, not in this preview."}</span></>;
}
