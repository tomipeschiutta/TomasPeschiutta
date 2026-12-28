/** Terminal de la portada: se presenta sola y después acepta comandos. */
import { h, calm } from './dom.js';
import { t, pick, getLang, onLangChange } from './i18n.js';
import { listProjects, openProject } from './projects.js';
import { getStack } from './content.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const past = [];
let at = 0, touched = false, actions;

const goTo = (id) => $(id).scrollIntoView();
const row = (a, b) => h('div', { class: 'row' }, a, h('span', {}, b));
const cmdButton = (text, cmd = text) => h('button', { type: 'button', onclick: () => run(cmd) }, text);

const commands = {
    help: () => ['whoami', 'ls', 'open', 'stack', 'cv', 'contact', 'lang', 'theme', 'clear'].map((c) =>
        row(c === 'open' ? 'open …' : cmdButton(c), t(`term.help.${c}`))),
    whoami: () => t('term.whoami'),
    ls: () => listProjects().map((p) => row(cmdButton(p.id, `open ${p.id}`), pick(p.context))),
    open: (id) => (openProject(id) ? t('term.opening') : [t('term.which'), ...commands.ls()]),
    stack: () => getStack().map((g) => row(pick(g.title), g.items.join(', '))),
    cv: () => { $('cv-link').click(); return t('term.cv'); },
    contact: () => { goTo('contacto'); return 'tomipeschiutta@gmail.com'; },
    projects: () => { goTo('proyectos'); return t('term.opening'); },
    lang: () => { actions.lang(); },
    theme: () => { actions.theme(); return 'ok'; },
    clear: () => { $('term-out').replaceChildren(); },
    sudo: () => t('term.sudo'),
};
const alias = { ayuda: 'help', '?': 'help', proyectos: 'ls', dir: 'ls', abrir: 'open', cat: 'open', cd: 'open', contacto: 'contact', idioma: 'lang', tema: 'theme', limpiar: 'clear', cls: 'clear' };

function print(cmd, result) {
    if (cmd != null) $('term-out').append(h('div', { class: 'term__cmd' }, cmd));
    if (result) $('term-out').append(h('div', { class: 'term__out' }, result));
    $('term-body').scrollTop = $('term-body').scrollHeight;
}

function run(line) {
    touched = true;
    const [raw, ...args] = line.trim().toLowerCase().split(/\s+/);
    if (!raw) return;
    const name = Object.hasOwn(alias, raw) ? alias[raw] : raw;
    if (name === 'clear') return commands.clear();
    if (Object.hasOwn(commands, name)) print(line, commands[name](args[0]?.replace(/\/$/, '')));
    else if (listProjects().some((p) => p.id === name)) print(line, commands.open(name));
    else print(line, `${raw}: ${t('term.unknown')}`);
}

async function intro() {
    for (const cmd of ['whoami', 'ls']) {
        if (touched) return;
        if (!calm) {
            const line = h('div', { class: 'term__cmd caret' });
            $('term-out').append(line);
            for (const ch of cmd) { await wait(75); line.append(ch); }
            await wait(280);
            line.remove();
        }
        if (touched) return;
        print(cmd, commands[cmd]());
        if (!calm) await wait(450);
    }
}

const renderKeys = () => $('term-keys').replaceChildren(...['help', 'ls', 'stack', 'cv', 'contact'].map((c) => cmdButton(c)));

export function initTerminal(handlers) {
    actions = handlers;
    const input = $('term-in');
    $('term-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        past.push(input.value); at = past.length;
        run(input.value);
        input.value = '';
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
            input.value = past[at] ?? '';
        }
    });
    $('term-body').addEventListener('click', (e) => {
        if (!e.target.closest('button, a') && !getSelection().toString()) input.focus({ preventScroll: true });
    });
    const mode = document.querySelector('.status__mode');
    input.addEventListener('focus', () => { mode.textContent = 'INSERT'; mode.classList.add('is-insert'); });
    input.addEventListener('blur', () => { mode.textContent = 'NORMAL'; mode.classList.remove('is-insert'); });
    renderKeys();
    // Se presenta recién cuando se la ve.
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); intro(); } }, { threshold: 0.35 });
    seen.observe($('term'));
    onLangChange(() => { touched = true; commands.clear(); print('whoami', commands.whoami()); print('ls', commands.ls()); });
}
