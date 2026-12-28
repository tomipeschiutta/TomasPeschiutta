/**
 * Genera el CV en PDF (español e inglés). Experiencia y proyectos salen de los mismos datos
 * que usa el sitio; lo propio del CV (sobre mí, habilidades, secundario) está acá abajo.
 *   node cv/generar.mjs
 * Usa el Chrome o Edge instalado; no hay dependencias.
 */
import { readFileSync, writeFileSync, mkdtempSync, existsSync, statSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aca = dirname(fileURLToPath(import.meta.url));
const root = join(aca, '..');
const read = (f) => JSON.parse(readFileSync(join(root, 'public/data', f), 'utf8'));
const { projects } = read('projects.json');
const site = read('site.json');
const foto = `data:image/jpeg;base64,${readFileSync(join(aca, 'foto.jpg')).toString('base64')}`;
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(existsSync);
if (!browser) throw new Error('No encontré Chrome ni Edge');

const TEXT = {
    es: {
        titulo: 'Desarrollador Full-Stack', sobre: 'Sobre mí', info: 'Información personal', contacto: 'Contacto', edu: 'Educación', hab: 'Habilidades', idiomas: 'Idiomas', exp: 'Experiencia', proy: 'Proyectos', linea: 'En línea',
        sobreTexto: 'Desarrollador full-stack. Soy una persona organizada, puntual y responsable, con buenas relaciones interpersonales. Me destaco por el buen trabajo en equipo, el buen trato con las personas y la rápida toma de decisiones.',
        infoLineas: ['Disponibilidad: Full Time', 'Experiencia en desarrollo desde 2017'],
        lugar: 'Jesús María, Córdoba',
        secundario: ['Colegio Nuestra Señora del Huerto', 'Bachiller con orientación en Ciencias Naturales (2008-2013)'],
        habilidades: ['TypeScript, JavaScript, React, Next.js, HTML5, CSS', 'Node.js, Express, PHP, Python, APIs REST', 'Apps móviles: Flutter, React Native, Expo', 'Bases de datos (PostgreSQL, SQL Server, MySQL, SQLite, Firebase)', 'Publicación en Google Play y App Store', 'Servidores Linux, hosting y redes', 'Git, GitHub Actions, Docker', 'Análisis de datos (Power BI)', 'Software de administración y paquete Office'],
        lenguas: ['Español: Nativo', 'Inglés: Avanzado'],
        lineaTexto: 'Más detalle, capturas y enlaces a las tiendas en mi sitio web.',
    },
    en: {
        titulo: 'Full-Stack Developer', sobre: 'About me', info: 'Personal information', contacto: 'Contact', edu: 'Education', hab: 'Skills', idiomas: 'Languages', exp: 'Experience', proy: 'Projects', linea: 'Online',
        sobreTexto: 'Full-stack developer. I am organized, punctual and responsible, with good interpersonal skills. I stand out for teamwork, for how I deal with people and for making decisions quickly.',
        infoLineas: ['Availability: Full Time', 'Developing software since 2017'],
        lugar: 'Jesús María, Córdoba, Argentina',
        secundario: ['Colegio Nuestra Señora del Huerto', 'High school diploma, Natural Sciences (2008-2013)'],
        habilidades: ['TypeScript, JavaScript, React, Next.js, HTML5, CSS', 'Node.js, Express, PHP, Python, REST APIs', 'Mobile apps: Flutter, React Native, Expo', 'Databases (PostgreSQL, SQL Server, MySQL, SQLite, Firebase)', 'Google Play and App Store releases', 'Linux servers, hosting and networking', 'Git, GitHub Actions, Docker', 'Data analysis (Power BI)', 'Management software and Office suite'],
        lenguas: ['Spanish: Native', 'English: Advanced'],
        lineaTexto: 'More detail, screenshots and store links on my website.',
    },
};
const ICON = {
    tel: '<path d="M7 4l3 4-2 2c1 2.500 3.500 5 6 6l2-2 4 3c0 2-1.500 3.500-3.500 3.500C10 20.500 3.500 14 3.500 7.500 3.500 5.500 5 4 7 4z"/>',
    mail: '<path d="M2 5h20l-10 8z"/><path d="M2 7.500V19h20V7.500l-10 8z"/>',
    lugar: '<path fill-rule="evenodd" d="M12 1.500a7.500 7.500 0 0 0-7.500 7.500C4.500 14.500 12 22.500 12 22.500S19.500 14.500 19.500 9A7.500 7.500 0 0 0 12 1.500zM12 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
    web: '<path fill="none" stroke="#fff" stroke-width="1.700" d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zM2.500 12h19M12 2.500c-6 6-6 13 0 19M12 2.500c6 6 6 13 0 19"/>',
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fila = (icono, texto, url) => `<p class="fila"><svg viewBox="0 0 24 24" fill="#fff">${ICON[icono]}</svg>${url ? `<a href="${url}">${texto}</a>` : `<span>${texto}</span>`}</p>`;
const tmp = mkdtempSync(join(tmpdir(), 'cv-'));

for (const lang of ['es', 'en']) {
    const T = TEXT[lang];
    const p = (f) => esc(typeof f === 'string' ? f : f[lang]);
    const lista = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const html = `<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><title>Tomás Peschiutta — CV</title>
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact }
body { font: 9pt/1.42 Tahoma, Verdana, sans-serif; color: #222 }
a { color: inherit; text-decoration: none }
.hoja { width: 210mm; height: 296.8mm; display: grid; grid-template-columns: 84mm 1fr; overflow: hidden }
.hoja + .hoja { break-before: page }
aside { background: #4a5a80; color: #fff; padding: 9mm 7mm; font-size: 10.2pt; line-height: 1.6 }
aside img { display: block; width: 70mm; height: 69.500mm; object-fit: cover }
h1 { font: 700 29pt/1.25 Arial, sans-serif; letter-spacing: .02em; margin: 6mm 0 1mm -1mm }
.puesto { font: 700 12.500pt Arial, sans-serif }
h2 { font: 700 15.500pt/1.2 Arial, sans-serif; text-transform: uppercase; margin-bottom: 2mm }
aside h2 { margin-top: 8mm }
.fila { display: flex; align-items: center; gap: 5mm; margin-top: 3.500mm; font: 700 9.200pt/1.3 Arial, sans-serif }
.fila svg { width: 7mm; flex: none }
main { padding: 10mm 9mm 0 }
main h2 { padding-left: 5mm; color: #1d1d1d }
main section + section { margin-top: 5mm }
h3 { font: 700 11.500pt/1.3 Arial, sans-serif; color: #2a2a2a }
.sub { font: 700 9.300pt/1.35 Arial, sans-serif; color: #1d1d1d; margin: .6mm 0 }
.item + .item { margin-top: 3mm }
ul { padding-left: 5mm; list-style: none }
li { position: relative; font: 700 9pt/1.62 Arial, sans-serif }
li::before { content: '◆'; position: absolute; left: -4.500mm; font-size: 5pt; line-height: 14.500pt }
.dos .item + .item { margin-top: 5.500mm }
.dos main { font-size: 9.800pt; line-height: 1.5 }
.tec { color: #4a5a80; font-weight: 700; font-size: 9pt }
</style>
<div class="hoja"><aside>
<img src="${foto}" alt=""><h1>TOMÁS PESCHIUTTA</h1><p class="puesto">${T.titulo}</p>
<h2>${T.sobre}</h2><p>${T.sobreTexto}</p>
<h2>${T.info}</h2>${T.infoLineas.map((x) => `<p>${x}</p>`).join('')}
<h2>${T.contacto}</h2>${fila('tel', '3525-632610', 'tel:+543525632610')}${fila('mail', 'tomipeschiutta@gmail.com', 'mailto:tomipeschiutta@gmail.com')}${fila('lugar', T.lugar)}${fila('web', 'tomaspeschiutta.com.ar', 'https://tomaspeschiutta.com.ar')}
</aside><main>
<section><h2>${T.edu}</h2>
<div class="item"><h3>${T.secundario[0]}</h3><p class="sub">${T.secundario[1]}</p></div>
${[...site.education].reverse().map((e) => `<div class="item"><h3>${esc(e.org)}</h3><p class="sub">${p(e.title)} (${e.period.replace(' — ', '-')})</p><p>${p(e.note)}</p></div>`).join('')}</section>
<section><h2>${T.hab}</h2>${lista(T.habilidades)}</section>
<section><h2>${T.idiomas}</h2>${lista(T.lenguas)}</section>
<section><h2>${T.exp}</h2>${site.experience.map((e) => `<div class="item"><h3>${p(e.org)}</h3><p class="sub">${p(e.period).replace('—', '-')} · ${p(e.title)}</p><p>${p(e.cv ?? e.desc)}</p></div>`).join('')}</section>
</main></div>
<div class="hoja dos"><aside><h1 style="margin-top:0">TOMÁS PESCHIUTTA</h1><p class="puesto">${T.titulo}</p>
<h2>${T.linea}</h2><p>${T.lineaTexto}</p>
${[['tomaspeschiutta.com.ar'], ['argencore.com.ar', 'https://www.argencore.com.ar'], ['cuentik.com.ar', 'https://www.cuentik.com.ar'], ['github.com/tomipeschiutta']].map(([t, u]) => fila('web', t, u ?? `https://${t}`)).join('')}
</aside><main><section><h2>${T.proy}</h2>${projects.filter((x) => !x.draft).map((x) => `<div class="item"><h3>${p(x.title)}</h3><p class="sub">${p(x.context)} (${p(x.year).replace(' — ', '-')})</p><p>${p(x.cv)}</p><p class="tec">${x.stack.map(esc).join(', ')}</p></div>`).join('')}</section></main></div></html>`;
    const src = join(tmp, `${lang}.html`);
    const out = join(root, `public/cv/Tomas-Peschiutta-CV-${lang}.pdf`);
    writeFileSync(src, html);
    execFileSync(browser, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(tmp, 'perfil')}`, '--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(src).href], { stdio: 'ignore' });
    console.log(out, statSync(out).size);
}
try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome puede tardar en soltar el perfil */ }
