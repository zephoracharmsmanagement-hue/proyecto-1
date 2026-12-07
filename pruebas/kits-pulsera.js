'use strict';
/* Los kits no dejan pagar sin su pulsera (2026-12-07).
 *
 * En kit-<id>.html, «Lo quiero completo» metía solo los charms en la bolsa: la
 * pulsera entraba cuando la clienta tocaba una talla, y si no la tocaba la
 * barra «Ir a pagar» la llevaba al pago con 3 piezas. Pagaba lo mismo que el
 * kit de 4 (la pulsera es la que sale gratis) y le llegaba sin pulsera. Se vio
 * en producción el 7-dic, desde los anuncios de Spider-Verse ($283.500) e
 * Inicial y signo ($255.600), en el grupo «hoy» de la llegada.
 *
 * Ahora la pulsera entra con los charms, sin talla, y el «Ir a pagar» de
 * siempre (comprar → pedirTallasBolsa) pide la talla antes de salir. Aquí se
 * comprueba en TODAS las páginas de kit:
 *   · tras «Lo quiero completo» la bolsa lleva la pulsera (sin talla) y sus charms;
 *   · «Ir a pagar» no sale de la página: abre la bolsa en la fila de la talla;
 *   · la talla tocada en la página completa ESA pulsera (no suma otra);
 *   · con talla, «Ir a pagar» sí lleva al pago.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const BASE = process.env.URL || 'http://localhost:8899';
const LOCAL = /\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE);
let fallos = 0;
const ok = (c, m, d) => { if (!c) fallos++; console.log(`  ${c ? '✓' : '✗ FALLA'} ${m}${d ? ' — ' + d : ''}`); };

const KITS = fs.readdirSync(RAIZ).filter(f => /^kit-.+\.html$/.test(f)).sort();
const bolsa = p => p.evaluate(() => JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}'));

async function main() {
  const b = await chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});
  console.log(`\nKits: la pulsera va en la bolsa desde «Lo quiero completo» (${KITS.length} páginas)`);
  for (const f of KITS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
    await ctx.route(/facebook|clarity|google|tiktok/, r => r.abort());
    /* Contra un servidor local, la disponibilidad (solo GET) se lee de producción:
       el stock.json del repo es el conteo de septiembre y deja kits sin piezas. */
    await ctx.route('**/.netlify/functions/**', async r => {
      const q = r.request();
      if (q.method() !== 'GET') return r.abort();
      if (!LOCAL) return r.continue();
      try { const u = new URL(q.url()); const res = await fetch('https://zephoracharms.com' + u.pathname + u.search);
        return r.fulfill({ status: res.status, contentType: res.headers.get('content-type') || 'application/json', body: await res.text() }); }
      catch (_) { return r.continue(); }
    });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/' + f, { waitUntil: 'networkidle' });
    const cta = p.locator('.kp-cta[data-kit-piezas]').first();
    if (!(await cta.count())) { ok(false, `${f}: tiene «Lo quiero completo»`); await ctx.close(); continue; }
    const [base, ...charms] = (await cta.getAttribute('data-kit-piezas')).split(',');
    await cta.click(); await p.waitForTimeout(400);
    const k = await bolsa(p);
    const bs = k.bases || [];
    ok(bs.length === 1 && bs[0].id === base && !bs[0].talla && charms.every(c => (k.charms || []).includes(c)),
      `${f}: «Lo quiero completo» pone ${base} (sin talla) y sus ${charms.length} charms`, JSON.stringify({ bases: bs, charms: k.charms }));

    /* «Ir a pagar» sin talla: no sale; abre la bolsa en la talla. */
    const antes = p.url();
    await p.locator('#dock-send').click(); await p.waitForTimeout(600);
    const abierta = await p.evaluate(() => { const s = document.getElementById('sheet'); return !!s && s.getAttribute('aria-hidden') === 'false'; });
    ok(p.url() === antes && abierta && await p.locator('#sheet .srow-t').count() > 0,
      `${f}: sin talla, «Ir a pagar» se queda y pide la talla en la bolsa`, p.url().replace(BASE, ''));
    if (!/checkout\.html/.test(p.url())) {
    await p.keyboard.press('Escape'); await p.evaluate(() => { const s = document.getElementById('sheet'); if (s && s.getAttribute('aria-hidden') === 'false') document.querySelector('#sheet-x')?.click(); });
    await p.waitForTimeout(300);
    } else { await p.goBack({ waitUntil: 'networkidle' }); }

    /* La talla de la página completa esa misma pulsera. */
    const t = p.locator(`.kit-tallas .tbtn[data-para="${base}"]:not([aria-disabled])`).first();
    if (await t.count()) {
      const talla = await t.getAttribute('data-talla');
      await t.click(); await p.waitForTimeout(300);
      const k2 = await bolsa(p);
      ok((k2.bases || []).length === 1 && k2.bases[0].id === base && k2.bases[0].talla === talla,
        `${f}: la talla ${talla} va a esa pulsera, sin sumar otra`, JSON.stringify(k2.bases));
      await p.locator('#dock-send').click(); await p.waitForURL(/checkout\.html/, { timeout: 4000 }).catch(() => {});
      ok(/checkout\.html/.test(p.url()), `${f}: con talla, «Ir a pagar» lleva al pago`);
    } else ok(false, `${f}: hay una talla con unidades para probar`);
    ok(!errs.length, `${f}: consola limpia`, errs.join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log(fallos ? `\nKits: ${fallos} en rojo` : '\nKits en verde ✓');
  if (fallos) process.exitCode = 1;
}
main().catch(e => { console.log('  ✗ FALLA la batería se cayó: ' + e.stack); process.exitCode = 1; });
