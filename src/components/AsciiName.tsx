import { useEffect, useRef } from "react";

/** The name as a field of its own letters. Decodes on load, sparkles at rest, parts around the pointer, ripples on press. */
type Cell = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; g: number; a: number; at: number; spark: number; sg: number };
const FACE = '"IBM Plex Mono", ui-monospace, monospace';

export function AsciiName({ lines, theme, motion }: { lines: string[]; theme: string; motion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const decoded = useRef(false);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const letters = lines.join(""), set = letters + ".:-=+/*#%&<>", SPARK = 420;
    let cells: Cell[] = [], cw = 7, ch = 11, W = 0, H = 0, dpr = 1, raf = 0, idle = 0, visible = true, started = 0, last = 0, dead = false;
    let atlas: HTMLCanvasElement, ptr = { x: -1e4, y: -1e4 }, touchUntil = 0;
    const waves: { x: number; y: number; t: number }[] = [];

    function build() {
      const w = cv.clientWidth; if (!w || dead) return;
      W = w; dpr = Math.min(devicePixelRatio || 1, 2);
      // Cell size follows the column so letters keep about the same number of rows at every width.
      cw = Math.max(3.1, Math.min(7.4, w / 138)); ch = cw * 1.5;
      const m = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const font = (s: number) => `600 ${s}px "IBM Plex Sans", system-ui, sans-serif`;
      m.font = font(100);
      const size = 100 * w / Math.max(...lines.map(l => m.measureText(l).width)) * 0.995;
      const cap = size * 0.7, lead = cap * 1.17;
      H = Math.ceil(cap + lead * (lines.length - 1) + ch);
      cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr;
      const S = 3; m.canvas.width = W * S / 2; m.canvas.height = H * S / 2; m.scale(S / 2, S / 2);
      m.font = font(size); m.fillStyle = "#fff";
      m.textAlign = "center";
      lines.forEach((l, i) => m.fillText(l, w / 2, ch / 2 + cap + i * lead));
      const px = m.getImageData(0, 0, m.canvas.width, m.canvas.height), k = S / 2;
      cells = []; let n = 0;
      for (let y = 0; y + ch <= H + 1; y += ch) for (let x = 0; x < W; x += cw) {
        let sum = 0, c = 0;
        for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
          const sx = Math.min(px.width - 1, ((x + (i + .5) * cw / 4) * k) | 0), sy = Math.min(px.height - 1, ((y + (j + .5) * ch / 5) * k) | 0);
          sum += px.data[(sy * px.width + sx) * 4 + 3]; c++;
        }
        const cover = sum / c / 255; if (cover < 0.16) continue;
        const edge = cover < 0.55;
        cells.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, a: edge ? .4 : 1,
          g: edge ? letters.length + Math.min(5, (cover * 11) | 0) : n++ % letters.length,
          at: 80 + x / W * 620 + Math.random() * 480, spark: -1e4, sg: 0 });
      }
      paintAtlas(); if (!motion) decoded.current = true;
      draw(performance.now()); wake();
    }

    function paintAtlas() {
      const css = getComputedStyle(cv), accent = css.getPropertyValue("--accent").trim(), inks = [css.getPropertyValue("--ink").trim(), accent, accent];
      atlas = document.createElement("canvas"); const gw = Math.ceil((cw + 2) * dpr), gh = Math.ceil((ch + 2) * dpr);
      atlas.width = gw * set.length; atlas.height = gh * 3;
      const a = atlas.getContext("2d")!; a.textAlign = "center"; a.textBaseline = "middle"; a.font = `500 ${ch * .98 * dpr}px ${FACE}`;
      inks.forEach((c, r) => { a.fillStyle = c; a.shadowColor = c; a.shadowBlur = r === 2 ? 3 * dpr : 0; [...set].forEach((s, i) => a.fillText(s, (i + .5) * gw, (r + .53) * gh)); });
    }

    function draw(now: number) {
      const gw = Math.ceil((cw + 2) * dpr), gh = Math.ceil((ch + 2) * dpr), t = now - started;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      for (const c of cells) {
        let g = c.g, a = c.a, hot = 0;
        if (!decoded.current) {
          if (t < c.at - 260) continue;
          if (t < c.at) { g = (Math.random() * set.length) | 0; a = .35; hot = 1; }
        }
        const lit = now - c.spark; if (lit < SPARK && decoded.current) { hot = 2; g = c.sg; a = lit > SPARK * .7 ? .6 : 1; }
        const d = Math.abs(c.x - c.hx) + Math.abs(c.y - c.hy); if (d > 2.2 && !hot) hot = 1;
        ctx.globalAlpha = a; ctx.drawImage(atlas, g * gw, hot * gh, gw, gh, (c.x - 1) * dpr, (c.y - 1) * dpr, gw, gh);
      }
      ctx.globalAlpha = 1;
    }

    function step(now: number) {
      raf = 0; sparkle(now); const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
      if (!decoded.current && now - started > 1250) decoded.current = true;
      if (touchUntil && now > touchUntil) { ptr = { x: -1e4, y: -1e4 }; touchUntil = 0; }
      while (waves.length && now - waves[0].t > 1100) waves.shift();
      const R = Math.max(46, W * .075); let energy = 0;
      for (const c of cells) {
        let fx = (c.hx - c.x) * .075, fy = (c.hy - c.y) * .075;
        const dx = c.x + cw / 2 - ptr.x, dy = c.y + ch / 2 - ptr.y, q = dx * dx + dy * dy;
        if (q < R * R) { const l = Math.sqrt(q) || 1, f = (1 - l / R) ** 2 * 4.2; fx += dx / l * f; fy += dy / l * f; }
        for (const w of waves) {
          const wx = c.hx - w.x, wy = c.hy - w.y, l = Math.hypot(wx, wy) || 1, r = (now - w.t) * .85, off = Math.abs(l - r);
          if (off < 34) { const f = (1 - off / 34) * 2.6 * (1 - (now - w.t) / 1100); fx += wx / l * f; fy += wy / l * f; }
        }
        c.vx = (c.vx + fx * dt) * .8; c.vy = (c.vy + fy * dt) * .8; c.x += c.vx * dt; c.y += c.vy * dt;
        energy += Math.abs(c.vx) + Math.abs(c.vy);
      }
      draw(now);
      // The loop stops once everything is at rest, and whenever the name is off screen.
      if (!decoded.current || waves.length || touchUntil || energy > .6) wake();
      else if (ptr.x < -1e3) { for (const c of cells) { c.x = c.hx; c.y = c.hy; c.vx = c.vy = 0; } draw(now); rest(); }
      else rest();
    }
    /** Lights a few random characters. */
    let lastSpark = 0;
    function sparkle(now: number) {
      if (!decoded.current || now - lastSpark < 85) return; lastSpark = now;
      for (let n = Math.max(2, Math.round(cells.length / 420)); n--;) { const c = cells[(Math.random() * cells.length) | 0]; if (c) { c.spark = now; c.sg = letters.length + ((Math.random() * (set.length - letters.length)) | 0); } }
    }
    /** With nothing moving, sparkling needs only about 12 frames a second. */
    function rest() { clearTimeout(idle); if (visible && motion && !dead) idle = window.setTimeout(() => { if (raf || !visible) return; const now = performance.now(); if (!document.hidden) { sparkle(now); draw(now); } rest(); }, 85); }
    function wake() { if (!raf && visible && motion && !dead) raf = requestAnimationFrame(step); }

    const at = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const move = (e: PointerEvent) => { ptr = at(e); if (e.pointerType !== "mouse") touchUntil = performance.now() + 500; wake(); };
    const leave = () => { ptr = { x: -1e4, y: -1e4 }; wake(); };
    const down = (e: PointerEvent) => { waves.push({ ...at(e), t: performance.now() }); wake(); };
    if (motion) { cv.addEventListener("pointermove", move); cv.addEventListener("pointerleave", leave); cv.addEventListener("pointerdown", down); }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(cv);
    const ro = new ResizeObserver(() => { if (cells.length && cv.clientWidth !== W) build(); }); ro.observe(cv);
    started = performance.now();
    Promise.all([document.fonts.load('600 40px "IBM Plex Sans"'), document.fonts.load('500 12px "IBM Plex Mono"')]).catch(() => {})
      .then(() => { started = performance.now(); build(); });
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(idle); io.disconnect(); ro.disconnect(); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerleave", leave); cv.removeEventListener("pointerdown", down); };
  }, [lines, theme, motion]);

  return <canvas ref={ref} className="ascii" aria-hidden="true" />;
}
