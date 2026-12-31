import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { pages, person, projects, ticker } from "../data/content";
import { usePrefs } from "../hooks/prefs";
import { Cursor } from "./Cursor";
import { Palette } from "./Palette";
import { ResumeButton } from "./Smart";

export const metaFor = (path: string) => {
  const p = path.replace(/\/$/, "") || "/", pr = projects.find(x => "/projects/" + x.slug === p);
  return pr ? { title: `${pr.name}, case study by ${person.name}`, desc: pr.summary } : pages.find(x => x.path === p) ?? { title: `Page not found, ${person.name}`, desc: "" };
};
const Github = () => <svg viewBox="0 0 16 16" width="19" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0z" /></svg>;

export function Layout() {
  const { theme, motion, recruiter, toggleTheme, toggleMotion, toggleRecruiter } = usePrefs();
  const { pathname } = useLocation(), [cmd, setCmd] = useState(false), [menu, setMenu] = useState(false), first = useRef(true);
  useEffect(() => {
    const m = metaFor(pathname); document.title = m.title; document.querySelector("meta[name=description]")?.setAttribute("content", m.desc);
    setMenu(false);
    if (first.current) { first.current = false; return; }
    scrollTo({ top: 0, behavior: "instant" }); document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.("input,textarea,select,[contenteditable]");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) { e.preventDefault(); flushSync(() => setCmd(true)); }
      if (e.key === "Escape") setMenu(false);
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      {!recruiter && <div className="air" aria-hidden="true" />}<div className="glow" aria-hidden="true" />
      <header className="top">
        <Link className="id" to="/" aria-label="karthik@engineering:~$ Home">karthik<span>@engineering:~$</span></Link>
        <nav id="nav" aria-label="Main" className={menu ? "open" : ""}>
          {pages.map(p => <NavLink key={p.path} to={p.path} end={p.path === "/"}>{p.label}</NavLink>)}
        </nav>
        <div className="tools">
          <a className="icon" href={person.github} aria-label="GitHub profile" data-cursor="Open"><Github /></a>
          <button id="theme-switch" className="icon" onClick={e => toggleTheme(e.currentTarget)} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            <svg viewBox="0 0 20 20" width="19" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor" /></svg>
          </button>
          <button className="menu" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
        </div>
      </header>
      <main id="main" tabIndex={-1} key={pathname}><Outlet /></main>
      <footer className="wrap end"><p>{person.name}</p><a href={"mailto:" + person.email} data-cursor="Email">{person.email}</a><a href={person.github} data-cursor="Open">GitHub</a><ResumeButton className="plain">Resume</ResumeButton></footer>
      <aside className="status" aria-label="Display settings">
        <p className="vh">{ticker.map(t => t.text).join(". ")}.</p>
        <div className="ticker" aria-hidden="true"><div>{[0, 1].map(n => <ul key={n}>{ticker.map(t => <li key={t.text} className={t.hi ? "hi" : ""}>{t.text}</li>)}</ul>)}</div></div>
        <button onClick={toggleRecruiter} aria-pressed={recruiter}>Recruiter view: {recruiter ? "on" : "off"}</button>
        {!recruiter && <button className="mo" onClick={toggleMotion} aria-pressed={motion}>Motion: {motion ? "on" : "off"}</button>}
        <button className="cm" onClick={() => setCmd(true)}>Commands <kbd>/</kbd></button>
      </aside>
      <Palette open={cmd} onClose={() => setCmd(false)} />
      {motion && <Cursor />}
    </>
  );
}
