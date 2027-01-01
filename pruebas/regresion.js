const { chromium } = require('playwright');
const BASE = process.env.URL || 'http://localhost:8899';
const U = BASE + '/index.html';

(async () => {
  const b = await chromium.launch();
  const out = [];

  // ---- 1. Hero sobre el pliegue en iPhone ----
  for (const [w, h, etiqueta] of [[390, 844, 'iPhone 390x844'], [360, 800, 'Android 360x800'], [430, 932, 'iPhone Max 430x932']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
    const h1 = await p.locator('h1').first().boundingBox();
    /* El CTA principal del hero, sea cual sea su estilo. Estaba clavado en
       `a.btn--wa`, y al pasar el botón de compra a primario —WhatsApp quedó
       secundario— la prueba se fue a medir un botón verde a 1.900 px de
       scroll y decía FUERA con el hero intacto. Lo que importa es que la
       acción principal caiga sobre el pliegue, no de qué color es. */
    /* La franja con el botón bajo el banner se retiró el 2026-09-25 (encargo
       de la ficha): si no hay CTA en el hero, no hay nada que medir. */
    const ctaL = p.locator('.hero-cta .btn').first();
    const cta = (await ctaL.count()) ? await ctaL.boundingBox() : { y: 0, height: 0 };
    const ann = await p.locator('.ann').first().boundingBox();
    // ¿se corta algún aviso?
    const cortes = await p.$$eval('.ann-slide', (els) =>
      els.map(e => ({ alto: Math.round(e.scrollHeight), caja: Math.round(e.getBoundingClientRect().height) }))
    );
    const annCorta = cortes.some(c => c.alto > c.caja + 1);
    out.push(`${etiqueta}\n  h1 en y=${Math.round(h1.y)}  (pliegue ${h})  ${h1.y + h1.height < h ? 'VISIBLE' : 'FUERA'}` +
      `\n  CTA principal en y=${Math.round(cta.y)}  ${cta.y + cta.height < h ? 'VISIBLE' : 'FUERA'}` +
      `\n  barra avisos alto=${Math.round(ann.height)}px  ${annCorta ? 'SE CORTA ✗' : 'sin cortes ✓'}`);
    await p.close();
  }

  // ---- 2. Bug de filtros + conteo ----
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errores = [];
  p.on('pageerror', e => errores.push(e.message));
  await p.goto(BASE + '/index.html', { waitUntil: 'networkidle' });

  /* Desde el 2026-11-02 (pedido del propietario) «Los charms favoritos» ya
     no es un bloque aparte: el catálogo está abierto, sin botón para
     desplegarlo, y arranca en el filtro «Favoritos». */
  const ini = await p.evaluate(() => ({
    abierto: !document.getElementById('full-cat').hidden,
    sinBoton: !document.getElementById('more-btn') && !document.getElementById('ver-todos'),
    on: (document.querySelector('#filters .fbtn.is-on') || {}).dataset?.f,
    vis: [...document.querySelectorAll('#resto-grid > .pc:not([hidden])')].map(c => c.dataset.id).sort().join(),
    favs: [...document.querySelectorAll('#rail-top > .pc')].map(c => c.dataset.id).sort().join(),
    favOculto: getComputedStyle(document.getElementById('rail-top')).display === 'none',
    tallaOculta: getComputedStyle(document.getElementById('talla')).display === 'none',
    pasos: /Paso (uno|dos)/i.test(document.body.innerText),
    orden: [...document.querySelectorAll('main section[id]')].map(s => s.id).filter(i => ['brazaletes', 'charms', 'anillos'].includes(i)).join(),
  }));
  out.push('\nPortada limpia (2026-11-02)'
    + `\n  catálogo abierto y sin botón para desplegarlo: ${ini.abierto && ini.sinBoton ? 'sí ✓' : 'NO ✗'}`
    + `\n  arranca en «Favoritos» y muestra justo los favoritos: ${ini.on === 'Favoritos' && ini.vis && ini.vis === ini.favs ? 'sí ✓' : 'NO ✗ (' + ini.on + ')'}`
    + `\n  sin el bloque aparte de favoritos: ${ini.favOculto ? 'sí ✓' : 'NO ✗'}`
    + `\n  guía de tallas fuera de la vista: ${ini.tallaOculta ? 'sí ✓' : 'NO ✗'}`
    + `\n  sin «Paso uno / Paso dos»: ${!ini.pasos ? 'sí ✓' : 'NO ✗'}`
    + `\n  orden charms → brazaletes → anillos (propietario, 2026-12-02): ${ini.orden === 'charms,brazaletes,anillos' ? 'sí ✓' : 'NO ✗ (' + ini.orden + ')'}`);

  await p.click('#filters .fbtn[data-f="Disney"]');
  await p.waitForTimeout(200);
  const bActivos = await p.locator('#b-filters .fbtn.is-on').count();
  const fActivos = await p.locator('#filters .fbtn.is-on').count();
  const texto = await p.locator('#count').textContent();
  const visiblesDisney = await p.locator('#resto-grid .pc:not([hidden])').count();
  out.push(`\nFiltro "Disney"\n  botones activos en #b-filters: ${bActivos} (debe ser 1)` +
    `\n  botones activos en #filters: ${fActivos} (debe ser 1)` +
    `\n  contador dice: "${texto}"  (en pantalla: ${visiblesDisney} en la grilla, que ya incluye los favoritos)`);

  // ---- 3. Botón catálogo completo ----
  await p.click('#filters .fbtn[data-f="todos"]');
  const revelados = await p.locator('#full-cat .pc').count();
  const destacados = await p.locator('#rail-top .pc').count();
  out.push(`\nCatálogo\n  favoritos: ${destacados}\n  en el catálogo completo (los incluye): ${revelados}`);

  // ---- 4. Categorías ----
  /* Las tarjetas grandes de «Compra por categoría» se quitaron de la portada
     el 2026-10-02 (pedido del propietario); las categorías siguen en el menú
     de la cabecera, con el mismo data-cat y el mismo manejador. Se prueba la
     primera que todavía filtra: no se clava el nombre, porque una categoría
     que gana página propia pierde su data-cat —Marvel el 2026-09-19—. El clic
     va por evaluate porque el menú vive plegado en el celular. */
  /* Desde el 2026-11-02 hay círculos de categoría (.cats, «como Pandora»):
     filtran con el mismo data-cat que el menú. */
  const sinTarjetas = (await p.locator('#categorias').count()) === 0;
  const circulo = await p.evaluate(() => { const a = document.querySelector('.cats [data-cat="Disney"]'); if (!a) return null; a.click();
    return (document.querySelector('#filters .fbtn.is-on') || {}).dataset?.f; });
  const cat = await p.getAttribute('#cat-menu [data-cat]', 'data-cat');
  await p.evaluate(c => document.querySelector(`#cat-menu [data-cat="${c}"]`).click(), cat);
  await p.waitForTimeout(400);
  const catOn = await p.locator(`#filters .fbtn[data-f="${cat}"].is-on`).count();
  const cuentaCat = await p.locator('#count').textContent();
  out.push(`\nCategoría "${cat}" desde el menú de la cabecera\n  filtro aplicado: ${catOn === 1 ? 'sí ✓' : 'NO ✗'}\n  contador: "${cuentaCat}"`
    + `\n  sin las tarjetas de «Compra por categoría» en la portada: ${sinTarjetas ? 'sí ✓' : 'NO ✗'}`
    + `\n  el círculo «Disney» filtra el catálogo: ${circulo === 'Disney' ? 'sí ✓' : 'NO ✗ (' + circulo + ')'}`);

  // ---- 5. Eventos del pixel en clic a WhatsApp ----
  await p.evaluate(() => { window.__ev = []; window.fbq = (a, b, c) => window.__ev.push([a, b, c]); });
  await p.evaluate(() => {
    /* Por data-wa y no por la clase: lo que se prueba es que el salto a
       WhatsApp mida, no de qué color es el botón. Se cayó al pasar el CTA del
       hero a secundario —perdió btn--wa— con la medición intacta.
       Ahora mide sobre el del pie: el del hero se retiró, y el pie es la
       salida a WhatsApp que la página promete en todo momento. */
    const a = document.querySelector('a[data-wa="pie"]');
    a.addEventListener('click', e => e.preventDefault(), true);
    a.click();
  });
  const ev = await p.evaluate(() => window.__ev);
  out.push(`\nPixel al tocar WhatsApp: ${JSON.stringify(ev)}`);

  // ---- 6. Venta cruzada y barra de envío gratis ----
  //
  // El aviso de charms se oculta con [hidden], pero tiene display:flex propio y
  // el display gana: nació visible y vacío antes de elegir brazalete, y no se
  // iba al llegar a 3 charms. Nada falla en pantalla —solo sale un recuadro sin
  // texto—, así que solo lo caza recorrer el flujo. Misma familia que .pc[hidden]
  // y .tallas[hidden]: cada elemento con display propio tiene que ganarle a
  // [hidden] explícitamente.
  //
  // No se clava ninguna pieza del catálogo: se toma el primer brazalete con
  // talla libre y los primeros charms disponibles, sean los que sean.
  const xsAntes = await p.locator('#xs').isVisible();
  // El bloqueo de esta página es aria-disabled, no el atributo disabled
  // (`bloqueado()` en index.html). Con :not([disabled]) la prueba elegía una
  // talla agotada, el clic no hacía nada y salía un rojo que no era del sitio.
  const libre = '[data-talla]:not([aria-disabled="true"])';
  const elegido = await p.evaluate(sel => {
    const card = [...document.querySelectorAll('#brazaletes .pc')]
      .find(c => c.querySelector(sel) || !c.querySelector('[data-talla]'));
    if (!card) return null;
    card.querySelector('.pc-add').click();
    return card.dataset.id;
  }, libre);
  await p.waitForTimeout(200);
  // Con inventario cargado la talla es la que confirma; sin él, ya quedó puesto.
  await p.evaluate(([id, sel]) => {
    const t = document.querySelector(`.pc[data-id="${id}"] ${sel}`);
    if (t) t.click();
  }, [elegido, libre]);
  await p.waitForTimeout(250);
  const xsBase = await p.locator('#xs').isVisible();
  const xsTxt = (await p.locator('#xs-tx').textContent()).trim();
  const dockBase = (await p.locator('#dock-n').textContent()).trim();
  const puestos = await p.evaluate(() => {
    const libres = [...document.querySelectorAll('#charms [data-add]')]
      .filter(b => b.getAttribute('aria-disabled') !== 'true');
    libres.slice(0, 3).forEach(b => b.click());
    return Math.min(3, libres.length);
  });
  await p.waitForTimeout(300);
  const xsTres = await p.locator('#xs').isVisible();

  out.push('\nVenta cruzada y envío gratis en la barra fija'
    + `\n  oculto antes de elegir brazalete: ${xsAntes === false ? 'sí ✓' : 'NO ✗ (sale vacío)'}`
    + `\n  aparece al fijar el brazalete: ${xsBase ? 'sí ✓' : 'NO ✗'}`
    + `\n  y dice cuántas piezas faltan para la GRATIS: ${/Suma 3 piezas más.*GRATIS/.test(xsTxt) ? 'sí ✓' : 'NO ✗'} — "${xsTxt}"`
    + `\n  la barra dice cuánto falta para envío gratis: `
    + `${/para envío gratis|envío gratis/.test(dockBase) ? 'sí ✓' : 'NO ✗'} — "${dockBase}"`
    + `\n  se retira con ${puestos} charms puestos: `
    + `${puestos < 3 || xsTres === false ? 'sí ✓' : 'NO ✗ (sigue pidiendo charms)'}`);

  // Se deja el carrito como estaba para no arrastrar estado a lo que sigue.
  await p.evaluate(() => { try { localStorage.removeItem('zephora.sel'); } catch (e) {} });

  // ---- 7. Galería de la ficha ----
  //
  // Dos cosas distintas, y la segunda es la que más calla al romperse:
  //
  //   a) que la galería aparezca solo donde hay varias fotos. Una tira de un
  //      solo elemento promete un detalle que no existe.
  //   b) que cada archivo listado en FOTOS exista. Un nombre mal escrito no da
  //      error: la ficha abre, el hueco queda en blanco, y solo se ve mirando.
  //      Es el mismo patrón que dejó una foto sin cargar por un carácter
  //      invisible en el nombre.
  // FOTOS vive dentro de la IIFE de tienda.js (salió de index.html el
  // 2026-09-18); se lee del fuente. Buscándolo en el HTML esta sección daba
  // «NO ✗» y la comprobación de fotos existentes no revisaba ninguna.
  const declaradas = await p.evaluate(async () => {
    const src = await fetch('tienda.js').then(r => r.text());
    const m = src.match(/const FOTOS = (\{[\s\S]*?\n\};)/);
    return m ? JSON.parse(m[1].replace(/'/g, '"').replace(/,(\s*[}\]])/g, '$1').replace(/;$/, '')) : null;
  });
  let rotas = [];
  if (declaradas) {
    for (const [pid, lista] of Object.entries(declaradas)) {
      for (const f of lista) {
        const r = await p.evaluate(u => fetch(u, { method: 'HEAD' }).then(r => r.status).catch(() => 0),
          BASE + '/assets/' + f);
        if (r !== 200) rotas.push(`${pid}: ${f} (HTTP ${r})`);
      }
    }
  }
  out.push('\nGalería de la ficha'
    + `\n  se leyó el mapa FOTOS: ${declaradas ? 'sí ✓ (' + Object.keys(declaradas).length + ' piezas)' : 'NO ✗'}`
    + `\n  todas las fotos declaradas existen: ${rotas.length === 0 ? 'sí ✓' : 'NO ✗ — ' + rotas.join(', ')}`);

  // Una pieza con varias fotos abre con tira y miniaturas; una con una sola, no.
  // Desde el 2026-09-26 la tarjeta de la portada lleva a la página de la
  // pieza, y la ficha es la galería ampliada de esa página: se abre tocando
  // su foto.
  /* Con reintento: el servidor local a veces sirve la página a medias y el
     clic cae antes de que tienda.js esté listo (ya pasó: «0 láminas» una vez
     de cada varias corridas, sin nada roto en la página). */
  const galeriaDe = async id => {
    for (let intento = 0; intento < 3; intento++) {
      await p.goto(BASE + '/producto-' + encodeURIComponent(id) + '.html', { waitUntil: 'networkidle' });
      await p.waitForSelector('.pc--pp .pc-img', { timeout: 5000 }).catch(() => {});
      await p.evaluate(() => document.querySelector('.pc--pp .pc-img').click());
      const ok = await p.waitForFunction(() => !document.getElementById('ficha').hidden
        && document.querySelector('#fx-ph img, #fx-ph .nofoto-m'), null, { timeout: 5000 }).then(() => true).catch(() => false);
      if (ok) break;
    }
    await p.waitForTimeout(200);
  };
  /* Los videos de cada joya (2026-10-01): la lista VIDEOS de tienda.js tiene
     que ser exactamente la de herramientas/videos_joyas.json —de ahí salen los
     archivos subidos—, y cada portada assets/vid-<id>.webp tiene que existir:
     sin ella la lámina del video queda negra hasta que llega el primer cuadro. */
  const conVideo = await p.evaluate(async () => {
    const src = await fetch('tienda.js').then(r => r.text());
    const m = src.match(/const VIDEOS = new Set\(\(([\s\S]*?)\)\.split/);
    return m ? m[1].replace(/'\s*\+\s*'/g, '').replace(/'/g, '').trim().split(/\s+/) : null;
  });
  {
    const json = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'herramientas', 'videos_joyas.json'), 'utf8'));
    const ids = Object.keys(json).filter(k => !k.startsWith('_')).sort();
    const igual = conVideo && JSON.stringify([...conVideo].sort()) === JSON.stringify(ids);
    const sinPortada = [];
    for (const id of conVideo || []) {
      const r = await p.evaluate(u => fetch(u, { method: 'HEAD' }).then(r => r.status).catch(() => 0),
        BASE + '/assets/vid-' + id + '.webp');
      if (r !== 200) sinPortada.push(id);
    }
    out.push(`  VIDEOS de tienda.js = videos_joyas.json: ${igual ? 'sí ✓ (' + ids.length + ' joyas)' : 'NO ✗'}`
      + `\n  cada video tiene su portada: ${sinPortada.length === 0 ? 'sí ✓' : 'NO ✗ — ' + sinPortada.join(', ')}`);
  }
  const tieneVideo = id => !!(conVideo && conVideo.includes(id));

  const conVarias = declaradas ? Object.keys(declaradas)[0] : null;
  if (conVarias) {
    await galeriaDe(conVarias);
    const n = await p.locator('#fx-gal figure').count();
    const minis = await p.locator('#fx-mini button').count();
    const esperado = declaradas[conVarias].length + 1 + (tieneVideo(conVarias) ? 1 : 0);
    out.push(`  «${conVarias}» abre con ${n} láminas y ${minis} miniaturas: `
      + `${n === esperado && minis === n ? 'sí ✓' : 'NO ✗'}`);
  }

  /* Una pieza con video y sin fotos extra: foto + video, el video segundo, y
     «▶ Video» en su página la abre ya en él. El video en sí no se reproduce
     aquí (el servidor local no tiene /media); eso se mira en la vista previa. */
  const soloVideo = (conVideo || []).find(i => !(declaradas && i in declaradas) && !/^letra-|^pulsera-/.test(i));
  if (soloVideo) {
    await galeriaDe(soloVideo);
    const g = await p.evaluate(id => {
      const figs = [...document.querySelectorAll('#fx-gal figure')];
      const v = document.querySelector('#fx-gal video');
      return { n: figs.length, segundo: figs[1] && figs[1].classList.contains('fx-vid'),
        src: v && v.querySelector('source').getAttribute('src'), poster: v && v.getAttribute('poster'),
        miniVideo: !!document.querySelector('#fx-mini [data-video]') };
    }, soloVideo);
    out.push(`  «${soloVideo}» abre con foto y video, el video segundo: `
      + `${g.n === 2 && g.segundo && g.miniVideo && g.src === 'media/joya-' + soloVideo + '-v3.mp4' && /vid-/.test(g.poster || '') ? 'sí ✓' : 'NO ✗ ' + JSON.stringify(g)}`);
    await p.evaluate(() => document.getElementById('fx-x').click());
    const pausado = await p.evaluate(() => { const v = document.querySelector('#fx-ph video'); return !v || v.paused; });
    out.push(`  al cerrar la ficha el video queda en pausa: ${pausado ? 'sí ✓' : 'NO ✗'}`);

    /* La misma galería en la propia página (2026-10-01): se desliza ahí, sin
       abrir nada; la miniatura con ▶ lleva al video, y una foto abre la ficha
       en esa misma lámina. Todo en 4:5. */
    const pg = await p.evaluate(async () => {
      const ph = document.querySelector('.pc--pp .pc-img');
      const gal = ph.querySelector('.fx-gal'), mini = document.querySelector('.pc--pp .pp-mini');
      if (!gal || !mini) return 'sin galería en la página';
      const r = ph.getBoundingClientRect();
      const vertical = Math.abs(r.height / r.width - 1.25) < 0.02;
      const sello = !!ph.querySelector('.pc-mark');
      /* El desliz es animado: se espera a que la tira llegue, hasta 3 s. */
      const llegar = async i => { for (let t = 0; t < 30; t++) {
        if (Math.abs(gal.scrollLeft - i * gal.clientWidth) < 2) return true;
        await new Promise(res => setTimeout(res, 100)); } return false; };
      mini.querySelector('[data-video]').click();
      const enVideo = await llegar(1);
      mini.querySelector('[data-i="0"]').click();
      await llegar(0);
      gal.querySelector('figure img').click();
      await new Promise(res => setTimeout(res, 300));
      return { vertical, sello, enVideo, ficha: !document.getElementById('ficha').hidden };
    });
    out.push(`  en su página la galería se desliza ahí mismo (4:5, con sello, ▶ lleva al video, la foto abre la ficha): `
      + `${pg && pg.vertical && pg.sello && pg.enVideo && pg.ficha ? 'sí ✓' : 'NO ✗ ' + JSON.stringify(pg)}`);
    await p.evaluate(() => document.getElementById('fx-x').click());
  }

  /* Fotos de 880 px para las galerías: cada nombre de FOTOS_HD tiene su
     archivo en assets/hd/. Un nombre sin archivo deja la lámina en blanco. */
  {
    const hd = await p.evaluate(async () => {
      const src = await fetch('tienda.js').then(r => r.text());
      const m = src.match(/const FOTOS_HD = new Set\(\(([\s\S]*?)\)\.split/);
      return m ? m[1].replace(/'\s*\+\s*'/g, '').replace(/'/g, '').trim().split(/\s+/) : null;
    });
    const faltan = [];
    for (const f of hd || []) {
      const r = await p.evaluate(u => fetch(u, { method: 'HEAD' }).then(r => r.status).catch(() => 0), BASE + '/assets/hd/' + f + '.webp');
      if (r !== 200) faltan.push(f);
    }
    out.push(`  fotos de 880 px declaradas y presentes: ${hd && hd.length && !faltan.length ? 'sí ✓ (' + hd.length + ')' : 'NO ✗ ' + faltan.join(', ')}`);
  }
  /* Deslizar con el dedo empezando SOBRE la galería (2026-10-02). La galería
     tenía `touch-action:pan-x`: el celular solo aceptaba ahí el desliz de lado,
     y como en la página de la pieza ocupa media pantalla, la página «no bajaba»
     (lo reportó el propietario). Lo mismo en la ficha. Se prueba con toques de
     verdad (CDP), no con scrollTo, que no pasa por touch-action. */
  if (soloVideo) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const t = await ctx.newPage(); const cdp = await ctx.newCDPSession(t);
    const dedo = async (x, y, dx, dy) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 12; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 12, y: y + dy * i / 12 }] });
        await new Promise(r => setTimeout(r, 16));
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await t.waitForTimeout(900);
    };
    await t.goto(BASE + '/producto-' + encodeURIComponent(soloVideo) + '.html', { waitUntil: 'networkidle' });
    await t.waitForSelector('.pp-gal .fx-gal', { timeout: 5000 }).catch(() => {});
    const c = await t.evaluate(() => { const r = document.querySelector('.pp-gal .fx-gal').getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + 60 }; });
    let y0 = await t.evaluate(() => scrollY);
    await dedo(c.x, c.y, 0, -250);
    const pagina = (await t.evaluate(() => scrollY)) - y0;
    await t.evaluate(() => scrollTo(0, 0)); await t.waitForTimeout(300);
    await dedo(c.x + 120, c.y, -240, 0);
    const lado = await t.evaluate(() => { const g = document.querySelector('.pp-gal .fx-gal'); return Math.round(g.scrollLeft / g.clientWidth); });
    await t.evaluate(() => { document.querySelector('.pp-gal .fx-gal').scrollTo({ left: 0, behavior: 'instant' });
      document.querySelector('.pp-gal figure img').click(); });
    await t.waitForTimeout(600);
    const f = await t.evaluate(() => { const r = document.getElementById('fx-ph').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    const s0 = await t.evaluate(() => document.querySelector('#ficha .fx-box').scrollTop);
    await dedo(f.x, f.y, 0, -250);
    const ficha = (await t.evaluate(() => document.querySelector('#ficha .fx-box').scrollTop)) - s0;
    out.push(`  con el dedo sobre la galería la página baja (${pagina} px), la ficha baja (${ficha} px) y de lado cambia de lámina: `
      + `${pagina > 100 && ficha > 100 && lado === 1 ? 'sí ✓' : 'NO ✗'}`);
    await ctx.close();

    /* Con la galería en 4:5, el nombre y el precio quedan al pie de la
       primera pantalla. Desde el 2026-11-20 el botón de regalo se ve desde la
       entrada en todas las páginas (pedido del propietario): no puede tapar
       el precio, y sigue ahí al bajar. (webdriver en false: en un navegador
       automatizado tienda.js no lo pinta.) */
    const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx2.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
    const q = await ctx2.newPage();
    await q.goto(BASE + '/producto-' + encodeURIComponent(soloVideo) + '.html', { waitUntil: 'networkidle' });
    const tapa = await q.evaluate(async () => {
      await new Promise(r => setTimeout(r, 400));
      const f = document.querySelector('.susc-fab'), pr = document.querySelector('.pc--pp .pc-price');
      if (!f) return 'sin botón';
      const ve = () => !f.hidden && getComputedStyle(f).visibility !== 'hidden' && getComputedStyle(f).display !== 'none';
      /* El texto del precio, no su caja: la caja ocupa todo el ancho. */
      const rg = document.createRange(); rg.selectNodeContents(pr);
      const a = f.getBoundingClientRect(), c = rg.getBoundingClientRect();
      const cruza = !(a.right < c.left || c.right < a.left || a.bottom < c.top || c.bottom < a.top);
      const tapa = ve() && cruza && c.top < innerHeight, arriba = ve();
      scrollTo(0, 1600); await new Promise(r => setTimeout(r, 500));
      return { tapa, vuelve: arriba && ve() };
    });
    out.push(`  el botón de regalo se ve desde la entrada, no tapa el precio y sigue al bajar: `
      + `${tapa !== 'sin botón' && !tapa.tapa && tapa.vuelve ? 'sí ✓' : 'NO ✗ ' + JSON.stringify(tapa)}`);
    await ctx2.close();

    /* Abrir «Escribir una reseña» en el celular no puede ensanchar la página
       (reporte del propietario, 2026-10-02): la fila de dos columnas del
       formulario no encogía por debajo de lo que miden los campos de archivo
       («Seleccionar archivos · ningún archivo seleccionado») y la página
       pasaba de 390 a 763 px; el celular la achicaba y los campos se salían.
       isMobile: así es como el teléfono la achica, no solo desborda. */
    const ctx3 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const w = await ctx3.newPage();
    await w.goto(BASE + '/producto-' + encodeURIComponent(soloVideo) + '.html', { waitUntil: 'networkidle' });
    const ancho = await w.evaluate(async () => {
      const s = document.querySelector('.rp-escribir summary');
      if (!s) return 'sin formulario';
      s.click(); await new Promise(r => setTimeout(r, 400));
      const f = document.querySelector('.rp-form'), r = f.getBoundingClientRect();
      return { pagina: Math.max(document.documentElement.scrollWidth, innerWidth), derecha: Math.round(r.right),
        campos: [...f.querySelectorAll('input:not([type=radio]),textarea,button')].every(e => e.getBoundingClientRect().right <= 391) };
    });
    out.push(`  abrir «Escribir una reseña» en el celular no ensancha la página y los campos caben: `
      + `${ancho.pagina <= 390 && ancho.derecha <= 390 && ancho.campos ? 'sí ✓' : 'NO ✗ ' + JSON.stringify(ancho)}`);
    await ctx3.close();
  }

  await p.goto(U, { waitUntil: 'networkidle' });
  const sinExtra = await p.evaluate(([decl, vids]) => {
    const c = [...document.querySelectorAll('#charms .pc[data-id]')]
      .map(e => e.dataset.id).find(i => !(i in decl) && !vids.includes(i) && i !== 'letras');
    return c || null;
  }, [declaradas || {}, conVideo || []]);
  if (sinExtra) {
    await galeriaDe(sinExtra);
    const galería = await p.locator('#fx-gal').count();
    const miniVisible = await p.locator('#fx-mini').isVisible();
    out.push(`  «${sinExtra}», con una sola foto, no pinta tira ni miniaturas: `
      + `${galería === 0 && !miniVisible ? 'sí ✓' : 'NO ✗'}`);
  }
  await p.goto(U, { waitUntil: 'networkidle' });

  // ---- 7b. Lupa de la cabecera ----
  //
  // Lo que sostiene esta búsqueda es que cubra los DOS catálogos: el buscador
  // que ya existía vive dentro de la sección de charms y solo filtra charms,
  // así que una lupa que hiciera lo mismo prometería algo que no cumple.
  // «corazon» sin tilde tiene que traer brazaletes y charms a la vez.
  {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(150);
    const arranca = await p.evaluate(() => document.querySelector('#busq').hidden);
    await p.click('#lupa');
    await p.waitForTimeout(200);
    const foco = await p.evaluate(() => document.activeElement.id);
    await p.fill('#busq-q', 'corazon');
    await p.waitForTimeout(250);
    const tipos = await p.$$eval('.busq-r', ns => ns.map(n => n.querySelector('small').textContent));
    const hayB = tipos.some(t => /Brazalete/i.test(t));
    const hayC = tipos.some(t => /Charm/i.test(t));
    out.push(`\nLupa de la cabecera`
      + `\n  nace cerrada: ${arranca ? 'sí ✓' : 'NO ✗'}   abre y enfoca el campo: ${foco === 'busq-q' ? 'sí ✓' : 'NO ✗ (' + foco + ')'}`
      + `\n  «corazon» sin tilde → ${tipos.length} resultados`
      + `\n  trae brazaletes: ${hayB ? 'sí ✓' : 'NO ✗'}   y charms: ${hayC ? 'sí ✓' : 'NO ✗'}`);

    /* Y que llevar a la pieza funcione: el resultado de buscar algo concreto
       es esa pieza, no una parrilla filtrada. Desde el 2026-09-26 lleva a su
       página, como las tarjetas. */
    await p.fill('#busq-q', 'corazon liso');
    await p.waitForTimeout(250);
    const ir = await p.locator('.busq-r').first().getAttribute('data-ir');
    await Promise.all([p.waitForURL(u => u.pathname.endsWith('/producto-' + ir + '.html'), { timeout: 8000 }).catch(() => {}),
      p.locator('.busq-r').first().click()]);
    const llego = new URL(p.url()).pathname;
    out.push(`  tocar un resultado lleva a su página: «${ir}» → ${llego} `
      + `${llego.endsWith('/producto-' + ir + '.html') ? 'sí ✓' : 'NO ✗'}`);
    await p.goto(U, { waitUntil: 'networkidle' });
  }

  // ---- 8. Desbordamiento horizontal ----
  for (const w of [360, 390, 430, 768, 1280]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(120);
    const des = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    out.push(`  scroll horizontal a ${w}px: ${des <= 0 ? 'no ✓' : des + 'px ✗'}`);
  }

  /* Las políticas dicen lo mismo que cobra la tienda (2026-10-02: la de envíos
     seguía en $15.000 / $25.000 / gratis desde $180.000 cuando la tienda ya
     cobraba gratis sin mínimo / $20.000). Las cifras salen de catalogo.json, que
     es lo que usa el checkout, así que un cambio de tarifa que no pase por las
     páginas legales se ve aquí. */
  {
    const R = require(require('path').join(__dirname, '..', 'assets', 'catalogo.json')).reglas;
    const pesos = n => '$' + Number(n).toLocaleString('es-CO').replace(/,/g, '.');
    const textoDe = async u => { await p.goto(BASE + '/' + u, { waitUntil: 'domcontentloaded' });
      return p.evaluate(() => document.querySelector('main, body').textContent.replace(/\s+/g, ' ')); };
    const env = await textoDe('envios-y-devoluciones.html'), faq = await textoDe('preguntas-frecuentes.html');
    const malas = [];
    for (const [nombre, t] of [['envíos', env], ['preguntas', faq]]) {
      if (!t.includes(pesos(R.envio.contraentrega))) malas.push(`${nombre}: falta la contraentrega ${pesos(R.envio.contraentrega)}`);
      if (!t.includes(pesos(R.envio.anticipado))) malas.push(`${nombre}: falta el envío anticipado ${pesos(R.envio.anticipado)}`);
      if (!new RegExp(R.envioGratisDesdePiezas + ' piezas[^.]*gratis|gratis[^.]*' + R.envioGratisDesdePiezas + ' piezas', 'i').test(t)) malas.push(`${nombre}: no dice «gratis desde ${R.envioGratisDesdePiezas} piezas»`);
      if (!t.includes(pesos(R.envioEspecial.precio))) malas.push(`${nombre}: falta el precio de destinos especiales ${pesos(R.envioEspecial.precio)}`);
      for (const d of R.envioEspecial.departamentos) if (!t.includes(d)) malas.push(`${nombre}: no nombra ${d}`);
      if (/sin monto m[ií]nimo|gratis a toda Colombia/i.test(t)) malas.push(`${nombre}: aún promete envío gratis sin condición`);
      for (const viejo of ['$20.000', '$180.000']) if (t.includes(viejo) && !Object.values(R.envio).map(pesos).includes(viejo)) malas.push(`${nombre}: aún dice ${viejo}`);
    }
    out.push(`  las políticas dicen las tarifas de envío que cobra la tienda: ${malas.length ? 'NO ✗ ' + malas.join(' · ') : 'sí ✓'}`);
    /* Y se leen con margen: un `padding` abreviado en .doc dejaba el texto
       pegado al borde del celular (visto el 2026-10-02). */
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(BASE + '/envios-y-devoluciones.html', { waitUntil: 'domcontentloaded' });
    const margen = await p.evaluate(() => Math.round(document.querySelector('.doc h1').getBoundingClientRect().left));
    out.push(`  las páginas legales tienen margen a los lados en el celular (${margen} px): ${margen >= 12 ? 'sí ✓' : 'NO ✗'}`);
  }

  // ---- Portada: brazaletes por unidades (Avengers primero), favoritos por unidades, reseñas en carrusel ----
  /* Ventas, existencias y reseñas simuladas: la prueba no puede depender de lo
     que se haya vendido hoy. Brazaletes (2027-01-01): un solo nivel, la
     Pulsera Avengers primero aunque tenga menos, y después la de más unidades
     libres sumando tallas —el Trébol Verde, que en la página viene casi al
     final—. Sale de disponibilidad, no de mas-vendidos.
     «Los charms favoritos» se arman con los de MÁS UNIDADES LIBRES (pedido del
     propietario, 2026-10-18): Wolverine tiene 9 y abre; una inicial, un clip y
     un brazalete con más unidades no entran, y uno con 2 tampoco. Cada favorito
     sigue también en el catálogo completo, y buscarlo ahí lo muestra —antes
     decía «1 charm encontrado» sin ninguna tarjeta—. Las reseñas con foto se
     suman al carrusel, todas con la misma forma, y las de solo texto no. */
  {
    const q = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    q.on('pageerror', e => errores.push('portada: ' + e.message));
    const brz = 'pulsera-trebol-verde', ch = 'wolverine';
    const libres = { 'wolverine': 9, 'iron-man': 5, 'deadpool': 5, 'stitch': 4, 'atrapasuenos-azul': 4,
      'letra-a': 20, 'clip-forever-multicolor': 15, 'pulsera-avengers': 30, 'hulk': 2 };
    await q.route(/\/\.netlify\/functions\/mas-vendidos/, r => r.fulfill({ json: { ventasRegistradas: 5, minimoLibres: 3,
      vendidas: [{ id: 'deadpool', unidades: 5 }, { id: brz, unidades: 3 }], disponibles: libres } }));
    /* Los brazaletes se ordenan con la disponibilidad real, no con mas-vendidos. */
    await q.route(/\/\.netlify\/functions\/disponibilidad/, r => r.fulfill({ json: { fuente: 'conteo-menos-apartado', piezas: [], empaques: [],
      brazaletes: [{ id: 'pulsera-avengers', tallas: { 19: 2 }, agotado: false }, { id: brz, tallas: { 19: 40, 20: 2 }, agotado: false }] } }));
    await q.route(/\/\.netlify\/functions\/resenas/, r => r.fulfill({ json: { total: 4, promedio: 4.8, resenas: [
      { estrellas: 5, texto: 'Con foto', nombre: 'Ana', ciudad: 'Cali', verificada: false, fotos: ['/resenas?medio=x%2Fy%2Ff1.jpg'], video: null },
      { estrellas: 4, texto: 'Solo texto', nombre: 'Bea', ciudad: '', verificada: false, fotos: [], video: null },
      { estrellas: 5, texto: '<img src=x onerror=alert(1)>', nombre: 'Eva', ciudad: '', verificada: false, fotos: ['/resenas?medio=a%2Fb%2Ff1.jpg'], video: null },
      { estrellas: 5, texto: '', nombre: 'Flor', ciudad: '', verificada: false, fotos: ['/resenas?medio=c%2Fd%2Ff1.jpg'], video: null }] } }));
    await q.route(/\/resenas\?medio=/, r => r.fulfill({ status: 404, body: '' }));
    await q.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
    await q.waitForTimeout(500);
    const r = await q.evaluate(([brz, ch]) => {
      const nivel = document.querySelector(`#brazaletes .pc[data-id="${brz}"]`).closest('.rail');
      return {
        brz: [...nivel.querySelectorAll('.pc')].slice(0, 2).map(c => c.dataset.id).join(),
        top: document.querySelector('#rail-top .pc').dataset.id,
        /* El primero en el orden y también a la vista: al insertar por delante,
           Chrome corría el carrusel para seguir mostrando el que ya se veía. */
        aLaVista: ([...document.querySelectorAll('#resto-grid > .pc:not([hidden])')]
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0] || {}).dataset?.id,
        enFav: document.querySelectorAll(`#rail-top .pc[data-id="${ch}"]`).length,
        enCat: document.querySelectorAll(`#resto-grid .pc[data-id="${ch}"]`).length,
        favs: [...document.querySelectorAll('#rail-top .pc')].map(c => c.dataset.id),
        catSinTop: document.querySelectorAll('#resto-grid .pc--top').length,
        tarjetas: document.querySelectorAll('#tst-rail .tst').length,
        /* Todas las de la tienda, en el orden en que las manda el servidor
           (2026-10-06: él decide cuáles van primero); la de solo texto con el
           recuadro de comillas en vez de foto, la de solo foto sin cita. */
        formas: [...document.querySelectorAll('#tst-rail .tst')].map(t => t.querySelector('img') ? 'f' : (t.querySelector('.tst-ph--txt') ? 't' : '?')).join(''),
        soloFotoSinCita: ![...document.querySelectorAll('#tst-rail .tst')].pop().querySelector('blockquote'),
        /* El flotante de WhatsApp volvió a toda la tienda el 2026-11-20: uno
           solo, a la derecha, sobre la barra, sin cruzarse con el regalo y
           como consulta (Contact), no como inicio de compra. */
        wa: (() => { const w = document.querySelectorAll('.cp-wa-float'); if (w.length !== 1) return 'hay ' + w.length;
          const a = w[0].getBoundingClientRect(), d = document.getElementById('dock').getBoundingClientRect(), g = document.querySelector('.susc-fab');
          if (w[0].dataset.waEvento !== 'Contact' || !/^https:\/\/wa\.me\/573018990672\?text=/.test(w[0].href)) return 'enlace o evento mal';
          /* En celular es una pestaña de 30 px en el borde (2026-11-22); en computador, el círculo de 52. */
          if (a.width !== (innerWidth < 760 ? 30 : 52) || a.left < innerWidth / 2 || a.right > innerWidth || a.bottom > d.top) return 'mal puesto';
          if (g && !g.hidden) { const c = g.getBoundingClientRect(); if (!(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top)) return 'encima del regalo'; }
          return 'ok'; })(),
        contacto: (document.querySelector('#menu-panel .menu-contacto') || {}).textContent || '',
        nivelesVisibles: [...document.querySelectorAll('#brazaletes .tier')].filter(t => t.offsetParent !== null).length,
        verMasOculto: !document.getElementById('b-mas-wrap') || document.getElementById('b-mas-wrap').hidden,
        favVis: [...document.querySelectorAll('#resto-grid > .pc:not([hidden])')].map(c => c.dataset.id).sort().join(),
        inyectado: !!document.querySelector('#tst-rail img[src="x"]'),
        puntos: document.querySelectorAll('#tst-pts i').length,
        prom: document.getElementById('tst-prom').hidden ? '' : document.getElementById('tst-prom').textContent,
        ancho: document.documentElement.scrollWidth,
      };
    }, [brz, ch]);
    out.push('\nPortada: lo más vendido primero y reseñas en carrusel'
      + `\n  brazaletes: la Avengers abre y le sigue el de más unidades libres: ${r.brz === 'pulsera-avengers,' + brz ? 'sí ✓' : 'NO ✗ (' + r.brz + ')'}`
      + `\n  el charm con más unidades libres encabeza «Favoritos»: ${r.top === ch ? 'sí ✓' : 'NO ✗ (' + r.top + ')'}`
      + `\n  y es el que se ve primero en el catálogo con ese filtro: ${r.aLaVista === ch ? 'sí ✓' : 'NO ✗ (' + r.aLaVista + ')'}`
      + `\n  favoritos = los charms con 3 o más, por unidades y, en empate, el que más vendió (deadpool antes que iron-man): ${r.favs.join(',') === 'wolverine,deadpool,iron-man,stitch,atrapasuenos-azul' ? 'sí ✓' : 'NO ✗ (' + r.favs.join(',') + ')'}`
      + `\n  y está en favoritos y también en el catálogo completo, una vez en cada uno: ${r.enFav === 1 && r.enCat === 1 && r.catSinTop === 0 ? 'sí ✓' : 'NO ✗ (' + r.enFav + ' / ' + r.enCat + ' / ' + r.catSinTop + ')'}`
      + `\n  carrusel con todas las reseñas: 3 fijas + 4 = ${r.tarjetas}, en el orden del servidor, texto con recuadro y foto sin cita: ${r.tarjetas === 7 && r.formas === 'fffftff' && r.soloFotoSinCita ? 'sí ✓' : 'NO ✗ (' + r.formas + ')'}`
      + `\n  el texto de una reseña no se pinta como HTML: ${r.inyectado ? 'NO ✗' : 'sí ✓'}`
      + `\n  un punto por tarjeta y arriba el total que se ve (4 + las 3 fijas): ${r.puntos === 7 && /4,9 de 5 · 7 reseñas/.test(r.prom) ? 'sí ✓' : 'NO ✗ (' + r.puntos + ', ' + r.prom + ')'}`
      + `\n  la portada no se ensancha (${r.ancho}px): ${r.ancho <= 390 ? 'sí ✓' : 'NO ✗'}`
      + `\n  botón flotante de WhatsApp: uno, abajo a la derecha sobre la barra, con evento Contact: ${r.wa === 'ok' ? 'sí ✓' : 'NO ✗ (' + r.wa + ')'}`
      + `\n  el menú ☰ trae Contacto con el WhatsApp y el correo: ${/301 899 0672/.test(r.contacto) && /zephoracharms@gmail\.com/.test(r.contacto) ? 'sí ✓' : 'NO ✗ (' + r.contacto.trim() + ')'}`
      + `\n  brazaletes: un solo nivel, a la vista, y sin «Ver más»: ${r.nivelesVisibles === 1 && r.verMasOculto ? 'sí ✓' : 'NO ✗ (' + r.nivelesVisibles + ' niveles)'}`
      + `\n  el filtro «Favoritos» muestra los favoritos rehechos con el inventario: ${r.favVis === [...r.favs].sort().join() ? 'sí ✓' : 'NO ✗ (' + r.favVis + ')'}`);
    await q.evaluate(() => document.querySelector('#b-filters [data-cf="corazon"]').click());
    const soloCorazon = await q.evaluate(() => [...document.querySelectorAll('#brazaletes .pc')].filter(p => !p.hidden).every(p => p.dataset.cg === 'corazon'));
    await q.evaluate(() => document.querySelector('#b-filters [data-cf="todos"]').click());
    const todas = await q.evaluate(() => [...document.querySelectorAll('#brazaletes .pc')].filter(p => !p.hidden).length);
    out.push(`  el subfiltro «Cierre corazón» deja solo esos y «Todos» vuelve a los ${todas}: ${soloCorazon && todas === 24 ? 'sí ✓' : 'NO ✗'}`);
    /* Lo que vio el propietario: abrir «Ver todos», buscar un favorito y no
       encontrarlo. Ahora la tarjeta aparece en la cuadrícula y el contador
       dice lo que se ve. */
    /* Desde el 2026-11-02 se busca desde «Favoritos»: escribir pasa solo a «Todos». */
    await q.fill('#q', 'wolverine');
    await q.waitForTimeout(350);
    const busq = await q.evaluate(() => ({
      vis: [...document.querySelectorAll('#resto-grid .pc:not([hidden])')].map(c => c.dataset.id),
      cuenta: document.getElementById('count').textContent,
    }));
    out.push(`  buscar un favorito en el catálogo completo lo muestra ahí («${busq.cuenta}»): ${busq.vis.join(',') === 'wolverine' && /^1 charm/.test(busq.cuenta) ? 'sí ✓' : 'NO ✗ (' + busq.vis.join(',') + ' · ' + busq.cuenta + ')'}`);
    await q.close();
  }

  // ---- Colección Marvel: abre con lo más vendido (2026-10-18) ----
  /* Con `ranking` simulado: Hulk y Deadpool vendieron más, Iron Man también
     pero está agotado y se va al final; las que no vendieron siguen en su
     orden. Sin ranking, la página no se mueve. */
  {
    const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    m.on('pageerror', e => errores.push('marvel: ' + e.message));
    const st = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'stock.json'), 'utf8'));
    st.items['iron-man'].stock = 0;
    await m.route(/\/assets\/stock\.json/, r => r.fulfill({ json: st }));
    await m.route(/\/\.netlify\/functions\/disponibilidad/, r => r.fulfill({ status: 503, body: '' }));
    await m.route(/\/\.netlify\/functions\/mas-vendidos/, r => r.fulfill({ json: { ventasRegistradas: 9, vendidas: [], disponibles: {},
      ranking: ['iron-man', 'hulk', 'pulsera-avengers', 'deadpool'] } }));
    await m.goto(BASE + '/coleccion-marvel.html', { waitUntil: 'networkidle' });
    await m.waitForTimeout(400);
    const orden = await m.evaluate(() => [...document.querySelectorAll('#piezas .grid > .pc')].map(c => c.dataset.id));
    /* Ni la cuenta ni «la última» van escritas a mano: al entrar las 6 piezas
       Marvel del 14-nov (sin unidades todavía) esto se puso rojo con la página
       en lo cierto —esperaba 16 piezas y que Iron Man fuera la única agotada—.
       La cuenta sale de catalogo.json y la regla es la que importa: todas las
       que no tienen unidades van juntas al final, Iron Man entre ellas. */
    const cat = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'catalogo.json'), 'utf8'));
    const esperadas = Object.values(cat.grupos).filter(g => g === 'Marvel').length;
    const sinUnidades = id => !(st.items[id] && st.items[id].stock > 0);
    const primera = orden.findIndex(sinUnidades);
    const cola = primera < 0 ? [] : orden.slice(primera);
    const agotadasAlFinal = cola.includes('iron-man') && cola.every(sinUnidades);
    out.push('\nColección Marvel: lo más vendido primero'
      + `\n  abre con las más vendidas que hay (hulk, deadpool): ${orden[0] === 'hulk' && orden[1] === 'deadpool' ? 'sí ✓' : 'NO ✗ (' + orden.slice(0, 3).join(',') + ')'}`
      + `\n  la agotada va al final aunque haya vendido más: ${agotadasAlFinal ? 'sí ✓' : 'NO ✗ (' + cola.join(',') + ')'}`
      + `\n  ninguna pieza se pierde ni se repite (${orden.length}): ${orden.length === esperadas && new Set(orden).size === esperadas ? 'sí ✓' : 'NO ✗ (esperadas ' + esperadas + ')'}`);
    await m.close();
  }

  // ---- Colección Marvel con la disponibilidad real y sin ranking (2026-11-15) ----
  /* En vivo abría con Iron Man agotado: stock.json le daba 4 (no descuenta lo
     vendido), la página se ordenaba una sola vez con ese conteo y, sin ranking,
     no se movía. Aquí stock.json dice 4, la disponibilidad real dice 0 y
     mas-vendidos falla: Iron Man igual tiene que irse al final.
     Las seis piezas del pedido de Black Friday estuvieron como «Próximamente»
     hasta el 2026-11-30; ya llegaron y se venden como cualquier otra. */
  {
    const NUEVAS = ['doctor-doom', 'loki', 'casco-loki', 'viuda-negra', 'miles-morales', 'arana'];
    const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    m.on('pageerror', e => errores.push('marvel-disp: ' + e.message));
    const st = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'stock.json'), 'utf8'));
    st.items['iron-man'].stock = 4;
    const piezas = [], brazaletes = [];
    Object.entries(st.items).forEach(([id, it]) => {
      if (it.tallas) brazaletes.push({ id, tallas: it.tallas });
      else if (typeof it.stock === 'number') piezas.push({ id, disponible: id === 'iron-man' ? 0 : NUEVAS.includes(id) ? 5 : it.stock });
    });
    await m.route(/\/assets\/stock\.json/, r => r.fulfill({ json: st }));
    await m.route(/\/\.netlify\/functions\/mas-vendidos/, r => r.fulfill({ status: 503, body: '' }));
    await m.route(/\/\.netlify\/functions\/disponibilidad/, async r => {
      await new Promise(ok => setTimeout(ok, 300));   // llega después del conteo
      r.fulfill({ json: { fuente: 'conteo-menos-apartado', piezas, brazaletes } });
    });
    await m.goto(BASE + '/coleccion-marvel.html', { waitUntil: 'networkidle' });
    await m.waitForSelector('body.con-disponibilidad', { timeout: 5000 }).catch(() => {});
    await m.waitForTimeout(300);
    const r = await m.evaluate(() => {
      const cs = [...document.querySelectorAll('#piezas .grid > .pc')];
      return { orden: cs.map(c => c.dataset.id),
               nuevas: cs.filter(c => ['doctor-doom', 'loki', 'casco-loki', 'viuda-negra', 'miles-morales', 'arana'].includes(c.dataset.id)).map(c => ({
                 id: c.dataset.id, bloqueada: c.querySelector('.pc-add')?.getAttribute('aria-disabled') === 'true',
                 texto: c.textContent, aviso: !!c.querySelector('.pc-encargo') })) };
    });
    const ironAntes = r.orden.indexOf('iron-man');
    const disponiblesAntes = r.orden.slice(0, ironAntes).every(id => {
      const p = piezas.find(x => x.id === id); return p && p.disponible > 0; });
    out.push('\nColección Marvel con la disponibilidad real y sin ranking'
      + `\n  la agotada según la disponibilidad real (Iron Man) baja detrás de las que sí hay: ${ironAntes > 0 && disponiblesAntes && NUEVAS.every(id => r.orden.indexOf(id) < ironAntes) ? 'sí ✓' : 'NO ✗ (' + r.orden.join(',') + ')'}`
      + `\n  las seis piezas nuevas están y se pueden agregar, sin «Próximamente»: ${r.nuevas.length === NUEVAS.length && r.nuevas.every(n => !n.bloqueada && !n.aviso && !/Próximamente/.test(n.texto)) ? 'sí ✓' : 'NO ✗ (' + JSON.stringify(r.nuevas.map(n => [n.id, n.bloqueada, n.aviso])) + ')'}`);
    await m.close();

    /* La página de producto de una de las nuevas: con unidades, se compra. */
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    p.on('pageerror', e => errores.push('producto-nueva: ' + e.message));
    await p.route(/\/\.netlify\/functions\/disponibilidad/, r => r.fulfill({ json: { fuente: 'conteo-menos-apartado', piezas, brazaletes } }));
    await p.goto(BASE + '/producto-doctor-doom.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const pp = await p.evaluate(() => ({
      compra: !document.getElementById('pp-compra')?.hidden,
      agotado: !document.getElementById('pp-agotado')?.hidden,
      texto: document.body.textContent,
    }));
    out.push(`  su página deja comprar y no dice «Próximamente» ni «llega pronto»: ${pp.compra && !pp.agotado && !/Próximamente|llega pronto/.test(pp.texto) ? 'sí ✓' : 'NO ✗ (' + JSON.stringify({ compra: pp.compra, agotado: pp.agotado }) + ')'}`);
    await p.close();
  }

  out.push(`\nErrores JS: ${errores.length ? errores.join(' | ') : 'ninguno ✓'}`);
  console.log(out.join('\n'));
  await b.close();
})();
