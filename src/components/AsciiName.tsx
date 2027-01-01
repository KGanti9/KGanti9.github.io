import { useEffect, useRef } from "react";

/** The name as a field of its own letters. Decodes on load and throws off sparks. Letters near the pointer or a press
 *  part and scramble into symbols. */
type Cell = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; g: number; a: number; at: number; dust?: boolean; until: number; sg: number; row: number };
type Spark = { x: number; y: number; vx: number; vy: number; t: number; life: number; g: number; row: number };
const FACE = '"IBM Plex Mono", ui-monospace, monospace';

export function AsciiName({ lines, theme, motion }: { lines: string[]; theme: string; motion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const decoded = useRef(false);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const letters = lines.join(""), set = letters + ".:-=+/*#%&<>{}[]~^$\\|01", INK = 0, ACCENT = 1, GLOW = 2, HOT = 3, PAD = 5;
    const symbol = () => letters.length + 2 + ((Math.random() * (set.length - letters.length - 2)) | 0);
    let cells: Cell[] = [], cw = 7, ch = 11, W = 0, H = 0, dpr = 1, raf = 0, moved = 0, lastIdle = 0, top = 0, visible = true, started = 0, last = 0, dead = false;
    let atlas: HTMLCanvasElement, ptr = { x: -1e4, y: -1e4 }, touchUntil = 0;
    let sparks: Spark[] = [];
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
      // Three spare rows above and below give sparks room; the negative margin keeps the layout unchanged.
      top = ch * 3; H = Math.ceil(cap + lead * (lines.length - 1) + ch + top * 2);
      cv.style.height = H + "px"; cv.style.marginBlock = -top + "px"; cv.width = W * dpr; cv.height = H * dpr;
      const S = 3; m.canvas.width = W * S / 2; m.canvas.height = H * S / 2; m.scale(S / 2, S / 2);
      m.font = font(size); m.fillStyle = "#fff";
      m.textAlign = "center";
      lines.forEach((l, i) => m.fillText(l, w / 2, top + ch / 2 + cap + i * lead));
      const px = m.getImageData(0, 0, m.canvas.width, m.canvas.height), k = S / 2;
      cells = []; sparks = []; let n = 0;
      for (let y = 0; y + ch <= H + 1; y += ch) for (let x = 0; x < W; x += cw) {
        let sum = 0, c = 0;
        for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
          const sx = Math.min(px.width - 1, ((x + (i + .5) * cw / 4) * k) | 0), sy = Math.min(px.height - 1, ((y + (j + .5) * ch / 5) * k) | 0);
          sum += px.data[(sy * px.width + sx) * 4 + 3]; c++;
        }
        const cover = sum / c / 255; const at = 80 + x / W * 620 + Math.random() * 480;
        if (cover < 0.16) { if (cover < .02 && Math.random() < .035) cells.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, a: .45, g: letters.length + (Math.random() < .7 ? 0 : 1), at, dust: true, until: 0, sg: 0, row: HOT }); continue; }
        const edge = cover < 0.55;
        cells.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, a: edge ? .4 : 1,
          g: edge ? letters.length + Math.min(5, (cover * 11) | 0) : n++ % letters.length,
          at, until: 0, sg: 0, row: HOT });
      }
      paintAtlas(); if (!motion) decoded.current = true;
      draw(performance.now()); wake();
    }

    function paintAtlas() {
      const css = getComputedStyle(cv), accent = css.getPropertyValue("--accent").trim(), ink = css.getPropertyValue("--ink").trim(), dark = theme === "dark", inks = [ink, accent, accent, dark ? "#fff" : ink], blur = [dark ? 2.5 : 0, 1, 4, 4];
      atlas = document.createElement("canvas"); const gw = Math.ceil((cw + PAD * 2) * dpr), gh = Math.ceil((ch + PAD * 2) * dpr);
      atlas.width = gw * set.length; atlas.height = gh * inks.length;
      const a = atlas.getContext("2d")!; a.textAlign = "center"; a.textBaseline = "middle"; a.font = `500 ${ch * .98 * dpr}px ${FACE}`;
      inks.forEach((c, r) => { a.fillStyle = c; a.shadowColor = accent; a.shadowBlur = blur[r] * dpr; [...set].forEach((s, i) => a.fillText(s, (i + .5) * gw, (r + .53) * gh)); });
    }

    function draw(now: number) {
      const gw = Math.ceil((cw + PAD * 2) * dpr), gh = Math.ceil((ch + PAD * 2) * dpr), t = now - started;
      const put = (g: number, row: number, a: number, x: number, y: number) => { ctx.globalAlpha = a; ctx.drawImage(atlas, g * gw, row * gh, gw, gh, (x - PAD) * dpr, (y - PAD) * dpr, gw, gh); };
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      for (const c of cells) {
        let g = c.g, a = c.a, row = INK;
        if (!decoded.current) {
          if (t < c.at - 260) continue;
          if (t < c.at) { g = symbol(); a = c.dust ? .6 : 1; row = HOT; }
        }
        if (row === INK && Math.abs(c.x - c.hx) + Math.abs(c.y - c.hy) > 2.2) row = ACCENT;
        if (now < c.until) { g = c.sg; row = c.row; a = c.until - now < 90 ? .7 : 1; }
        put(g, row, a, c.x, c.y);
      }
      for (const s of sparks) { const k = (now - s.t) / s.life; if (k < 1) put(s.g, s.row, Math.min(1, 1.7 * (1 - k)), s.x, s.y); }
      ctx.globalAlpha = 1;
    }

    const flip = (c: Cell, now: number, ms: number, row = HOT) => { c.until = now + ms * (.6 + Math.random() * .8); c.sg = symbol(); c.row = row; };
    /** Throws one spark from a point. Without a direction it pops up and away. */
    function emit(x: number, y: number, now: number, speed: number, ang = -Math.PI / 2 + (Math.random() - .5) * 2.6) {
      if (sparks.length > 180) return;
      const v = speed * (.5 + Math.random());
      sparks.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: now, life: 450 + Math.random() * 650, g: symbol(), row: Math.random() < .6 ? GLOW : HOT });
    }
    /** At rest, a few letters flash and a few sparks jump off. */
    function idle(now: number) {
      if (!decoded.current || now - lastIdle < 85 || !cells.length) return; lastIdle = now;
      const pick = () => cells[(Math.random() * cells.length) | 0];
      for (let n = Math.max(2, Math.round(cells.length / 260)); n--;) flip(pick(), now, 300, Math.random() < .5 ? GLOW : HOT);
      for (let n = 2; n--;) { const c = pick(); if (!c.dust && Math.random() < .75) { flip(c, now, 260); emit(c.x, c.y, now, 1.6); } }
    }

    function step(now: number) {
      raf = 0;
      const busy = !decoded.current || waves.length || now - moved < 900;
      if (!busy && now - last < 30) return wake(); // about 30 frames a second is enough at rest
      const dt = Math.min(2, (now - last) / 16.7 || 1); last = now; idle(now);
      if (!decoded.current && now - started > 1250) decoded.current = true;
      if (touchUntil && now > touchUntil) { ptr = { x: -1e4, y: -1e4 }; touchUntil = 0; }
      while (waves.length && now - waves[0].t > 1100) waves.shift();
      const R = Math.max(46, W * .075), t = now - started;
      for (const c of cells) {
        let fx = (c.hx - c.x) * .075, fy = (c.hy - c.y) * .075;
        const dx = c.x + cw / 2 - ptr.x, dy = c.y + ch / 2 - ptr.y, q = dx * dx + dy * dy, S = R * 1.5;
        if (q < S * S) {
          const l = Math.sqrt(q) || 1;
          if (l < R) { const f = (1 - l / R) ** 2 * 4.2; fx += dx / l * f; fy += dy / l * f; }
          if (Math.random() < (1 - l / S) * .2 * dt) flip(c, now, 190);
        }
        for (const w of waves) {
          const wx = c.hx - w.x, wy = c.hy - w.y, l = Math.hypot(wx, wy) || 1, r = (now - w.t) * .85, off = Math.abs(l - r), k = 1 - (now - w.t) / 1100;
          if (off < 34) { const f = (1 - off / 34) * 2.6 * k; fx += wx / l * f; fy += wy / l * f; if (Math.random() < .35 * k * dt) { flip(c, now, 200); if (Math.random() < .05) emit(c.x, c.y, now, 2.4, Math.atan2(wy, wx)); } }
        }
        if (!decoded.current && t > c.at - 260 && t < c.at && Math.random() < .012 * dt) emit(c.x, c.y, now, 2.2);
        c.vx = (c.vx + fx * dt) * .8; c.vy = (c.vy + fy * dt) * .8; c.x += c.vx * dt; c.y += c.vy * dt;
      }
      sparks = sparks.filter(s => now - s.t < s.life);
      for (const s of sparks) { s.vy += .035 * dt; s.vx *= .985; s.x += s.vx * dt; s.y += s.vy * dt; if (Math.random() < .08) s.g = symbol(); }
      draw(now); wake();
    }
    function wake() { if (!raf && visible && motion && !dead) raf = requestAnimationFrame(step); }

    const at = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const move = (e: PointerEvent) => { ptr = at(e); moved = performance.now(); if (Math.random() < .5) emit(ptr.x, ptr.y, moved, 2, Math.random() * 6.28); if (e.pointerType !== "mouse") touchUntil = performance.now() + 500; wake(); };
    const leave = () => { ptr = { x: -1e4, y: -1e4 }; wake(); };
    const down = (e: PointerEvent) => { const p = at(e), t = performance.now(); waves.push({ ...p, t }); for (let n = 26; n--;) emit(p.x, p.y, t, 4.5, n / 26 * 6.28); wake(); };
    if (motion) { cv.addEventListener("pointermove", move); cv.addEventListener("pointerleave", leave); cv.addEventListener("pointerdown", down); }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(cv);
    const ro = new ResizeObserver(() => { if (cells.length && cv.clientWidth !== W) build(); }); ro.observe(cv);
    started = performance.now();
    Promise.all([document.fonts.load('600 40px "IBM Plex Sans"'), document.fonts.load('500 12px "IBM Plex Mono"')]).catch(() => {})
      .then(() => { started = performance.now(); build(); });
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerleave", leave); cv.removeEventListener("pointerdown", down); };
  }, [lines, theme, motion]);

  return <canvas ref={ref} className="ascii" aria-hidden="true" />;
}
