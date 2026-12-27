import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { pages, person } from "../data/content";
import { usePrefs } from "../hooks/prefs";

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = useNavigate(), { toggleTheme, toggleMotion, toggleRecruiter, theme, motion, recruiter } = usePrefs();
  const dlg = useRef<HTMLDialogElement>(null), [q, setQ] = useState(""), [i, setI] = useState(0);
  const all = useMemo(() => [
    ...pages.map(p => ({ cmd: "/" + p.label.toLowerCase(), hint: `Go to ${p.label}`, run: () => go(p.path) })),
    { cmd: "/github", hint: "Open GitHub profile", href: person.github }, { cmd: "/email", hint: person.email, href: "mailto:" + person.email },
    { cmd: "/recruiter", hint: `Turn recruiter view ${recruiter ? "off" : "on"}`, run: toggleRecruiter },
    { cmd: "/theme", hint: `Switch to ${theme === "dark" ? "light" : "dark"}`, run: () => toggleTheme() },
    { cmd: "/animations", hint: `Turn motion ${motion ? "off" : "on"}`, run: toggleMotion },
  ] as { cmd: string; hint: string; run?: () => void; href?: string }[], [go, toggleTheme, toggleMotion, toggleRecruiter, theme, motion, recruiter]);
  const term = q.replace(/^\//, "").toLowerCase(), list = all.filter(c => c.cmd.slice(1).includes(term) || c.hint.toLowerCase().includes(term));
  list.sort((a, b) => Number(b.cmd.slice(1).startsWith(term)) - Number(a.cmd.slice(1).startsWith(term)));
  const at = Math.min(i, list.length - 1);

  useLayoutEffect(() => { const d = dlg.current!; if (open && !d.open) { setQ(""); setI(0); d.showModal(); } else if (!open && d.open) d.close(); }, [open]);
  useEffect(() => { document.getElementById("cmd-" + at)?.scrollIntoView({ block: "nearest" }); }, [at]);
  const exec = (c?: (typeof all)[number]) => {
    if (!c) return; onClose();
    if (c.href) { const a = document.createElement("a"); a.href = c.href; a.click(); } else c.run!();
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((at + 1) % list.length || 0); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((at - 1 + list.length) % list.length || 0); }
    else if (e.key === "Tab" && list[at] && !e.shiftKey && q !== list[at].cmd) { e.preventDefault(); setQ(list[at].cmd); setI(0); }
    else if (e.key === "Enter") { e.preventDefault(); exec(list[at]); }
  };
  return (
    <dialog ref={dlg} className="palette" aria-label="Commands" onCancel={e => { e.preventDefault(); onClose(); }} onClose={() => { if (!dlg.current?.open) onClose(); }} onClick={e => e.target === dlg.current && onClose()}>
      <div>
        <input id="cmd-input" autoFocus value={q} onChange={e => { setQ(e.target.value); setI(0); }} onKeyDown={key} placeholder="Type a command" aria-label="Command"
          role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={list[at] ? "cmd-" + at : undefined} autoComplete="off" spellCheck={false} />
        <ul id="cmd-list" role="listbox" aria-label="Matching commands">
          {list.map((c, n) => <li key={c.cmd} id={"cmd-" + n} role="option" aria-selected={n === at} onPointerMove={() => setI(n)} onClick={() => exec(c)}><b>{c.cmd}</b><span>{c.hint}</span></li>)}
        </ul>
        {!list.length && <p>No command matches “{q}”.</p>}
        <footer><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Tab</kbd> complete</span><span><kbd>Enter</kbd> run</span><button onClick={() => onClose()}><kbd>Esc</kbd> close</button></footer>
      </div>
    </dialog>
  );
}
