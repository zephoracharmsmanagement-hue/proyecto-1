'use strict';
/* Mejoras del celular (2026-11-28), de los datos de Clarity y de los pedidos
 * de la semana de Black Friday:
 *
 *   1 · «Avísame cuando llegue»: la función guarda la lista con permiso y
 *       nada más; la ventana de la tienda la abre lo agotado.
 *   2 · Campañas: lo agotado va junto, abajo, con su rótulo.
 *   3 · Pago corto: ciudad en un solo campo, medios compactos y barra fija.
 *   4 · «Tu pago no pasó» ofrece el otro crédito.
 *
 * Ninguna comprobación crea un pedido ni toca el inventario.
 */
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
const BASE = process.env.URL || 'http://localhost:8899';
const INV = require(path.join(RAIZ, 'assets', 'stock.json')).items;
const CAT = require(path.join(RAIZ, 'assets', 'catalogo.json'));

let fallos = 0;
const ok = (c, m, d) => { if (!c) fallos++; console.log(`  ${c ? '✓' : '✗ FALLA'} ${m}${d ? ' — ' + d : ''}`); };
const copia = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
function almacen() {
  const d = {};
  return { d,
    async get(k) { return d[k] ? copia(d[k]) : null; },
    async setJSON(k, v) { d[k] = copia(v); return { modified: true }; },
    async list() { return { blobs: Object.keys(d).map(key => ({ key })) }; } };
}

(async () => {
  console.log('\n1 · avisame.mjs: guarda la lista con permiso, y nada más');
  {
    const mod = await import(pathToFileURL(path.join(RAIZ, 'netlify', 'functions', 'avisame.mjs')).href);
    const s = almacen(); mod._interno.usar(s);
    const charm = Object.keys(INV).find(k => INV[k].tipo === 'charm' && CAT.nombres[k]);
    const brz = Object.keys(INV).find(k => INV[k].tallas && CAT.nombres[k]);
    const talla = Object.keys(INV[brz].tallas)[0];
    let n = 0;
    const pide = (cuerpo, cab) => mod.default(new Request('https://zephoracharms.com/.netlify/functions/avisame', {
      method: 'POST', headers: Object.assign({ 'content-type': 'application/json', 'x-nf-client-connection-ip': '10.0.0.' + (++n) }, cab || {}), body: JSON.stringify(cuerpo) }));
    let r = await pide({ id: charm, celular: '300 123 4567', acepta: true });
    ok(r.status === 200 && Object.keys(s.d).length === 1, 'con celular y permiso, guarda el aviso', Object.keys(s.d)[0]);
    const g = Object.values(s.d)[0];
    ok(g.celular === '3001234567' && g.acepta === true && g.id === charm && /solo para avisarme de esta pieza/.test(g.texto),
      'queda el celular limpio, la pieza y el texto exacto del permiso que aceptó');
    r = await pide({ id: charm, celular: '+57 300 123 4567', acepta: true });
    ok(r.status === 200 && Object.keys(s.d).length === 1, 'repetirlo (con +57 delante) no lo duplica');
    for (const [que, cuerpo] of [['"true" escrito', { id: charm, celular: '3009998877', acepta: 'true' }], ['1', { id: charm, celular: '3009998877', acepta: 1 }], ['nada', { id: charm, celular: '3009998877' }]]) {
      r = await pide(cuerpo);
      ok(r.status === 400 && Object.keys(s.d).length === 1, `sin el permiso como booleano true (${que}) no guarda nada — Ley 1581`);
    }
    r = await pide({ id: charm, celular: '6011234567', acepta: true });
    ok(r.status === 400, 'un fijo o un número incompleto se rechaza', String(r.status));
    r = await pide({ id: 'no-existe', celular: '3001234567', acepta: true });
    ok(r.status === 400, 'una pieza que no está en el catálogo se rechaza');
    r = await pide({ id: charm, celular: '3005556677', acepta: true, web: 'http://spam' });
    ok(r.status === 200 && Object.keys(s.d).length === 1, 'el campo trampa lleno recibe 200 y no guarda nada');
    r = await pide({ id: brz, talla, celular: '3001112233', acepta: true });
    r = await pide({ id: brz, talla: '99', celular: '3004445566', acepta: true });
    const ks = Object.keys(s.d);
    ok(ks.some(k => k.startsWith(brz + '|' + talla + '/')) && ks.some(k => k.startsWith(brz + '|-/')), 'un brazalete guarda su talla; una talla que no existe se ignora');
    const lee = cab => mod.default(new Request('https://zephoracharms.com/.netlify/functions/avisame', { headers: cab || {} }));
    delete process.env.VENTA_MANUAL_KEY;
    ok((await lee({ 'x-zephora-automation-key': '' })).status === 401, 'la lista no se lee sin clave');
    process.env.VENTA_MANUAL_KEY = 'clave-de-prueba';
    ok((await lee({ 'x-zephora-automation-key': 'otra' })).status === 401, 'ni con una clave equivocada');
    const l = await (await lee({ 'x-zephora-automation-key': 'clave-de-prueba' })).json();
    ok(l.total === 3 && l.piezas.some(x => x.id === charm && x.nombre === CAT.nombres[charm] && x.avisos.length === 1),
      'con la clave devuelve la lista por pieza, con nombre y celulares', `${l.total} avisos`);
    delete process.env.VENTA_MANUAL_KEY;
    const codigo = fs.readFileSync(path.join(RAIZ, 'netlify', 'functions', 'avisame.mjs'), 'utf8');
    ok(!/_correo|graph\.facebook|whatsapp\.com|fetch\(/.test(codigo), 'la función no le escribe a nadie: solo guarda');
    mod._interno.usar(null);
  }

  const b = await chromium.launch();
  const errores = [];
  const pagina = async (vp) => {
    const ctx = await b.newContext({ viewport: vp || { width: 390, height: 844 }, hasTouch: true });
    await ctx.route(/facebook\.(com|net)|clarity\.ms|addi\.com/, r => r.abort());
    const p = await ctx.newPage();
    p.on('pageerror', e => errores.push(e.message));
    return p;
  };

  console.log('\n2 · La ventana «Avísame» y lo agotado junto en las campañas');
  {
    const p = await pagina();
    let enviado = null;
    await p.route('**/.netlify/functions/avisame', r => { enviado = JSON.parse(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
    /* La disponibilidad en vivo, fingida: el conteo, con dos piezas de la
       campaña ya vendidas (una de las destacadas de arriba y otra de abajo). */
    const html = fs.readFileSync(path.join(RAIZ, 'campana-marvel.html'), 'utf8');
    const deArriba = /id="destacadas"[\s\S]*?data-id="([^"]+)"/.exec(html)[1];
    const deAbajo = /id="piezas"[\s\S]*?data-id="([^"]+)"/.exec(html)[1];
    await p.route('**/.netlify/functions/disponibilidad**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      fuente: 'conteo-menos-apartado',
      piezas: Object.keys(INV).filter(k => typeof INV[k].stock === 'number').map(k => ({ id: k, disponible: k === deArriba || k === deAbajo ? 0 : Math.max(INV[k].stock, 3) })),
      brazaletes: Object.keys(INV).filter(k => INV[k].tallas).map(k => ({ id: k, tallas: INV[k].tallas })) }) }));
    await p.goto(BASE + '/campana-marvel.html', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => document.body.classList.contains('con-stock'), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(500);
    const orden = await p.evaluate(() => [...document.querySelector('#piezas .grid').children].map(c => c.classList.contains('agot-rotulo') ? 'ROTULO' : (c.classList.contains('is-out') ? 'x' : 'o')).join(' '));
    const hayAgotadas = /x/.test(orden);
    ok(hayAgotadas, 'hay piezas agotadas en la campaña para comprobar', orden);
    if (hayAgotadas) {
      ok(/^(o )*ROTULO( x)+$/.test(orden), 'primero lo disponible, luego el rótulo y debajo todo lo agotado', orden);
      ok(await p.evaluate(() => !document.querySelector('#destacadas .pc.is-out')), 'ninguna agotada queda entre las destacadas de arriba');
      const bt = p.locator('.pc.is-out [data-avisame]').first();
      const id = await bt.getAttribute('data-avisame');
      ok(await p.evaluate(() => [...document.querySelectorAll('.pc.is-out')].every(c => c.querySelector('button[data-avisame]'))), 'cada agotada tiene su botón «Avísame cuando llegue»');
      await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(500);
      const h = await p.evaluate(() => { const x = document.querySelector('.avs-hoja'); const r = x.getBoundingClientRect();
        return { tx: x.innerText, marcada: document.getElementById('avs-ok').checked, dentro: r.top >= 0 && r.bottom <= innerHeight + 1, ancho: document.documentElement.scrollWidth <= innerWidth }; });
      ok(/Agotado por ahora/i.test(h.tx) && h.tx.includes(CAT.nombres[id]), 'se abre con el nombre de la pieza', CAT.nombres[id]);
      ok(h.marcada === false, 'la casilla del permiso llega SIN marcar');
      ok(h.dentro && h.ancho, 'la ventana cabe en la pantalla del celular');
      ok(!/diciembre|llega alrededor/i.test(h.tx), 'sin fecha confirmada no promete cuándo llega');
      await p.click('.avs-btn'); await p.waitForTimeout(150);
      ok(!enviado && /10 dígitos/.test(await p.locator('.avs-error').innerText()), 'sin celular no envía, y dice qué falta');
      await p.fill('#avs-cel', '300 123 4567'); await p.click('.avs-btn'); await p.waitForTimeout(150);
      ok(!enviado && /casilla/.test(await p.locator('.avs-error').innerText()), 'con celular pero sin marcar la casilla tampoco envía');
      await p.check('#avs-ok'); await p.click('.avs-btn'); await p.waitForTimeout(500);
      ok(enviado && enviado.id === id && enviado.celular === '3001234567' && enviado.acepta === true && enviado.pagina === 'campana-marvel.html',
        'con las dos cosas envía la pieza, el celular y el permiso', JSON.stringify(enviado));
      ok(await p.locator('.avs-listo').isVisible(), 'y confirma que quedó guardado');
      const add = p.locator('[data-avs-add]');
      if (await add.count()) {
        const sug = await add.getAttribute('data-avs-add');
        ok(INV[sug] && sug !== deArriba && sug !== deAbajo && CAT.grupos[sug] === CAT.grupos[id], 'la sugerencia «Mientras tanto, sí hay» es otra pieza del mismo grupo, con unidades', sug);
        await add.click(); await p.waitForTimeout(400);
        ok(await p.evaluate(s => JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}').charms.includes(s), sug), '«Agregar» la pone en el pedido y cierra la ventana');
      }
    }
    await p.context().close();
  }

  console.log('\n3 · Pago corto en el celular');
  {
    const p = await pagina();
    let pedido = null;
    await p.route('**/.netlify/functions/**', r => { if (/crear-pago/.test(r.request().url())) { pedido = JSON.parse(r.request().postData()); return r.fulfill({ status: 400, contentType: 'application/json', body: '{"error":"prueba"}' }); } return r.abort(); });
    const dos = Object.keys(INV).filter(k => INV[k].tipo === 'charm' && INV[k].stock >= 2 && CAT.nombres[k]).slice(0, 2);
    await p.goto(BASE + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify({ v: 1, cuando: Date.now(), charms: c, bases: [], pago: 'anticipado' })), dos);
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const e0 = await p.evaluate(() => ({ lugar: !document.getElementById('campo-lugar').hidden, ocultos: document.getElementById('geo-selects').classList.contains('geo-oculto'),
      par: getComputedStyle(document.querySelector('.dos--par')).gridTemplateColumns.split(' ').length, barra: document.getElementById('pagar-fijo').classList.contains('is-on'),
      pf: document.getElementById('pagar-fijo').innerText, total: document.querySelector('#res .tot-fin b').textContent, ancho: document.documentElement.scrollWidth <= innerWidth,
      altos: [...document.querySelectorAll('#ops-pago .op')].filter(o => o.offsetParent).map(o => Math.round(o.getBoundingClientRect().height)),
      largas: [...document.querySelectorAll('#ops-pago .op')].filter(o => o.offsetParent).map(o => [...o.querySelectorAll('.op-d:not(.op-tope)')].filter(d => d.offsetParent).length) }));
    ok(e0.lugar && e0.ocultos, 'la ciudad se pide en un solo campo; los dos selectores quedan plegados');
    ok(e0.par === 2, 'nombre y apellido van en una fila');
    ok(e0.barra && e0.pf.includes(e0.total) && /pagar/i.test(e0.pf), 'la barra fija muestra el total y el botón de pagar', e0.pf.replace(/\n+/g, ' | '));
    ok(e0.ancho, 'sin desborde a lo ancho');
    ok(e0.largas[0] === 1 && e0.largas.slice(1).every(n => n === 0) && e0.altos.slice(1).every(a => a < e0.altos[0]),
      'solo el medio elegido muestra la explicación larga; los demás, una línea', e0.altos.join(', '));
    await p.fill('#nombre', 'Laura'); await p.fill('#apellido', 'Gómez'); await p.fill('#celular', '3001234567'); await p.fill('#correo', 'laura@ejemplo.com');
    await p.fill('#direccion', 'Calle 1 # 2-3');
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250);
    await p.locator('#pf-btn').click(); await p.waitForTimeout(500);
    const mal = await p.evaluate(() => ({ mal: document.querySelector('[data-c="lugar"]').classList.contains('mal'), foco: document.activeElement.id }));
    ok(!pedido && mal.mal && mal.foco === 'lugar', 'pagar desde la barra sin ciudad no cobra: marca el campo de la ciudad y lleva allá');
    await p.locator('#lugar').click(); await p.keyboard.type('medel'); await p.waitForTimeout(250);
    const sug = await p.evaluate(() => [...document.querySelectorAll('#lugar-lista li')].map(l => l.textContent.trim()));
    ok(sug.length >= 1 && /^Medellín/.test(sug[0]), 'al escribir «medel» sugiere Medellín', sug.join(' · '));
    await p.locator('#lugar-lista li').first().dispatchEvent('pointerdown'); await p.waitForTimeout(250);
    let geo = await p.evaluate(() => [document.getElementById('depto').value, document.getElementById('ciudad').value, document.querySelector('[data-c="lugar"]').classList.contains('mal')]);
    ok(geo[0] === 'Antioquia' && geo[1] === 'Medellín' && geo[2] === false, 'elegirla llena departamento y ciudad, y quita el rojo', geo.join(' / '));
    await p.fill('#lugar', ''); await p.locator('#lugar').click(); await p.keyboard.type('bogota');
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(300);
    geo = await p.evaluate(() => [document.getElementById('depto').value, document.getElementById('ciudad').value]);
    ok(/Bogot/.test(geo[0]) && /Bogot/.test(geo[1]), 'escribir «bogota» sin tilde y seguir de largo la toma sola', geo.join(' / '));
    await p.fill('#lugar', ''); await p.locator('#lugar').click(); await p.keyboard.type('san');
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(300);
    geo = await p.evaluate(() => [document.getElementById('depto').value, document.getElementById('ciudad').value]);
    ok(!geo[0] && !geo[1], 'algo ambiguo («san») no adivina una ciudad');
    await p.fill('#lugar', ''); await p.locator('#lugar').click(); await p.keyboard.type('cali'); await p.keyboard.press('Enter');
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250);
    await p.locator('#confirmar').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !document.getElementById('pagar-fijo').classList.contains('is-on')), 'con el botón de siempre a la vista, la barra fija se quita');
    await p.locator('#confirmar').click(); await p.waitForTimeout(700);
    ok(pedido && pedido.cliente.depto === 'Valle del Cauca' && pedido.cliente.ciudad === 'Cali' && pedido.cliente.nombre === 'Laura',
      'el pedido sale con el departamento y la ciudad de siempre: las pasarelas y la guía reciben lo mismo', pedido ? pedido.cliente.ciudad + ', ' + pedido.cliente.depto : 'no salió');
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.locator('#lugar-manual').click();
    await p.selectOption('#depto', 'Antioquia'); await p.selectOption('#ciudad', { index: 2 });
    ok(await p.evaluate(() => document.getElementById('campo-lugar').hidden && !document.getElementById('geo-selects').classList.contains('geo-oculto') && !!document.getElementById('ciudad').value),
      '«Elegir por departamento» deja los dos selectores de antes, que siguen sirviendo');
    await p.context().close();

    const q = await pagina({ width: 1366, height: 800 });
    await q.route('**/.netlify/functions/**', r => r.abort());
    await q.goto(BASE + '/index.html', { waitUntil: 'domcontentloaded' });
    await q.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify({ v: 1, cuando: Date.now(), charms: c, bases: [], pago: 'anticipado' })), dos);
    await q.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await q.waitForTimeout(400);
    ok(await q.evaluate(() => getComputedStyle(document.getElementById('pagar-fijo')).display === 'none' && document.documentElement.scrollWidth <= innerWidth),
      'en computador no hay barra fija ni desborde');
    await q.context().close();
  }

  console.log('\n4 · «Tu pago no pasó» ofrece el otro crédito');
  {
    const g = fs.readFileSync(path.join(RAIZ, 'gracias.html'), 'utf8'), c = fs.readFileSync(path.join(RAIZ, 'checkout.html'), 'utf8');
    ok(/sistecredito:\(!SISTE_PAUSADO&&tSiste>=SISTE_MIN\)\?tSiste:null/.test(c), 'el pago guarda lo que costaría con Sistecrédito, solo si está activo y llega al mínimo');
    ok(/\['anticipado','contraentrega','addi','sistecredito'\]\.includes\(retomar\)/.test(c), 'y «retomar» acepta Sistecrédito');
    ok(/s\.addi&&fallo!=='ADDI'/.test(g) && /s\.sistecredito&&fallo!=='SISTECREDITO'/.test(g), 'si un crédito no aprobó, se ofrece el otro y no el mismo');
    ok(!/sin inter[eé]s[^']*Sistecr|Sistecr[^']*sin inter[eé]s/i.test(g.split("salida('sistecredito'")[1].split('\n')[0]), 'Sistecrédito sin «sin interés» ni número de cuotas');
  }

  ok(errores.length === 0, 'consola limpia', errores.join(' | '));
  await b.close();
  console.log(fallos ? `\nMejoras del celular: ${fallos} en rojo` : '\nMejoras del celular en verde ✓');
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
