/** Experiencia, formación y stack desde data/site.json. */
import { h, reveal } from './dom.js';
import { pick, onLangChange } from './i18n.js';

let data;
export const getStack = () => data?.stack ?? [];

function render() {
    document.getElementById('log').replaceChildren(...data.experience.map((e) =>
        h('li', { class: `reveal${e.current ? ' is-now' : ''}` },
            h('span', { class: 'log__when' }, pick(e.period)),
            h('div', {}, h('h3', {}, pick(e.org)), h('p', {}, pick(e.title)), h('p', {}, pick(e.desc))))));

    document.getElementById('edu').replaceChildren(...data.education.map((e) =>
        h('li', { class: 'reveal' }, h('span', { class: 'log__when' }, e.period), h('strong', {}, pick(e.title)), `${e.org}. ${pick(e.note)}.`)));
    document.getElementById('langs').textContent = pick(data.languages);

    const sp = (c, text) => h('span', { class: c }, text);
    document.getElementById('code').replaceChildren(
        h('div', {}, sp('w', 'const '), sp('v', 'stack'), ' = {'),
        ...data.stack.map((g) => h('div', { class: 'in' }, sp('k', pick(g.title).toLowerCase()), ': [',
            g.items.flatMap((x, i) => [i ? ', ' : '', sp('s', `'${x}'`)]), '],')),
        h('div', {}, '};'));
    reveal();
}

export async function initContent() {
    data = await (await fetch('./data/site.json')).json();
    render();
    onLangChange(render);
}
