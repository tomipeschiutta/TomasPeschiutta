/** Proyectos: bloques destacados, tarjetas y detalle. Sale todo de data/projects.json. */
import { h, reveal } from './dom.js';
import { pick, t, onLangChange } from './i18n.js';

let projects = [];
let open = null;
let slide = 0;

export const listProjects = () => projects;

const linkButtons = (p) => p.links.map((l) => h('a', { class: 'btn', href: l.url, target: '_blank', rel: 'noopener' }, pick(l.label)));
const phone = (shot, lazy = true) => h('div', { class: 'phone' }, h('img', { src: shot.src, alt: pick(shot.title), loading: lazy ? 'lazy' : null }));

/** Diagrama del sistema Fantini: módulos → portal → base compartida. */
function diagram() {
    const ns = 'http://www.w3.org/2000/svg';
    const s = (tag, attrs, text) => {
        const n = document.createElementNS(ns, tag);
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
        if (text) n.textContent = text;
        return n;
    };
    const svg = s('svg', { viewBox: '0 0 520 460', class: 'diagram', role: 'img', 'aria-label': t('diagram.alt') });
    const box = (x, y, w, hgt, label, cls = '') => {
        const g = s('g', { class: cls });
        g.append(s('rect', { x: x - w / 2, y: y - hgt / 2, width: w, height: hgt, rx: 7 }), s('text', { x, y }, label));
        return g;
    };
    const wires = [], boxes = [];
    const wire = (d, i) => wires.push(s('path', { d }), s('path', { d, class: 'flow', style: `--d:${(-i * 0.53).toFixed(2)}s` }));
    t('diagram.modules', []).forEach((name, i) => {
        const x = i % 2 ? 390 : 130, y = 36 + Math.floor(i / 2) * 58;
        const edge = i % 2 ? 315 : 205;
        wire(`M${edge} ${y} C260 ${y} 260 ${y + 50} 260 258`, i);
        boxes.push(box(x, y, 150, 38, name));
    });
    wire('M260 302 V372', 1); wire('M185 280 H95 V372', 3); wire('M335 280 H425 V372', 5);
    boxes.push(box(260, 280, 170, 46, t('diagram.portal'), 'hub'), box(260, 394, 140, 44, 'PostgreSQL'),
        box(90, 394, 140, 44, 'WhatsApp'), box(430, 394, 140, 44, t('diagram.erp')));
    svg.append(...wires, ...boxes);
    return svg;
}

const featured = (p) => h('article', { class: `feat c-${p.accent}`, id: `p-${p.id}` },
    h('div', { class: 'reveal' },
        h('p', { class: 'meta' }, `${pick(p.context)} · ${pick(p.year)}`),
        h('h3', {}, pick(p.title)),
        h('p', {}, pick(p.summary)),
        h('ul', { class: 'points' }, pick(p.highlights).slice(0, 3).map((x) => h('li', {}, x))),
        h('p', { class: 'tech' }, p.stack.join(' · ')),
        h('div', { class: 'actions' }, linkButtons(p),
            h('button', { type: 'button', class: 'btn', onclick: () => openProject(p.id) }, t('projects.view')))),
    h('div', { class: 'feat__visual reveal' },
        p.visual === 'diagram' ? diagram() : h('div', { class: 'duo' }, phone(p.gallery[0]), phone(p.gallery[1]))));

const card = (p) => h('button', { type: 'button', class: 'card', onclick: () => openProject(p.id) },
    h('span', {},
        h('span', { class: 'meta' }, `${pick(p.context)} · ${pick(p.year)}`),
        h('strong', {}, pick(p.title)),
        h('span', { class: 'card__sum' }, pick(p.summary)),
        h('span', { class: 'card__go' }, t('projects.view'))),
    h('img', { src: p.gallery[0]?.src ?? p.icon, alt: '', loading: 'lazy', class: p.gallery.length ? null : 'is-icon' }));

function render() {
    document.getElementById('featured').replaceChildren(...projects.filter((p) => p.featured).map(featured));
    document.getElementById('cards').replaceChildren(...projects.filter((p) => !p.featured).map((p) => h('div', { class: 'reveal' }, card(p))));
    reveal(document.getElementById('proyectos'));
}

/* ---- Detalle ---- */
function renderMedia() {
    const media = document.getElementById('m-media');
    const shots = open.gallery;
    media.hidden = !shots.length;
    media.parentElement.classList.toggle('is-solo', !shots.length);
    if (!shots.length) return media.replaceChildren();
    const shot = shots[slide];
    const go = (d) => () => { move(d); media.querySelector(d < 0 ? '.pager button' : '.pager button:last-child')?.focus(); };
    media.replaceChildren(phone(shot, false),
        h('p', { class: 'modal__cap', 'aria-live': 'polite' }, h('strong', {}, pick(shot.title)), pick(shot.desc)),
        shots.length > 1 ? h('div', { class: 'pager' },
            h('button', { type: 'button', class: 'tool', 'aria-label': t('a11y.prev'), onclick: go(-1) }, '←'),
            `${slide + 1} / ${shots.length}`,
            h('button', { type: 'button', class: 'tool', 'aria-label': t('a11y.next'), onclick: go(1) }, '→')) : null) ;
}

function move(d) {
    if (!open?.gallery.length) return;
    slide = (slide + d + open.gallery.length) % open.gallery.length;
    renderMedia();
}

export function openProject(id) {
    const p = projects.find((x) => x.id === id);
    if (!p) return false;
    open = p; slide = 0;
    document.getElementById('m-text').replaceChildren(
        h('p', { class: 'meta' }, `${pick(p.context)} · ${pick(p.year)}`),
        h('h2', { id: 'm-title' }, pick(p.title)),
        h('p', {}, pick(p.summary)),
        h('ul', { class: 'points' }, pick(p.highlights).map((x) => h('li', {}, x))),
        h('p', { class: 'tech' }, p.stack.join(' · ')),
        p.links.length ? h('div', { class: 'actions' }, linkButtons(p)) : '');
    renderMedia();
    document.getElementById('modal').showModal();
    return true;
}

export async function initProjects() {
    projects = (await (await fetch('./data/projects.json')).json()).projects.filter((p) => !p.draft);
    render();
    onLangChange(render);
    const modal = document.getElementById('modal');
    document.getElementById('m-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
    });
}
