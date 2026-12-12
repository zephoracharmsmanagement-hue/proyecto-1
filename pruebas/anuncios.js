'use strict';
/* Páginas de anuncio (2026-12-07): anuncio-<clave>.html, una por anuncio.
 *
 * Pedido del propietario: la llegada de un anuncio tiene que ser sencilla, con
 * forma de página de producto, y dejar ver las joyas ahí mismo (foto y video)
 * y agregarlas. Las escribe herramientas/gen_anuncios.py y a cada una se llega
 * por la «ruta» de herramientas/gen_llegada.py, sin tocar ningún anuncio.
 *
 * Aquí se comprueba:
 *   1. en los archivos: el generador está al día, ninguna página es para el
 *      buscador, llevan un solo píxel y la etiqueta de Clarity de SU anuncio,
 *      Addi no se carga al abrir, y el precio escrito es el de calcular();
 *   2. en el navegador, en TODAS: abren sin errores, muestran las joyas del
 *      anuncio, la ficha abre con su video, la bolsa llega vacía, y el botón
 *      grande agrega justo las piezas del anuncio y da el total escrito;
 *   3. la ruta: cada anuncio (su nombre real en utm_content) cae en su página,
 *      conserva utm y fbclid y no arrastra el carrito armado (p=);
 *      ?llegada=hoy se queda en la página de siempre.
 */
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const BASE = process.env.URL || 'http://localhost:8899';
const LOCAL = /\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE);
const { calcular } = require(path.join(RAIZ, 'netlify', 'functions', '_precios.js'));
let fallos = 0;
const ok = (c, m, d) => { if (!c) fallos++; console.log(`  ${c ? '✓' : '✗ FALLA'} ${m}${d ? ' — ' + d : ''}`); };
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const num = t => Number(String(t || '').replace(/[^\d]/g, ''));

const PAGS = fs.readdirSync(RAIZ).filter(f => /^anuncio-.+\.html$/.test(f)).sort();
const clave = f => f.replace(/^anuncio-|\.html$/g, '');

/* Lo que agrega el botón grande de cada página, leído del propio archivo. */
function delBoton(h) {
  let m = h.match(/class="btn kp-cta" data-kit-piezas="([^"]+)"/);
  if (m) { const [b, ...cs] = m[1].split(','); return { bases: [b], charms: cs }; }
  m = h.match(/data-an-llevar='([^']+)'/);
  return m ? JSON.parse(m[1]) : null;
}

console.log('\n1 · En los archivos');
ok(PAGS.length >= 17, `hay una página por anuncio (${PAGS.length})`);
{
  const py = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [path.join(RAIZ, 'herramientas', 'gen_anuncios.py')],
    { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
  if (py.error) console.log('  (sin python en este equipo: no se comprueba que el generador esté al día)');
  else ok(py.status === 0 && /todo al d/.test(py.stdout), 'gen_anuncios.py no cambiaría nada: las páginas están al día',
    (py.stdout + py.stderr).trim().split('\n').slice(0, 3).join(' | '));
}
const ruta = leer('index.html').match(/<!-- ruta-llegada[^>]*-->([\s\S]*?)<!-- \/ruta-llegada -->/);
ok(!!ruta, 'la portada lleva la ruta');
const conPagina = ruta ? (ruta[1].match(/\[("[a-z0-9-]+",?)+\]\.indexOf\(a\)/) || [''])[0].match(/"[^"]+"/g).map(s => s.slice(1, -1)) : [];
ok(conPagina.length === PAGS.length && conPagina.every(c => PAGS.includes(`anuncio-${c}.html`)),
  'la ruta solo manda a páginas que existen, y a todas', conPagina.filter(c => !PAGS.includes(`anuncio-${c}.html`)).join(', ') || undefined);

const malas = { buscador: [], pixel: [], clarity: [], ruta: [], addi: [], precio: [], copia: [], lf: [] };
const PRECIOS = {};
PAGS.forEach(f => {
  const h = leer(f), c = clave(f);
  if (!/<meta name="robots" content="noindex/.test(h) || /rel="canonical"/.test(h) || /application\/ld\+json/.test(h)) malas.buscador.push(f);
  if ((h.match(/fbq\('init'/g) || []).length !== 1) malas.pixel.push(f);
  if ((h.match(/"llegada_anuncio","([^"]+)"/g) || []).join() !== `"llegada_anuncio","${c}"`) malas.clarity.push(f);
  if (/ruta-llegada|location\.replace\("(anuncio-|llegada\.html)/.test(h)) malas.ruta.push(f);
  if (!/IntersectionObserver[\s\S]{0,300}widgets\.addi\.com|widgets\.addi\.com[\s\S]{0,400}IntersectionObserver/.test(h)
    || /test\(location\.hostname\)&&document\.head\.appendChild/.test(h)) malas.addi.push(f);
  if (/precio anterior|en vez de|>antes[ :<]/i.test(h.slice(h.indexOf('<body')).replace(/<!--[^]*?-->/g, ''))) malas.copia.push(f);
  if (/[^\r]\n/.test(h)) malas.lf.push(f);
  const p = h.match(/<p class="kp-precio">Las (\d+) piezas: <b>([^<]+)<\/b> <s>([^<]+)<\/s><\/p>/);
  if (!p) return;                                   // anuncio de una joya: el precio es el de su página de producto
  const k = delBoton(h) || (() => { const v = h.match(/class="vit an-vit an-fichas" data-vit="([^"]+)"/)[1].split(',');
    return { bases: v.filter(x => /^pulsera-/.test(x)), charms: v.filter(x => !/^pulsera-/.test(x)) }; })();
  const r = calcular({ bases: k.bases.map(id => ({ id, talla: null })), charms: k.charms, pago: 'anticipado' });
  const cuota = h.match(/<p class="pp-cuotas">[^<]*<b>([^<]+)<\/b>/), addi = h.match(/<addi-widget price="(\d+)"/);
  const aho = h.match(/GRATIS · ahorras ([^<]+)</);
  PRECIOS[f] = r.total;
  if (Number(p[1]) !== k.bases.length + k.charms.length || num(p[2]) !== r.total || num(p[3]) !== r.brutoCharms + r.brutoBrazalete
    || !cuota || num(cuota[1]) !== Math.ceil(r.total / 3) || !addi || Number(addi[1]) !== r.total || !aho || num(aho[1]) !== r.descuento) malas.precio.push(f);
});
ok(!malas.buscador.length, 'ninguna es para el buscador (noindex, sin canonical ni datos de otra página)', malas.buscador.join(', ') || undefined);
ok(!malas.pixel.length, 'un solo píxel en cada una', malas.pixel.join(', ') || undefined);
ok(!malas.clarity.length, 'cada una le dice a Clarity de qué anuncio es', malas.clarity.join(', ') || undefined);
ok(!malas.ruta.length, 'ninguna lleva la ruta: ya llegó, no vuelve a saltar', malas.ruta.join(', ') || undefined);
ok(!malas.addi.length, 'el widget de Addi se carga al acercarse, no al abrir', malas.addi.join(', ') || undefined);
ok(!malas.precio.length, `el precio, el ahorro, la cuota y el de Addi son los de calcular() (${Object.keys(PRECIOS).length} colecciones)`, malas.precio.join(', ') || undefined);
ok(!malas.copia.length, 'ninguna dice «antes», «precio anterior» ni «en vez de»', malas.copia.join(', ') || undefined);
ok(!malas.lf.length, 'un solo fin de línea, como el resto de las páginas', malas.lf.join(', ') || undefined);

/* Los anuncios que corren, con su nombre (el utm_content que pone Meta) y la
   página que abren. La bolsa armada (p=) de algunos enlaces no debe pasar. */
const ANUNCIOS = [
  ['NAV · D1 · Oferta', 'index.html', 'oferta'],
  ['NAV · D2 · Tus héroes', 'campana-marvel.html', 'tus-heroes'],
  ['NAV · D3 · Inicial y signo', 'kit-inicial-y-signo.html', 'inicial-signo'],
  ['NAV · D4 · Llegó el Doctor Doom', 'producto-doctor-doom.html', 'doom'],
  ['NAV · D5 · Spider-Verse', 'kit-spider-verse.html', 'spider-verse'],
  ['A1 · Dos pulseras', 'coleccion-marvel.html', 'dos-pulseras'],
  ['RT · Las 2 pulseras van gratis', 'coleccion-marvel.html', 'dos-pulseras-hulk'],
  ['Kit Avengers · 3 cuotas', 'coleccion-marvel.html', 'kit-cuotas'],
  ['Carrusel · Arma tu equipo', 'coleccion-marvel.html', 'equipo'],
  ['Carrusel · Arma tu equipo', 'producto-iron-man.html', 'pieza-iron-man'],
  ['Carrusel · Arma tu equipo', 'producto-doctor-doom.html', 'pieza-doctor-doom'],
  ['Carrusel · Arma tu equipo', 'producto-pulsera-avengers.html', 'pulsera'],
  ['NAV · Avengers marmol · Coleccion · 2026-12-12', 'index.html', 'avengers-marmol'],
  ['NAV · Avengers marmol · Coleccion · 2026-12-12', 'coleccion-marvel.html', 'avengers-marmol'],
];

async function contexto(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
  /* Una sola regla: nada que no sea GET sale, la medición no carga, y contra un
     servidor local la disponibilidad y los videos se leen de producción. */
  await ctx.route('**/*', async r => {
    const q = r.request(), u = new URL(q.url());
    if (/facebook|clarity|google-analytics|googletagmanager|tiktok|addi\.com|app\.netlify\.com|netlify-cdp|\/\.netlify\/scripts\//.test(q.url())) return r.abort();
    if (q.method() !== 'GET') return r.abort();
    if (LOCAL && u.pathname.startsWith('/.netlify/functions/')) {
      try { const res = await fetch('https://zephoracharms.com' + u.pathname + u.search);
        return r.fulfill({ status: res.status, contentType: res.headers.get('content-type') || 'application/json', body: await res.text() }); }
      catch (_) { return r.abort(); }
    }
    if (LOCAL && u.pathname.startsWith('/media/')) return r.fulfill({ status: 302, headers: { location: 'https://zephoracharms.com' + u.pathname } });
    return r.continue();
  });
  return ctx;
}
const bolsa = p => p.evaluate(() => { const c = window.zcTienda.carrito(); return { bases: c.bases.map(x => x.id), charms: c.charms.slice(), total: window.zcTienda.cuenta(c).total }; });

async function main() {
  const b = await chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});

  console.log(`\n2 · Cada página, en el celular (${PAGS.length})`);
  for (const f of PAGS) {
    const ctx = await contexto(b), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
    /* Llega como desde el anuncio, con un carrito en el enlace: no debe entrar. */
    const r0 = await p.goto(`${BASE}/${f}?utm_source=ig&utm_content=x&fbclid=abc`, { waitUntil: 'load', timeout: 60000 }).catch(() => null);
    /* Las joyas del anuncio: la vitrina (.an-vit) o, en las de forma de portada
       (gen_anuncio_portada.py), las tarjetas de #ap-foto. */
    const JOYAS = '.an-vit .vit-it, #ap-foto article.pc';
    await p.waitForFunction(s => window.zcTienda && document.querySelectorAll(s).length > 0, JOYAS, { timeout: 30000 }).catch(() => {});
    await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    const d = await p.evaluate(JOYAS => ({
      joyas: [...document.querySelectorAll(JOYAS)].map(i => i.dataset.vid || i.dataset.id),
      agot: [...document.querySelectorAll('.an-vit .vit-it--agot')].map(i => i.dataset.vid),
      ancho: document.documentElement.scrollWidth,
      rotas: [...document.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth && i.offsetParent && i.loading !== 'lazy').map(i => i.getAttribute('src')),
      fijos: [...document.querySelectorAll('.sec *,.social *,.story *,.pe *,.trust-sec *,.an-mas *,.an-info *,.foot *')].filter(e => getComputedStyle(e).position === 'fixed').map(e => e.className || e.id || e.tagName),
      pestanas: [...document.querySelectorAll('.vit:not(.an-vit) .vit-tab')].length,
      h1: (document.querySelector('h1') || {}).textContent,
    }), JOYAS);
    const k0 = await bolsa(p).catch(() => null);
    const base = `${f}:`;
    ok(r0 && r0.status() === 200 && !errs.length, `${base} abre sin errores`, errs[0]);
    ok(d.joyas.length >= 4 && d.pestanas >= 3, `${base} muestra las joyas del anuncio (${d.joyas.length}) y el carrusel con las demás colecciones`);
    ok(d.ancho <= 390 && !d.rotas.length, `${base} cabe en la pantalla y no tiene fotos rotas`, d.rotas[0] || (d.ancho > 390 ? d.ancho + ' px' : undefined));
    ok(!d.fijos.length, `${base} nada fijo a la pantalla queda dentro de un bloque que se dibuja tarde`, d.fijos.slice(0, 3).join(', ') || undefined);
    ok(k0 && !k0.bases.length && !k0.charms.length, `${base} la bolsa llega vacía`);

    /* La ficha: al tocar la foto de una joya se abre con su video real. */
    const it = p.locator(JOYAS).first();
    await it.scrollIntoViewIfNeeded(); await it.locator('img').first().click(); await p.waitForTimeout(900);
    const fx = await p.evaluate(() => { const e = document.getElementById('ficha'); return { abierta: !!e && !e.hidden, video: e ? e.querySelectorAll('video').length : 0 }; });
    ok(fx.abierta && fx.video === 1, `${base} la ficha abre con la foto y su video`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    await p.evaluate(() => { const e = document.getElementById('ficha'); if (e && !e.hidden) { const x = e.querySelector('button'); if (x) x.click(); } });
    await p.waitForTimeout(200);

    /* El botón grande de las páginas de colección. */
    const h = leer(f), k = delBoton(h);
    if (k) {
      const libre = id => !d.agot.includes(id);
      const bt = p.locator('button.kp-cta');
      await p.evaluate(() => scrollTo(0, 0)); await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(800);
      const k1 = await bolsa(p);
      const espB = k.bases.filter(libre), espC = k.charms.filter(libre);
      ok(k1.bases.slice().sort().join() === espB.slice().sort().join() && k1.charms.slice().sort().join() === espC.slice().sort().join(),
        `${base} «Agregar las ${k.bases.length + k.charms.length}» pone en la bolsa justo las piezas del anuncio`, JSON.stringify(k1));
      if (!d.agot.length) ok(k1.total === PRECIOS[f], `${base} y la bolsa da el total escrito en la página`, `${k1.total} ≠ ${PRECIOS[f]}`);
      else console.log(`    (agotadas hoy: ${d.agot.join(', ')}; no se compara el total)`);
      if (k.bases.length === 1) {
        /* La talla tocada en la página completa ESA pulsera. */
        const t = p.locator('.kp-txt .kit-tallas [data-talla]:not([aria-disabled="true"])').first();
        if (await t.count()) {
          await t.click(); await p.waitForTimeout(400);
          const c = await p.evaluate(() => window.zcTienda.carrito().bases);
          ok(c.length === 1 && !!c[0].talla, `${base} la talla tocada arriba completa la pulsera de la bolsa`, JSON.stringify(c));
        }
      }
    } else if (/class="btn kp-cta" href="#mas"/.test(h)) {
      await p.evaluate(() => scrollTo(0, 0)); await p.locator('a.kp-cta').click(); await p.waitForTimeout(900);
      const v = await p.evaluate(() => { const r = document.getElementById('mas').getBoundingClientRect(); return { top: Math.round(r.top), tabs: [...document.querySelectorAll('#mas .vit-tab')].slice(0, 2).map(t => t.textContent.trim()) }; });
      ok(v.top < 400 && v.top > -200 && /Iniciales/.test(v.tabs[0]) && /Zodiaco/.test(v.tabs[1]),
        `${base} el botón baja al carrusel, que abre en Iniciales y Zodiaco`, JSON.stringify(v));
    }
    await ctx.close();
  }

  console.log('\n3 · La ruta: cada anuncio cae en su página');
  for (const [nombre, desde, c] of ANUNCIOS) {
    const ctx = await contexto(b), p = await ctx.newPage();
    const q = new URLSearchParams({ utm_source: 'ig', utm_medium: 'paid', utm_content: nombre, fbclid: 'abc123', p: 'pulsera-avengers,iron-man,hulk' });
    await p.goto(`${BASE}/${desde}?${q}`, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
    await p.waitForURL(/\/anuncio-/, { timeout: 15000 }).catch(() => {});
    await p.waitForFunction(() => !!window.zcTienda, null, { timeout: 30000 }).catch(() => {});
    const u = new URL(p.url());
    const k = await bolsa(p).catch(() => ({ bases: ['?'], charms: [] }));
    ok(u.pathname.endsWith(`/anuncio-${c}.html`) && u.searchParams.get('utm_content') === nombre && u.searchParams.get('fbclid') === 'abc123' && !u.searchParams.has('p'),
      `«${nombre}» en ${desde} → anuncio-${c}.html, con su utm y fbclid y sin el carrito del enlace`, u.pathname + u.search);
    ok(!k.bases.length && !k.charms.length, `   y la bolsa llega vacía`, JSON.stringify(k));
    await ctx.close();
  }
  {
    const ctx = await contexto(b), p = await ctx.newPage();
    await p.goto(`${BASE}/kit-spider-verse.html?utm_content=${encodeURIComponent('NAV · D5 · Spider-Verse')}&llegada=hoy`, { waitUntil: 'load' });
    await p.waitForTimeout(500);
    ok(new URL(p.url()).pathname.endsWith('/kit-spider-verse.html'), '?llegada=hoy deja la página de siempre (para revisar)');
    await p.goto(`${BASE}/producto-iron-man.html?utm_content=otro+anuncio&fbclid=x`, { waitUntil: 'load' });
    await p.waitForTimeout(500);
    ok(new URL(p.url()).pathname.endsWith('/producto-iron-man.html'), 'un anuncio que no está en la tabla se queda en su página');
    await p.goto(`${BASE}/producto-iron-man.html`, { waitUntil: 'load' });
    await p.waitForTimeout(400);
    ok(new URL(p.url()).pathname.endsWith('/producto-iron-man.html'), 'y quien entra sin anuncio también');
    await p.evaluate(() => { try { localStorage.removeItem('zephora.carrito.v1'); } catch (_) {} });
    await p.goto(`${BASE}/index.html?utm_content=${encodeURIComponent('RT · Así la preparamos')}&fbclid=x`, { waitUntil: 'load' });
    await p.waitForTimeout(500);
    ok(/\/(index\.html)?$/.test(new URL(p.url()).pathname), '«Así la preparamos» sin bolsa guardada sigue en la portada, como antes');
    await ctx.close();
  }

  await b.close();
  console.log(fallos ? `\nPáginas de anuncio: ${fallos} en rojo` : '\nPáginas de anuncio en verde ✓');
  if (fallos) process.exitCode = 1;
}
main().catch(e => { console.log('  ✗ FALLA la batería se cayó: ' + e.stack); process.exitCode = 1; });
