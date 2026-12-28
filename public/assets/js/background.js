/** Fondo de la portada: una grilla de símbolos que se enciende cerca del cursor. */
import { calm } from './dom.js';

export function initBackground() {
    const canvas = document.getElementById('bg');
    const ctx = canvas.getContext('2d');
    const glyphs = '{}[]()<>/;:=+*01$#&|'.split('');
    const CELL = 30;
    let w, hgt, cells = [], visible = true, last = 0, queued = false;
    const mouse = { x: -999, y: -999 };

    function size() {
        const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        w = r.width; hgt = r.height;
        canvas.width = w * dpr; canvas.height = hgt * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cells = [];
        for (let y = CELL / 2; y < hgt; y += CELL) for (let x = CELL / 2; x < w; x += CELL)
            cells.push({ x, y, g: glyphs[Math.random() * glyphs.length | 0], f: Math.random() * 6.28 });
        draw(0);
    }

    function draw(time) {
        const css = getComputedStyle(document.documentElement);
        const base = css.getPropertyValue('--muted'), hot = css.getPropertyValue('--amber');
        ctx.clearRect(0, 0, w, hgt);
        ctx.font = '13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        for (const c of cells) {
            const near = Math.max(0, 1 - Math.hypot(c.x - mouse.x, c.y - mouse.y) / 170);
            if (Math.random() < 0.0008 + near * 0.02) c.g = glyphs[Math.random() * glyphs.length | 0];
            const wave = Math.sin(time / 1700 + c.f + c.x / 260);
            ctx.globalAlpha = 0.07 + Math.max(0, wave) * 0.09 + near * 0.7;
            ctx.fillStyle = near > 0.05 ? hot : base;
            ctx.fillText(c.g, c.x, c.y);
        }
        ctx.globalAlpha = 1;
    }

    function loop(time) {
        queued = false;
        if (!visible || document.hidden) return;
        if (time - last > 40) { last = time; draw(time); }
        next();
    }
    const next = () => { if (!queued) { queued = true; requestAnimationFrame(loop); } };

    size();
    new ResizeObserver(size).observe(canvas);
    if (calm) { document.getElementById('theme').addEventListener('click', () => setTimeout(() => draw(0), 50)); return; }

    canvas.parentElement.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) next(); }).observe(canvas);
    document.addEventListener('visibilitychange', next);
    next();
}
