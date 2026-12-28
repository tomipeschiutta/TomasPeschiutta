/** Tema, idioma, pestañas, barra de estado, contadores y efectos de scroll. */
import { calm } from './dom.js';
import { getLang, setLang, onLangChange } from './i18n.js';

const $ = (id) => document.getElementById(id);

export function toggleTheme() {
    const apply = () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('tp-theme', next);
        document.querySelector('meta[name="theme-color"]').content = next === 'light' ? '#f7f8fa' : '#0f1218';
    };
    if (document.startViewTransition && !calm) document.startViewTransition(apply);
    else apply();
}
export const toggleLang = () => setLang(getLang() === 'es' ? 'en' : 'es');

function syncLang() {
    const es = getLang() === 'es';
    $('lang').textContent = es ? 'EN' : 'ES';
    $('lang').setAttribute('aria-label', es ? 'Switch to English' : 'Cambiar a español');
    $('st-lang').textContent = es ? 'es-AR' : 'en-US';
    document.querySelectorAll('[data-cv]').forEach((a) => { a.href = `./cv/Tomas-Peschiutta-CV-${getLang()}.pdf`; });
}

function initScroll() {
    const sections = [...document.querySelectorAll('main > section')];
    const tabs = [...document.querySelectorAll('#tabs a')];
    let current = '', busy = false;

    const update = () => {
        busy = false;
        const max = document.documentElement.scrollHeight - innerHeight;
        const pos = max > 0 ? scrollY / max : 0;
        $('st-pos').textContent = `${Math.round(pos * 100)}%`;
        // La última sección puede no llegar arriba de todo: al final de la página, es la actual.
        const now = pos > 0.995 ? sections.at(-1)
            : sections.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.4) ?? sections[0];
        if (now.id !== current) {
            current = now.id;
            $('st-file').textContent = `~/${now.dataset.name}`;
            tabs.forEach((a) => {
                const on = a.hash === `#${current}`;
                a.classList.toggle('is-on', on);
                if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
                if (on) a.parentElement.scrollTo({ left: a.offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' });
            });
        }
        if (calm) return;
        const log = $('log').getBoundingClientRect();
        $('log').style.setProperty('--grow', Math.max(0, Math.min(1, (innerHeight * 0.7 - log.top) / log.height)));
        document.querySelectorAll('.duo').forEach((d) => {
            const r = d.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight) d.style.setProperty('--p', ((r.top + r.height / 2) / innerHeight - 0.5).toFixed(3));
        });
    };
    const ask = () => { if (!busy) { busy = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
}

function initCounters() {
    if (calm) return;
    document.querySelectorAll('[data-count]').forEach((node) => {
        const end = +node.dataset.count, start = performance.now();
        const step = (now) => {
            const k = Math.min(1, Math.max(0, (now - start) / 1100));
            node.textContent = Math.round(end * (1 - (1 - k) ** 3)) + (node.dataset.suffix ?? '');
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}

export function initUi() {
    $('year').textContent = new Date().getFullYear();
    $('theme').addEventListener('click', toggleTheme);
    $('lang').addEventListener('click', toggleLang);
    syncLang();
    onLangChange(syncLang);
    initScroll();
    initCounters();
}
