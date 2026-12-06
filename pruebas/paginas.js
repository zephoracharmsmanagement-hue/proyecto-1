// Las páginas de producto generadas (producto-*.html), revisadas como las
// revisaría una persona. Ninguna otra batería ve esto, y ya llegaron tres
// fallos a producción con la suite en verde (ESTADO.md § ENCARGO ABIERTO):
//   (a) quién la enlaza — una página huérfana responde 200 y nadie llega;
//   (b) que sus enlaces lleven a algún sitio — un ancla a una sección que no
//       existe en esa página no hace nada, sin error;
//   (c) que sus secciones tengan estilos — una clase que no está en
//       tienda.css deja la sección cruda;
//   (d) consola limpia — tienda.js sin un id se queda sin carrito, mudo.
//
// (a)–(c) sobre TODAS las páginas, sin navegador. (d), más el píxel y el
// desborde, renderizando a 390 px una página de cada tipo.
//
//   CAPTURAS=<carpeta> node pruebas/paginas.js   guarda una captura por tipo
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const BASE = process.env.URL || 'http://localhost:8899';
const RAIZ = path.join(__dirname, '..');
const ok = (c, t) => console.log((c ? '  ✓ ' : '  ✗ FALLA ') + t);

const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const cat = JSON.parse(leer('assets/catalogo.json'));
const stock = JSON.parse(leer('assets/stock.json')).items;
const unidades = it => !it ? 0 : it.tallas ? Object.values(it.tallas).reduce((a, b) => a + b, 0) : (it.stock || 0);
const css = leer('tienda.css');
const archivoDe = id => 'producto-' + id + '.html';
// Netlify sirve la página también sin «.html» (y redirige ahí): vale cualquiera.
const llegaA = f => u => u.pathname.replace(/\.html$/, '') === '/' + f.replace(/\.html$/, '');
const paginas = fs.readdirSync(RAIZ).filter(f => /^producto-.+\.html$/.test(f)).sort();
const htmlRaiz = fs.readdirSync(RAIZ).filter(f => f.endsWith('.html'));

const clases = h => new Set([...h.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/class="([^"]+)"/g)]
  .flatMap(m => m[1].split(/\s+/)).filter(Boolean));
const conEstilo = c => new RegExp('\\.' + c.replace(/[-]/g, '\\-') + '(?![\\w-])').test(css);
// Clases que ya existen en la portada sin regla propia (ganchos de tienda.js):
// no son de esta página. Lo que se vigila es lo NUEVO sin estilo.
const sinEstiloPortada = new Set([...clases(leer('index.html'))].filter(c => !conEstilo(c)));
const ids = h => new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

(async () => {
  console.log(`1 · Estructura de las ${paginas.length} páginas de producto`);
  ok(paginas.length > 0, `${paginas.length} páginas encontradas`);
  const idsPagina = new Set(paginas.map(f => f.slice(9, -5)));
  /* Los anillos (2026-11-01) tienen una página por modelo, con la tarjeta de la
     portada; se cobran sus tallas (anillo-<modelo>-t<talla>). */
  const ANILLOS = [...leer('index.html').matchAll(/<article class="pc pc--anillo" data-id="([^"]+)"/g)].map(m => m[1]);
  ok(ANILLOS.length > 0 && ANILLOS.every(m => idsPagina.has(m) && Object.keys(cat.precios).some(t => t.startsWith(m + '-t'))),
    `cada anillo tiene su página y sus tallas en catalogo.json (${ANILLOS.length})`);
  const fuera = [...idsPagina].filter(i => !(i in cat.precios) && !ANILLOS.includes(i));
  ok(fuera.length === 0, 'cada página es un id de catalogo.json' + (fuera.length ? ' — sobran: ' + fuera.join(', ') : ''));

  const malos = { init: [], canon: [], og: [], data: [], enlaces: [], clases: new Set() };
  for (const f of paginas) {
    const h = leer(f), id = f.slice(9, -5);
    /* Un solo píxel desde el 2026-11-10: «Zephora web» 2005297310144764. Una
       rama vieja que se mezcle puede traer de vuelta el init de un píxel viejo
       sin que nada más falle; esto lo para. */
    const inits = [...h.matchAll(/fbq\('init',\s*'(\d+)'\)/g)].map(m => m[1]);
    if (inits.length !== 1 || inits[0] !== '2005297310144764') malos.init.push(f);
    if (!h.includes(`<link rel="canonical" href="https://zephoracharms.com/${encodeURIComponent(f)}">`)) malos.canon.push(f);
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!h.includes(`property="${p}"`)) { malos.og.push(f); break; }
    if (!h.includes(`<body data-producto="${id}">`)) malos.data.push(f);
    const propios = ids(h);
    for (const [, href] of h.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(href)) continue;
      const [ruta, ancla] = href.split('#');
      const destino = ruta ? decodeURIComponent(ruta.split('?')[0]) : f;
      if (ruta && !fs.existsSync(path.join(RAIZ, destino))) { malos.enlaces.push(`${f} → ${href} (no existe)`); continue; }
      if (ancla && destino.endsWith('.html')) {
        const suyos = destino === f ? propios : ids(leer(destino));
        if (!suyos.has(ancla)) malos.enlaces.push(`${f} → ${href} (sin #${ancla})`);
      }
    }
    for (const c of clases(h)) if (!conEstilo(c) && !sinEstiloPortada.has(c)) malos.clases.add(c);
  }
  const lista = a => a.length ? ' — ' + a.slice(0, 6).join(', ') + (a.length > 6 ? ` y ${a.length - 6} más` : '') : '';
  ok(!malos.init.length, 'un solo fbq(\'init\'), el del píxel 2005297310144764, en todas' + lista(malos.init));
  ok(!malos.canon.length, 'canonical a su propia URL en todas' + lista(malos.canon));
  ok(!malos.og.length, 'og:title/description/image/url en todas' + lista(malos.og));
  ok(!malos.data.length, '<body data-producto> con su id en todas' + lista(malos.data));
  ok(!malos.enlaces.length, '(b) cada enlace lleva a un archivo y ancla que existen' + lista(malos.enlaces));
  ok(!malos.clases.size, '(c) ninguna clase nueva sin regla en tienda.css' + lista([...malos.clases]));

  // (a) Quién enlaza cada página: cualquier otro .html del sitio.
  const huerfanas = paginas.filter(f => !htmlRaiz.some(o => o !== f &&
    (leer(o).includes(`href="${encodeURIComponent(f)}"`) || leer(o).includes(`href="${f}"`))));
  ok(!huerfanas.length, `(a) ninguna página huérfana` + lista(huerfanas));

  // Los bloqueos de netlify.toml. Sin `force = true`, Netlify no aplica la
  // regla si el archivo existe: ESTADO.md, CLAUDE.md, docs/ y el resto se
  // sirvieron en producción con su regla de 404 «puesta».
  const reglas = leer('netlify.toml').split('[[redirects]]').slice(1);
  const sinForce = reglas.filter(r => /status\s*=\s*404/.test(r) && !/force\s*=\s*true/.test(r))
    .map(r => (r.match(/from\s*=\s*"([^"]+)"/) || [])[1]);
  ok(reglas.some(r => /status\s*=\s*404/.test(r)) && !sinForce.length,
    'toda regla 404 de netlify.toml lleva force = true' + lista(sinForce));
  // El empaque es caja, paño y dedicatoria escrita a mano (confirmado por el
  // propietario el 2026-09-26): ni bolsa, ni «caja de lujo», ni el Premium
  // retirado el 2026-09-13, en ninguna página que se publica.
  // Se mira lo que se publica: el texto y los datos para Google (ld+json), no
  // los comentarios del código que explican el retiro.
  const publicado = h => h.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  // Desde el 2026-11-30 existe el kit de empaque, que se vende aparte y sí trae
  // bolsa. Se quitan los párrafos, las respuestas para Google y los textos de
  // foto que hablan del kit; en lo demás —el empaque que va gratis— la bolsa
  // sigue sin poder prometerse.
  const sinKit = h => h
    .replace(/<p[^>]*>(?:(?!<\/p>)[\s\S])*?(?:kit de empaque|empaque aparte)(?:(?!<\/p>)[\s\S])*?<\/p>/gi, '')
    .replace(/"text": "[^"]*(?:kit de empaque|empaque aparte)[^"]*"/gi, '')
    .replace(/alt="Kit de empaque[^"]*"/g, '');
  const empaqueViejo = htmlRaiz.filter(f => /bolsa|bolsita|caja de lujo|empaque premium/i.test(sinKit(publicado(leer(f)))));
  ok(!empaqueViejo.length, 'ninguna página promete bolsa, «caja de lujo» ni Empaque Premium en el empaque que va gratis' + lista(empaqueViejo));

  // Los 4 bloques con foto o video (ENCARGO-FICHA-2 § 1). El brazalete es
  // baño de plata: su bloque 2 nunca dice «Plata 925». Los videos viven en
  // Blobs (/media/) y solo viaja la portada hasta que se ven.
  const malBloques = [], malVideo = [];
  for (const f of paginas) {
    const h = leer(f), id = f.slice(9, -5);
    const esB = cat.pulseras.includes(decodeURIComponent(id));
    const n = (h.match(/class="bv-b"/g) || []).length;
    const texto = esB ? /Brazalete en baño de plata <b>hipoalergénico y libre de níquel/.test(h) && !/Plata 925 <b>hipoalergénica/.test(h)
      : /Plata 925 <b>hipoalergénica y libre de níquel/.test(h);
    if (n !== 4 || !texto) malBloques.push(f);
    for (const v of h.match(/<video class="bv-v"[^>]*>\s*<source[^>]*>/g) || []) {
      const poster = (v.match(/poster="([^"]+)"/) || [])[1];
      if (!/preload="none"/.test(v) || !poster || !fs.existsSync(path.join(RAIZ, poster)) || !/src="media\/[a-z0-9-]+\.mp4"/.test(v)) malVideo.push(f);
    }
  }
  ok(!malBloques.length, `las ${paginas.length} fichas traen los 4 bloques con el texto de su tipo` + lista(malBloques));
  // Las reseñas son de la tienda, no de cada pieza: no van como AggregateRating
  // del producto (Google lo penaliza). ENCARGO-FICHA-2 § 3.
  const conRating = paginas.filter(f => /aggregateRating/i.test(leer(f)));
  ok(!conRating.length, 'ninguna ficha publica AggregateRating con reseñas de la tienda' + lista(conRating));
  ok(!malVideo.length, 'cada video de bloque: preload="none", portada que existe y archivo en /media/' + lista([...new Set(malVideo)]));

  // ── Renderizadas: una por tipo ──
  const hay = id => unidades(stock[id]) > 0;
  const primero = fn => [...idsPagina].find(fn);
  const tipos = [
    ['charm con unidades', primero(i => !i.startsWith('letra-') && !cat.pulseras.includes(i) && hay(i))],
    ['charm agotado', primero(i => !i.startsWith('letra-') && !cat.pulseras.includes(i) && !hay(i))],
    ['brazalete', primero(i => cat.pulseras.includes(i) && hay(i))],
    ['inicial', primero(i => i.startsWith('letra-'))],
  ].filter(([, id]) => id);

  /* Las funciones de Netlify no existen en el servidor local: se responden con
     datos de prueba (disponibilidad = el conteo de stock.json). Así además se
     prueba cómo se pintan las reseñas y «N compraron», que en local serían un
     404 en la consola. */
  const rutasFalsas = async (ctx, { resenas, vendidas } = {}) => {
    await ctx.route('**/.netlify/functions/disponibilidad', r => r.fulfill({ json: {
      fuente: 'conteo-menos-apartado',
      piezas: Object.entries(stock).filter(([, v]) => !v.tallas).map(([i, v]) => ({ id: i, disponible: v.stock })),
      brazaletes: Object.entries(stock).filter(([, v]) => v.tallas).map(([i, v]) => ({ id: i, tallas: v.tallas })) } }));
    await ctx.route('**/.netlify/functions/vendidas', r => r.fulfill({ json: { ventas: vendidas || {} } }));
    // Las fotos de reseñas se sirven desde /resenas?medio=…: una imagen mínima.
    await ctx.route(/\/resenas\?medio=/, r => r.fulfill({ status: 200, contentType: 'image/png',
      body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }));
    await ctx.route('**/.netlify/functions/mas-vendidos', r => r.fulfill({ json: { ventasRegistradas: 0, tope: 12, minimoLibres: 3, vendidas: [], disponibles: {} } }));
    /* Los videos viven en Netlify Blobs (/media/…) y el servidor local no los
       tiene. Desde el 2026-10-31 se piden antes —el de la joya al cargar la
       página, los de bloque a 1.500 px—, así que sin esto salían como 404 aquí
       aunque en producción existen. Que estén de verdad lo mira paginas.js §1
       (nombre en /media/) y, en la vista previa, la revisión a mano. */
    await ctx.route(/\/media\/[^/]+\.mp4$/, r => r.fulfill({ status: 200, contentType: 'video/mp4', body: Buffer.alloc(0) }));
    // Todas las de la tienda, sin ?producto= (ENCARGO-FICHA-2 § 3).
    await ctx.route(/\/\.netlify\/functions\/resenas(\?.*)?$/, r => r.fulfill({ json: resenas || { total: 0, promedio: 0, resenas: [] } }));
  };

  const b = await chromium.launch();
  for (const [tipo, id] of tipos) {
    console.log(`2 · ${tipo}: ${archivoDe(id)}`);
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const conDatos = tipo === 'charm con unidades';
    await rutasFalsas(ctx, conDatos ? {
      vendidas: { [id]: 4 },
      resenas: { total: 2, promedio: 4.5, resenas: [
        { estrellas: 5, texto: '<b>Hermoso</b>, llegó rápido', nombre: 'Ana', ciudad: 'Cali', verificada: true,
          fotos: ['/resenas?medio=hulk%2Fabc-123456%2Ff1.jpg', 'javascript:alert(1)'], video: 'https://otro.sitio/v.mp4' },
        { estrellas: 4, texto: 'Muy bonito', nombre: 'Eva', ciudad: '', verificada: false }] },
    } : { vendidas: { [id]: 2 } });
    const ev = [];
    await ctx.exposeBinding('__rec', (_, a) => ev.push(a));
    await ctx.addInitScript(() => { window.fbq = (...a) => window.__rec(JSON.parse(JSON.stringify(a))); });
    const p = await ctx.newPage();
    const errs = [], rotos = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    /* Los videos de /media/ viven en Netlify Blobs (los sirve una regla de
       netlify.toml): un servidor local no los tiene; contra producción sí
       cuentan. Salió el 2026-11-02, cuando la guía de tallas dejó de ocupar
       espacio y el video de «Más vendidos» empezó a cargar en la prueba. */
    p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !(/\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE) && /\/media\//.test(r.url()))) rotos.push(r.status() + ' ' + r.url().slice(BASE.length)); });
    await p.goto(BASE + '/' + encodeURIComponent(archivoDe(id)), { waitUntil: 'networkidle' });
    /* La disponibilidad de la página sale del dato real, no del conteo: hay
       que esperar a que llegue ese, o la primera página en frío la lee vacía. */
    await p.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(250);

    const vc = ev.filter(e => e[1] === 'ViewContent');
    ok(vc.length === 1 && vc[0][2].content_type === 'product' && JSON.stringify(vc[0][2].content_ids) === JSON.stringify([id])
      && vc[0][2].value === cat.precios[id] && vc[0][2].currency === 'COP' && /^zc-/.test((vc[0][3] || {}).eventID),
      `ViewContent product [${id}] a ${cat.precios[id]} COP con eventID (${vc.length} enviado)`);
    const est = await p.textContent('#pp-est'), specs = await p.locator('#pp-specs div').count();
    ok(!!est.trim() && specs >= 3, `disponibilidad «${est.trim()}» y ${specs} filas de ficha técnica`);
    const material = await p.textContent('#pp-specs');
    ok(cat.pulseras.includes(id) ? (/baño de plata/i.test(material) && !/925/.test(material)) : /925/.test(material),
      'material correcto para su tipo');
    const des = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(des <= 0, `sin scroll horizontal a 390 px (${des})`);
    // Un `padding` abreviado en .pp pisó el de .wrap y la pieza quedó pegada
    // al borde: se ve mal y ninguna comprobación de datos lo nota.
    const margen = await p.evaluate(() => Math.round(document.querySelector('.pc--pp').getBoundingClientRect().left));
    ok(margen >= 12, `la pieza respeta el margen lateral (${margen} px)`);
    // Prueba social en la página de la pieza: reseñas y los 3 videos de
    // clientas, que no deben descargarse antes de verse (preload="none").
    // Sin contar las copias del carrusel que se desliza solo (data-copia,
    // 2026-12-02): son las mismas tres, para dar la vuelta sin salto.
    const social = await p.evaluate(() => ({
      resenas: !!document.getElementById('reseñas'),
      videos: document.querySelectorAll('#historia video.ugc-v:not([data-copia])').length,
      precarga: [...document.querySelectorAll('#historia video')].every(v => v.preload === 'none' && !v.autoplay),
    }));
    ok(social.resenas && social.videos === 3 && social.precarga,
      `reseñas y ${social.videos} videos de clientas, sin descarga anticipada`);
    const h1 = await p.locator('h1').count();
    ok(h1 === 1, `un solo <h1> (${h1})`);

    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `pp-${tipo.replace(/ /g, '-')}.png`), fullPage: false });

    /* La promo en un solo recuadro junto al precio (pedido del
       propietario, 2026-10-02): ni la cuadrícula de paquetes ni porcentajes. La
       regla que dice es la de catalogo.json, que es con la que se cobra. */
    if (hay(id)) {
      const [p1, g1] = cat.reglas.promo.tramos[0];
      const caja = await p.evaluate(() => { const c = document.querySelector('#pp-compra .promo-caja');
        return c ? { t: c.textContent.replace(/\s+/g, ' '), antesDeBotones: !!(c.compareDocumentPosition(document.querySelector('#pp-compra .pp-cta')) & 4) } : null; });
      /* Desde el 2026-11-22 es la escalera compacta: seis casillas y la condición
         de la promo (la de menor valor), sin fotos rotas. */
      const esc = await p.evaluate(() => { const c = document.querySelector('#pp-compra .promo-caja'); return { n: c.querySelectorAll('.cpk-c').length, g: c.querySelectorAll('.cpk-c.free').length, rotas: [...c.querySelectorAll('img')].filter(i => !i.getAttribute('src')).length }; });
      ok(caja && /GRATIS/.test(caja.t) && /menor valor/i.test(caja.t) && caja.antesDeBotones && esc.n === 6 && esc.g >= g1 && !esc.rotas,
        `escalera de la promo (${p1} piezas, ${g1} gratis) junto al precio, antes de los botones`, caja && caja.t.trim().slice(0, 50));
      ok(!(await p.$('.pq, .pq-o')), 'sin la cuadrícula de paquetes');
    }
    if (!cat.pulseras.includes(id) && hay(id)) {
      const mas = await p.evaluate(() => ({ v: !!document.getElementById('pq-mas') && !document.getElementById('pq-mas').hidden,
        n: document.querySelectorAll('#pq-mas [data-add]').length }));
      ok(mas.v && mas.n > 0, `«Completa tu set» a la vista, con ${mas.n} piezas para sumar sin salir de la página`);
      const dock0 = { n: (await p.textContent('#dock-n')).trim(), b: (await p.textContent('#dock-send')).trim() };
      ok(dock0.n === (await p.evaluate(() => document.querySelector('.pc--pp .pc-name').textContent)).trim() && dock0.b === 'Agregar',
        `con el carrito vacío la barra fija ofrece «${dock0.b}» esta pieza`);
    }

    if (conDatos) {
      /* Desde el 2026-10-02 la ficha tiene una sola sección de reseñas, el
         carrusel «Lo que dicen nuestras clientas» (#tst-rail): las tres fijas
         y, detrás, todas las de la tienda —con foto primero, las de solo
         texto después—, con el formulario debajo. Ya no está la lista
         «Todas las reseñas de la tienda». */
      const r = await p.evaluate(() => {
        const nuevas = [...document.querySelectorAll('#tst-rail .tst')].slice(3);
        return { top: document.getElementById('pp-estrellas').hidden ? '' : document.getElementById('pp-estrellas').textContent,
          href: document.getElementById('pp-estrellas').getAttribute('href'),
          items: nuevas.length, txt: nuevas.map(n => n.textContent).join(' '), html: nuevas.map(n => n.innerHTML).join(''),
          orden: nuevas.map(n => n.classList.contains('tst--txt') ? 'texto' : 'foto').join(','),
          lista: !!document.getElementById('rp-lista') || !!document.getElementById('resenas-pieza'),
          form: !!document.querySelector('#reseñas #rp-form'), vend: document.getElementById('pp-vendidas').textContent };
      });
      /* 2 del servidor + las 3 fijas del carrusel, que también se ven (2026-10-06). */
      ok(/4,8 · 5 reseñas/.test(r.top) && r.items === 2 && r.href === '#reseñas', `estrellas con el promedio y conteo reales («${r.top.trim()}»), que llevan al carrusel`);
      ok(r.orden === 'foto,texto', `las dos reseñas en el carrusel, la de foto primero (${r.orden})`);
      ok(!r.lista && r.form, 'una sola sección de reseñas, con el formulario debajo del carrusel');
      ok(r.txt.includes('<b>Hermoso</b>') && !r.html.includes('<b>Hermoso</b>'), 'el texto de una reseña se escapa, no se inyecta');
      ok((r.html.match(/<img /g) || []).length === 1 && r.html.includes('/resenas?medio=hulk') && !/javascript:|otro\.sitio/.test(r.html),
        'las fotos de la reseña salen, y solo las servidas por la propia tienda');
      // Tocar la foto la amplía en el visor de la página; antes era un enlace
      // a otra pestaña, y algunos celulares la descargaban (2026-09-27).
      const url0 = p.url();
      await p.evaluate(() => document.querySelector('#tst-rail .rp-foto').click());
      await p.waitForTimeout(200);
      const lb = await p.evaluate(() => ({ on: document.getElementById('lb').classList.contains('is-on'),
        src: document.getElementById('lb-img').getAttribute('src') || '', enlaces: document.querySelectorAll('#tst-rail a[href*="medio="]').length }));
      ok(lb.on && lb.src.includes('medio=hulk') && p.url() === url0 && !lb.enlaces, 'tocar la foto de una reseña la amplía en la misma página, sin enlace que la descargue');
      await p.keyboard.press('Escape');
      ok((r.html.match(/Compra verificada/g) || []).length === 1, 'solo la reseña con pedido lleva «Compra verificada»');
      ok(/4 personas compraron/.test(r.vend), `«${r.vend}»`);
    } else {
      const v = await p.evaluate(() => document.getElementById('pp-vendidas').hidden);
      ok(v, 'con menos de 3 compras no se dice nada');
    }

    if (tipo === 'charm con unidades' || tipo === 'inicial' && hay(id)) {
      await p.click(`.pp-cta [data-add="${id}"]`);
      await p.waitForTimeout(250);
      const atc = ev.filter(e => e[1] === 'AddToCart');
      ok(atc.length === 1 && atc[0][2].content_ids[0] === id && atc[0][2].value === cat.precios[id],
        `Agregar desde la página → AddToCart [${id}]`);
      const dock = (await p.textContent('#dock-n')).trim();
      /* Con una pieza la barra dice el envío y que con 2 es gratis (2026-12-03). */
      ok(/^Envío \$[\d.]+ · gratis si llevas \d$/.test(dock) && (await p.textContent('#dock-send')).trim() === 'Ir a pagar', `el carrito lo recibe: «${dock}», y la barra pasa a «Ir a pagar»`);
      if (conDatos) {
        if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `pp-${tipo.replace(/ /g, '-')}-completa.png`), fullPage: true });
        await Promise.all([p.waitForURL(/checkout\.html/, { timeout: 8000 }), p.click(`.pp-cta [data-comprar="${id}"]`)]).catch(() => {});
        ok(/checkout\.html/.test(p.url()) && ev.filter(e => e[1] === 'AddToCart').length === 1,
          '«Comprar ahora» lleva al checkout sin agregar la pieza dos veces');
      }
    }
    if (tipo === 'brazalete') {
      const abiertas = await p.locator('.pc--pp .tallas:not([hidden])').count();
      ok(abiertas === 1, 'el panel de tallas sale abierto');
      const t = p.locator('.pc--pp [data-talla]:not([aria-disabled="true"])').first();
      await t.click();
      await p.waitForTimeout(250);
      const atc = ev.filter(e => e[1] === 'AddToCart');
      ok(atc.length === 1 && atc[0][2].content_ids[0] === id, `elegir talla → AddToCart [${id}]`);
    }
    if (tipo === 'charm agotado' || tipo === 'inicial' && !hay(id)) {
      const enc = await p.locator('.pc--pp .pc-encargo').count();
      const bloq = await p.getAttribute(`.pc--pp .pc-add`, 'aria-disabled');
      ok(enc === 1 && bloq === 'true', 'agotado: botón bloqueado y «Pedir por encargo»');
      const ag = await p.evaluate(() => ({ compra: document.getElementById('pp-compra').hidden,
        aviso: !document.getElementById('pp-agotado').hidden, href: document.getElementById('pp-encargo').href }));
      ok(ag.compra && ag.aviso && /wa\.me/.test(ag.href), 'sin paquetes ni botones de compra, y con el encargo por WhatsApp');
    }
    if (process.env.CAPTURAS && !conDatos) await p.screenshot({ path: path.join(process.env.CAPTURAS, `pp-${tipo.replace(/ /g, '-')}-completa.png`), fullPage: true });
    ok(!rotos.length, '(d) sin recursos rotos' + lista(rotos));
    ok(!errs.length, '(d) consola limpia' + lista(errs));
    await ctx.close();
  }
  // ── 3 · Cómo se llega: tocar la joya lleva a su página ──
  // Decisión del propietario (2026-09-26), con la vitrina ya en cada página:
  // la foto y el nombre de cualquier tarjeta llevan a la página de la pieza.
  // En su propia página, la foto abre la ficha como galería ampliada.
  console.log('3 · Portada → página de producto');
  {
    const ctx3 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx3);
    const p = await ctx3.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
    /* Piezas distintas, no enlaces: desde el 2026-10-18 los favoritos están
       también en el catálogo completo, así que su tarjeta sale dos veces. Y
       ningún nombre de tarjeta puede quedarse sin enlace. */
    const { enlazadas, sinEnlace } = await p.$$eval('.pc[data-id] .pc-name', hs => ({
      enlazadas: new Set(hs.filter(h => h.querySelector('a')).map(h => h.closest('.pc').dataset.id)).size,
      sinEnlace: hs.filter(h => !h.querySelector('a') && h.closest('.pc').dataset.id !== 'letras').length,
    }));
    ok(enlazadas === cat.pulseras.length + Object.keys(cat.precios).filter(i => !i.startsWith('letra-') && !/^anillo-.+-t\d+$/.test(i) && !cat.pulseras.includes(i)).length + ANILLOS.length && sinEnlace === 0,
      `${enlazadas} piezas con su nombre enlazado a su página${sinEnlace ? ` — ${sinEnlace} sin enlace` : ''}`);
    const id = await p.$eval('.pc--top[data-id]', e => e.dataset.id);
    await Promise.all([p.waitForURL(llegaA(archivoDe(id))), p.click(`#resto-grid .pc[data-id="${id}"] .pc-img`)]);
    ok(true, `tocar la foto de ${id} en la portada lleva a ${archivoDe(id)}`);
    await p.goBack({ waitUntil: 'networkidle' });
    await Promise.all([p.waitForURL(llegaA(archivoDe(id))), p.click(`#resto-grid .pc[data-id="${id}"] .pc-name a`)]);
    ok(true, 'y tocar su nombre, también');
    await p.goBack({ waitUntil: 'networkidle' });
    const conBoton = await p.evaluate(() => {
      const b = [...document.querySelectorAll('#charms .pc[data-id] .pc-add[data-add]')].find(x => x.getAttribute('aria-disabled') !== 'true');
      return b && b.dataset.add;
    });
    const antes = p.url();
    await p.click(`.pc[data-id="${conBoton}"] .pc-add[data-add]`);
    await p.waitForTimeout(250);
    ok(p.url() === antes, `«Agregar» de la tarjeta agrega sin salir de la portada (${conBoton})`);
    await p.evaluate(() => { const L = document.querySelector('[data-letra="m"]'); if (L) L.click(); });
    await Promise.all([p.waitForURL(llegaA('producto-letra-m.html')),
      p.evaluate(() => document.querySelector('.pc[data-id="letras"] .pc-img').click())]);
    ok(true, 'la tarjeta de letras lleva a la inicial que se tocó (M)');
    const rel = await p.$eval('.sec .pc[data-id]:not(.pc--pp):not([data-id="letras"])', e => e.dataset.id).catch(() => null);
    if (rel) {
      await Promise.all([p.waitForURL(llegaA(archivoDe(rel))), p.click(`.pc[data-id="${rel}"]:not(.pc--pp) .pc-img`)]);
      ok(true, `desde una página de producto, una pieza relacionada lleva a la suya (${rel})`);
    }
    await p.click('.pc--pp .pc-img');
    await p.waitForTimeout(300);
    ok(!(await p.locator('#ficha').isHidden()) && await p.locator('#fx-pag').isHidden(),
      'en su propia página, la foto abre la galería y no se enlaza a sí misma');
    // Repintarla abierta (al agregar, al llegar el inventario) sumaba otro
    // bloqueo del fondo: al cerrarla, la página quedaba sin scroll.
    if (await p.locator('#fx-add').isVisible()) { await p.click('#fx-add'); await p.waitForTimeout(200); }
    await p.keyboard.press('Escape');
    await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => document.body.classList.contains('sheet-open'))),
      'agregar desde la galería y cerrarla deja la página con scroll');
    await p.goto(BASE + '/' + archivoDe(cat.pulseras[0]), { waitUntil: 'networkidle' });
    await p.click('.pc--pp .pc-img');
    await p.waitForTimeout(300);
    ok(!(await p.locator('#fx-add').isVisible()), 'la ficha de un brazalete no ofrece «Agregar» (se elige por talla)');
    ok(!errs.length, 'consola limpia' + lista(errs));
    await p.close();
  }

  // ── 4 · Vitrina: elegir de todo el catálogo sin salir de la página ──
  // Pedido del propietario (2026-09-26): el carrusel no saca a la clienta de
  // la ficha —sin «Ver todo el catálogo»—, trae pestañas por colección y está
  // en todas las fichas, brazaletes incluidos, y en los kits.
  console.log('4 · Vitrina en fichas y kits');
  {
    const ctx5 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx5);
    const p = await ctx5.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    const sinSalida = paginas.filter(f => /pq-todo|Ver todo el catálogo/.test(leer(f)));
    ok(!sinSalida.length, 'ninguna ficha tiene «Ver todo el catálogo»' + lista(sinSalida));
    const sinVit = paginas.filter(f => !leer(f).includes('class="vit"'));
    ok(!sinVit.length, `las ${paginas.length} fichas traen la vitrina` + lista(sinVit));
    /* «Anillos» no es pestaña de la vitrina: la talla se elige en su tarjeta. */
    const grupos = [...new Set(Object.entries(cat.grupos).filter(([i]) => cat.precios[i]).map(([, g]) => g))].filter(g => g !== 'Anillos');

    const charm = tipos.find(t => t[0] === 'charm con unidades')[1];
    await p.goto(BASE + '/' + archivoDe(charm), { waitUntil: 'networkidle' });
    const tabs = await p.$$eval('.vit-tab', x => x.map(t => t.textContent));
    ok(tabs[0] === 'Relacionados' && grupos.every(g => tabs.includes(g)) && tabs.includes('Iniciales') && tabs.includes('Brazaletes'),
      `pestañas: ${tabs.join(' · ')}`);
    ok(!(await p.$$eval('.vit-it', x => x.map(i => i.dataset.vid))).includes(charm), 'la vitrina no ofrece la misma pieza');
    const otra = grupos.find(g => g !== cat.grupos[charm]);
    await p.click(`.vit-tab:text-is("${otra}")`);
    const enOtra = await p.$$eval('.vit-it', x => x.map(i => i.dataset.vid));
    /* Desde el 2026-10-31 las agotadas también se ven («para causar
       urgencia»), pero al final y sin botón de agregar. */
    const conUnidades = enOtra.filter(hay), sinUnidades = enOtra.filter(i => !hay(i));
    ok(enOtra.length > 0 && enOtra.every(i => cat.grupos[i] === otra)
       && JSON.stringify(enOtra) === JSON.stringify(conUnidades.concat(sinUnidades)),
      `«${otra}» muestra solo sus piezas, las que tienen unidades primero (${conUnidades.length} + ${sinUnidades.length} agotadas)`);
    const antes = p.url();
    await p.click('.vit-it >> nth=0 >> .vit-add');
    await p.waitForTimeout(200);
    const tras = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}'); return d.charms || []; });
    ok(p.url() === antes && tras.includes(enOtra[0]) && (await p.getAttribute('.vit-it', 'data-n')) === '×1',
      `«Agregar» suma ${enOtra[0]} al carrito sin salir de la página`);
    await p.click('.vit-tab:text-is("Brazaletes")');
    const br = await p.getAttribute('.vit-it', 'data-vid');
    await p.click('.vit-it >> nth=0 >> .vit-add');
    const t = await p.getAttribute('.vit-it .vit-tallas .tbtn:not([aria-disabled])', 'data-talla');
    await p.click(`.vit-it .vit-tallas .tbtn[data-talla="${t}"]`);
    await p.waitForTimeout(200);
    ok((await p.textContent('.vit-it .vit-add')) === `Talla ${t} ✓`, `un brazalete se elige con su talla en la misma vitrina (${br}, ${t} cm)`);

    const pul = tipos.find(x => x[0] === 'brazalete')[1];
    await p.goto(BASE + '/' + archivoDe(pul), { waitUntil: 'networkidle' });
    const tb = await p.$$eval('.vit-tab', x => x.map(t => t.textContent));
    ok(await p.locator('.pq-mas--b .vit-rail').isVisible() && !tb.includes('Brazaletes') && (await p.$$('.vit-it [data-add]')).length > 0,
      `la ficha del brazalete trae la vitrina de charms, sin cambiar de brazalete (${tb.join(' · ')})`);

    await p.goto(BASE + '/kits.html', { waitUntil: 'networkidle' });
    ok(!(await p.$$('a.kit-paso, .kit a[href^="index.html"]')).length, 'los kits no mandan a la portada');
    const kit = p.locator('.kit').first();
    const piezas = (await kit.locator('.kit-paso').nth(1).getAttribute('data-kit-piezas')).split(',');
    await p.evaluate(() => localStorage.removeItem('zephora.carrito.v1'));
    await p.reload({ waitUntil: 'networkidle' });
    await kit.locator('.kit-paso').nth(1).click();
    await p.waitForTimeout(300);
    const k = await p.evaluate(() => JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}'));
    ok(p.url().endsWith('/kits.html') && JSON.stringify(k.charms) === JSON.stringify(piezas.slice(1)) && !k.base,
      `«Brazalete + 2» pone sus 2 charms y pide la talla aquí mismo (${piezas.slice(1).join(', ')})`);
    const tk = await kit.locator('.kit-tallas .tbtn:not([aria-disabled])').first().getAttribute('data-talla');
    await kit.locator(`.kit-tallas .tbtn[data-talla="${tk}"]`).click();
    await p.waitForTimeout(200);
    const k2 = await p.evaluate(() => JSON.parse(localStorage.getItem('zephora.carrito.v1') || '{}'));
    ok(k2.base && k2.base.id === piezas[0] && k2.base.talla === tk, `la talla del kit pone su brazalete (${piezas[0]}, ${tk} cm)`);
    ok((await kit.locator('.vit-tab').first().textContent()) === 'De este kit', 'la vitrina del kit empieza por sus propios charms');
    ok(!errs.length, 'consola limpia' + lista(errs));
    await ctx5.close();
  }

  console.log('5 · Colecciones y kits');
  for (const f of htmlRaiz.filter(x => x.startsWith('coleccion-') || x === 'kits.html')) {
    const ctxC = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctxC);
    const p = await ctxC.newPage();
    const errs = [], rotos = [];
    p.on('pageerror', e => errs.push(e.message));
    /* Los videos de /media/ viven en Netlify Blobs (los sirve una regla de
       netlify.toml): un servidor local no los tiene; contra producción sí
       cuentan. Salió el 2026-11-02, cuando la guía de tallas dejó de ocupar
       espacio y el video de «Más vendidos» empezó a cargar en la prueba. */
    p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !(/\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE) && /\/media\//.test(r.url()))) rotos.push(r.status() + ' ' + r.url().slice(BASE.length)); });
    await p.goto(BASE + '/' + f, { waitUntil: 'networkidle' });
    const des = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const entra = htmlRaiz.filter(o => o !== f && leer(o).includes(`href="${f}"`)).length;
    const h = leer(f);
    const nuevas = [...clases(h)].filter(c => !conEstilo(c) && !sinEstiloPortada.has(c));
    ok(entra > 0 && !des && !errs.length && !rotos.length && !nuevas.length,
      `${f}: enlazada desde ${entra} páginas, sin desborde (${des}), consola ${errs.length ? 'CON ERRORES ' + errs.join(' | ') : 'limpia'}` +
      (rotos.length ? ', rotos ' + rotos.join(' ') : '') + (nuevas.length ? ', clases sin estilo ' + nuevas.join(' ') : ''));
    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, f.replace('.html', '.png')) });
    await p.close();
  }
  // ── 6 · Fotos del carrito en cualquier página (ENCARGO-FICHA-2 § 2) ──
  // imgDe() buscaba la foto en las tarjetas de la página: en kits, colecciones
  // y páginas de producto casi ninguna pieza tiene tarjeta, y el carrito salía
  // sin fotos (y la tira de sugeridos con <img src=""> roto).
  console.log('6 · Fotos del carrito fuera de la portada');
  {
    const ajenas = ['mickey-mouse', 'angel-guardian', 'letra-m', 'aries'];
    for (const f of ['kits.html', 'coleccion-marvel.html', archivoDe('hulk')]) {
      const ctx6 = await b.newContext({ viewport: { width: 390, height: 844 } });
      await rutasFalsas(ctx6);
      await ctx6.addInitScript(ch => localStorage.setItem('zephora.carrito.v1', JSON.stringify(
        { v: 1, base: { id: 'pulsera-avengers', talla: '18' }, charms: ch, pago: 'anticipado', cuando: Date.now() })), ajenas);
      const p = await ctx6.newPage();
      const errs = [];
      p.on('pageerror', e => errs.push(e.message));
      await p.goto(BASE + '/' + f, { waitUntil: 'networkidle' });
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const filas = [...document.querySelectorAll('#sheet-body .srow')];
        const sinFoto = filas.filter(x => { const i = x.querySelector('img');
          return !i || !i.getAttribute('src') || !(i.complete && i.naturalWidth > 0); })
          .map(x => x.querySelector('.srow-n').firstChild.textContent.trim());
        const vacias = [...document.querySelectorAll('img')].filter(i => i.hasAttribute('src') && !i.getAttribute('src')).length;
        return { n: filas.length, sinFoto, vacias };
      });
      ok(r.n === ajenas.length + 1 && !r.sinFoto.length && !r.vacias && !errs.length,
        `${f}: las ${r.n} filas del carrito con foto` + lista(r.sinFoto) + (r.vacias ? `, ${r.vacias} <img src=""> vacías` : '')
        + (errs.length ? ', errores ' + errs.join(' | ') : ''));
      await ctx6.close();
    }
  }

  // ── 7 · Reseña con foto desde la ficha (ENCARGO-FICHA-2 § 3) ──
  // La foto se reduce en el navegador antes de subir: una función de Netlify
  // recibe ~6 MB por envío, y una foto de celular sola ya pesa eso.
  console.log('7 · Reseña con foto');
  {
    const ctx7 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx7);
    let enviado = null;
    await ctx7.route('**/resenas', r => { if (r.request().method() === 'POST') { enviado = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); } return r.continue(); });
    const p = await ctx7.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/' + archivoDe('hulk'), { waitUntil: 'networkidle' });
    await p.evaluate(() => { document.getElementById('rp-escribir').open = true; });
    const poner = (nombre, archivo) => p.evaluate(([n, a]) => new Promise(ok => {
      const dt = new DataTransfer();
      if (a.tipo.startsWith('image/')) {
        const c = document.createElement('canvas'); c.width = 3000; c.height = 2000;
        const g = c.getContext('2d'); g.fillStyle = '#b4657f'; g.fillRect(0, 0, 3000, 2000);
        c.toBlob(bl => { dt.items.add(new File([bl], 'foto.png', { type: 'image/png' })); document.querySelector(`#rp-form [name=${n}]`).files = dt.files; ok(); }, 'image/png');
      } else { dt.items.add(new File([new Uint8Array(a.peso)], 'v.mp4', { type: 'video/mp4' })); document.querySelector(`#rp-form [name=${n}]`).files = dt.files; ok(); }
    }), [nombre, archivo]);
    await p.check('#rp-form input[name=estrellas][value="5"]', { force: true });
    await p.fill('#rp-form textarea[name=texto]', 'Me encantó, llegó perfecto y brilla muchísimo');
    await p.fill('#rp-form input[name=nombre]', 'Carla');
    await poner('video', { tipo: 'video/mp4', peso: 4 * 1024 * 1024 });
    await p.click('#rp-form button[type=submit]');
    await p.waitForTimeout(300);
    const aviso = await p.textContent('#rp-form .rp-msg');
    ok(!enviado && /máximo es 3,5 MB/.test(aviso), `un video de 4 MB no se envía y se dice por qué («${aviso.trim()}»)`);
    await p.evaluate(() => { document.querySelector('#rp-form [name=video]').value = ''; });
    await poner('fotos', { tipo: 'image/png' });
    await p.click('#rp-form button[type=submit]');
    await p.waitForTimeout(1500);
    const dims = enviado && enviado.fotos && enviado.fotos[0] ? await p.evaluate(u => new Promise(ok => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.src = u; }), enviado.fotos[0]) : [];
    ok(enviado && enviado.producto === 'hulk' && enviado.fotos.length === 1 && /^data:image\/jpeg;base64,/.test(enviado.fotos[0]) && dims[0] === 1600 && dims[1] === 1067,
      `la foto de 3000×2000 viaja como JPG de ${dims.join('×')}`);
    ok(/Gracias/.test(await p.textContent('#rp-escribir')) && !errs.length, 'y la clienta ve el agradecimiento, consola limpia' + lista(errs));
    await ctx7.close();
  }

  // ── 8 · Menú «Categorías» y «Más vendidos» (ENCARGO-FICHA-2 § 5) ──
  console.log('8 · Menú de categorías y Más vendidos');
  {
    const ix = leer('index.html');
    const menu = (ix.match(/<div class="tnav-cat-m"[\s\S]*?<\/div>/) || [''])[0];
    const acordeon = (ix.match(/<div class="menu-cat-l">[\s\S]*?<\/div>/) || [''])[0];
    const grupos = [...new Set(Object.values(cat.grupos))];
    const falta = grupos.filter(g => !menu.includes('>' + g + '<') || !acordeon.includes('>' + g + '<'));
    ok(!falta.length && menu.split('</a>')[0].endsWith('>Más vendidos'),
      `el desplegable y el acordeón traen «Más vendidos» primero y las ${grupos.length} colecciones del catálogo` + lista(falta));
    const ctx8 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx8);
    await ctx8.route('**/.netlify/functions/mas-vendidos', r => r.fulfill({ json: {
      ventasRegistradas: 2, tope: 12, minimoLibres: 3, vendidas: [{ id: 'hulk', unidades: 2 }],
      disponibles: { hulk: 5, 'iron-man': 6, 'letra-a': 9, 'mickey-mouse': 4 } } }));
    const p = await ctx8.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/coleccion-mas-vendidos.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({
      v: [...document.querySelectorAll('#mv-vendidas .mv-it')].map(x => x.dataset.vid + (x.querySelector('.mv-sello') ? '★' : '')),
      rel: [...document.querySelectorAll('#mv-relleno .mv-it')].map(x => x.dataset.vid + (x.querySelector('.mv-sello') ? '★' : '')) }));
    ok(r.v.join() === 'hulk★' && r.rel[0] === 'iron-man' && !r.rel.some(x => x.includes('★')) && !r.rel.some(x => x.startsWith('letra-')),
      `solo lleva el sello lo que vendió (${r.v.join()}); el relleno va aparte, sin sello ni iniciales (${r.rel.join(', ')})`);
    await Promise.all([p.waitForURL(llegaA(archivoDe('hulk'))), p.click('#mv-vendidas .mv-ir')]);
    ok(!errs.length, 'la tarjeta lleva a la página de la pieza, consola limpia' + lista(errs));
    await p.goto(BASE + '/' + archivoDe('hulk'), { waitUntil: 'networkidle' });
    await p.click('#menu-btn');
    await p.click('.menu-cat summary');
    await Promise.all([p.waitForURL(u => /^\/(index(\.html)?)?$/.test(u.pathname) && u.searchParams.get('cat') === 'Zodiaco'), p.click('.menu-cat-l a:text-is("Zodiaco")')]);
    await p.waitForLoadState('networkidle');
    await p.waitForTimeout(500);
    const z = await p.evaluate(() => ({ on: (document.querySelector('#filters .fbtn.is-on') || {}).textContent,
      g: [...new Set([...document.querySelectorAll('#resto-grid .pc:not([hidden])')].map(x => x.dataset.g))] }));
    ok(z.on === 'Zodiaco' && z.g.join() === 'Zodiaco', `«Zodiaco» desde una ficha abre la portada filtrada (${z.g.join()})`);
    await ctx8.close();
  }

  // ── 9 · Fotos y videos sin descarga fácil (pedido del propietario, 2026-09-26) ──
  // No es protección absoluta (una captura siempre puede); se vigila que el
  // camino fácil siga cerrado: menú del clic derecho, arrastre y botón de
  // descarga del video.
  console.log('9 · Fotos y videos sin descarga fácil');
  {
    const sueltos = htmlRaiz.filter(f => (publicado(leer(f)).match(/<video\b[^>]*>/g) || [])
      .some(v => !/controlslist="[^"]*nodownload/.test(v) || !/disablepictureinpicture/.test(v)));
    ok(!sueltos.length, 'todo <video> publicado va sin botón de descarga ni ventana flotante' + lista(sueltos));
    ok(/img,video\{[^}]*-webkit-touch-callout:none/.test(css), 'en el celular, mantener presionada una foto no ofrece «guardar imagen»');
    const ctx9 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx9);
    const p = await ctx9.newPage();
    await p.goto(BASE + '/' + archivoDe('hulk'), { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => {
      const ev = (el, tipo) => { const e = new MouseEvent(tipo, { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
      return { foto: ev(document.querySelector('.pc--pp .pc-img img'), 'contextmenu'), video: ev(document.querySelector('.bv-v'), 'contextmenu'),
        texto: ev(document.querySelector('h1'), 'contextmenu'), arrastre: ev(document.querySelector('.pc--pp .pc-img img'), 'dragstart') };
    });
    ok(r.foto && r.video && r.arrastre && !r.texto, `clic derecho y arrastre bloqueados en fotos y videos, no en el texto (${JSON.stringify(r)})`);
    await ctx9.close();
  }

  // ── 10 · Checkout: el descuento de suscriptora (2026-10-29; antes, la inicial de regalo) ──
  console.log('10 · Checkout: el descuento de suscriptora se ve al escribir el correo');
  {
    const dos = Object.keys(cat.precios).filter(i => !i.startsWith('letra-') && !cat.pulseras.includes(i) && hay(i)).slice(0, 2);
    /* descuento-suscripcion de mentira: solo ana@ejemplo.com tiene el beneficio. */
    const abrir = async (charms, suscrita) => {
      const ctx10 = await b.newContext({ viewport: { width: 390, height: 844 } });
      await rutasFalsas(ctx10);
      await ctx10.route('**/.netlify/functions/descuento-suscripcion**', r => {
        const correo = new URL(r.request().url()).searchParams.get('correo');
        r.fulfill({ status: 200, contentType: 'application/json',
          body: JSON.stringify({ descuento: correo === 'ana@ejemplo.com' ? 15000 : 0, minimoPiezas: 2 }) });
      });
      await ctx10.addInitScript(([ch, s]) => {
        localStorage.setItem('zephora.carrito.v1', JSON.stringify({ v: 1, base: null, charms: ch, pago: 'anticipado', cuando: Date.now() }));
        if (s) localStorage.setItem('zephora.suscrita', '1');
      }, [charms, suscrita]);
      const p = await ctx10.newPage();
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(BASE + '/checkout.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(300);
      return { ctx10, p, errs };
    };
    const escribir = async (p, correo) => { await p.fill('#correo', correo); await p.locator('#correo').blur(); await p.waitForTimeout(400); };
    const leer = p => p.evaluate(() => ({ tx: document.getElementById('res-totales').textContent,
      total: document.getElementById('res-total').textContent, selector: !!document.getElementById('campo-regalo') }));
    const pesos = t => Number(String(t).replace(/\D/g, ''));

    let { ctx10, p, errs } = await abrir(dos, true);
    let r = await leer(p);
    ok(!r.selector, 'ya no hay selector de letra de regalo');
    ok(/Escribe el correo con el que te suscribiste/.test(r.tx), 'suscrita en este navegador, sin correo todavía: le recuerda escribirlo');
    const antes = pesos(r.total);
    await escribir(p, 'ana@ejemplo.com');
    r = await leer(p);
    ok(/Descuento de suscriptora/.test(r.tx) && /15\.000/.test(r.tx), 'con su correo y 2 piezas: aparece «Descuento de suscriptora −$15.000»');
    ok(pesos(r.total) === antes - 15000, `y el total baja $15.000 (${antes} → ${pesos(r.total)})`);
    await escribir(p, 'otra@ejemplo.com');
    r = await leer(p);
    ok(!/Descuento de suscriptora/.test(r.tx) && pesos(r.total) === antes, 'si cambia a un correo sin beneficio, el descuento se va');
    ok(!errs.length, 'consola limpia' + lista(errs));
    await ctx10.close();

    ({ ctx10, p, errs } = await abrir(dos.slice(0, 1), false));
    await escribir(p, 'ana@ejemplo.com');
    r = await leer(p);
    ok(!/Descuento de suscriptora/.test(r.tx) && /Agrega 1 pieza más/.test(r.tx), 'con 1 pieza no se aplica: le dice que agregue 1 más');
    await ctx10.close();

    /* Sin la marca de suscripción en este navegador y con un correo sin
       beneficio: no se le promete nada. */
    ({ ctx10, p, errs } = await abrir(dos, false));
    await escribir(p, 'nadie@ejemplo.com');
    r = await leer(p);
    ok(!/Descuento de suscriptora|suscri/i.test(r.tx), 'a quien no está suscrita no se le muestra ni se le promete el descuento');
    await ctx10.close();
  }

  // ── 10b · Etiqueta y vitrina con la disponibilidad real (2026-10-09) ──
  console.log('10b · Etiqueta y vitrina con la disponibilidad real, no con el conteo');
  {
    /* El bug real. stock.json es el conteo físico y no descuenta lo vendido
       después; la disponibilidad real sí. El resto de esta batería simula la
       real IGUAL al conteo, así que no lo ejercita: aquí va más baja.
         Elefantito Rosa:    conteo 1, real 0 → decía «Última unidad».
         Mariposas Tricolor: conteo 3, real 0 → no decía nada y dejaba agregar. */
    const enCero = ['elefantito-rosa', 'mariposas-tricolor-colgantes'].filter(i => stock[i]);
    const realBaja = async (ctx, retraso) => {
      await rutasFalsas(ctx);
      /* Registrada después: en Playwright la última ruta registrada manda. */
      await ctx.route('**/.netlify/functions/disponibilidad', async r => {
        if (retraso) await new Promise(fin => setTimeout(fin, retraso));
        await r.fulfill({ json: {
          fuente: 'conteo-menos-apartado',
          piezas: Object.entries(stock).filter(([, v]) => !v.tallas)
            .map(([i, v]) => ({ id: i, disponible: enCero.includes(i) ? 0 : v.stock })),
          brazaletes: Object.entries(stock).filter(([, v]) => v.tallas).map(([i, v]) => ({ id: i, tallas: v.tallas })) } });
      });
    };
    const etiquetaDe = (p, id) => p.evaluate(i => {
      const c = document.querySelector('.pc[data-id="' + i + '"]');
      const e = c && c.querySelector('.pc-stock'), b = c && c.querySelector('.pc-add');
      return { hay: !!c, txt: e ? e.textContent.trim() : '', bloqueado: !!b && b.getAttribute('aria-disabled') === 'true' };
    }, id);

    // Portada, con la real retrasada 2 s: primero llega el conteo, después la real.
    const ctxA = await b.newContext({ viewport: { width: 390, height: 844 } });
    await realBaja(ctxA, 2000);
    const pA = await ctxA.newPage();
    const errsA = []; pA.on('pageerror', e => errsA.push(e.message));
    await pA.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await pA.waitForFunction(() => document.body.classList.contains('con-stock'), null, { timeout: 5000 }).catch(() => {});
    const antes = { real: await pA.evaluate(() => document.body.classList.contains('con-disponibilidad')),
      elef: await etiquetaDe(pA, 'elefantito-rosa') };
    ok(antes.elef.hay && !antes.real, 'el conteo llegó y la disponibilidad real todavía no (la ventana que hay que probar)');
    ok(antes.elef.txt === '', 'mientras no llega la real, el Elefantito no lleva etiqueta'
      + (antes.elef.txt ? ` — decía «${antes.elef.txt}», sacada del conteo viejo` : ''));
    await pA.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 8000 }).catch(() => {});
    for (const id of enCero) {
      const e = await etiquetaDe(pA, id);
      ok(e.hay && e.txt === 'Agotado', `con la real, ${id} dice «Agotado» (conteo ${stock[id].stock}) — «${e.txt}»`);
      ok(e.bloqueado, `y su botón ya no deja agregarla`);
    }
    ok(!errsA.length, 'consola limpia' + lista(errsA));
    await ctxA.close();

    // Vitrina de una pieza de Símbolos: esconde las agotadas según la real.
    const ctxB = await b.newContext({ viewport: { width: 390, height: 844 } });
    await realBaja(ctxB, 0);
    const pB = await ctxB.newPage();
    await pB.goto(BASE + '/producto-angel-guardian.html', { waitUntil: 'networkidle' });
    await pB.waitForFunction(() => document.body.classList.contains('con-disponibilidad'), null, { timeout: 5000 }).catch(() => {});
    await pB.evaluate(() => { const t = document.querySelector('.vit-tab[data-vit-tab="Símbolos"]'); if (t) t.click(); });
    await pB.waitForTimeout(250);
    const activa = await pB.evaluate(() => (document.querySelector('.vit-tab.is-on') || {}).textContent || '');
    const vit = await pB.evaluate(() => [...document.querySelectorAll('.vit-it[data-vid]')].map(i => i.dataset.vid));
    /* Dos controles: que de verdad se está mirando Símbolos —si el clic no
       cambiara de pestaña se vería «Relacionados», donde quizá ni estén— y que
       la pestaña no venga vacía. Sin ellos, «no aparecen» pasaría sola. */
    ok(activa.trim() === 'Símbolos', `la vitrina está en la pestaña Símbolos — «${activa.trim()}»`);
    ok(vit.length >= 3, `y esa pestaña sí tiene piezas (${vit.length})`);
    /* Desde el 2026-10-31 las agotadas se ven (urgencia), pero marcadas, al
       final, con «Avísame» y sin manera de agregarlas al carrito. */
    const marcadas = await pB.evaluate(ids => ids.map(id => {
      const it = document.querySelector('.vit-it[data-vid="' + id + '"]');
      return it && it.classList.contains('vit-it--agot') && !it.querySelector('[data-add]')
        && /Agotado/.test((it.querySelector('.vit-marca') || {}).textContent || '')
        && /Avísame/.test((it.querySelector('.vit-avisa') || {}).textContent || '');
    }), enCero);
    /* Símbolos puede tener otras agotadas: lo que se exige es que el bloque de
       agotadas vaya al final y que estas dos estén dentro de él. */
    const agot = await pB.evaluate(() => [...document.querySelectorAll('.vit-it[data-vid]')].map(i => i.classList.contains('vit-it--agot')));
    const desde = agot.indexOf(true);
    const alFinal = desde >= 0 && agot.slice(desde).every(Boolean) && enCero.every(id => vit.indexOf(id) >= desde);
    ok(marcadas.every(Boolean) && alFinal,
      'las dos agotadas según la real salen al final, marcadas «Agotado», con «Avísame» y sin botón de agregar');
    await ctxB.close();
  }

  // ── 11 · Vitrina → ficha, y kits.html como una ficha al bajar (2026-09-27) ──
  console.log('11 · Tocar una joya de la vitrina abre su ficha; kits con bloques y reseñas');
  {
    const ctx11 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx11, { resenas: { total: 1, promedio: 5, resenas: [{ estrellas: 5, texto: 'Me encantó mi pulsera', nombre: 'Sol', ciudad: 'Cali', verificada: false, fotos: [], video: null }] } });
    const p = await ctx11.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    const tocarVit = async sel => {
      const id = await p.$eval(sel, it => it.dataset.vid);
      const antes = p.url();
      await p.evaluate(s => document.querySelector(s + ' img').click(), sel);
      await p.waitForTimeout(300);
      const f = await p.evaluate(() => ({ abierta: !document.getElementById('ficha').hidden, n: document.getElementById('fx-n').textContent,
        foto: !!document.querySelector('#fx-ph img'), pag: document.getElementById('fx-pag').getAttribute('href'), pagVisible: !document.getElementById('fx-pag').hidden }));
      await p.keyboard.press('Escape');
      return { id, f, misma: p.url() === antes };
    };
    await p.goto(BASE + '/' + archivoDe('hulk'), { waitUntil: 'networkidle' });
    let r = await tocarVit('.vit .vit-it');
    ok(r.misma && r.f.abierta && r.f.foto && r.f.pagVisible && r.f.pag === 'producto-' + encodeURIComponent(r.id) + '.html',
      `en la ficha de Hulk, tocar «${r.f.n}» en el carrusel abre su ficha con foto y «Ver la página completa» (${r.f.pag})`);
    await p.goto(BASE + '/kits.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    r = await tocarVit('.kit .vit .vit-it');
    ok(r.misma && r.f.abierta && r.f.foto && r.f.pagVisible, `en kits, el carrusel del kit abre la ficha de «${r.f.n}»`);
    const k = await p.evaluate(() => ({ primero: document.querySelector('.kit').id,
      piezas: document.querySelector('.kit .kit-paso:last-child').dataset.kitPiezas,
      bloques: document.querySelectorAll('.bv-b').length, resenas: document.querySelectorAll('#tst-rail .tst').length - 3, lista: !!document.getElementById('rp-lista'),
      formulario: !!document.getElementById('rp-form'), videos: document.querySelectorAll('.ugc-v:not([data-copia])').length }));
    /* El primero es el primero de kits.json (desde el 2026-10-30, las
       colecciones de los anuncios van arriba) y su último paso lleva todas
       sus piezas, brazalete incluido. */
    const kj = require(path.join(RAIZ, 'assets', 'kits.json')).kits[0];
    ok(k.primero === 'kit-' + kj.id && k.piezas === [kj.base, ...kj.charms].join(','),
      `el ${kj.nombre} sale primero, con sus ${kj.charms.length + 1} piezas (${k.piezas})`);
    ok(k.bloques === 4 && k.resenas === 1 && !k.lista && !k.formulario && k.videos === 3,
      `kits al bajar: 4 bloques con foto y video, las reseñas de la tienda en el carrusel (sin lista aparte ni formulario) y 3 videos de clientas`);
    ok(!errs.length, 'consola limpia' + lista(errs));
    await ctx11.close();
  }

  // ── 12 · Contraste WCAG AA de los textos (pedido del propietario, 2026-09-28) ──
  // Se mide lo que se VE: color contra el fondo real, con el carrito abierto
  // (fondo oscuro: ahí un gris oscuro desaparece, y ya pasó). Quedan fuera el
  // texto sobre foto (no se puede medir), lo invisible (avisos rotativos en
  // espera) y los botones desactivados, que WCAG exime.
  console.log('12 · Contraste de los textos (WCAG AA)');
  {
    const ctx12 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await rutasFalsas(ctx12);
    await ctx12.addInitScript(() => localStorage.setItem('zephora.carrito.v1', JSON.stringify(
      { v: 1, base: { id: 'pulsera-avengers', talla: '18' }, charms: ['mickey-mouse', 'stitch'], pago: 'contraentrega', cuando: Date.now() })));
    const p = await ctx12.newPage();
    for (const ruta of ['/index.html', '/' + archivoDe('mickey-mouse'), '/kits.html', '/checkout.html']) {
      await p.goto(BASE + ruta, { waitUntil: 'networkidle' });
      await p.waitForTimeout(400);
      await p.evaluate(() => { const d = document.getElementById('dock-open'); if (d) d.click(); });
      await p.waitForTimeout(400);
      const fallas = await p.evaluate(() => {
        const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(parseFloat); return { r: v[0], g: v[1], b: v[2], a: v[3] === undefined ? 1 : v[3] }; };
        const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
        const mezcla = (a, f) => ({ r: a.r * a.a + f.r * (1 - a.a), g: a.g * a.a + f.g * (1 - a.a), b: a.b * a.a + f.b * (1 - a.a), a: 1 });
        const fondo = el => { const capas = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e);
            if (cs.backgroundImage !== 'none') return null; const c = rgb(cs.backgroundColor); if (c && c.a > 0) { capas.push(c); if (c.a >= 1) break; } }
          let f = { r: 255, g: 255, b: 255, a: 1 }; for (let i = capas.length - 1; i >= 0; i--) f = mezcla(capas[i], f); return f; };
        const opac = el => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
        const out = [], vistos = new Set();
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
          const el = n.parentElement; if (!el || vistos.has(el) || n.textContent.trim().length < 2) continue; vistos.add(el);
          const cs = getComputedStyle(el), rc = el.getBoundingClientRect();
          if (!rc.width || !rc.height || cs.visibility === 'hidden' || opac(el) < 0.05) continue;
          if (el.closest('[hidden],script,style,.hbanner,.susc,.lb,[aria-disabled="true"],[disabled]')) continue;
          /* La cinta de arriba turna dos avisos con un fundido (2026-11-25): el que
             va entrando o saliendo no es un texto ilegible, es medio segundo de paso. */
          if (el.closest('.ann-track--dos') && opac(el) < 1) continue;
          const bg = fondo(el); if (!bg) continue;
          let c = rgb(cs.color); c.a *= opac(el); c = mezcla(c, bg);
          const L1 = lum(c), L2 = lum(bg), r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          const px = parseFloat(cs.fontSize), grande = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
          if (r < (grande ? 3 : 4.5)) out.push((el.className || el.tagName) + ' ' + r.toFixed(1) + ':1 «' + n.textContent.trim().slice(0, 25) + '»');
        }
        return out;
      });
      ok(!fallas.length, `${ruta}: ningún texto bajo 4,5:1 (con el carrito abierto)` + lista(fallas));
    }
    await p.evaluate(() => localStorage.removeItem('zephora.carrito.v1'));
    await ctx12.close();
  }

  await b.close();
})();
