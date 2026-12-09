/* El camino completo de una compra: armar, llenar los datos, pagar.
 *
 * No hace falta Netlify levantado. La página llama a
 * /.netlify/functions/crear-pago, y aquí se intercepta esa llamada y se ejecuta
 * el handler de verdad dentro de Node. Se prueba el código que va a producción,
 * no un doble que se le parezca.
 *
 * Y se prueba lo que de verdad importa de un checkout: que no cobre de menos si
 * alguien manipula el carrito, que no deje pasar datos de envío inválidos, y
 * que la firma que se manda a Wompi sea la que Wompi espera.
 */
const { chromium } = require('playwright');
const crypto = require('crypto');
const path = require('path');

const BASE = process.env.URL || 'http://localhost:8899';

/* El brazalete de las pruebas sale del inventario, no de un id escrito aquí
   —ver pruebas/_pieza.js—. Vender la última unidad de una pieza es lo normal
   en una tienda; que eso ponga roja media suite, no. */
const { brazalete } = require('./_pieza');
/* El mismo formateador de pesos que usa la página: comparar «$25.500» con
   «$25500» daría un falso rojo por el punto de miles. */
const { cop } = require(path.join(__dirname, '..', 'netlify', 'functions', '_precios.js'));
const BRZ = brazalete();
const RAIZ = path.join(__dirname, '..');
const CAT = require(path.join(RAIZ, 'assets', 'catalogo.json'));

/* Entorno de mentira, con secretos de mentira, para que la función crea que
   está configurada. La firma se comprueba recalculándola con este mismo valor. */
const INTEGRIDAD = 'prueba_integridad_no_es_un_secreto_real';
process.env.WOMPI_LLAVE_PUBLICA = 'pub_test_zephora';
process.env.WOMPI_INTEGRIDAD = INTEGRIDAD;
process.env.URL_SITIO = BASE;

/* Las funciones son v2 (`export default`, en .mjs) porque Netlify solo inyecta
   el contexto de Blobs en esa versión — ver la cabecera de _inventario.js. Como
   esta batería es CommonJS, se cargan con import() dinámico dentro del IIFE. */
const { pathToFileURL } = require('url');
const cargar = f => import(pathToFileURL(path.join(RAIZ, 'netlify', 'functions', f)).href);
let crearPago, webhook;

/* Adaptador: las pruebas hablan en {httpMethod, body} → {statusCode, body},
   que es como se leen bien las aserciones, y aquí se traduce a la Request y la
   Response que la función v2 espera y devuelve. Traducir en un solo sitio
   evitó reescribir las quince llamadas de esta batería. */
const invocar = async (fn, opciones) => {
  const init = { method: opciones.httpMethod || 'GET' };
  if (opciones.body != null) {
    init.body = opciones.body;
    init.headers = { 'Content-Type': 'application/json' };
  }
  const res = await fn(new Request('https://zephoracharms.com/.netlify/functions/x', init));
  return { statusCode: res.status, body: await res.text() };
};

/* Las funciones salen a la red por dos motivos: preguntarle a Wompi si el
   comercio existe, y mandar los correos por Resend. Se responde que sí a todo
   sin salir a internet — la batería no puede depender de que ninguno de los dos
   esté disponible, ni de tener llaves reales. `correos` guarda lo que se habría
   mandado para poder revisarlo. La sección 5 cambia este doble a propósito. */
const correos = [];
globalThis.fetch = async (url, opciones) => {
  if (String(url).includes('api.resend.com')) {
    correos.push(JSON.parse((opciones && opciones.body) || '{}'));
    return { ok: true, status: 200, text: async () => '' };
  }
  return { ok: true, status: 200, text: async () => '' };
};
/* Con llave puesta, para que el envío de correo se ejecute de verdad. */
process.env.RESEND_API_KEY = 're_prueba';
process.env.CORREO_TIENDA = 'tienda@ejemplo.com';

const out = [];
let fallas = 0;
const ok = (b, t, extra) => {
  if (!b) fallas++;
  out.push(`  ${b ? '✓' : '✗'} ${t}${extra ? ` — ${extra}` : ''}`);
};

const DATOS = {
  nombre: 'María', apellido: 'Gómez',
  celular: '3012345678', correo: 'maria@ejemplo.com',
  direccion: 'Calle 45 # 12 - 30', adicional: 'Apto 501', barrio: 'Chapinero',
};

/* Deja el carrito puesto sin tener que tocar el armador entero: más rápido y no
   arrastra los tropiezos del catálogo a una prueba que va de otra cosa. */
async function ponerCarrito(p, carrito) {
  await p.addInitScript(c => {
    /* Solo en la primera carga. addInitScript corre en cada navegación, así que
       sin esta marca el carrito se volvería a poner al llegar a gracias.html y
       nunca se podría comprobar que la compra lo vacía. */
    if (localStorage.getItem('prueba.carrito.puesto')) return;
    localStorage.setItem('prueba.carrito.puesto', '1');
    localStorage.setItem('zephora.carrito.v1', JSON.stringify(
      Object.assign({ v: 1, cuando: Date.now() }, c)));
  }, carrito);
}

/* La página llama a la función; aquí se ejecuta de verdad. `capturado` guarda
   lo que se pidió y lo que se respondió para poder revisarlo después. */
function interceptar(p, capturado) {
  return p.route('**/.netlify/functions/crear-pago', async route => {
    const body = route.request().postData() || '{}';
    const r = await invocar(crearPago.default, { httpMethod: 'POST', body });
    capturado.push({ pedido: JSON.parse(body), respuesta: JSON.parse(r.body), codigo: r.statusCode });
    await route.fulfill({ status: r.statusCode, contentType: 'application/json', body: r.body });
  });
}

async function llenarDatos(p, d) {
  await p.fill('#nombre', d.nombre);
  await p.fill('#apellido', d.apellido);
  await p.fill('#celular', d.celular);
  await p.fill('#correo', d.correo);
  await p.selectOption('#depto', 'Bogotá D.C.');
  await p.selectOption('#ciudad', 'Bogotá D.C.');
  await p.fill('#direccion', d.direccion);
  await p.fill('#adicional', d.adicional);
  await p.fill('#barrio', d.barrio);
}

(async () => {
  [crearPago, webhook] = await Promise.all([cargar("crear-pago.mjs"), cargar("wompi-webhook.mjs")]);
  const b = await chromium.launch();
  const errores = [];

  // ——— 1 · carrito vacío ———
  out.push('1 · Sin carrito');
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    ok(await p.locator('#vacio').isVisible(), 'ofrece volver al catálogo en vez de un checkout en blanco');
    ok(!(await p.locator('#app').isVisible()), 'no muestra el formulario');
    await p.close();
  }

  // ——— 2 · una sola página (2026-10-02) ———
  out.push('\n2 · Una sola página, sin preguntas de más');
  {
    /* Pedido del propietario: todo en una página, sin cédula (las
       transportadoras ya no la piden), sin volver a preguntar la forma de pago
       que ya se eligió en el carrito, sin la pregunta de envío, sin la casilla
       de «He leído y acepto» y sin «Te puede interesar», que ya se vio en el
       carrito. Lo que se vigila es que no vuelva ninguno por descuido. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['iron-man'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);

    const hay = sel => p.evaluate(s => !!document.querySelector(s), sel);
    ok(!(await hay('#pasos, .paso, #ir-2, #ir-3, #panel-2, #panel-3')), 'no hay pasos ni botones de «Continuar»');
    ok(!(await hay('#documento, #tipodoc')), 'no pide documento de identidad');
    ok(!(await hay('#acepta')), 'no hay casilla de términos que marcar');
    ok(!(await hay('input[name="entrega"]')), 'no pregunta la forma de envío (hay una sola)');
    ok(!(await hay('#sug, [data-sug]')), 'ni la tira «Te puede interesar», que ya se vio en el carrito');
    ok(!(await hay('#bump, #bump-chk')), 'ni el order bump del Empaque Premium');
    ok(await p.locator('#nombre').isVisible() && await p.locator('#confirmar').isVisible(),
      'los datos y el botón de pagar están en la misma página');

    /* Los medios de pago van todos a la vista (2026-11-20): antes la
       contraentrega quedaba escondida tras «Cambiar». Sistecrédito volvió el
       2026-11-27 y es la cuarta. */
    const medios = await p.evaluate(() => [...document.querySelectorAll('#ops-pago .op')]
      .filter(o => o.offsetParent !== null).map(o => o.querySelector('input').value));
    ok(JSON.stringify(medios) === JSON.stringify(['anticipado', 'contraentrega', 'addi', 'sistecredito']),
      'Wompi, contraentrega, Addi y Sistecrédito se ven de entrada, sin «Cambiar»', medios.join(', '));
    ok(!(await p.locator('#cambiar-pago').isVisible()) && await p.evaluate(() => document.querySelector('#ops-pago input[name="pago"]:checked').value === 'anticipado')
      && /Pagar ahora/i.test(await p.locator('#pago-elegido-tx').textContent()),
      'y viene marcada la que eligió en el carrito');
    ok(await p.locator('#env-plazo').isVisible() && (await p.locator('#env-plazo').count()) === 1
      && /Bogotá 1 día/.test(await p.locator('#env-plazo').textContent()) && /3 – 6/.test(await p.locator('#env-plazo').textContent()),
      'el plazo de entrega se ve sin abrir el resumen (una sola vez), con las cifras de la ficha');
    const total = (await p.locator('#res-total').textContent()).trim();
    ok((await p.locator('#confirmar').textContent()).includes(total), 'el botón dice cuánto va a pagar', total);

    /* Confirmar es aceptar: el aviso va junto al botón, con los tres enlaces. */
    const legal = await p.evaluate(() => { const l = [...document.querySelectorAll('#panel-pago .legal')][0];
      return { tx: l.textContent, links: [...l.querySelectorAll('a')].map(a => a.getAttribute('href')),
        despues: !!(document.querySelector('#confirmar').compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    ok(/Al confirmar aceptas/.test(legal.tx) && legal.despues
      && ['terminos-y-condiciones.html', 'politica-de-privacidad.html', 'envios-y-devoluciones.html'].every(h => legal.links.includes(h)),
      'debajo del botón: «Al confirmar aceptas…» con términos, privacidad y envíos');

    const falta = (await p.locator('#env-nota').textContent()).trim();
    ok(/faltan|envío gratis/i.test(falta), 'el resumen dice lo del envío gratis', falta);
    const aval = (await p.locator('.aval-n').textContent()).trim();
    ok(/2\.400/.test(aval) && /verificad/i.test(aval), 'la prueba social va junto al botón de pagar', aval.slice(0, 40) + '…');

    /* Validación: el botón es la única puerta. Vacío, no manda nada, marca y
       lleva al primer campo que falta. */
    await p.click('#confirmar');
    await p.waitForTimeout(300);
    ok((await p.locator('.campo.mal').count()) >= 5, 'con el formulario vacío marca en rojo lo que falta',
      `${await p.locator('.campo.mal').count()} marcados`);
    ok(await p.locator('#aviso-error').isVisible(), 'y lo dice arriba');
    ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'nombre'),
      'y deja el cursor en el primer campo que falta');

    await llenarDatos(p, Object.assign({}, DATOS, { celular: '6012345678' }));
    await p.click('#confirmar');
    ok(await p.locator('[data-c="celular"]').evaluate(e => e.classList.contains('mal')),
      'rechaza un fijo donde va un celular (601…)');
    await p.fill('#celular', '301 234 5678');
    ok(!(await p.locator('[data-c="celular"]').evaluate(e => e.classList.contains('mal'))),
      'y acepta el celular con espacios');

    // ciudad "Otro municipio" abre el campo de texto
    await p.selectOption('#depto', 'Antioquia');
    await p.selectOption('#ciudad', '__otro__');
    ok(await p.locator('[data-c="ciudadotra"]').isVisible(),
      'elegir «Otro municipio» abre el campo para escribirlo');
    await p.selectOption('#ciudad', 'Medellín');
    ok(!(await p.locator('[data-c="ciudadotra"]').isVisible()),
      'y se vuelve a ocultar al elegir uno de la lista');
    await p.close();
  }

  // ——— 2ba · la escalera del descuento ———
  out.push('\n2ba · La barra de «paga 3, lleva 1 gratis», visible sin abrir el resumen');
  {
    /* Desde el 2026-11-20 en el pago no se invita a sumar piezas («¡Agrega 2
       más y una te sale GRATIS!» sacaba a la clienta del checkout): la caja
       solo aparece cuando ya hay una pieza gratis, para celebrarla, y nunca
       dice «agrega». El aviso de sumar se queda en el carrito. */
    const casos = [
      /* 1…4 hasta la primera gratis; después 5…6 (desde el 2026-10-29; antes
         5…7); desde 6, el máximo. */
      { charms: [], base: true, oculta: true },
      { charms: ['iron-man'], base: true, oculta: true },
      { charms: ['iron-man', 'stitch'], base: true, oculta: true },
      { charms: ['iron-man', 'stitch', 'mickey-mouse'], base: true, tramos: 4, llenos: 4, dice: /Felicidades, tienes 1 pieza GRATIS en este pedido/i },
      { charms: ['iron-man', 'stitch', 'mickey-mouse', 'hulk'], base: true, tramos: 2, llenos: 1, dice: /tienes 1 pieza GRATIS en este pedido/i },
      { charms: ['iron-man', 'stitch', 'mickey-mouse', 'hulk', 'minnie-mouse'], base: true, tramos: 2, llenos: 2, dice: /tienes 2 piezas GRATIS en este pedido/i },
      { charms: ['iron-man', 'stitch', 'mickey-mouse', 'hulk', 'minnie-mouse', 'ariel'], base: true, tramos: 2, llenos: 2, dice: /tienes 2 piezas GRATIS en este pedido/i },
    ];
    /* Las fotos del resumen salen de catalogo.json, no del id: un anillo
       (`anillo-…-t6`) y los charms cuyo archivo no coincide con el id salían
       con una letra en vez de la foto (propietario, 2026-11-25). */
    {
      const CATF = require(path.join(__dirname, '..', 'assets', 'catalogo.json'));
      const raros = Object.keys(CATF.precios).filter(id => CATF.fotos[id] && CATF.fotos[id] !== id + '.webp' && !CATF.pulseras.includes(id));
      const anillo = raros.find(id => /^anillo-/.test(id)), otro = raros.find(id => !/^anillo-/.test(id));
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      await ponerCarrito(p, { base: null, charms: [anillo, otro].filter(Boolean), empaque: false, pago: 'anticipado' });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(600);
      const corto = await p.evaluate(() => [...document.querySelectorAll('#rc-fotos > *')].map(e => e.tagName === 'IMG' && e.naturalWidth > 0));
      await p.evaluate(() => document.getElementById('res-bar').click());
      await p.waitForTimeout(900);
      const lista = await p.evaluate(() => [...document.querySelectorAll('#res-lineas .rrow')].map(r => { const i = r.querySelector('img'); return !!i && i.naturalWidth > 0; }));
      ok(!!anillo && corto.length === lista.length && corto.length >= 1 && corto.every(Boolean) && lista.every(Boolean),
        'un anillo y un charm con foto de otro nombre salen con su foto en el resumen corto y en la lista', `${anillo}, ${otro}: ${JSON.stringify([corto, lista])}`);
      await p.close();
    }
    for (const k of casos) {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      p.on('pageerror', e => errores.push(e.message));
      await ponerCarrito(p, { base: k.base ? { id: BRZ.id, talla: BRZ.talla } : null, charms: k.charms, empaque: false, pago: 'anticipado' });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(300);
      /* Al llegar, en celular, manda el resumen corto (2026-11-25): fotos,
         cuentas y total a la vista, y el formulario sin tener que bajar. La
         escalera de la promo queda para cuando se baja (barra pegada arriba). */
      const corto = await p.evaluate(() => { const c = document.getElementById('res-corto').getBoundingClientRect(), n = document.getElementById('nombre').getBoundingClientRect(),
        f = document.getElementById('rc-fotos');
        return { visible: c.height > 0 && c.top >= 0 && c.bottom <= innerHeight, fotos: f.children.length, cabe: f.scrollWidth <= f.clientWidth + 1,
          total: document.getElementById('rc-total').textContent, barra: document.getElementById('res-total').textContent, titulo: document.getElementById('res-t').textContent,
          cuentas: document.getElementById('rc-totales').textContent, nombreALaVista: n.top > 0 && n.bottom <= innerHeight,
          dto: getComputedStyle(document.getElementById('dto')).display }; });
      const nPz = k.charms.length + (k.base ? 1 : 0);
      ok(corto.visible && corto.total === corto.barra && corto.fotos >= 1 && corto.fotos <= 5 && corto.cabe && /Subtotal/.test(corto.cuentas) && /Envío/.test(corto.cuentas)
        && corto.titulo === 'Tu pedido · ' + nPz + (nPz === 1 ? ' pieza' : ' piezas'),
        `${nPz} pieza(s): al llegar se ve el resumen corto, con fotos, cuentas y el mismo total`, `${corto.titulo} · ${corto.fotos} fotos · ${corto.total}`);
      ok(corto.nombreALaVista && corto.dto === 'none', 'y el campo «Nombre» queda a la vista sin bajar');
      await p.evaluate(() => scrollTo(0, 420));
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const d = document.querySelector('#dto'), caja = d.getBoundingClientRect();
        return { visible: !d.hidden && caja.height > 0 && caja.bottom <= innerHeight,
          cerrado: !document.querySelector('#res').classList.contains('is-on'),
          tramos: document.querySelectorAll('#dto-pasos li').length,
          llenos: document.querySelectorAll('#dto-pasos li.is-on').length,
          nota: document.querySelector('#dto-nota').textContent.trim() };
      });
      const n = k.charms.length + ' charm' + (k.charms.length === 1 ? '' : 's') + (k.base ? ' + brazalete' : '');
      if (k.oculta) {
        ok(!r.visible && !/agrega/i.test(await p.locator('#res').textContent()), `${n}: sin pieza gratis todavía, el pago no invita a sumar más`);
        await p.close();
        continue;
      }
      ok(!/agrega/i.test(r.nota), `${n}: celebra lo ganado sin decir «agrega»`, r.nota);
      ok(r.visible && r.cerrado, `${n}: la barra se ve con el resumen cerrado`);
      ok(r.tramos === k.tramos && r.llenos === k.llenos, `${n}: llena ${k.llenos} de ${k.tramos} casillas`, `${r.llenos}/${r.tramos}`);
      ok(k.dice.test(r.nota), `${n}: dice lo que corresponde`, r.nota);
      /* Con una gratis, la línea de esa pieza va tachada con «GRATIS» y lo
         tachado es exactamente el renglón del descuento del resumen. */
      if (/GRATIS/.test(r.nota) && /tienes/i.test(r.nota)) {
        const g = await p.evaluate(() => {
          const t = [...document.querySelectorAll('#res-lineas .rrow-p--gratis s')].map(s => +s.textContent.replace(/\D/g, ''));
          const f = document.querySelector('#res-totales .tot-row.save b');
          return { tachado: t.reduce((a, b) => a + b, 0), lineas: t.length,
            dice: [...document.querySelectorAll('#res-lineas .rrow-p--gratis b')].every(b => b.textContent.trim() === 'GRATIS'),
            resumen: f ? +f.textContent.replace(/\D/g, '') : 0 };
        });
        ok(g.lineas >= 1 && g.dice && g.tachado === g.resumen && g.resumen > 0,
          `${n}: la pieza gratis sale tachada con «GRATIS» y cuadra con el resumen`, JSON.stringify(g));
      }
      await p.close();
    }
    {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      await ponerCarrito(p, { base: null, charms: [], empaque: false, pago: 'anticipado' });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      ok(!(await p.locator('#dto').isVisible()), 'con el carrito vacío no se pinta');
      await p.close();
    }
  }

  // ——— 2bb · un carrito guardado de antes no puede cobrar el empaque ———
  out.push('\n2bb · El empaque retirado no se cuela por un carrito guardado');
  {
    /* El caso peligroso del retiro: una clienta que marcó el Empaque Premium
       la semana pasada tiene `empaque:true` en su localStorage. Ya no hay
       casilla que lo enseñe ni que lo quite, así que si el checkout lo
       heredara le cobraría $40.000 invisibles. Tiene que valer exactamente lo
       mismo que el carrito equivalente sin empaque. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    const piezas = { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse', 'stitch'] };

    await ponerCarrito(p, Object.assign({}, piezas, { empaque: false, pago: 'anticipado' }));
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const limpio = (await p.locator('#res-total').textContent()).trim();

    await ponerCarrito(p, Object.assign({}, piezas, { empaque: true, pago: 'anticipado' }));
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const heredado = (await p.locator('#res-total').textContent()).trim();

    ok(limpio === heredado,
      'un carrito guardado con empaque:true cobra lo mismo que uno sin él',
      `${limpio} vs ${heredado}`);
    ok(!/empaque/i.test(await p.locator('#res-lineas').textContent()),
      'y no le aparece ninguna línea de empaque en el resumen');

    /* Y lo mismo por la otra puerta: el «e=1» de los correos ya enviados. */
    await p.goto(BASE + `/checkout.html?p=${BRZ.id}@${BRZ.talla},mickey-mouse,stitch&e=1`,
      { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    ok((await p.locator('#res-total').textContent()).trim() === limpio,
      'y un enlace viejo con «e=1» tampoco lo resucita');
    await p.close();
  }

  // ——— 2bc · dedicatoria e indicaciones, solo si se piden ———
  out.push('\n2bc · Dedicatoria e indicaciones, plegadas hasta marcarlas');
  {
    /* Pedido del propietario: que la dedicatoria sea una opción y que su campo
       salga solo si se marca, para que la página se vea limpia. Lo mismo las
       indicaciones de entrega. Y lo que se escribió y luego se desmarcó no
       viaja: ya no lo quiere en la tarjeta. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await ponerCarrito(p, { base: null, charms: ['mickey-mouse', 'stitch'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    ok(!(await p.locator('#campo-dedicatoria').isVisible()) && !(await p.locator('#campo-notas').isVisible()),
      'de entrada no se ven los campos, solo sus casillas');
    ok(/sin costo/i.test(await p.locator('label[for], .extra-t').filter({ hasText: 'dedicatoria' }).first().textContent()),
      'la dedicatoria dice que no cuesta');
    await p.check('#con-dedicatoria');
    ok(await p.locator('#campo-dedicatoria').isVisible(), 'marcar «Quiero una dedicatoria» abre su campo');
    ok(await p.evaluate(() => document.activeElement.id === 'dedicatoria'), 'con el cursor puesto para escribir');
    /* Tope de 180 con espacios (pedido del propietario, 2026-12-09): es lo que
       cabe a mano en la tarjeta. La clienta ve cuánto le queda y, al llegar,
       por qué ya no deja escribir. */
    ok(await p.getAttribute('#dedicatoria', 'maxlength') === '180', 'la dedicatoria tiene tope de 180 caracteres');
    ok(/180/.test(await p.textContent('#dedicatoria-cuenta')), 'y lo dice antes de escribir', await p.textContent('#dedicatoria-cuenta'));
    await p.fill('#dedicatoria', 'Para Ana');
    ok(/Quedan 172 de 180/.test(await p.textContent('#dedicatoria-cuenta')), 'mientras escribe dice cuánto queda (espacios cuentan)', await p.textContent('#dedicatoria-cuenta'));
    await p.fill('#dedicatoria', '');
    await p.type('#dedicatoria', 'Te quiero mucho. '.repeat(12));
    const largo = await p.inputValue('#dedicatoria');
    ok(largo.length === 180, 'no deja pasar de 180 al escribir', largo.length);
    ok(/máximo/i.test(await p.textContent('#dedicatoria-cuenta'))
      && await p.locator('#dedicatoria-cuenta.al-tope').count() === 1,
      'al tope avisa que llegó al máximo', await p.textContent('#dedicatoria-cuenta'));
    await p.uncheck('#con-dedicatoria');
    ok(!(await p.locator('#campo-dedicatoria').isVisible()), 'desmarcarla lo vuelve a plegar');
    await p.check('#con-notas');
    ok(await p.locator('#campo-notas').isVisible(), 'y las indicaciones de entrega funcionan igual');
    await p.close();
  }

  // ——— 2c · el aviso sale al terminar el campo, no al final ———
  out.push('\n2c · Aviso en vivo');
  {
    /* Antes el error solo salía al pulsar «Continuar»: se podía escribir mal el
       correo arriba del todo y enterarse nueve campos más abajo. Lo que se
       vigila aquí no es que valide —eso ya se probó en la sección 2— sino
       *cuándo* habla y cuándo se calla, que es lo que separa un aviso útil de
       uno que regaña mientras la clienta escribe. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);

    const mal = n => p.locator('[data-c="' + n + '"]').evaluate(e => e.classList.contains('mal'));

    /* Nadie ha tocado «Continuar» en toda esta sección. */
    await p.fill('#correo', 'maria@ejemplo');
    await p.locator('#correo').blur();
    await p.waitForTimeout(150);
    ok(await mal('correo'), 'el correo a medias se marca al salir del campo, sin pulsar el botón');
    ok(await p.locator('[data-c="correo"] .error').isVisible(),
      'y se ve el motivo escrito debajo, no solo un borde rojo');
    ok(await p.locator('#correo').getAttribute('aria-invalid') === 'true',
      'marcado también para quien no ve el borde: lector de pantalla');
    const describe = await p.locator('#correo').getAttribute('aria-describedby');
    ok(!!describe && (await p.locator('#' + describe.split(' ').pop()).textContent()).includes('@'),
      'con el mensaje colgado del campo, no suelto en la página', describe);

    await p.fill('#correo', 'maria@ejemplo.c');
    await p.waitForTimeout(100);
    ok(await mal('correo'), 'teclear no borra el aviso: sigue rojo mientras el dato siga mal');

    await p.fill('#correo', 'maria@ejemplo.com');
    await p.waitForTimeout(100);
    ok(!(await mal('correo')), 'y se va solo en cuanto queda bien, sin volver a enviar');
    ok(await p.locator('#correo').getAttribute('aria-invalid') === 'false',
      'y deja de anunciarse como erróneo');

    /* Dejar un campo para después es legítimo mientras se llena el formulario;
       de lo que falta ya avisa «Continuar». Marcar en rojo al pasar de largo
       convertiría el paso 1 en una pantalla llena de errores sin haber hecho
       nada mal. */
    await p.locator('#nombre').click();
    await p.locator('#apellido').click();
    await p.waitForTimeout(100);
    ok(!(await mal('nombre')), 'pasar de largo por un campo vacío no lo marca');

    await p.fill('#celular', '6012345678');
    await p.locator('#celular').blur();
    await p.waitForTimeout(150);
    ok(await mal('celular'), 'el fijo se rechaza al salir del campo, no al final');
    await p.fill('#celular', '301 234 5678');
    await p.waitForTimeout(100);
    ok(!(await mal('celular')), 'y el celular con espacios se da por bueno sin reescribirlo');

    /* El botón de pagar sigue siendo la red de seguridad de lo que quedó vacío. */
    await p.click('#confirmar');
    ok(await p.locator('#aviso-error').isVisible(), 'con campos vacíos el botón de pagar no deja seguir');
    ok(await mal('nombre'), 'y ahí sí marca lo que la clienta nunca llegó a llenar');
    await p.close();
  }

  // ——— 3 · compra con Wompi ———
  out.push('\n3 · Pago con Wompi');
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    const cap = [];
    await interceptar(p, cap);
    /* El checkout navega a checkout.wompi.co: se atrapa para leer la petición
       en vez de salir a internet.
       Se guarda la URL COMPLETA y el método, no solo los campos: la primera
       versión mandaba los datos por POST y Wompi los rechazaba con «Parámetro
       public-key no proveído», porque los lee de la query string. La prueba
       comprobaba que los campos estuvieran bien armados, pero no por dónde
       viajaban, y por eso pasó en verde algo que en producción no cobraba. */
    let aWompi = null;
    await p.route('https://checkout.wompi.co/**', async route => {
      aWompi = { url: route.request().url(), metodo: route.request().method() };
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<p>pasarela</p>' });
    });

    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse', 'stitch'], empaque: true, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);

    const enPantalla = await p.locator('#res-total').textContent();
    await llenarDatos(p, DATOS);
    /* Un solo toque: sin casilla de términos ni pasos intermedios. */
    await p.click('#confirmar');
    await p.waitForTimeout(900);

    ok(cap.length === 1, 'llamó a crear-pago una sola vez');
    const r = cap[0] && cap[0].respuesta;
    ok(!!r && !r.error, 'el servidor aceptó el pedido', r && r.error);
    ok(!!cap[0] && cap[0].pedido.total === undefined,
      'el navegador NO manda el total: el servidor lo calcula');
    ok(!!r && ('$' + r.total.toLocaleString('es-CO').replace(/,/g, '.')) === enPantalla,
      'el total del servidor es el que vio la clienta', r && `servidor ${r.total}, pantalla ${enPantalla}`);
    ok(!!r && /^ZC-\d{6}-[0-9A-F]{8}$/.test(r.referencia), 'la referencia tiene forma ZC-AAMMDD-XXXXXXXX',
      r && r.referencia);
    ok(!!r && r.centavos === r.total * 100, 'el monto va a Wompi en centavos');

    if (r) {
      const esperada = crypto.createHash('sha256')
        .update(`${r.referencia}${r.centavos}COP${INTEGRIDAD}`).digest('hex');
      ok(r.firma === esperada, 'la firma de integridad es la que Wompi va a recalcular');
    }

    ok(!!aWompi, 'llega a la pasarela');
    if (aWompi) {
      ok(aWompi.metodo === 'GET',
        'va por GET: Wompi lee los parámetros de la URL, no de un cuerpo POST',
        aWompi.metodo);
      ok(aWompi.url.startsWith('https://checkout.wompi.co/p/?'),
        'con los parámetros en la query string');

      const f = new URLSearchParams(aWompi.url.split('?')[1] || '');
      /* Los cuatro que Wompi da por obligatorios: si falta uno, su checkout
         responde «Parámetro … no proveído» y no se puede pagar. */
      ['public-key', 'currency', 'amount-in-cents', 'reference'].forEach(k => {
        ok(!!f.get(k), `lleva «${k}», que Wompi exige`, f.get(k) || 'vacío');
      });
      ok(f.get('amount-in-cents') === String(r.centavos), 'el monto firmado va en centavos');
      ok(f.get('signature:integrity') === r.firma, 'y la firma que lo respalda');
      ok(f.get('reference') === r.referencia, 'y la referencia del pedido');
      ok((f.get('redirect-url') || '').endsWith('/gracias.html'), 'con la URL de regreso');
      ok(f.get('customer-data:email') === DATOS.correo, 'y los datos de la clienta');
      ok(!f.get('customer-data:legal-id'), 'sin documento: ya no se pide');
      /* El nombre del parámetro va con dos puntos literales, como en la
         documentación de Wompi: escaparlo a %3A depende de que su servidor lo
         desescape, y no hay por qué apostar a eso. */
      ok(aWompi.url.includes('signature:integrity='),
        'los nombres con dos puntos viajan literales, no escapados a %3A');
    }
    await p.close();
  }

  // ——— 3a · El pago no pasó: salidas de un toque ———
  out.push('\n3a · «Tu pago no pasó»: otras salidas, con los datos ya puestos');
  {
    /* De los pedidos reales (2026-11-25): 17 de 26 clientas con un pago
       rechazado no volvieron, y ninguna de las que volvieron cambió de medio.
       La página de resultado les ofrecía un solo camino, de vuelta al
       formulario. Ahora pone las salidas a un toque, cada una con su precio, y
       todas llegan al botón de siempre con los datos puestos. */
    const PR = require(path.join(RAIZ, 'netlify', 'functions', '_precios.js'));
    for (const [w, h, nombre] of [[390, 844, 'celular'], [1366, 768, 'computador']]) {
      for (const charms of [['mickey-mouse'], ['mickey-mouse', 'stitch']]) {
        const ctx = await b.newContext({ viewport: { width: w, height: h } });
        const p = await ctx.newPage();
        p.on('pageerror', e => errores.push(e.message));
        const cap = [];
        await interceptar(p, cap);
        await p.route('https://checkout.wompi.co/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>pasarela</p>' }));
        /* Wompi dice que el banco rechazó el PSE. */
        await p.route('**/v1/transactions/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ data: { status: 'DECLINED', reference: (cap[0] && cap[0].respuesta.referencia) || 'ZC-X', amount_in_cents: ((cap[0] && cap[0].respuesta.total) || 0) * 100, payment_method_type: 'PSE' } }) }));
        await ponerCarrito(p, { base: null, charms, empaque: false, pago: 'anticipado' });
        await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
        await p.waitForTimeout(400);
        await llenarDatos(p, DATOS);
        await p.click('#confirmar');
        await p.waitForTimeout(900);
        await p.goto(BASE + '/gracias.html?id=tx-prueba&env=prod', { waitUntil: 'networkidle' });
        await p.waitForTimeout(700);

        const ant = PR.calcular(PR.leerPedido({ charms, pago: 'anticipado' })), con = PR.calcular(PR.leerPedido({ charms, pago: 'contraentrega' }));
        const v = await p.evaluate(() => ({ titulo: document.getElementById('titulo').textContent, entrada: document.getElementById('entrada').textContent,
          salidas: [...document.querySelectorAll('#fallo .salida')].map(a => ({ k: a.dataset.salida, href: a.getAttribute('href'), tx: a.textContent.replace(/\s+/g, ' '),
            visible: a.getBoundingClientRect().height >= 44 && a.getBoundingClientRect().right <= innerWidth + 1 })),
          viejo: !document.querySelector('.btns').hidden, primeraALaVista: (() => { const r = document.querySelector('#fallo .salida').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; })(),
          carrito: !!localStorage.getItem('zephora.carrito.v1'), desborda: document.documentElement.scrollWidth > innerWidth + 1,
          foto: (() => { const i = document.querySelector('.fallo-ped img'); return !!i && i.naturalWidth > 0; })() }));
        const de = k => v.salidas.find(s => s.k === k) || { tx: '', href: '' };
        const caso = `${nombre}, ${charms.length} pieza(s)`;
        ok(v.titulo === 'Tu pago no pasó' && /No se te cobró nada/.test(v.entrada) && /PSE/.test(v.entrada) && !v.viejo,
          `${caso}: dice que no se cobró nada y qué medio falló`, v.entrada);
        ok(v.salidas.length >= 3 && v.salidas.every(s => s.visible) && !v.desborda && v.carrito && v.foto && (h < 800 || v.primeraALaVista),
          'las salidas se ven completas, con la foto del pedido, y el carrito sigue intacto', v.salidas.map(s => s.k).join(', '));
        ok(de('anticipado').tx.includes(cop(ant.total)) && de('anticipado').href === 'checkout.html?retomar=anticipado',
          `«Pagar con Nequi o tarjeta» muestra ${cop(ant.total)}, lo que cobraría el servidor`, de('anticipado').tx);
        ok(de('contraentrega').tx.includes(cop(con.total)) && (con.envio > 0) === /envío/.test(de('contraentrega').tx),
          `«Pagar al recibir» muestra ${cop(con.total)}${con.envio ? ' y dice cuánto es el envío' : ', sin recargo'}`, de('contraentrega').tx);
        ok(/^https:\/\/wa\.me\//.test(de('wa').href) && decodeURIComponent(de('wa').href).includes(cap[0].respuesta.referencia),
          'WhatsApp abre con la referencia del pedido ya escrita');
        ok((ant.total >= 50000) === !!de('addi').href, 'Addi solo se ofrece dentro de sus topes');

        /* Un toque en «Pagar al recibir»: llega al botón con todo puesto. */
        await p.click('#fallo .salida[data-salida="contraentrega"]');
        await p.waitForLoadState('networkidle');
        await p.waitForTimeout(900);
        const c = await p.evaluate(() => { const bt = document.getElementById('confirmar').getBoundingClientRect(), av = document.getElementById('retomar-aviso');
          return { pago: (document.querySelector('#ops-pago input:checked') || {}).value, nombre: document.getElementById('nombre').value, dir: document.getElementById('direccion').value,
            boton: document.getElementById('confirmar').textContent.trim(), botonALaVista: bt.top >= 0 && bt.bottom <= innerHeight + 400,
            aviso: av.hidden ? '' : av.textContent, url: location.search, rojos: document.querySelectorAll('.campo.mal').length }; });
        ok(c.pago === 'contraentrega' && c.nombre === DATOS.nombre && c.dir === DATOS.direccion && c.rojos === 0,
          'al tocar «Pagar al recibir» vuelve al pago con sus datos puestos y contraentrega elegida', JSON.stringify([c.pago, c.nombre]));
        ok(c.boton.includes(cop(con.total)) && /ya están puestos/.test(c.aviso) && !/retomar/.test(c.url),
          `y el botón dice «Confirmar pedido · ${cop(con.total)}», con el aviso de que solo falta confirmar`, c.boton);
        /* El pedido no se crea solo: hace falta ese último toque. */
        ok(cap.length === 1, 'llegar ahí no crea ningún pedido: falta el toque de confirmar');
        await p.click('#confirmar');
        await p.waitForTimeout(900);
        ok(cap.length === 2 && cap[1].pedido.pago === 'contraentrega' && !cap[1].respuesta.error && cap[1].respuesta.total === con.total
          && cap[1].respuesta.referencia !== cap[0].respuesta.referencia,
          'un toque más y el pedido contraentrega queda creado, con referencia nueva y el total del servidor', cap[1] && JSON.stringify(cap[1].respuesta).slice(0, 90));
        await ctx.close();
      }
    }
    /* Sin lo que dejó el checkout (otro navegador, otra pestaña) se muestra
       la pantalla de antes, que no depende de nada guardado. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await p.route('**/v1/transactions/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ data: { status: 'DECLINED', reference: 'ZC-261125-ABCDEF12', amount_in_cents: 8400000, payment_method_type: 'PSE' } }) }));
    await p.goto(BASE + '/gracias.html?id=tx-otra&env=prod', { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const v = await p.evaluate(() => ({ titulo: document.getElementById('titulo').textContent, fallo: !!document.getElementById('fallo'),
      reintentar: !!document.querySelector('.btns a[href="checkout.html"]'), botones: !document.querySelector('.btns').hidden }));
    ok(v.titulo === 'El pago no se completó' && !v.fallo && v.reintentar && v.botones,
      'sin datos guardados en esta pestaña sigue saliendo la pantalla de antes, con «Intentar de nuevo»', v.titulo);
    await p.close();
  }

  // ——— 3b · Addi, entre los pagos principales ———
  out.push('\n3b · Addi: tercera opción, va a Addi con la cédula');
  {
    /* Pedido del propietario (2026-10-04): Addi a la vista entre las formas de
       pago. Desde 2026-10-07 va integrado: crear-pago le pide la solicitud a
       Addi y la clienta sigue a la URL que devuelve Addi. Aquí la red de Addi es
       de mentira: token, solicitud (301 con Location) y la config de topes. */
    const fetchAntes = globalThis.fetch;
    const aAddi = [];
    let addiCaido = false;
    Object.assign(process.env, { ADDI_CLIENT_ID: 'id-prueba', ADDI_CLIENT_SECRET: 'secreto-prueba' });
    globalThis.fetch = async (url, op) => {
      url = String(url);
      if (url.includes('channels-public-api.addi.com')) {
        return new Response(JSON.stringify({ minAmount: 50000, maxAmount: 3000000, isActiveAlly: true }), { status: 200 });
      }
      if (url.includes('auth.addi.com')) return new Response(JSON.stringify({ access_token: 'jwt' }), { status: 200 });
      if (url.includes('api.addi.com/v1/online-applications')) {
        aAddi.push(JSON.parse(op.body));
        return addiCaido ? new Response('{}', { status: 500 })
          : new Response(null, { status: 301, headers: { location: 'https://checkout.addi.com/prueba/xyz' } });
      }
      return fetchAntes(url, op);
    };

    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    const cap = [];
    await interceptar(p, cap);
    let wa = null, haciaAddi = null;
    await p.route(/wa\.me|api\.whatsapp\.com/, r => { wa = r.request().url(); r.fulfill({ status: 200, body: 'wa' }); });
    await p.route(/checkout\.addi\.com/, r => { haciaAddi = r.request().url(); r.fulfill({ status: 200, body: 'addi' }); });
    await p.route(/widgets\.addi\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse', 'stitch', 'iron-man'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    await llenarDatos(p, DATOS);
    ok(!(await p.locator('#campo-cedula').isVisible()), 'con «Pagar ahora» no se pide cédula');
    ok(await p.locator('#ops-pago input[value="addi"]').count() === 1, '«Cambiar» trae Addi como tercera opción');
    const ant = await p.locator('#p-anticipado').textContent(), add = await p.locator('#p-addi').textContent();
    ok(ant === add, 'Addi cuesta lo mismo que pagar ahora: envío gratis', `${add}`);
    await p.check('#ops-pago input[value="addi"]');
    await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ b: document.getElementById('confirmar').textContent, n: document.getElementById('nota-pago').textContent,
      c: !document.getElementById('campo-cedula').hidden, l: document.getElementById('pago-elegido-tx').textContent }));
    ok(/Continuar con Addi/.test(r.b) && /Addi/.test(r.n) && /cédula/.test(r.n) && /Addi/.test(r.l),
      'el botón y la nota dicen que se sigue en Addi con la cédula', r.b);
    ok(r.c, 'y aparece la cédula');
    await p.click('#confirmar'); await p.waitForTimeout(300);
    ok(!cap.length && await p.evaluate(() => document.querySelector('[data-c="cedula"]').classList.contains('mal')),
      'sin cédula no sigue: la marca en rojo');

    /* Addi caído: no se queda en un error sin salida. */
    addiCaido = true;
    await p.fill('#cedula', '1069306205');
    await p.click('#confirmar'); await p.waitForTimeout(900);
    const caido = await p.evaluate(() => ({ e: document.getElementById('aviso-error-tx').textContent,
      a: !!document.querySelector('#aviso-error a[href*="wa.me"]') }));
    ok(!haciaAddi && /Addi no está disponible/.test(caido.e) && caido.a,
      'si Addi no responde, lo dice y ofrece terminar por WhatsApp', caido.e.slice(0, 60));

    addiCaido = false;
    await p.click('#confirmar'); await p.waitForTimeout(900);
    const ultimo = cap[cap.length - 1] || {};
    ok(ultimo.pedido && ultimo.pedido.pago === 'addi' && ultimo.pedido.cliente.documento === '1069306205',
      'crear-pago recibe pago addi y la cédula');
    ok(ultimo.codigo === 200 && ultimo.respuesta.modo === 'addi', 'y responde modo addi');
    const sol = aAddi[aAddi.length - 1] || {};
    ok(sol.orderId === ultimo.respuesta.referencia && sol.client && sol.client.idNumber === '1069306205',
      'la solicitud a Addi lleva la referencia y la cédula');
    ok(haciaAddi === 'https://checkout.addi.com/prueba/xyz', 'la clienta sigue a la URL que devolvió Addi', haciaAddi || 'no navegó');
    ok(!wa, 'sin pasar por WhatsApp');
    await p.close();

    /* Fuera de los topes de Addi la opción se deshabilita con su aviso. */
    const q = await b.newPage({ viewport: { width: 390, height: 844 } });
    q.on('pageerror', e => errores.push(e.message));
    const barato = Object.keys(CAT.precios).filter(i => !CAT.pulseras.includes(i)).sort((x, y) => CAT.precios[x] - CAT.precios[y])[0];
    await ponerCarrito(q, { base: null, charms: [barato], empaque: false, pago: 'addi' });
    await q.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await q.waitForTimeout(400);
    const t = await q.evaluate(() => ({ d: document.querySelector('#ops-pago input[value="addi"]').disabled,
      tope: document.getElementById('addi-tope').textContent, vis: !document.getElementById('addi-tope').hidden,
      sel: document.querySelector('#ops-pago input[name="pago"]:checked').value, total: document.getElementById('p-addi').textContent }));
    if (CAT.precios[barato] + (CAT.reglas.envio.anticipado || 0) < 50000) {
      ok(t.d && t.vis && /desde \$50\.000/.test(t.tope), 'con menos de $50.000 Addi queda deshabilitado y dice desde cuánto aplica', t.tope);
      ok(t.sel === 'anticipado', 'y si venía elegido, pasa a «Pagar ahora»');
    } else {
      ok(!t.d, `la pieza más barata ya supera el mínimo de Addi (${t.total}): la opción sigue habilitada`);
    }
    await q.close();

    globalThis.fetch = fetchAntes;
    delete process.env.ADDI_CLIENT_ID; delete process.env.ADDI_CLIENT_SECRET;
  }

  // ——— 3c · Sistecrédito, al lado de Addi (2026-10-15) ———
  out.push('\n3c · Sistecrédito: cuarta opción, espera el enlace y va a Sistecrédito');
  {
    /* La URL de pago de Sistecrédito no llega con la transacción: aparece unos
       segundos después en GetTransactionResponse, y el checkout la pide a
       sistecredito-enlace hasta tenerla. Aquí la red de Sistecrédito es de
       mentira y la URL aparece a la segunda consulta. El registro de pedidos va
       en memoria: sistecredito-enlace necesita leer el id de la transacción. */
    const fetchAntes = globalThis.fetch;
    const tx = {}; let n = 0, consultas = 0;
    Object.assign(process.env, { SISTECREDITO_SUBSCRIPTION_KEY: 'llave-prueba', SISTECREDITO_STORE_ID: 'tienda-prueba',
      SISTECREDITO_VENDOR_ID: 'vendedor-prueba' });
    globalThis.fetch = async (url, op) => {
      url = String(url);
      if (url === 'https://api.credinet.co/pay/create') {
        const c = JSON.parse(op.body);
        const id = 'tx' + String(++n).padStart(10, '0');
        tx[id] = { _id: id, invoice: c.invoice, value: c.value, documento: c.client.document,
          transactionStatus: 'PendingForPaymentMethod', paymentMethodResponse: {} };
        return new Response(JSON.stringify({ errorCode: 0, data: tx[id] }), { status: 200 });
      }
      if (url.startsWith('https://api.credinet.co/pay/GetTransactionResponse')) {
        const t = tx[decodeURIComponent(url.split('=')[1])];
        if (t && ++consultas >= 2) {
          t.transactionStatus = 'Pending';
          t.paymentMethodResponse = { paymentRedirectUrl: 'https://pago.sistecredito.test/x' };
        }
        return new Response(JSON.stringify({ errorCode: t ? 0 : 708, data: t || null }), { status: t ? 200 : 400 });
      }
      return fetchAntes(url, op);
    };
    const ped = await cargar('_pedidos.mjs');
    const mem = {};
    ped._interno.usarAlmacen({
      async get(k) { return mem[k] ? JSON.parse(mem[k]) : null; },
      async getWithMetadata(k) { return mem[k] ? { data: JSON.parse(mem[k]), etag: 'e', metadata: {} } : null; },
      async setJSON(k, v) { mem[k] = JSON.stringify(v); return { modified: true }; },
      async delete(k) { delete mem[k]; },
      async list() { return { blobs: Object.keys(mem).map(key => ({ key })) }; },
    });
    const enlace = await cargar('sistecredito-enlace.mjs');

    /* Sistecrédito estuvo en pausa del 2026-10-23 al 2026-11-27. Activo, la
       página real lo ofrece y la portada lo anuncia; eso es lo que se exige.
       Si algún día se vuelve a pausar (SISTE_PAUSADO=true), fallan las dos
       comprobaciones de abajo a propósito: pausarlo es una decisión, no un
       descuido. El bloque `if (pausado)` queda para ese día. */
    const htmlCheckout = require('fs').readFileSync(path.join(__dirname, '..', 'checkout.html'), 'utf8');
    const pausado = /const SISTE_PAUSADO=true;/.test(htmlCheckout);
    ok(/const SISTE_PAUSADO=false;/.test(htmlCheckout), 'Sistecrédito está activo en checkout.html (SISTE_PAUSADO=false)');
    {
      const q = await b.newPage({ viewport: { width: 390, height: 844 } });
      q.on('pageerror', e => errores.push(e.message));
      await q.goto(BASE + '/index.html', { waitUntil: 'domcontentloaded' });
      const anuncia = await q.evaluate(() => [...document.querySelectorAll('.cuotas-fila[data-siste-checkout], .pe-pie')]
        .filter(el => el.querySelector('.siste-logo, .mp-siste') && el.offsetParent !== null).length);
      ok(anuncia >= 1, 'activo: la portada vuelve a anunciar Sistecrédito', anuncia + ' visibles');
      const css = require('fs').readFileSync(path.join(__dirname, '..', 'tienda.css'), 'utf8');
      ok(!/\.pp-siste,\s*\.cuotas-fila\[data-siste-checkout\]/.test(css), 'y tienda.css ya no esconde la línea de Sistecrédito de las fichas');
      await q.close();
    }
    if (pausado) {
      const q = await b.newPage({ viewport: { width: 390, height: 844 } });
      q.on('pageerror', e => errores.push(e.message));
      await interceptar(q, []);
      await q.route(/widgets\.addi\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
      await ponerCarrito(q, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse', 'stitch', 'iron-man'], empaque: false, pago: 'sistecredito' });
      await q.goto(BASE + '/checkout.html?pago=sistecredito', { waitUntil: 'networkidle' });
      await q.waitForTimeout(400);
      const e = await q.evaluate(() => ({
        off: document.querySelector('#ops-pago input[value="sistecredito"]').disabled,
        aviso: document.getElementById('siste-tope').hidden ? '' : document.getElementById('siste-tope').textContent,
        elegido: (document.querySelector('#ops-pago input[name="pago"]:checked') || {}).value,
        boton: document.getElementById('confirmar').textContent,
      }));
      const seVe = await q.evaluate(() => document.querySelector('#ops-pago .op--siste').offsetParent !== null);
      ok(e.off && !seVe, 'en pausa: Sistecrédito no se muestra entre los medios de pago (y sigue deshabilitado por dentro)', String(seVe));
      ok(e.elegido === 'anticipado' && !/Sistecr/.test(e.boton), 'quien llega con ?pago=sistecredito vuelve a «Pagar ahora»', e.elegido + ' · ' + e.boton);
      await q.goto(BASE + '/index.html', { waitUntil: 'domcontentloaded' });
      const anuncia = await q.evaluate(() => [...document.querySelectorAll('.cuotas-fila[data-siste-checkout], .pe-pie')]
        .filter(el => el.querySelector('.siste-logo, .mp-siste') && el.offsetParent !== null).length);
      ok(anuncia === 0, 'en pausa: la portada no anuncia Sistecrédito', anuncia + ' visibles');
      await q.close();
    }

    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    const cap = [];
    await interceptar(p, cap);
    if (pausado) {
      await p.route(/\/checkout\.html(\?|$)/, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8',
        body: htmlCheckout.replace('const SISTE_PAUSADO=true;', 'const SISTE_PAUSADO=false;') }));
    }
    await p.route('**/.netlify/functions/sistecredito-enlace**', async route => {
      const u = new URL(route.request().url());
      const r = await enlace.default(new Request('https://zephoracharms.com' + u.pathname + u.search));
      await route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text() });
    });
    let haciaSiste = null;
    await p.route(/pago\.sistecredito\.test/, r => { haciaSiste = r.request().url(); r.fulfill({ status: 200, body: 'siste' }); });
    await p.route(/widgets\.addi\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse', 'stitch', 'iron-man'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    await llenarDatos(p, DATOS);
    ok(await p.locator('#ops-pago input[value="sistecredito"]').isVisible(), 'activo, Sistecrédito es la cuarta opción a la vista');
    const ant = await p.locator('#p-anticipado').textContent(), sis = await p.locator('#p-sistecredito').textContent();
    ok(ant === sis, 'Sistecrédito cuesta lo mismo que pagar ahora: envío gratis', sis);
    const desc = await p.locator('.op--siste .op-d').first().textContent();
    ok(!/sin inter[eé]s|\d+\s*cuotas/i.test(desc), 'no promete «sin interés» ni un número de cuotas', desc.slice(0, 60));
    await p.check('#ops-pago input[value="sistecredito"]');
    await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ b: document.getElementById('confirmar').textContent, n: document.getElementById('nota-pago').textContent,
      c: !document.getElementById('campo-cedula').hidden, pista: document.getElementById('cedula-pista').textContent }));
    ok(/Continuar con Sistecrédito/.test(r.b) && /Sistecrédito/.test(r.n), 'el botón y la nota dicen que se sigue en Sistecrédito', r.b);
    ok(r.c && /Sistecrédito/.test(r.pista), 'y aparece la cédula, con la pista de Sistecrédito', r.pista);
    await p.fill('#cedula', '1.069.306.205');
    await p.click('#confirmar');
    await p.waitForTimeout(4500);
    const ultimo = cap[cap.length - 1] || {};
    ok(ultimo.pedido && ultimo.pedido.pago === 'sistecredito' && ultimo.pedido.cliente.documento === '1069306205',
      'crear-pago recibe pago sistecredito y la cédula limpia');
    ok(ultimo.codigo === 200 && ultimo.respuesta.modo === 'sistecredito', 'y responde modo sistecredito');
    const t = tx['tx' + String(n).padStart(10, '0')] || {};
    ok(t.invoice === ultimo.respuesta.referencia && t.documento === '1069306205', 'la transacción lleva la referencia y la cédula');
    ok(consultas >= 2 && haciaSiste === 'https://pago.sistecredito.test/x',
      'espera a que Sistecrédito dé la URL y lleva a la clienta allá', haciaSiste || 'no navegó');
    await p.close();

    ped._interno.usarAlmacen(null);
    globalThis.fetch = fetchAntes;
    ['SISTECREDITO_SUBSCRIPTION_KEY', 'SISTECREDITO_STORE_ID', 'SISTECREDITO_VENDOR_ID'].forEach(k => delete process.env[k]);
  }

  // ——— 4 · contraentrega ———
  out.push('\n4 · Contraentrega');
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    const cap = [];
    await interceptar(p, cap);
    await ponerCarrito(p, { base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);

    await llenarDatos(p, DATOS);
    /* Venía con pago anticipado del carrito; «Cambiar» abre las dos. */
    ok(await p.locator('#ops-pago').isVisible(), 'las formas de pago están a la vista');

    const antes = await p.locator('#p-anticipado').textContent();
    const contra = await p.locator('#p-contraentrega').textContent();
    /* Brazalete + 1 charm son 2 piezas: desde el 2026-11-20 la contraentrega
       tampoco paga envío, así que los dos totales son el mismo. */
    ok(/^\$[\d.]+$/.test(antes) && antes === contra, 'los dos totales se ven antes de elegir; con 2 piezas son iguales',
      `${antes} vs ${contra}`);
    ok(/gratis/i.test(await p.locator('#d-contra').textContent()), 'y la contraentrega dice que su envío es gratis');

    await p.check('#ops-pago input[value="contraentrega"]');
    await p.waitForTimeout(200);
    ok((await p.locator('#res-total').textContent()) === contra,
      'elegir contraentrega actualiza el resumen');
    ok(await p.locator('#ops-pago').isVisible() && /contraentrega/i.test(await p.locator('#pago-elegido-tx').textContent()),
      'y las opciones siguen a la vista, con la contraentrega marcada');
    ok(/Confirmar pedido/.test(await p.locator('#confirmar').textContent()),
      'el botón ya no dice «Pagar»: se paga al recibir');

    await p.click('#confirmar');
    await p.waitForTimeout(900);

    ok(p.url().includes('gracias.html'), 'termina en la página de confirmación', p.url());
    ok(p.url().includes('modo=contraentrega'), 'marcada como contraentrega');
    ok(cap[0] && cap[0].respuesta.modo === 'contraentrega', 'el servidor no firma nada: no hay cobro');
    ok(cap[0] && !cap[0].respuesta.firma, 'y no manda firma');
    await p.waitForTimeout(400);
    ok((await p.locator('#titulo').textContent()).includes('confirmado'),
      'la página de gracias confirma el pedido');
    ok(await p.evaluate(() => localStorage.getItem('zephora.carrito.v1') === null),
      'el carrito se vacía al confirmar, para no repetir el pedido sin querer');
    await p.close();
  }

  // ——— 4c · varios brazaletes en un pedido (2026-11-23) ———
  out.push('\n4c · Dos brazaletes iguales y otro distinto, de punta a punta');
  {
    /* Hasta el 2026-11-23 el carrito guardaba un solo brazalete. Aquí se mira el
       recorrido entero con tres: lo que muestra la página, lo que manda, lo que
       cobra el servidor y cómo quedan las líneas del pedido. Las piezas salen
       del inventario: un modelo con 2 unidades de una talla y otro con alguna. */
    const INVJ = require(path.join(RAIZ, 'assets', 'stock.json')).items;
    const PR = require(path.join(RAIZ, 'netlify', 'functions', '_precios.js'));
    let duo = null;
    for (const id of CAT.pulseras) {
      const ts = INVJ[id] && INVJ[id].tallas, k = ts && Object.keys(ts).find(x => ts[x] >= 2);
      if (k) { duo = { id, talla: k }; break; }
    }
    const otroId = CAT.pulseras.find(id => duo && id !== duo.id && INVJ[id] && INVJ[id].tallas
      && Object.values(INVJ[id].tallas).some(x => x > 0));
    const otro = otroId ? { id: otroId, talla: Object.keys(INVJ[otroId].tallas).find(x => INVJ[otroId].tallas[x] > 0) } : null;
    ok(!!duo && !!otro, 'el inventario tiene con qué probarlo (un brazalete con 2 de una talla y otro modelo)');
    if (duo && otro) {
      const bases = [duo, duo, otro];
      const esperado = PR.calcular(PR.leerPedido({ bases, charms: ['mickey-mouse'], pago: 'contraentrega' }));
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      p.on('pageerror', e => errores.push(e.message));
      const cap = [];
      await interceptar(p, cap);
      await ponerCarrito(p, { base: duo, bases, charms: ['mickey-mouse'], empaque: false, pago: 'contraentrega' });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(500);
      await llenarDatos(p, DATOS);
      await p.check('#ops-pago input[value="contraentrega"]');
      await p.waitForTimeout(200);
      const enPantalla = await p.locator('#res-total').textContent();
      ok(enPantalla === cop(esperado.total), `el resumen muestra el total de calcular() con los tres brazaletes (${cop(esperado.total)})`, enPantalla);
      await p.click('#confirmar');
      await p.waitForTimeout(900);
      const c0 = cap[0];
      ok(c0 && Array.isArray(c0.pedido.bases) && c0.pedido.bases.length === 3 && c0.pedido.base && c0.pedido.base.id === duo.id,
        'la página manda los tres en `bases` (y el primero en `base`, la forma de antes)', c0 && JSON.stringify(c0.pedido.bases));
      ok(c0 && c0.codigo === 200 && c0.respuesta.total === esperado.total,
        'el servidor cobra ese mismo total', c0 && `${c0.codigo} · ${c0.respuesta.total || c0.respuesta.error}`);
      const ls = (c0 && c0.respuesta.lineas) || [];
      const deDuo = ls.filter(l => l.id === duo.id);
      ok(deDuo.length === 1 && deDuo[0].unidades === 2 && String(deDuo[0].talla) === duo.talla,
        'los dos iguales quedan en una sola línea del pedido, con unidades 2', JSON.stringify(deDuo));
      ok(ls.reduce((s, l) => s + l.unidades, 0) === 4 && ls.reduce((s, l) => s + (l.gratis || 0), 0) === esperado.gratis.length,
        'el pedido guarda las 4 piezas y la gratis que le toca');
      ok(p.url().includes('gracias.html'), 'y termina en la página de confirmación', p.url());
      await p.close();
    }
  }

  // ——— 4a2 · estudio de conversión (2026-11-20): +57, reintento con datos, un solo InitiateCheckout ———
  out.push('\n4a2 · Celular con +57, «Intentar de nuevo» con el formulario lleno, InitiateCheckout una vez');
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(() => { window.fbq = function () { (window.__fbq = window.__fbq || []).push([].slice.call(arguments)); }; });
    await ponerCarrito(p, { base: null, charms: ['mickey-mouse', 'stitch'], empaque: false, pago: 'anticipado' });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const ic = () => p.evaluate(() => (window.__fbq || []).filter(x => x[1] === 'InitiateCheckout').length);
    ok(await ic() === 1, 'al llegar al pago sale un InitiateCheckout', String(await ic()));
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    ok(await ic() === 0, 'recargar con el mismo carrito no cuenta otro', String(await ic()));
    /* ponerCarrito solo escribe en la primera carga: el cambio se hace a mano. */
    await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('zephora.carrito.v1')); c.charms.push('iron-man');
      localStorage.setItem('zephora.carrito.v1', JSON.stringify(c)); });
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    ok(await ic() === 1, 'con otro carrito sí es otro inicio de pago', String(await ic()));

    for (const [escrito, limpio] of [['+57 300 123 4567', '3001234567'], ['573001234567', '3001234567'], ['300 123 4567', '3001234567']]) {
      await p.fill('#celular', escrito);
      await p.locator('#celular').blur();
      await p.waitForTimeout(120);
      const mal = await p.evaluate(() => document.querySelector('[data-c="celular"]').classList.contains('mal'));
      ok(!mal && (await p.inputValue('#celular')) === escrito, `celular «${escrito}» se acepta (viaja como ${limpio})`);
    }
    await p.fill('#celular', '+57 601 123 4567');
    await p.locator('#celular').blur();
    await p.waitForTimeout(120);
    ok(await p.evaluate(() => document.querySelector('[data-c="celular"]').classList.contains('mal')), 'un fijo con +57 se sigue rechazando');

    /* Vuelve de un pago rechazado: gracias.html manda a checkout.html y los
       datos que dejó están en sessionStorage (zephora.pedido). */
    await p.evaluate(() => sessionStorage.setItem('zephora.pedido', JSON.stringify({ referencia: 'ZC-PRUEBA', total: 1, pago: 'anticipado',
      cliente: { nombre: 'Ana', apellido: 'Prueba', celular: '3001234567', correo: 'ana@example.com', depto: 'Antioquia', ciudad: 'Medellín',
        direccion: 'Calle 1 # 2-3', adicional: 'Apto 4', barrio: 'Centro', dedicatoria: 'Para ti', notas: '', optin: false } })));
    await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const f = await p.evaluate(() => ({ n: nombre.value, a: apellido.value, c: celular.value, e: correo.value, d: depto.value, ci: ciudad.value,
      dir: direccion.value, ded: dedicatoria.value, dedVisible: !document.getElementById('campo-dedicatoria').hidden,
      y: scrollY, valido: !document.querySelector('.campo.mal') }));
    ok(f.n === 'Ana' && f.a === 'Prueba' && f.c === '3001234567' && f.e === 'ana@example.com' && f.d === 'Antioquia' && f.ci === 'Medellín' && f.dir === 'Calle 1 # 2-3',
      '«Intentar de nuevo» encuentra el formulario lleno', JSON.stringify(f));
    ok(f.ded === 'Para ti' && f.dedVisible && f.valido && f.y === 0, 'con la dedicatoria abierta, todo válido y sin saltar de sitio', JSON.stringify(f));
    await p.close();
  }

  // ——— 4b · suscrita: $15.000 de descuento en su primera compra (2026-10-29) ———
  out.push('\n4b · Suscrita: el descuento se ve antes de pagar y el servidor cobra lo mismo');
  {
    /* Antes era la letra de regalo con un selector. Ahora: el checkout pregunta
       a descuento-suscripcion con el correo, muestra la línea y el total, y
       crear-pago cobra exactamente eso. Registro de suscriptoras en memoria. */
    const mem = {};
    const sus = await cargar('_suscriptores.mjs');
    sus._interno.usar({
      async get(k) { return mem[k] ? JSON.parse(mem[k]) : null; },
      async getWithMetadata(k) { return mem[k] ? { data: JSON.parse(mem[k]), etag: 'e' + mem[k].length, metadata: {} } : null; },
      async setJSON(k, v) { mem[k] = JSON.stringify(v); return { modified: true }; },
      async delete(k) { delete mem[k]; },
      async list() { return { blobs: Object.keys(mem).map(key => ({ key })) }; },
    });
    process.env.SUSCRIPCION_SECRETO = 'secreto-de-prueba-de-la-suscripcion';
    await sus.confirmarSuscripcion(DATOS.correo);
    const ds = await cargar('descuento-suscripcion.mjs');
    let consultaCae = false;
    const caso = async () => {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      p.on('pageerror', e => errores.push(e.message));
      const cap = [];
      await interceptar(p, cap);
      await p.route('**/.netlify/functions/descuento-suscripcion**', async route => {
        if (consultaCae) return route.fulfill({ status: 500, body: '{}' });
        const u = new URL(route.request().url());
        const r = await ds.default(new Request('https://zephoracharms.com' + u.pathname + u.search));
        await route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text() });
      });
      await ponerCarrito(p, { base: null, charms: ['mickey-mouse', 'stitch'], empaque: false, pago: 'contraentrega' });
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(500);
      await llenarDatos(p, DATOS);
      await p.locator('#correo').blur();
      await p.waitForTimeout(500);
      return { p, cap };
    };

    let { p, cap } = await caso();
    const pantalla = await p.evaluate(() => ({ tx: document.getElementById('res-totales').textContent,
      total: Number(document.getElementById('res-total').textContent.replace(/\D/g, '')) }));
    ok(/Descuento de suscriptora/.test(pantalla.tx), 'con su correo, el resumen muestra «Descuento de suscriptora»');
    await p.click('#confirmar');
    await p.waitForTimeout(900);
    const r0 = cap[0] && cap[0].respuesta;
    ok(r0 && r0.descuentoSuscripcion === 15000 && r0.total === pantalla.total,
      `crear-pago cobra el mismo total que vio en pantalla (${pantalla.total})`, r0 && String(r0.total));
    ok(/gracias\.html/.test(p.url()), 'y el pedido sigue sin el aviso de «el total cambió»', p.url().slice(-60));
    await p.close();

    /* Si la consulta del checkout falla, el servidor igual aplica el descuento
       y el pedido no se cae por la diferencia. */
    mem[Object.keys(mem)[0]] = JSON.stringify(Object.assign(JSON.parse(mem[Object.keys(mem)[0]]), { regaloUsado: null }));
    consultaCae = true;
    ({ p, cap } = await caso());
    await p.click('#confirmar');
    await p.waitForTimeout(900);
    const r1 = cap[0] && cap[0].respuesta;
    ok(r1 && r1.descuentoSuscripcion === 15000 && /gracias\.html/.test(p.url()),
      'si la consulta del checkout falla, el servidor aplica el descuento y el pedido sigue');
    await p.close();
    sus._interno.usar(null);
    delete process.env.SUSCRIPCION_SECRETO;
  }

  // ——— 5 · lo que el servidor no puede aceptar ———
  out.push('\n5 · Intentos contra el servidor');
  {
    /* crear-pago le pregunta a Wompi si el comercio existe. Estas comprobaciones
       van de otra cosa, así que se responde que sí sin salir a la red: si no,
       cada uno de los 300 pedidos de más abajo abriría una conexión real. */
    const fetchReal = globalThis.fetch;
    globalThis.fetch = async () => ({ status: 200 });

    const llamar = async cuerpo => {
      const r = await invocar(crearPago.default, { httpMethod: 'POST', body: JSON.stringify(cuerpo) });
      return { codigo: r.statusCode, cuerpo: JSON.parse(r.body) };
    };
    const bueno = {
      base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'],
      empaque: false, pago: 'anticipado',
      cliente: Object.assign({ tipodoc: 'CC', depto: 'Bogotá D.C.', ciudad: 'Bogotá D.C.' }, DATOS),
    };

    const real = await llamar(bueno);
    ok(real.codigo === 200, 'un pedido correcto pasa');

    /* El intento evidente: mandar el total que uno quiera. Como el servidor
       nunca lo lee, el cobro sale igual que sin manipular nada. */
    const trucado = await llamar(Object.assign({}, bueno, { total: 1000, centavos: 100000 }));
    ok(trucado.cuerpo.total === real.cuerpo.total,
      'mandar un total falso no cambia lo que se cobra',
      `pidió $1.000, se cobra ${trucado.cuerpo.total}`);

    const sinCel = await llamar(Object.assign({}, bueno, {
      cliente: Object.assign({}, bueno.cliente, { celular: '123' }) }));
    ok(sinCel.codigo === 400, 'rechaza un celular inválido aunque el formulario lo dejara pasar');

    const sinDir = await llamar(Object.assign({}, bueno, {
      cliente: Object.assign({}, bueno.cliente, { direccion: '' }) }));
    ok(sinDir.codigo === 400, 'rechaza un pedido sin dirección');

    /* Autorización de comunicaciones comerciales.
     *
     * Es la única casilla del formulario que no cambia nada de la compra, y por
     * eso es fácil que se rompa sin que nadie lo note: el pedido pasa igual, el
     * cobro sale igual, los correos salen igual. Lo que cambia es a quién se le
     * puede escribir después, y eso solo se descubre el día que hay que
     * demostrar que hubo permiso.
     *
     * `crear-pago` es un endpoint público: cualquiera puede mandarle un cuerpo
     * a mano. Por eso el permiso solo se concede con un booleano `true` — un
     * "false", un 1 o un "no" son valores que en JavaScript pasan por
     * verdaderos y fabricarían una autorización que nadie dio. */
    const consent = v => crearPago._interno.leerCliente(
      Object.assign({}, bueno.cliente, { optin: v })).optin;
    ok(consent(true) === true, 'marcar la casilla queda guardado como autorización');
    ok(consent(false) === false && consent(undefined) === false,
      'sin marcarla no queda ninguna autorización');
    ok(['false', 'no', 1, 'sí', {}].every(v => consent(v) === false),
      'un valor colado por la API pública no fabrica un permiso',
      'probados "false", "no", 1, "sí" y {}');

    /* La dedicatoria va a mano en una tarjeta: el servidor tampoco acepta más de
       180 por la API pública, y no la recorta en silencio (quedaría una frase
       cortada en la tarjeta): la rechaza diciendo por qué. */
    const ded = n => Object.assign({}, bueno, { cliente: Object.assign({}, bueno.cliente, { dedicatoria: 'a'.repeat(n) }) });
    ok((await llamar(ded(180))).codigo === 200, 'una dedicatoria de 180 caracteres pasa');
    const ded181 = await llamar(ded(181));
    ok(ded181.codigo === 400 && /180/.test(ded181.cuerpo.error || ''),
      'una de 181 se rechaza y dice el máximo', ded181.cuerpo.error);
    ok(crearPago._interno.leerCliente(Object.assign({}, bueno.cliente, { dedicatoria: '  ' + 'a'.repeat(180) + '  ' })).dedicatoria.length === 180,
      'los espacios de las puntas no cuentan contra el tope');

    const inventado = await llamar(Object.assign({}, bueno, { charms: ['charm-de-oro'] }));
    ok(inventado.codigo === 400, 'rechaza una pieza que no existe en el catálogo');

    const get = await invocar(crearPago.default, { httpMethod: 'GET' });
    ok(get.statusCode === 405, 'no responde a GET');

    /* Inventario. El navegador ya bloquea lo agotado, pero entre armar la
       pulsera y pagar pueden pasar horas y el inventario cambia. Cobrar algo
       que no existe obliga a devolver el dinero. */
    const inv = require(path.join(RAIZ, 'assets', 'stock.json')).items;
    const agotado = Object.keys(inv).find(k => inv[k].tipo === 'charm' && inv[k].stock <= 0);
    if (agotado) {
      const r = await llamar(Object.assign({}, bueno, { charms: [agotado] }));
      ok(r.codigo === 409 && r.cuerpo.agotado,
        'no cobra un charm agotado, y lo dice como falta de inventario (409)', agotado);
      ok(/se agot/i.test(r.cuerpo.error || ''), 'con un mensaje que explica qué pasó');
    }

    const conUno = Object.keys(inv).find(k => inv[k].tipo === 'charm' && inv[k].stock === 1);
    if (conUno) {
      const r = await llamar(Object.assign({}, bueno, { charms: [conUno, conUno] }));
      ok(r.codigo === 409, 'no cobra dos unidades de algo que tiene una', conUno);
      const uno = await llamar(Object.assign({}, bueno, { charms: [conUno] }));
      ok(uno.codigo === 200, 'pero una sola sí pasa');
    }

    /* Tallas: el brazalete se vende por talla, y una talla sin unidades no se
       puede cobrar aunque el modelo tenga inventario en otras. */
    const conTallas = Object.keys(inv).find(k => inv[k].tallas
      && Object.values(inv[k].tallas).some(n => n > 0)
      && ['17', '18', '19', '20', '21'].some(t => !(inv[k].tallas[t] > 0)));
    if (conTallas) {
      const sinUnidades = ['17', '18', '19', '20', '21'].find(t => !(inv[conTallas].tallas[t] > 0));
      const r = await llamar(Object.assign({}, bueno, {
        base: { id: conTallas, talla: sinUnidades }, charms: [] }));
      ok(r.codigo === 409, `no cobra la talla ${sinUnidades} de ${conTallas}, que no tiene unidades`);
      ok(/quedan/.test(r.cuerpo.error || ''), 'y le dice cuáles sí quedan');
    }

    /* Comercio inexistente en Wompi. Pasó en producción: llaves puestas, firma
       correcta, y la clienta acababa en «No se pudo cargar la información del
       undefined» sin vuelta atrás. Ahora se detecta antes de mandarla. */
    globalThis.fetch = async () => ({ status: 404 });
    const muerto = await llamar(bueno);
    ok(muerto.codigo === 503, 'si Wompi no reconoce el comercio, no manda a nadie a la pasarela');
    ok(/contraentrega/i.test(muerto.cuerpo.error || ''),
      'y ofrece contraentrega en vez de un callejón sin salida');

    /* Pero un fallo de red no puede costar una venta buena. */
    globalThis.fetch = async () => { throw new Error('red caída'); };
    const conRedCaida = await llamar(bueno);
    ok(conRedCaida.codigo === 200,
      'si la verificación no se puede hacer, el pago sigue: falla hacia adelante');
    globalThis.fetch = fetchReal;

    /* Dos pedidos seguidos no pueden compartir referencia: Wompi rechazaría el
       segundo, y al conciliar no se distinguirían. */
    const refs = new Set();
    for (let i = 0; i < 300; i++) refs.add((await llamar(bueno)).cuerpo.referencia);
    ok(refs.size === 300, 'las referencias no se repiten en 300 pedidos seguidos',
      `${refs.size} distintas`);
  }

  // ——— 5b · correos ———
  out.push('\n5b · Comprobante por correo');
  {
    correos.length = 0;
    const r = await invocar(crearPago.default, { httpMethod: 'POST', body: JSON.stringify({
      base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'],
      empaque: false, pago: 'contraentrega',
      cliente: Object.assign({ tipodoc: 'CC', depto: 'Bogotá D.C.', ciudad: 'Bogotá D.C.' }, DATOS),
    }) });
    const ref = JSON.parse(r.body).referencia;

    ok(correos.length === 2, 'salen dos correos: comprobante a la clienta y copia a la tienda',
      `${correos.length} enviados`);
    const aClienta = correos.find(c => c.to && c.to[0] === DATOS.correo);
    const aTienda = correos.find(c => c.to && c.to[0] === 'tienda@ejemplo.com');

    ok(!!aClienta, 'la clienta recibe el suyo en el correo que registró');
    if (aClienta) {
      ok(aClienta.subject.includes(ref), 'el asunto lleva la referencia', aClienta.subject);
      ok(aClienta.html.includes(ref) && aClienta.text.includes(ref), 'y el cuerpo también');
      /* El correo dice «Brazalete Copo de Nieve» donde el catálogo dice
         «Pulsera Copo de Nieve»: `_precios.js` reescribe ese prefijo a
         propósito. Se comprueba la parte que identifica la pieza y no el
         prefijo, para no repetir aquí una regla que vive allí. */
      const pieza = BRZ.nombre.replace(/^Pulsera /, '');
      ok(aClienta.html.includes(pieza) && aClienta.html.includes('Mickey Mouse'),
        'con el detalle de las piezas', pieza);
      ok(aClienta.html.includes(`Talla ${BRZ.talla}`), 'y la talla del brazalete');
      ok(/Pedido confirmado/.test(aClienta.subject),
        'contraentrega se anuncia como pedido confirmado, no como pago pendiente');
      /* Sin esto varios filtros lo mandan a spam, y un comprobante en spam es
         un comprobante que no existe. */
      ok(!!aClienta.text && aClienta.text.length > 100, 'lleva versión en texto plano');
      /* Los clientes de correo bloquean lo remoto: una plantilla que dependa de
         imágenes o fuentes externas llega rota. */
      ok(!/<img|https:\/\/fonts\.|\.webp/.test(aClienta.html),
        'no depende de imágenes ni fuentes externas');
    }
    ok(!!aTienda, 'la tienda recibe su copia');
    if (aTienda) {
      ok(aTienda.reply_to === DATOS.correo,
        'respondiendo a la copia se le escribe a la clienta directamente');
      ok(/CONTRAENTREGA/.test(aTienda.subject), 'con la forma de pago en el asunto',
        aTienda.subject);
    }

    /* Un fallo de correo no puede tumbar un pedido ya cobrado. */
    const fetchBueno = globalThis.fetch;
    globalThis.fetch = async (url) => {
      if (String(url).includes('api.resend.com')) throw new Error('Resend caído');
      return { ok: true, status: 200, text: async () => '' };
    };
    const conCorreoCaido = await invocar(crearPago.default, { httpMethod: 'POST', body: JSON.stringify({
      base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'],
      empaque: false, pago: 'contraentrega',
      cliente: Object.assign({ tipodoc: 'CC', depto: 'Bogotá D.C.', ciudad: 'Bogotá D.C.' }, DATOS),
    }) });
    ok(conCorreoCaido.statusCode === 200,
      'si el correo falla, el pedido sigue su curso igual');
    globalThis.fetch = fetchBueno;

    /* Sin llave configurada tampoco se rompe nada. */
    const llave = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    correos.length = 0;
    const sinLlave = await invocar(crearPago.default, { httpMethod: 'POST', body: JSON.stringify({
      base: { id: BRZ.id, talla: BRZ.talla }, charms: ['mickey-mouse'],
      empaque: false, pago: 'contraentrega',
      cliente: Object.assign({ tipodoc: 'CC', depto: 'Bogotá D.C.', ciudad: 'Bogotá D.C.' }, DATOS),
    }) });
    ok(sinLlave.statusCode === 200 && correos.length === 0,
      'sin RESEND_API_KEY no se manda nada y el pedido tampoco se cae');
    process.env.RESEND_API_KEY = llave;
  }

  // ——— 6 · webhook ———
  out.push('\n6 · Aviso de pago de Wompi');
  {
    process.env.WOMPI_EVENTOS = 'prueba_eventos';
    const evento = {
      event: 'transaction.updated',
      data: { transaction: { id: '01-1234', reference: 'ZC-260809-ABCDEF01',
        status: 'APPROVED', amount_in_cents: 29735000, customer_email: 'maria@ejemplo.com',
        payment_method_type: 'NEQUI' } },
      signature: { properties: ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'] },
      timestamp: 1786290000,
    };
    const firma = crypto.createHash('sha256')
      .update('01-1234APPROVED29735000' + evento.timestamp + 'prueba_eventos').digest('hex');

    const bueno = await invocar(webhook.default, { httpMethod: 'POST',
      body: JSON.stringify(Object.assign({}, evento, { signature: Object.assign({}, evento.signature, { checksum: firma }) })) });
    ok(bueno.statusCode === 200, 'acepta un evento con firma correcta');
    ok(JSON.parse(bueno.body).estado === 'APPROVED', 'y lee el estado del pago');

    const falso = await invocar(webhook.default, { httpMethod: 'POST',
      body: JSON.stringify(Object.assign({}, evento, { signature: Object.assign({}, evento.signature, { checksum: 'a'.repeat(64) }) })) });
    ok(falso.statusCode === 401, 'rechaza un «ya te pagaron» inventado por un tercero');

    const sinFirma = await invocar(webhook.default, { httpMethod: 'POST', body: JSON.stringify(evento) });
    ok(sinFirma.statusCode === 401, 'rechaza un evento sin firma');
  }

  console.log(out.join('\n'));
  console.log(errores.length ? `\nerrores JS: ${errores.join(' | ')}` : '\nerrores JS: ninguno ✓');
  console.log(fallas ? `\n✗ ${fallas} comprobación(es) en rojo` : '\nCheckout completo en verde ✓');

  await b.close();
})();
