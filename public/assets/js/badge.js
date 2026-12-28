/** Credencial de la portada: péndulo que se arrastra; un toque la da vuelta. */
import { h, calm } from './dom.js';
import { t, onLangChange } from './i18n.js';

function renderBack() {
    const sp = (c, text) => h('span', { class: c, style: 'display:inline' }, text);
    const value = (v) => (typeof v === 'string' ? sp('s', `"${v}"`)
        : Array.isArray(v) ? ['[', v.flatMap((x, i) => [i ? ', ' : '', sp('s', `"${x}"`)]), ']'].flat()
            : sp('v', String(v)));
    document.getElementById('badge-back').replaceChildren(
        h('span', {}, '{'),
        ...t('badge.rows', []).map(([k, v]) => h('span', { class: 'in' }, sp('k', `"${k}"`), ': ', value(v), ',')),
        h('span', {}, '}'),
        h('span', { class: 'badge__hint' }, `// ${t('badge.hint')}`));
}

export function initBadge() {
    const badge = document.getElementById('badge'), card = document.getElementById('badge-card');
    let angle = calm ? 0 : -9, speed = 0, grab = null, moved = false, visible = true, running = false, last = 0;

    renderBack();
    onLangChange(renderBack);
    card.addEventListener('click', () => {
        if (moved) { moved = false; return; }          // fue un arrastre, no un toque
        card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
        if (!calm) speed += 22;
    });
    if (calm) return;

    const frame = (now) => {
        if (!visible || document.hidden) { running = false; return; }
        const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
        last = now;
        if (!grab) {
            const breeze = Math.sin(now / 1500) * 1.6;
            speed += ((breeze - angle) * 16 - speed * 1.3) * dt;
            angle += speed * dt;
        }
        badge.style.setProperty('--a', `${angle.toFixed(2)}deg`);
        requestAnimationFrame(frame);
    };
    const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

    card.addEventListener('pointerdown', (e) => {
        grab = { x: e.clientX, from: angle, at: e.timeStamp };
        moved = false;
        card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
        if (!grab) return;
        const dx = e.clientX - grab.x;
        if (Math.abs(dx) > 6) moved = true;
        if (!moved) return;
        const next = Math.max(-24, Math.min(24, grab.from - dx * 0.11));
        speed = Math.max(-90, Math.min(90, (next - angle) / Math.max(0.008, (e.timeStamp - grab.at) / 1000)));
        grab.at = e.timeStamp;
        angle = next;
    });
    const drop = () => { grab = null; };
    card.addEventListener('pointerup', drop);
    card.addEventListener('pointercancel', () => { drop(); moved = false; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(badge);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
    start();
}
