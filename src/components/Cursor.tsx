import { useEffect, useRef } from "react";
/** A ring that trails the pointer and names what a click will do. The native pointer always stays visible. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!, tag = el.firstElementChild as HTMLElement;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, pull: HTMLElement | null = null;
    const release = () => { if (pull) pull.style.translate = ""; pull = null; };
    const step = () => {
      raf = 0; x += (tx - x) * .24; y += (ty - y) * .24; el.style.translate = `${x}px ${y}px`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > .3) raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!el.classList.contains("on")) { x = e.clientX; y = e.clientY; el.classList.add("on"); }
      tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(step);
      const t = e.target as Element, hit = t.closest<HTMLElement>("a,button,input,textarea,[data-cursor]"), text = hit?.dataset.cursor ?? "";
      el.classList.toggle("hot", !!hit); el.classList.toggle("named", !!text); if (text) tag.textContent = text;
      const m = t.closest<HTMLElement>(".btn");
      if (m !== pull) release();
      if (m) { pull = m; const b = m.getBoundingClientRect(); m.style.translate = `${(tx - b.left - b.width / 2) * .06}px ${(ty - b.top - b.height / 2) * .12}px`; }
    };
    const press = () => el.classList.remove("named", "hot");
    const out = () => { el.classList.remove("on"); release(); };
    addEventListener("pointermove", move, { passive: true }); addEventListener("click", press); document.documentElement.addEventListener("pointerleave", out);
    return () => { cancelAnimationFrame(raf); release(); removeEventListener("pointermove", move); removeEventListener("click", press); document.documentElement.removeEventListener("pointerleave", out); };
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true"><span /></div>;
}
