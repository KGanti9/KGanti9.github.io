import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";

type Prefs = { theme: string; motion: boolean; recruiter: boolean; toggleTheme: (from?: Element | null) => void; toggleMotion: () => void; toggleRecruiter: () => void };
const Ctx = createContext<Prefs>(null!);
export const usePrefs = () => useContext(Ctx);
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

// The attributes on <html> are the single source of truth. The inline script in index.html sets them before first paint.
const subscribe = (f: () => void) => { const m = new MutationObserver(f); m.observe(document.documentElement, { attributes: true }); return () => m.disconnect(); };
const useAttr = (k: string, server: string) => useSyncExternalStore(subscribe, () => document.documentElement.dataset[k] ?? server, () => server);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const theme = useAttr("theme", "dark"), motionPref = useAttr("motion", "on"), recruiter = useAttr("recruiter", "off") === "on";
  const toggleTheme = useCallback((from?: Element | null) => {
    const root = document.documentElement, next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => flushSync(() => { root.dataset.theme = next; });
    save("kg-theme", next);
    if (!document.startViewTransition || root.dataset.motion === "off" || root.dataset.recruiter === "on") return apply();
    const b = (from ?? document.querySelector("#theme-switch") ?? root).getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 620, easing: "cubic-bezier(.65,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  }, []);
  const toggleMotion = useCallback(() => {
    const root = document.documentElement, next = root.dataset.motion === "off" ? "on" : "off";
    root.dataset.motion = next; save("kg-motion", next);
    if (next === "on") document.querySelector(".glow")?.animate({ opacity: [0, .5, 0] }, { duration: 700, easing: "ease-out" });
  }, []);
  const toggleRecruiter = useCallback(() => {
    const root = document.documentElement, next = root.dataset.recruiter === "on" ? "off" : "on";
    root.dataset.recruiter = next; save("kg-recruiter", next); scrollTo({ top: 0, behavior: "instant" });
  }, []);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)"), f = () => { if (q.matches) document.documentElement.dataset.motion = "off"; };
    q.addEventListener("change", f); return () => q.removeEventListener("change", f);
  }, []);
  const v = useMemo(() => ({ theme, motion: motionPref !== "off" && !recruiter, recruiter, toggleTheme, toggleMotion, toggleRecruiter }), [theme, motionPref, recruiter, toggleTheme, toggleMotion, toggleRecruiter]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
