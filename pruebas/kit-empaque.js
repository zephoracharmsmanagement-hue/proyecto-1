'use strict';
/* Kit de empaque (2026-11-30, pedido del propietario): bolsa, caja y sobre; uno
 * para brazalete y otro para charm, al mismo precio.
 *
 *   1 · El servidor: cuánto cobra, cuándo lo rebaja, qué rechaza, y que el kit
 *       no es una pieza (ni promo, ni envío, ni catálogo de Meta, ni ranking).
 *   2 · El carrito de la tienda: lo ofrece solo con disponibilidad real, lo
 *       suma al total, respeta «uno por joya» y lo rebaja al pasar el umbral.
 *   3 · La página de pago: mismo total que el servidor, y el kit viaja en
 *       `empaques` hacia crear-pago.
 *
 * Ninguna comprobación crea un pedido ni toca el inventario.
 */
const path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
const BASE = process.env.URL || 'http://localhost:8899';
const P = require(path.join(RAIZ, 'netlify', 'functions', '_precios.js'));
const INV = require(path.join(RAIZ, 'assets', 'stock.json')).items;
const CAT = require(path.join(RAIZ, 'assets', 'catalogo.json'));
const K = CAT.reglas.kitEmpaque;

let fallos = 0;
const ok = (c, m, d) => { if (!c) fallos++; console.log(`  ${c ? '✓' : '✗ FALLA'} ${m}${d ? ' — ' + d : ''}`); };
const num = s => +String(s).replace(/\D/g, '');

/* Charms con unidades de sobra en el conteo, del más caro al más barato. */
const charms = Object.keys(INV).filter(k => INV[k].tipo === 'charm' && INV[k].stock >= 3 && CAT.precios[k] && !/^(letra|anillo)-/.test(k))
  .sort((a, b) => CAT.precios[b] - CAT.precios[a]);
const [A, B, C, D, E] = charms;
const KB = K.items[0].id, KC = K.items[1].id;
const REB = Math.round(K.precio * (100 - K.pct) / 100);

(async () => {
  console.log('\n1 · El servidor');
  {
    ok(K && K.precio === 30000 && K.desde === 300000 && K.pct === 50 && K.items.length === 2,
      'la regla está en catalogo.json: $30.000, mitad de precio desde $300.000, dos kits', JSON.stringify(K));
    ok(K.items.every(x => INV[x.id] && INV[x.id].tipo === 'empaque' && !CAT.precios[x.id] && !CAT.nombres[x.id]),
      'los kits están en el inventario como «empaque» y NO en la tabla de piezas');

    for (const ahora of [Date.parse('2026-11-30T12:00:00-05:00'), Date.parse('2026-12-05T12:00:00-05:00')]) {
      const cuando = new Date(ahora).toISOString().slice(0, 10);
      const sin = P.calcular(P.leerPedido({ charms: [A, B] }), ahora);
      const con = P.calcular(P.leerPedido({ charms: [A, B], empaques: [KC] }), ahora);
      ok(sin.subtotal < K.desde && con.total === sin.total + K.precio && con.empaque === K.precio && !con.empaqueRebajado
        && con.subtotal === sin.subtotal && con.envio === sin.envio && con.descuento === sin.descuento,
        `${cuando}: con joyas por debajo del umbral, un kit suma su precio y no mueve nada más`, `${sin.total} → ${con.total}`);

      /* Suficientes charms para pasar el umbral ya con la promo. */
      let lista = [A, B, C];
      while (P.calcular(P.leerPedido({ charms: lista }), ahora).subtotal < K.desde) lista = lista.concat(charms[lista.length % 5]);
      const s2 = P.calcular(P.leerPedido({ charms: lista }), ahora);
      const c2 = P.calcular(P.leerPedido({ charms: lista, empaques: [KC, KB] }), ahora);
      ok(c2.total === s2.total + 2 * REB && c2.empaqueRebajado && c2.empaqueLista === 2 * K.precio && c2.gratis.join() === s2.gratis.join(),
        `${cuando}: pasando el umbral, cada kit queda a mitad de precio y la promo no cambia`, `${lista.length} charms, ${s2.subtotal}: ${s2.total} → ${c2.total}`);
      const det = P.detallar(P.leerPedido({ charms: lista, empaques: [KC, KB, KC] }), ahora);
      const dk = det.filter(l => l.empaque);
      const c3 = P.calcular(P.leerPedido({ charms: lista, empaques: [KC, KB, KC] }), ahora);
      ok(dk.length === 2 && dk.find(l => l.id === KC).unidades === 2 && dk.find(l => l.id === KC).precio === 2 * REB
        && dk.every(l => l.gratis === 0 && l.lista === K.precio * l.unidades)
        && det.reduce((s, l) => s + l.precio, 0) - c3.descuento + c3.envio === c3.total,
        `${cuando}: las líneas del pedido (correo, hoja, Addi) suman el total con los kits a lo cobrado`);
    }

    /* El kit no hace llegar al umbral ni a la promo. */
    const casi = P.leerPedido({ charms: [A, B, C], empaques: [KC, KC, KC] });
    const cc = P.calcular(casi), ss = P.calcular(P.leerPedido({ charms: [A, B, C] }));
    ok(cc.gratis.length === ss.gratis.length && cc.subtotal === ss.subtotal && cc.envio === ss.envio,
      'tres charms y tres kits no son seis piezas: ni pieza gratis ni otro envío', `gratis ${cc.gratis.length}`);

    const rechaza = (cuerpo, opc) => { try { P.leerPedido(cuerpo, opc); return ''; } catch (e) { return e instanceof P.PedidoInvalido ? e.message : 'OTRO ERROR ' + e.message; } };
    ok(/no tiene piezas/.test(rechaza({ empaques: [KC] })), 'un pedido de solo kits se rechaza');
    ok(/un kit de empaque por cada joya/.test(rechaza({ charms: [A], empaques: [KC, KB] })), 'más kits que joyas se rechaza');
    ok(/desconocido/.test(rechaza({ charms: [A], empaques: [A] })) && /desconocido/.test(rechaza({ charms: [KC] })),
      'un charm no pasa por kit ni un kit por charm');
    ok(/lista/.test(rechaza({ charms: [A], empaques: 'empaque-charm' })), '`empaques` que no es lista se rechaza');
    ok(rechaza({ empaques: [KC, KC, KC] }, { soloInventario: true }) === '', 'un ajuste de inventario sí puede ser solo de kits');
    ok(P.leerPedido({ charms: [A] }).empaques.length === 0, 'sin `empaques`, el pedido de siempre');

    /* Inventario: se revisa y se aparta como cualquier unidad. */
    const ped = P.leerPedido({ charms: [A, B], empaques: [KC, KC] });
    ok(P.skusDeInventario(ped).includes(KC), 'el kit entra en lo que se le pregunta al inventario');
    let msg = '';
    try { P.comprobarInventario(ped, { [A]: 5, [B]: 5, [KC]: 1 }); } catch (e) { msg = e.message; }
    ok(/Kit de empaque para charm: pediste 2 y queda 1/.test(msg), 'si no alcanzan los kits, lo dice con su nombre', msg.slice(0, 90));
    msg = '';
    try { P.comprobarInventario(ped, { [A]: 5, [B]: 5, [KC]: 0 }); } catch (e) { msg = e.message; }
    ok(/Kit de empaque para charm se agotó/.test(msg), 'y si se agotó, también');

    const fs = require('fs');
    const lee = f => fs.readFileSync(path.join(RAIZ, 'netlify', 'functions', f), 'utf8');
    ok(/empaquesDe\(pedido\)\.forEach/.test(lee('_inventario.mjs')), 'itemsDe() de _inventario.mjs aparta los kits');
    ok(/tipo === 'empaque'\) return/.test(lee('catalogo-meta.mjs')), 'el catálogo de Meta no lleva el kit');
    ok(/tipo !== 'empaque'/.test(lee('mas-vendidos.mjs')), 'el ranking de más vendidos tampoco');
    ok(/empaques,\n/.test(lee('disponibilidad.mjs').replace(/\r/g, '')), 'disponibilidad lo entrega aparte, en `empaques`');
  }

  const b = await chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});
  const errores = [];
  /* La disponibilidad en vivo, fingida: el conteo (mínimo 3 de cada charm) y
     tantos kits como diga `kits`. */
  const disp = kits => JSON.stringify({ fuente: 'conteo-menos-apartado',
    piezas: Object.keys(INV).filter(k => typeof INV[k].stock === 'number' && INV[k].tipo !== 'empaque').map(k => ({ id: k, disponible: Math.max(INV[k].stock, 3) })),
    brazaletes: Object.keys(INV).filter(k => INV[k].tallas).map(k => ({ id: k, tallas: INV[k].tallas })),
    empaques: kits == null ? [] : K.items.map(x => ({ id: x.id, nombre: x.n, disponible: kits, agotado: kits === 0 })) });
  const pagina = async (vp, kits, ruta) => {
    const ctx = await b.newContext({ viewport: vp, isMobile: vp.width < 700, hasTouch: vp.width < 700 });
    await ctx.route(/facebook\.(com|net)|clarity\.ms/, r => r.abort());
    await ctx.route('**/.netlify/functions/disponibilidad**', r => r.fulfill({ status: 200, contentType: 'application/json', body: disp(kits) }));
    await ctx.route('**/.netlify/functions/{mas-vendidos,vendidas,resenas,descuento-suscripcion}**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errores.push(e.message));
    await p.goto(BASE + '/' + ruta, { waitUntil: 'networkidle' });
    return p;
  };
  const agregar = async (p, id) => { await p.evaluate(i => document.querySelector('.pc[data-id="' + i + '"] .pc-add').click(), id); await p.waitForTimeout(150); };
  const estado = p => p.evaluate(() => {
    const c = document.getElementById('emp-of');
    return { visible: !!c && !c.hidden, texto: c ? c.textContent.replace(/\s+/g, ' ') : '',
      botones: c ? [...c.querySelectorAll('[data-emp-add]')].map(x => x.dataset.empAdd) : [],
      filas: [...document.querySelectorAll('#sheet-body .srow--emp')].map(r => r.textContent.replace(/\s+/g, ' ')),
      total: document.getElementById('v-tot').textContent, dock: document.getElementById('dock-p').textContent,
      renglon: (document.getElementById('row-emp') || {}).hidden === false ? document.getElementById('row-emp').textContent : '',
      guardado: (JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}').empaques || []).join(),
      desborde: document.documentElement.scrollWidth - innerWidth };
  });

  console.log('\n2 · El carrito de la tienda');
  for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 800 }]) {
    const en = vp.width < 700 ? 'celular' : 'computador';
    const p = await pagina(vp, 10, 'index.html');
    await p.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    let e = await estado(p);
    ok(!e.visible, `${en}: con el carrito vacío no se ofrece`);
    await agregar(p, A); await agregar(p, B);
    await p.evaluate(() => document.getElementById('dock-open').click()); await p.waitForTimeout(500);
    e = await estado(p);
    const joyas = num(e.total);
    ok(e.visible && e.botones.length === 2 && /Te faltan/.test(e.texto) && e.texto.includes('$30.000') && !/−50/.test(e.texto),
      `${en}: con dos charms se ofrecen los dos kits a $30.000 y dice cuánto falta`, e.texto.slice(0, 120));
    ok(joyas < K.desde && e.texto.includes('$' + (K.desde - joyas).toLocaleString('es-CO').replace(/,/g, '.')),
      `${en}: lo que falta es el umbral menos las joyas`, `joyas ${joyas}`);
    await p.click('[data-emp-add="' + KC + '"]'); await p.waitForTimeout(200);
    e = await estado(p);
    ok(num(e.total) === joyas + K.precio && num(e.dock) === joyas + K.precio && e.filas.length === 1 && /Kit de empaque/.test(e.renglon) && e.guardado === KC,
      `${en}: agregar un kit suma $30.000 al total, a la barra y queda guardado`, `${e.total} · ${e.renglon}`);
    await p.click('[data-emp-add="' + KB + '"]'); await p.waitForTimeout(200);
    e = await estado(p);
    ok(e.botones.length === 0 && /un kit por cada joya/.test(e.texto) && num(e.total) === joyas + 2 * K.precio,
      `${en}: con dos joyas y dos kits ya no deja agregar más, y lo dice`);
    ok(e.desborde <= 0, `${en}: sin desborde horizontal`, String(e.desborde));
    /* Quitar una joya deja un solo kit. */
    await p.evaluate(() => document.querySelector('#sheet-body .srow:not(.srow--emp) .srow-x').click()); await p.waitForTimeout(250);
    e = await estado(p);
    ok(e.filas.length === 1 && e.guardado.split(',').length === 1, `${en}: al quitar una joya sobra un kit y se va solo`, e.guardado);
    /* Pasar el umbral. */
    await p.evaluate(() => document.getElementById('sheet-x').click());
    for (const id of [B, C, D, E, A]) await agregar(p, id);
    await p.evaluate(() => document.getElementById('dock-open').click()); await p.waitForTimeout(500);
    e = await estado(p);
    const sel = await p.evaluate(() => JSON.parse(localStorage.getItem('zephora.carrito.v1')));
    const srv = P.calcular(P.leerPedido({ charms: sel.charms, bases: sel.bases, empaques: sel.empaques, pago: sel.pago }));
    ok(srv.empaqueRebajado && /−50/.test(e.texto) && /cada kit te queda en \$15\.000/.test(e.texto) && /\$30\.000\s*\$15\.000/.test(e.filas[0]),
      `${en}: pasando de $300.000 en joyas el kit se ve tachado a $15.000`, e.filas[0]);
    ok(num(e.total) === srv.total, `${en}: el total del carrito es el del servidor`, `${e.total} · servidor ${srv.total}`);
    if (vp.width < 700 && process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, 'kit-carrito.png') });
    await p.context().close();
  }
  {
    const p = await pagina({ width: 390, height: 844 }, 0, 'index.html');
    await p.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    await agregar(p, A);
    await p.evaluate(() => document.getElementById('dock-open').click()); await p.waitForTimeout(400);
    ok(!(await estado(p)).visible, 'con los kits agotados no se ofrece');
    await p.context().close();
    const q = await pagina({ width: 390, height: 844 }, null, 'index.html');
    await q.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    await agregar(q, A);
    await q.evaluate(() => document.getElementById('dock-open').click()); await q.waitForTimeout(400);
    ok(!(await estado(q)).visible, 'sin dato de kits en la disponibilidad tampoco');
    await q.context().close();
  }

  console.log('\n3 · La página de pago');
  for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 800 }]) {
    const en = vp.width < 700 ? 'celular' : 'computador';
    for (const [caso, carrito] of [
      ['bajo el umbral', { charms: [A, B], empaques: [KC] }],
      ['sobre el umbral', { charms: [A, B, C, D, E, A], empaques: [KC, KB, KC] }],
      ['más kits que joyas (carrito manipulado)', { charms: [A], empaques: [KC, KB, KC] }]]) {
      const p = await pagina(vp, 10, 'terminos.html');
      await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify(Object.assign({ v: 1, base: null, bases: [], pago: 'anticipado', cuando: Date.now() }, c))), carrito);
      let enviado = null;
      await p.route('**/.netlify/functions/crear-pago', r => { enviado = JSON.parse(r.request().postData()); r.abort(); });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
      const v = await p.evaluate(() => ({ total: document.getElementById('res-total').textContent,
        filas: [...document.querySelectorAll('#res-lineas .rrow')].map(r => r.textContent.replace(/\s+/g, ' ')).filter(x => /Kit/.test(x)),
        totales: document.getElementById('res-totales').textContent.replace(/\s+/g, ' '),
        desborde: document.documentElement.scrollWidth - innerWidth }));
      /* A lo sumo un kit por joya: lo que pase de ahí no llega al resumen. */
      const emp = carrito.empaques.slice(0, carrito.charms.length);
      const srv = P.calcular(P.leerPedido({ charms: carrito.charms, empaques: emp }));
      ok(num(v.total) === srv.total, `${en}, ${caso}: el total en pantalla es el del servidor`, `${v.total} · kits ${emp.length}`);
      ok(v.filas.length >= 1 && /kits? de empaque/i.test(v.totales) && (srv.empaqueRebajado ? /−50 %/.test(v.totales) && v.filas.some(f => /\$\d+\.000\$\d+\.000/.test(f.replace(/\s/g, ''))) : !/−50 %/.test(v.totales)),
        `${en}, ${caso}: el kit sale en el resumen` + (srv.empaqueRebajado ? ', tachado y con −50 %' : ' a su precio'), v.filas.join(' | '));
      ok(v.desborde <= 0, `${en}, ${caso}: sin desborde`, String(v.desborde));
      await p.context().close();
    }
  }
  {
    /* El pedido que sale hacia crear-pago lleva `empaques`. Se llena el formulario y se corta la petición. */
    const p = await pagina({ width: 1366, height: 900 }, 10, 'terminos.html');
    await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify(c)),
      { v: 1, base: null, bases: [], charms: [A, B], empaques: [KC], pago: 'anticipado', cuando: Date.now() });
    let enviado = null;
    await p.route('**/.netlify/functions/crear-pago', r => { enviado = JSON.parse(r.request().postData()); r.abort(); });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const fuente = require('fs').readFileSync(path.join(RAIZ, 'checkout.html'), 'utf8');
    ok(/charms:carrito\.charms,\s*empaques:empaquesDe\(carrito\),\s*pago:carrito\.pago/.test(fuente),
      'el pedido que va a crear-pago lleva `empaques`');
    await p.context().close();
  }

  console.log('\n4 · La casilla del pago, la franja de la ficha y las preguntas frecuentes');
  const BZ = Object.keys(INV).find(k => INV[k].tallas && CAT.precios[k]);
  const TZ = Object.keys(INV[BZ].tallas)[0];
  for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
    const en = vp.width < 700 ? 'celular' : 'computador';
    const abrirPago = async (kits, carrito) => {
      const p = await pagina(vp, kits, 'terminos.html');
      await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify(Object.assign({ v: 1, base: null, bases: [], empaques: [], pago: 'anticipado', cuando: Date.now() }, c))), carrito);
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
      return p;
    };
    const ver = p => p.evaluate(() => ({ oculta: document.getElementById('extra-kit').hidden, marcada: document.getElementById('con-kit').checked,
      abierta: !document.getElementById('campo-kit').hidden, sub: document.getElementById('kit-sub').textContent,
      ops: [...document.querySelectorAll('#campo-kit [data-kit]')].map(c => c.dataset.kit + (c.checked ? '✓' : '') + (c.disabled ? '✗' : '')),
      texto: document.getElementById('campo-kit').textContent.replace(/\s+/g, ' '), total: document.getElementById('res-total').textContent,
      guardado: (JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}').empaques || []).join(),
      alto: document.getElementById('extra-kit').getBoundingClientRect().height, altoDed: document.getElementById('con-dedicatoria').closest('.extra').getBoundingClientRect().height,
      desborde: document.documentElement.scrollWidth - innerWidth }));

    let p = await abrirPago(10, { charms: [A, B] });
    let v = await ver(p);
    const base = num(v.total);
    ok(!v.oculta && !v.marcada && !v.abierta && /\$30\.000$/.test(v.sub) && v.alto <= v.altoDed + 30,
      `${en}: en el pago el kit es una casilla cerrada, del tamaño de la de la dedicatoria, con su precio`, `${v.sub} · ${Math.round(v.alto)} px`);
    await p.check('#con-kit'); await p.waitForTimeout(200);
    v = await ver(p);
    ok(v.abierta && v.ops.join() === KC + '✓' && num(v.total) === base + K.precio && v.guardado === KC && /Te faltan/.test(v.texto),
      `${en}: marcarla la abre y, con un solo kit posible (solo charms), lo agrega: +$30.000`, `${v.ops.join()} · ${v.total}`);
    await p.uncheck('#con-kit'); await p.waitForTimeout(200);
    v = await ver(p);
    ok(!v.abierta && num(v.total) === base && v.guardado === '', `${en}: desmarcarla lo quita y el total vuelve`, v.total);
    ok(v.desborde <= 0, `${en}: sin desborde`, String(v.desborde));
    await p.context().close();

    p = await abrirPago(10, { charms: [A, B, C, D, E], bases: [{ id: BZ, talla: TZ }], base: { id: BZ, talla: TZ } });
    v = await ver(p);
    ok(/\$15\.000 \(−50 %\)$/.test(v.sub), `${en}: sobre el umbral la casilla ya dice $15.000`, v.sub);
    await p.check('#con-kit'); await p.waitForTimeout(200);
    v = await ver(p);
    const b2 = num(v.total);
    ok(v.abierta && v.ops.length === 2 && v.ops.every(o => !/✓/.test(o)) && v.guardado === '' && /cada kit te queda en \$15\.000/.test(v.texto),
      `${en}: con brazalete y charms ofrece los dos kits y no agrega ninguno por su cuenta`, v.ops.join());
    await p.check('[data-kit="' + KB + '"]'); await p.waitForTimeout(200);
    v = await ver(p);
    ok(num(v.total) === b2 + REB && v.guardado === KB, `${en}: elegir el de brazalete suma $15.000`, v.total);
    await p.context().close();

    p = await abrirPago(10, { charms: [A, B], empaques: [KC] });
    v = await ver(p);
    ok(v.marcada && v.abierta && v.ops.includes(KC + '✓'), `${en}: si el kit viene del carrito, la casilla llega marcada y abierta`);
    await p.context().close();
    p = await abrirPago(0, { charms: [A, B] });
    ok((await ver(p)).oculta, `${en}: sin kits disponibles la casilla no aparece`);
    await p.context().close();

    /* La franja de la ficha. */
    const f = await pagina(vp, 10, 'producto-' + A + '.html');
    await f.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    await f.waitForTimeout(300);
    let k = await f.evaluate(() => { const c = document.getElementById('pp-kit'); return { hay: !!c && !c.hidden, texto: c ? c.textContent.replace(/\s+/g, ' ') : '', desborde: document.documentElement.scrollWidth - innerWidth }; });
    ok(k.hay && /kit de empaque/.test(k.texto) && k.texto.includes('$30.000') && /desde \$300\.000/.test(k.texto) && k.desborde <= 0,
      `${en}: la ficha de un charm ofrece el kit de charm bajo los botones`, k.texto.slice(0, 110));
    await f.evaluate(() => document.querySelector('[data-kit-ficha]').click()); await f.waitForTimeout(400);
    const g = await f.evaluate(() => JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}'));
    k = await f.evaluate(() => document.getElementById('pp-kit').textContent);
    ok((g.charms || []).join() === A && (g.empaques || []).join() === KC && /En tu pedido/.test(k),
      `${en}: «Agregar» con el carrito vacío mete la pieza y su kit`, JSON.stringify([g.charms, g.empaques]));
    await f.context().close();
    const f0 = await pagina(vp, 0, 'producto-' + A + '.html');
    await f0.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    await f0.waitForTimeout(300);
    ok(await f0.evaluate(() => { const c = document.getElementById('pp-kit'); return !c || c.hidden; }), `${en}: sin kits disponibles la ficha no ofrece nada`);
    await f0.context().close();
    const fb = await pagina(vp, 10, 'producto-' + BZ + '.html');
    await fb.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    await fb.waitForTimeout(300);
    ok(await fb.evaluate(() => { const c = document.getElementById('pp-kit'); return !!c && !c.hidden && /Bolsa, caja,/.test(c.textContent); }),
      `${en}: la ficha de un brazalete ofrece el kit de brazalete`);
    await fb.context().close();
  }
  {
    const fs = require('fs');
    const faq = fs.readFileSync(path.join(RAIZ, 'preguntas-frecuentes.html'), 'utf8');
    const env = fs.readFileSync(path.join(RAIZ, 'envios-y-devoluciones.html'), 'utf8');
    const gen = fs.readFileSync(path.join(RAIZ, 'herramientas', 'gen_paginas.py'), 'utf8');
    const ld = JSON.parse(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/.exec(faq)[1]);
    ok(/¿Qué trae el kit de empaque y cuánto cuesta\?<\/summary>/.test(faq) && /sin costo: todos los pedidos llegan en su <b>caja<\/b>/.test(faq)
      && ld.mainEntity.some(q => /kit de empaque y cuánto/.test(q.name)),
      'preguntas frecuentes explica el kit y mantiene que la caja de siempre va sin costo (también en los datos estructurados)');
    ok(/kit de empaque/.test(env) && /¿Qué trae el kit de empaque/.test(gen) && /kit de empaque/.test(gen.slice(gen.indexOf('1. Cobertura'))),
      'la página de envíos lo menciona, y el generador de estas páginas trae los mismos textos');
    /* Los números de esos textos son los de la regla: si cambia el precio, esto avisa. */
    const cop = n => '$' + n.toLocaleString('es-CO').replace(/,/g, '.');
    ok([faq, env].every(x => x.includes(cop(K.precio)) && x.includes(cop(K.desde)) && x.includes(cop(REB))),
      'los precios escritos en esas páginas son los de la regla', [K.precio, K.desde, REB].map(cop).join(' · '));
  }

  console.log('\n5 · La foto del kit se ve en grande al tocarla');
  {
    const fs = require('fs');
    ok(K.items.every(x => fs.existsSync(path.join(RAIZ, 'assets', 'hd', 'kit-' + x.id + '.webp')) && fs.existsSync(path.join(RAIZ, 'assets', 'kit-' + x.id + '.webp'))),
      'cada kit tiene su miniatura y su foto grande');
    for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
      const en = vp.width < 700 ? 'celular' : 'computador';
      /* En el carrito. */
      const p = await pagina(vp, 10, 'index.html');
      await p.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
      await agregar(p, A);
      await p.evaluate(() => document.getElementById('dock-open').click()); await p.waitForTimeout(500);
      await p.click('#emp-of [data-emp-foto="' + KC + '"]'); await p.waitForTimeout(300);
      let v = await p.evaluate(() => { const lb = document.getElementById('lb'), im = document.getElementById('lb-img'), r = im.getBoundingClientRect();
        const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { on: lb.classList.contains('is-on'), src: im.getAttribute('src') || '', encima: arriba === im, kits: (JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}').empaques || []).length }; });
      ok(v.on && v.src.includes('hd/kit-' + KC) && v.encima && v.kits === 0,
        `${en}: en el carrito, tocar la miniatura abre la foto grande por encima de la hoja, sin agregar el kit`, v.src);
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      ok(!(await p.evaluate(() => document.getElementById('lb').classList.contains('is-on'))), `${en}: y se cierra con Escape`);
      await p.context().close();
      /* En la ficha. */
      const f = await pagina(vp, 10, 'producto-' + A + '.html');
      await f.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
      await f.waitForTimeout(300);
      await f.evaluate(() => document.querySelector('#pp-kit [data-emp-foto]').click()); await f.waitForTimeout(300);
      v = await f.evaluate(() => ({ on: document.getElementById('lb').classList.contains('is-on'), src: document.getElementById('lb-img').getAttribute('src') || '' }));
      ok(v.on && v.src.includes('hd/kit-' + KC), `${en}: en la ficha también`, v.src);
      await f.context().close();
      /* En el pago: no marca ni desmarca la casilla. */
      const c = await pagina(vp, 10, 'terminos.html');
      await c.evaluate(k => localStorage.setItem('zephora.carrito.v1', JSON.stringify(k)), { v: 1, base: null, bases: [], charms: [A, B], empaques: [KC], pago: 'anticipado', cuando: Date.now() });
      await c.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' }); await c.waitForTimeout(500);
      await c.click('#campo-kit [data-kit-foto="' + KC + '"]'); await c.waitForTimeout(300);
      v = await c.evaluate(() => { const lb = document.querySelector('.kit-lb'), im = lb.querySelector('img');
        return { on: lb.classList.contains('is-on'), src: im.getAttribute('src') || '', marcada: document.querySelector('#campo-kit [data-kit]').checked,
          guardado: (JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}').empaques || []).join(), ancho: Math.round(im.getBoundingClientRect().width) }; });
      ok(v.on && v.src.includes('hd/kit-' + KC) && v.marcada && v.guardado === KC && v.ancho >= Math.min(300, vp.width * 0.8),
        `${en}: en el pago, la miniatura abre la foto grande y el kit sigue marcado`, `${v.ancho} px`);
      await c.evaluate(() => document.querySelector('.kit-lb button').click()); await c.waitForTimeout(150);
      ok(!(await c.evaluate(() => document.querySelector('.kit-lb').classList.contains('is-on'))), `${en}: y se cierra con la ✕`);
      await c.context().close();
    }
  }

  ok(!errores.length, 'consola limpia', errores.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallos ? `\nKit de empaque: ${fallos} en rojo` : '\nKit de empaque en verde ✓');
  process.exit(fallos ? 1 : 0);
})();
