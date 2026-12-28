/** Atajo para crear elementos: h('p', { class: 'x' }, 'texto', otroNodo). Nunca usa innerHTML. */
export function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat().filter((c) => c != null));
    return node;
}

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
        e.target.classList.add('is-in');
        observer.unobserve(e.target);
    });
}, { rootMargin: '0px 0px -8% 0px' });

export const reveal = (root = document) =>
    root.querySelectorAll('.reveal:not(.is-in)').forEach((node) => observer.observe(node));
