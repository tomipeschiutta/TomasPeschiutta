import { initI18n } from './i18n.js';
import { reveal } from './dom.js';
import { initUi, toggleLang, toggleTheme } from './ui.js';
import { initContent } from './content.js';
import { initProjects } from './projects.js';
import { initTerminal } from './terminal.js';
import { initBackground } from './background.js';
import { initBadge } from './badge.js';
import { initForm } from './form.js';

await initI18n().catch((e) => console.error('[i18n]', e));   // el HTML ya trae el texto en español
reveal();
initForm();
initBackground();
initBadge();
const loaded = await Promise.allSettled([initContent(), initProjects()]);
loaded.filter((r) => r.status === 'rejected').forEach((r) => console.error('[datos]', r.reason));
initUi();
initTerminal({ lang: toggleLang, theme: toggleTheme });
