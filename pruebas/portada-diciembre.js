'use strict';
/* Portada de diciembre de 2026 y tres atajos que salieron de Clarity (30-nov):
 *
 *   1 · El banner principal: dos imágenes propias que se turnan, cada una con
 *       versión de celular y de computador, y cada una con su botón. Solo el
 *       botón del banner que se ve se puede tocar.
 *   2 · «Desliza para ver más →» desliza de verdad.
 *   3 · En el pago, tocar una pieza del resumen lleva a la tienda con el pedido
 *       abierto, y al volver el formulario sigue como estaba.
 *
 * Ninguna comprobación crea un pedido ni toca el inventario.
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
const BASE = process.env.URL || 'http://localhost:8899';
const INV = require(path.join(RAIZ, 'assets', 'stock.json')).items;
const CAT = require(path.join(RAIZ, 'assets', 'catalogo.json'));

let fallos = 0;
const ok = (c, m, d) => { if (!c) fallos++; console.log(`  ${c ? '✓' : '✗ FALLA'} ${m}${d ? ' — ' + d : ''}`); };
const charms = Object.keys(INV).filter(k => INV[k].tipo === 'charm' && INV[k].stock >= 3 && CAT.precios[k] && !/^(letra|anillo)-/.test(k));

(async () => {
  const b = await chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});
  const errores = [];
  const pagina = async (vp) => {
    const ctx = await b.newContext({ viewport: vp, isMobile: vp.width < 700, hasTouch: vp.width < 700 });
    await ctx.route(/facebook\.(com|net)|clarity\.ms/, r => r.abort());
    await ctx.route('**/.netlify/functions/**', r => r.abort());
    const p = await ctx.newPage();
    p.on('pageerror', e => errores.push(e.message));
    return p;
  };

  console.log('\n1 · El banner principal');
  {
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const sec = html.slice(html.indexOf('<section class="hbanner">'), html.indexOf('</section>', html.indexOf('<section class="hbanner">')));
    const archivos = [...sec.matchAll(/assets\/([\w-]+\.webp)/g)].map(m => m[1]);
    ok(archivos.length === 4 && archivos.every(f => fs.existsSync(path.join(RAIZ, 'assets', f))),
      'dos banners, cada uno con su imagen de celular y de computador, y los cuatro archivos existen', archivos.join(', '));
    ok((sec.match(/<h1/g) || []).length === 1 && /fetchpriority="high"/.test(sec.split(/<div class="hbanner-slide[^"]*">/)[1] || ''),
      'un solo <h1> y la primera imagen con prioridad de carga');
    ok(!/black friday/i.test(sec) && !/\bantes\b|precio anterior/i.test(sec), 'sin restos de Black Friday ni «antes»');
  }
  for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 800 }]) {
    const en = vp.width < 700 ? 'celular' : 'computador';
    const p = await pagina(vp);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' }); await p.waitForTimeout(900);
    const v = await p.evaluate(() => {
      const ss = [...document.querySelectorAll('.hbanner-slide')];
      const cta = ss[0].querySelector('.hbanner-cta'), r = cta.getBoundingClientRect();
      const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { vis: ss.map(s => getComputedStyle(s).visibility).join(','), img: ss.map(s => s.querySelector('img').currentSrc.split('/').pop().split('?')[0]).join(','),
        toca: arriba && arriba.closest('a') ? arriba.closest('a').getAttribute('href') : '(otra cosa)', alto: Math.round(r.height),
        cabe: r.right <= innerWidth && r.bottom < document.querySelector('.hbanner-fixed').getBoundingClientRect().top + 30,
        desborde: document.documentElement.scrollWidth - innerWidth };
    });
    ok(v.vis === 'visible,hidden' && v.toca === 'coleccion-marvel.html',
      `${en}: al cargar se ve el primero y su botón lleva a la Colección Marvel (el otro no estorba)`, `${v.vis} · ${v.toca}`);
    ok(v.img.includes(vp.width < 700 ? 'celular' : 'escritorio') && !v.img.includes(vp.width < 700 ? 'escritorio' : 'celular'),
      `${en}: carga las imágenes de su tamaño`, v.img);
    ok(v.alto >= 44 && v.cabe && v.desborde <= 0, `${en}: el botón mide 44 px o más, cabe y no hay desborde`, `${v.alto} px`);
    /* El segundo, cuando le toca. */
    await p.evaluate(() => document.querySelectorAll('.hbanner-slide').forEach((s, i) => { s.style.animation = 'none'; s.style.opacity = i; s.style.visibility = i ? 'visible' : 'hidden'; }));
    const w = await p.evaluate(() => { const s = document.querySelectorAll('.hbanner-slide')[1], c = s.querySelector('.hbanner-cta'), r = c.getBoundingClientRect();
      const a = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { toca: a && a.closest('a') ? a.closest('a').getAttribute('href') : '', color: getComputedStyle(s.querySelector('h2')).color }; });
    ok(w.toca === '#charms' && /rgb\(42, 31, 46\)/.test(w.color), `${en}: el segundo (fondo claro) lleva el texto oscuro y su botón va a los charms`, `${w.toca} · ${w.color}`);
    await Promise.all([p.waitForURL(/coleccion-marvel\.html/, { timeout: 8000 }).catch(() => {}), (async () => {
      await p.evaluate(() => document.querySelectorAll('.hbanner-slide').forEach((s, i) => { s.style.opacity = i ? 0 : 1; s.style.visibility = i ? 'hidden' : 'visible'; }));
      await p.click('.hbanner-slide:first-child .hbanner-cta');
    })()]);
    ok(/coleccion-marvel\.html/.test(p.url()), `${en}: tocar el botón del primero abre la Colección Marvel`);
    await p.context().close();
  }

  console.log('\n2 · «Desliza para ver más»');
  {
    const p = await pagina({ width: 390, height: 844 });
    await p.goto(BASE + '/index.html', { waitUntil: 'load' }); await p.waitForTimeout(900);
    const r = await p.evaluate(async () => {
      const out = [];
      for (const h of [...document.querySelectorAll('.rail-hint')].filter(x => x.offsetParent)) {
        const caja = h.closest('.rail-wrap') || h.parentNode;
        const rod = [...caja.querySelectorAll('*')].find(e => e.scrollWidth > e.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(e).overflowX));
        if (!rod) { out.push('sin carrusel'); continue; }
        rod.style.scrollBehavior = 'auto'; rod.scrollLeft = 0;
        h.scrollIntoView({ block: 'center' }); h.click();
        await new Promise(s => setTimeout(s, 700));
        out.push(rod.scrollLeft > 50 ? 'ok' : 'NO SE MOVIÓ');
      }
      return out;
    });
    ok(r.length >= 3 && r.every(x => x === 'ok'), 'en celular, tocarlo mueve su carrusel, en todos los que hay', r.join(', '));
    const rol = await p.evaluate(() => [...document.querySelectorAll('.rail-hint')].every(h => h.getAttribute('role') === 'button' && h.tabIndex === 0));
    ok(rol, 'y se puede usar con teclado (es un botón para los lectores de pantalla)');
    await p.context().close();
  }

  console.log('\n3 · Del resumen del pago a modificar la selección, sin perder lo escrito');
  for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
    const en = vp.width < 700 ? 'celular' : 'computador';
    const p = await pagina(vp);
    await p.goto(BASE + '/terminos.html', { waitUntil: 'load' });
    await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify(c)),
      { v: 1, base: null, bases: [], charms: charms.slice(0, 2), empaques: [], pago: 'anticipado', cuando: Date.now() });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'load' }); await p.waitForTimeout(700);
    await p.fill('#nombre', 'Laura'); await p.fill('#direccion', 'Calle 1 # 2-3');
    /* En celular el resumen está plegado: se abre como lo haría la clienta. */
    await p.evaluate(() => { const r = document.querySelector('#res-lineas .rrow'); if (!r.offsetParent) { const bar = document.getElementById('res-bar'); if (bar) bar.click(); } });
    await p.waitForTimeout(300);
    await Promise.all([p.waitForURL(/index\.html/, { timeout: 8000 }).catch(() => {}), p.evaluate(() => document.querySelector('#res-lineas .rrow').click())]);
    await p.waitForTimeout(900);
    const t = await p.evaluate(() => ({ url: location.pathname + location.search, abierta: document.getElementById('sheet').getAttribute('aria-hidden') === 'false' || document.getElementById('sheet').classList.contains('is-open') || document.body.classList.contains('sheet-open'),
      filas: document.querySelectorAll('#sheet-body .srow').length }));
    ok(/index\.html$/.test(t.url) && t.abierta && t.filas === 2, `${en}: tocar una pieza abre la tienda con el pedido a la vista, y la dirección queda limpia`, JSON.stringify(t));
    await p.goto(BASE + '/checkout.html', { waitUntil: 'load' }); await p.waitForTimeout(700);
    const f = await p.evaluate(() => ({ n: document.getElementById('nombre').value, d: document.getElementById('direccion').value }));
    ok(f.n === 'Laura' && f.d === 'Calle 1 # 2-3', `${en}: al volver al pago, lo escrito sigue ahí`, JSON.stringify(f));
    await p.context().close();
  }

  ok(!errores.length, 'consola limpia', errores.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallos ? `\nPortada de diciembre: ${fallos} en rojo` : '\nPortada de diciembre en verde ✓');
  process.exit(fallos ? 1 : 0);
})();
