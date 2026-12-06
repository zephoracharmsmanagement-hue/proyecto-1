'use strict';
/* El carrito que llega en un enlace.
 *
 * Existe porque este enlace es la pieza que comparten las dos automatizaciones
 * de conversión: el correo que recupera un checkout abandonado y el asesor de
 * WhatsApp que manda la selección ya armada. Si el enlace pinta algo distinto
 * de lo que dice, la clienta paga otra cosa —o cree que va a pagar otra cosa,
 * que para el caso es igual de malo.
 *
 * Lo que de verdad se comprueba aquí no es que funcione el caso bueno, sino
 * los tres que duelen:
 *
 *   · Que un id inventado no rompa la página. Un enlace de hace un mes puede
 *     nombrar una pieza retirada del catálogo, y eso no puede dejar a nadie
 *     sin checkout.
 *   · Que el enlace gane sobre lo guardado. Si perdiera, la clienta que llega
 *     por el correo de recuperación vería el carrito de otra visita y no el
 *     suyo.
 *   · Que los parámetros se limpien de la URL. Si se quedan, recargar
 *     reimpone el enlace encima de lo que acabe de cambiar, y la tienda
 *     parece deshacerle los cambios sola.
 *
 * Y una regla de forma, del mismo tipo que las de `inventario.js` § 6: las dos
 * páginas tienen que entender el MISMO formato. Son dos copias del parser en
 * dos archivos que no comparten código, así que la única forma de que no se
 * separen sin avisar es probar las dos con los mismos casos.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const URL_BASE = process.env.URL || 'http://localhost:8899';

let fallos = 0;
const ok = (m, d) => console.log(`  ✓ ${m}${d ? ' — ' + d : ''}`);
const mal = (m, d) => { fallos++; console.log(`  ✗ FALLA ${m}${d ? ' — ' + d : ''}`); };
const comprobar = (c, m, d) => (c ? ok(m, d) : mal(m, d));

/* Piezas reales del catálogo, no ids escritos a mano: si mañana se retira una
   pieza, esta batería no puede ponerse roja por eso —es la lección que ya está
   escrita en la tabla de decisiones de ESTADO.md—. */
function piezasReales() {
  const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'catalogo.json'), 'utf8'));
  const stock = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'stock.json'), 'utf8')).items;
  const pulseras = cat.pulseras || [];
  const hay = id => {
    const it = stock[id];
    if (!it) return 0;
    if (it.tallas) return Object.values(it.tallas).reduce((n, v) => n + v, 0);
    return it.stock || 0;
  };
  /* Un charm con 3 o más unidades: hace falta margen para probar que `*2` no
     se recorta por inventario y que `*99` sí. */
  const charm = Object.keys(cat.precios).find(id =>
    pulseras.indexOf(id) === -1 && hay(id) >= 3);
  const pulsera = pulseras.find(id => {
    const it = stock[id];
    return it && it.tallas && Object.keys(it.tallas).some(t => it.tallas[t] > 0);
  });
  const talla = Object.keys(stock[pulsera].tallas).find(t => stock[pulsera].tallas[t] > 0);
  return { charm, pulsera, talla, nombres: cat.nombres };
}

async function main() {
  const { charm, pulsera, talla, nombres } = piezasReales();
  const navegador = await chromium.launch();

  /* El carrito tal como lo dejó cada página, leído del propio localStorage:
     es el estado que viaja al checkout, así que es lo que hay que mirar. */
  /* La disponibilidad real como la da /disponibilidad: por defecto, las mismas
     unidades del conteo. `cambios` pisa piezas ({id: n} o {id: {talla: n}}). */
  function disponibilidad(cambios) {
    const items = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'stock.json'), 'utf8')).items;
    const piezas = [], brazaletes = [];
    for (const [id, it] of Object.entries(items)) {
      const c = cambios && cambios[id];
      if (it.tallas) brazaletes.push({ id, tallas: c && typeof c === 'object' ? c : it.tallas });
      else piezas.push({ id, disponible: typeof c === 'number' ? c : (it.stock || 0) });
    }
    return { fuente: 'conteo-menos-apartado', piezas, brazaletes, empaques: [] };
  }

  /* `op.disp`: responde /disponibilidad con esto (si no, el servidor local da
     404, como cuando la función falla). `op.retraso`: cuánto tarda en llegar,
     para que el conteo de stock.json llegue antes, que es lo normal en vivo. */
  async function abrir(pagina, query, sembrar, op = {}) {
    const ctx = await navegador.newContext();
    /* Sin fotos: la tienda trae 117 imágenes y cargarlas sube cada caso de
       medio segundo a trece. Aquí no se está probando cómo se ve nada, sino
       qué carrito queda guardado. */
    await ctx.route('**/*.{png,jpg,jpeg,webp,gif,svg,avif}', r => r.abort());
    if (op.disp) await ctx.route('**/.netlify/functions/disponibilidad*', async r => {
      await new Promise(res => setTimeout(res, op.retraso || 0));
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(op.disp) });
    });
    const p = await ctx.newPage();
    if (sembrar) {
      await p.goto(`${URL_BASE}/${pagina}`, { waitUntil: 'domcontentloaded' });
      await p.evaluate(c => localStorage.setItem('zephora.carrito.v1', JSON.stringify(c)), sembrar);
    }
    await p.goto(`${URL_BASE}/${pagina}${query}`, { waitUntil: 'domcontentloaded' });
    const leer = () => p.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('zephora.carrito.v1') || 'null'); }
      catch (_) { return null; }
    });
    /* Lo guardado cuando ya llegó el conteo y todavía no la disponibilidad. */
    let antes = null;
    if (op.retraso) {
      await p.waitForFunction(() => document.body.classList.contains('con-stock'), null, { timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(150);
      antes = await leer();
    }
    await p.waitForTimeout(700 + (op.retraso || 0));
    const guardado = await leer();
    const url = p.url();
    await ctx.close();
    return { guardado, url, antes };
  }

  for (const pagina of ['index.html', 'checkout.html']) {
    console.log(`\n── ${pagina} ──`);

    console.log('\n1 · El enlace arma el carrito');
    {
      const { guardado } = await abrir(pagina, `?p=${charm}*2,${pulsera}@${talla}`);
      comprobar(guardado && guardado.charms.filter(x => x === charm).length === 2,
        'dos unidades de un charm llegan como dos',
        guardado ? `${guardado.charms.length} charm(s)` : 'sin carrito');
      comprobar(guardado && guardado.base && guardado.base.id === pulsera,
        'el brazalete entra como base, no como charm');
      comprobar(guardado && guardado.base && guardado.base.talla === talla,
        'y con su talla', talla);
    }

    console.log('\n2 · Un enlace mal armado no rompe nada');
    {
      const { guardado } = await abrir(pagina, `?p=pieza-que-no-existe,${charm}`);
      comprobar(guardado && guardado.charms.length === 1 && guardado.charms[0] === charm,
        'la pieza inventada se ignora y la buena entra igual',
        nombres[charm] || charm);
    }
    {
      const { guardado } = await abrir(pagina, `?p=${charm}@19`);
      comprobar(!guardado || !(guardado.charms || []).length,
        'una talla en un charm no se adivina: se descarta');
    }
    {
      /* Sin `p` no hay nada que aplicar y el camino normal sigue intacto. */
      const previo = { v: 1, base: null, charms: [charm], empaque: false,
        pago: 'anticipado', cuando: Date.now() };
      const { guardado } = await abrir(pagina, '', previo);
      comprobar(guardado && guardado.charms.length === 1,
        'sin parámetros, lo guardado sigue mandando como siempre');
    }

    console.log('\n3 · El enlace gana sobre lo guardado');
    {
      const previo = { v: 1, base: null, charms: [charm, charm, charm],
        pago: 'contraentrega', cuando: Date.now() };
      const { guardado } = await abrir(pagina, `?p=${charm}`, previo);
      comprobar(guardado && guardado.charms.length === 1,
        'quien llega por un enlace ve el enlace, no lo de su última visita',
        guardado ? `${guardado.charms.length} en vez de 3` : 'sin carrito');
    }

    console.log('\n4 · Los parámetros se limpian de la URL');
    {
      const { url } = await abrir(pagina, `?p=${charm}&e=1`);
      comprobar(!/[?&]p=/.test(url) && !/[?&]e=/.test(url),
        'recargar no reimpone el enlace sobre lo que se acabe de cambiar',
        url.replace(URL_BASE, ''));
    }
    {
      const { url } = await abrir(pagina, `?utm_source=correo&p=${charm}`);
      comprobar(/utm_source=correo/.test(url),
        'y lo que no es nuestro —una utm— se queda donde estaba');
    }

    console.log('\n5 · Empaque y forma de pago');
    {
      const { guardado } = await abrir(pagina, `?p=${charm}&e=1&pago=contraentrega`);
      comprobar(guardado && guardado.empaque !== true,
        'el «e=1» de un enlace viejo se lee y se descarta: el Empaque Premium se retiró');
      comprobar(guardado && guardado.pago === 'contraentrega', 'y la forma de pago también');
    }
  }

  console.log('\n6 · No se promete más de lo que hay');
  {
    /* Solo en la tienda: es la única que conoce el inventario pieza por pieza.
       El checkout deja que el servidor rechace, que es su diseño. */
    const { guardado } = await abrir('index.html', `?p=${charm}*99`, null, { disp: disponibilidad() });
    const stock = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'stock.json'), 'utf8'));
    const hay = stock.items[charm].stock;
    const puestos = guardado ? guardado.charms.filter(x => x === charm).length : 0;
    comprobar(puestos > 0 && puestos <= hay,
      'un enlace que pide 99 se recorta a lo que de verdad queda',
      `${puestos} de ${hay}`);
  }

  console.log('\n7 · El conteo viejo no le quita piezas a nadie');
  {
    /* 2026-12-05: stock.json es el conteo del 22-sep y no sabe lo que llegó
       después por ajustar-inventario (Doom, Loki, la Pulsera Spider-Man… valen
       0 ahí y en vivo hay decenas). Llegaba antes que /disponibilidad y el
       carrito guardado perdía esas piezas en silencio: a quien volvía del pago
       o regresaba otro día. Se busca una pieza y un brazalete con 0 en el
       conteo, y se les dan unidades reales que llegan tarde. */
    const items = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'stock.json'), 'utf8')).items;
    const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets', 'catalogo.json'), 'utf8'));
    const cero = Object.keys(items).find(id => !items[id].tallas && items[id].stock === 0 && cat.precios[id]);
    const bz = Object.keys(items).find(id => items[id].tallas && Object.values(items[id].tallas).every(v => v === 0) && cat.precios[id]);
    const tz = bz && Object.keys(items[bz].tallas)[0];
    comprobar(cero && bz, 'hay en el conteo una pieza y un brazalete en 0 para probar', `${cero} · ${bz}`);
    if (cero && bz) {
      const sembrado = { v: 1, base: { id: bz, talla: tz }, bases: [{ id: bz, talla: tz }], charms: [cero, charm], empaques: [], empaque: false, pago: 'anticipado', cuando: Date.now() };
      const vivo = { [cero]: 9, [bz]: Object.fromEntries(Object.keys(items[bz].tallas).map(t => [t, 4])) };
      const r = await abrir('index.html', '', sembrado, { disp: disponibilidad(vivo), retraso: 900 });
      const tiene = g => !!g && g.charms.includes(cero) && (g.bases || []).some(b => b.id === bz);
      comprobar(tiene(r.antes), 'con solo el conteo cargado, el carrito guardado sigue entero',
        r.antes ? JSON.stringify({ charms: r.antes.charms, bases: r.antes.bases }) : 'sin carrito');
      comprobar(tiene(r.guardado), 'y sigue entero cuando llega la disponibilidad real con unidades',
        r.guardado ? JSON.stringify({ charms: r.guardado.charms, bases: r.guardado.bases }) : 'sin carrito');
      /* Lo agotado de verdad sí sale, pero por el dato real. */
      const r2 = await abrir('index.html', '', sembrado, { disp: disponibilidad({ [cero]: 0 }), retraso: 300 });
      comprobar(r2.guardado && !r2.guardado.charms.includes(cero) && r2.guardado.charms.includes(charm),
        'si la disponibilidad real dice 0, esa pieza sí sale (y las demás se quedan)',
        r2.guardado ? JSON.stringify(r2.guardado.charms) : 'sin carrito');
      /* Sin disponibilidad (la función falla) no se toca nada: el pago revisa. */
      const r3 = await abrir('index.html', '', sembrado);
      comprobar(tiene(r3.guardado), 'si /disponibilidad falla, el carrito no se toca (el pago revisa el inventario vivo)',
        r3.guardado ? JSON.stringify({ charms: r3.guardado.charms, bases: r3.guardado.bases }) : 'sin carrito');
    }
  }

  await navegador.close();

  console.log(fallos ? `\n${fallos} en rojo` : '\nEl carrito por enlace, en verde ✓');
}

main().catch(e => { console.log('  ✗ FALLA la batería reventó —', e.message); process.exit(1); });
