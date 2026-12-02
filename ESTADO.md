# Estado del proyecto

Documento de traspaso. Si estás retomando esto en una sesión nueva, empieza por
aquí y sigue con el [`README.md`](README.md), que documenta cómo funciona el
sitio; este archivo cuenta **en qué punto está y qué decisiones no hay que
deshacer sin querer**.

## Oferta de Navidad: −10 % en toda la tienda — desplegado el 2026-12-01 (PR #65)

Decisión del propietario del 30-nov (en la Sesión 5): «−10 % en toda la tienda», «desde
mañana», «hasta el 31-dic»; se mantiene «paga 3, lleva 1 · paga 4, lleva 2». Sale en el
mismo despliegue que el envío por zonas (abajo).

- `OFERTA={nombre:"Navidad",hasta:"2026-12-31",charms:10,brazaletes:10}` en tienda.js y la
  cadena de siempre (extraer_catalogo → precios_tarjetas → gen_colecciones → gen_productos).
  El 1-ene vuelve sola a precio de lista, en la página y en el servidor.
- La barra de arriba (texto aprobado por él): «NAVIDAD · −10 % en toda la tienda + paga 3 y
  llévate 1 gratis · hasta el jueves 31 de diciembre». La cuenta regresiva sale solo los
  últimos tres días: «termina en 30 d» durante un mes no dice nada.
- **Se retiró el banner de Black Friday** (`#bfb`): la sección y su guion en index.html, su
  bloque en tienda.css y tienda.js, `pruebas/banner-bf.js`; la primera foto del banner de
  siempre recuperó `fetchpriority="high"`. Los videos `media/bf-portada-*` siguen en Blobs.
- **Banner principal de diciembre** (pedido del propietario, 30-nov): dos imágenes propias que se
  turnan, cada una con versión de celular (780×944) y de computador (1920×860) en un `<picture>`:
  «¿Héroes o villanos?» (`assets/banner-heroes-villanos-*.webp`; él lo prefirió al de Doctor
  Doom) y «Regala una historia», general de la tienda (`assets/banner-navidad-*.webp`, fondo
  claro: su texto va oscuro con `.hbanner-slide--claro`). Cada uno lleva su botón
  (`.hbanner-cta`: Colección Marvel y `#charms`); como los dos ocupan el mismo sitio, el que no se
  ve va con `visibility:hidden` dentro de la animación `hbf`, o su botón taparía al otro. Escenas originales ya existentes + fotos reales recortadas; el texto es
  HTML. NO se usó el afiche oficial de la película (él lo propuso; es arte de Marvel).
- **Tres atajos que salieron de Clarity (30-nov):** «Desliza para ver más →» ahora mueve su
  carrusel (se tocaba ~100 veces por semana y no hacía nada); en el pago, tocar una pieza del
  resumen lleva a `index.html?pedido=1`, que abre la hoja del pedido, y lo escrito en el
  formulario se guarda en `sessionStorage` (`zephora.borrador`) y se repone al volver.
  `pruebas/portada-diciembre.js`.
- **Videos de las siete piezas nuevas** (Doctor Doom, Loki, Casco Loki, Viuda Negra, Miles Morales,
  Araña y Pulsera Spider-Man; clips del propietario del 30-nov, IMG_2958…2969): armados con
  `videos_joyas.py`, subidos a Blobs (`media/joya-<id>-v3.mp4`) y activos en `VIDEOS`; portadas en
  `assets/vid-<id>.webp`. La herramienta ya corre en este equipo: usa el ffmpeg del sistema si no
  está `imageio_ffmpeg`, busca el material en la copia principal del repo (carpeta
  `material-sin-publicar/videos-joyas`) y acepta «y» por clip para centrar el recorte cuando la
  joya quedó baja en el cuadro (Doctor Doom).
- **Dos kits nuevos para los anuncios de diciembre** (kits.json): `kit-inicial-y-signo.html` (con
  foto propia y `pagina.vitrina` = Iniciales, Zodiaco) y `kit-spider-verse.html`. «Brazalete
  solo» muestra el precio de la pieza, sin el envío; los pasos del kit sin pieza gratis dicen
  «con el −10 % de Navidad» (o «precio de lista» si no hay oferta). El prompt del bot tiene que
  nombrar las piezas de cada kit (`pruebas/prompt-bot.js`).
- **La miniatura del kit de empaque abre la foto grande** (`assets/hd/kit-empaque-*.webp`) en el
  carrito y la ficha (visor `#lb`) y en el pago (visor propio `.kit-lb`).
- Textos: solo el porcentaje y el precio, con la lista tachada; ni «antes» ni «precio
  anterior» (SIC). El −10 % se aplica sobre una lista ($105.000 los charms) que casi no se
  cobró antes; él lo sabe y lo aceptó.
- Entre el fin de Black Friday (30-nov 23:59 + 30 min) y este despliegue (1-dic por la mañana)
  la tienda en vivo cobró precio de lista, sin oferta en la barra.
- **Fechas límite para pedir y recibir antes de Navidad** (decisión final del propietario, 1-dic,
  en la Sesión 5: «15, 17, 21 y 22»): resto del país 15-dic, ciudades principales 17-dic,
  cercanos a Bogotá 21-dic, Bogotá 22-dic. Salen de los tiempos de envios-y-devoluciones.html más
  un día de alistamiento, y las respaldan 46 entregas medidas por la Sesión 3. Minutos antes había
  elegido en la Sesión 2 una tabla con dos días de margen (11/15/17/18); quedó reemplazada. Van
  en los anuncios (Sesión 5); la tienda no las muestra.
- El prompt del bot en esta rama es el texto de diciembre de la Sesión 3 (Navidad, zonas, kit de
  empaque y los dos kits nuevos), publicado en n8n como versión `de0047bc` el 1-dic hacia
  las 8 a. m., justo después de este despliegue (el propietario lo aprobó allá el 30-nov); el
  echo `smb_message_echoes` quedó suscrito.
- Las pruebas locales: el `http.server` de Python se cae con conexiones simultáneas en este
  equipo (carritos vacíos, ERR_CONNECTION_REFUSED al azar). Con un servidor de Node la suite
  pasa entera; si vuelven fallos sueltos, sospechar primero del servidor.

## Envío por zonas — desplegado el 2026-12-01 (PR #65)

Pedido del propietario (2026-11-24/25): «quiero que dejemos el envio gratis en cualquier modalidad
osea pago anticipado y contraentrega despues de 2 piezas antes, si el cliente pide una pieza. precio
15.000 anticipado y 25.000 contra entrega», y después «Vamos por zonas» / «Sí, dos zonas».

- **Zona nacional:** 1 pieza paga $15.000 (anticipado) o $25.000 (contraentrega); con 2 piezas o
  más el envío es gratis en las dos modalidades. Cuenta cada unidad de brazalete, charm o anillo;
  las que salen gratis por la promo también cuentan (solo aparecen desde 4 piezas).
- **Destinos especiales:** Amazonas, Guainía, San Andrés y Providencia, Vaupés y Vichada. $38.000
  siempre, sin gratis por piezas, y **sin contraentrega** (la página la deshabilita y `crear-pago`
  responde 400 si llega igual).
- **De dónde sale la lista:** de las guías reales y de cotizaciones del 2026-11-25 en el panel de
  la transportadora (las cifras no van aquí: el repo es público; están en las notas de la sesión
  de tienda). La ciudad casi no cambia lo que vale una guía; lo que la cambia es la modalidad y
  estos pocos departamentos, por eso son dos zonas y no una tabla por ciudad. **Mitú no aparece
  en el cotizador**: Vaupés va en la lista por parecido, sin cotización.
- **Fuente única:** `ENVIO`, `ENVIO_GRATIS_DESDE` y `ENVIO_ESPECIAL` en `tienda.js` →
  `extraer_catalogo.py` → `reglas.envio`, `reglas.envioGratisDesdePiezas`, `reglas.envioEspecial`
  en `catalogo.json`. **Ya no existen** `envioGratisDesde`, `envioGratisSoloAnticipado` ni
  `contraentregaGratisDesde`: quien lea `reglas` desde `disponibilidad` (el bot, el boletín) tiene
  que usar las nuevas. La zona se decide por el **departamento**, con el nombre de
  `assets/codigos-dane.json`.
- **Quién cobra:** `calcular(pedido, ahora, destino)` en `_precios.js`; `crear-pago` le pasa
  `cliente.depto`. Sin destino (carrito, `armar-carrito`, catálogo) calcula la zona nacional. El
  carrito de la tienda no sabe a dónde va el pedido: el precio especial aparece en `checkout.html`
  al elegir el departamento (`destinoEspecial()`), y ahí se repinta el total.
- **Textos:** franja de confianza de la portada, fichas (lista y acordeones «Envíos» y
  «Contraentrega»), kits, colecciones, envíos y devoluciones, preguntas frecuentes, boletín y hoja
  del asesor. `envios-y-devoluciones.html` y `preguntas-frecuentes.html` se editaron **a mano**:
  `gen_paginas.py` va atrasado respecto del HTML publicado (no conoce Clarity ni la sección «Pagos
  y compra») y regenerarlas las daña; el generador quedó con el mismo texto nuevo.
- **Dónde se le dice a la clienta** (maquetas A–D, aprobadas por el propietario el 2026-11-25:
  «las cuatro»), todo desde `tienda.js`, sin tocar el HTML de las páginas:
  - *Carrito, pegado al total* (`pintarEnvioEnTotal()`, bloque `.tot-env` creado al vuelo): las
    cuentas «Piezas» y «Envío» y, si falta una pieza, «Agrega 1 pieza más y el envío te sale
    GRATIS». Antes el renglón del envío quedaba en la parte que rueda y el total subía sin que
    se viera por qué.
  - *Cinta de arriba*: un segundo aviso (`.ann-slide--envio`, `.ann-track--dos`) que se turna
    cada 6 s con el de la oferta. Al quitar la oferta sigue turnándose con el aviso de siempre.
  - *Aviso «✓ Agregado»*: ya **no lleva «Ir a pagar»** (propietario, 2026-11-25; en Clarity se
    tocó 2 veces en ~550 «Agregar») y dura 2,6 s. En las grillas solo sale con una noticia: con
    la primera pieza «con 1 más el envío es GRATIS», y al completar un tramo de la promo «ya
    tienes 1 pieza GRATIS». En la ficha, las sugerencias y los kits se conserva siempre.
  - *Sugerencias del carrito*: con una pieza el título pasa a «Suma una más y el envío es gratis».
  En `checkout.html` no se invita a sumar piezas (decisión anterior, la vigila `pruebas/checkout.js`):
  solo se dice la regla.
- **Pantalla de pago en celular: resumen corto al llegar** (`#res-corto`, maqueta B aprobada el
  2026-11-25). De Clarity (3 días, 57 vistas de `checkout.html`): un tercio se iba sin bajar, y lo
  más tocado era «Ver pedido». Ahora se ven las fotos (hasta 5, y «+N»), las cuentas y el total, y
  el campo «Nombre» queda a la vista. Va en el flujo de la página, no pegado: al bajar queda la
  barra de siempre con el total y la escalera de la promo, que **ya no se muestra al llegar** (el
  propietario lo sabe). «Ver detalle» abre la lista completa y esconde el corto. En computador no
  cambia nada. Lo vigila `pruebas/checkout.js`.
- `gen_productos.py` vuelve a correr desde `main`: faltaban seis ids opcionales en
  `IDS_OPCIONALES` (`bfb`, `cp-kit`, `destacadas`, `piezas`, `promo-esc`, `tot-ahorro`).
- **Al publicar:** los anuncios y mensajes de Black Friday prometen «envío gratis» sin condición
  hasta el 30-nov; el propietario decide la fecha. Avisar a la Sesión 3 (prompt del bot: lee
  `reglas`) y a la Sesión 5 (anuncios).

## Kit de empaque a la venta — desplegado el 2026-11-30 (PR #72)

Pedido del propietario: vender el empaque (bolsa, caja y sobre) en la página. Dos
kits al mismo precio, uno para brazalete y otro para charm. Decisiones suyas del
30-nov: los $300.000 se miden sobre las joyas ya con la promo y sin el kit; a lo
sumo un kit por joya; 10 unidades de cada uno; fotos en fondo blanco (`assets/kit-empaque-*.webp`, de la Sesión 4, aprobadas por él: bolsa, caja, tarjeta con sobre y papel de seda).

- **La regla vive en un solo sitio:** `EMPAQUE` en tienda.js (escrita como JSON)
  → `extraer_catalogo.py` → `reglas.kitEmpaque` en catalogo.json → `_precios.js`.
  Cambiar precio, umbral o porcentaje es cambiar esa línea y correr el extractor.
- **No es una pieza.** No cuenta para «paga 3, lleva 1», ni para el envío gratis
  de la contraentrega, ni para el descuento de suscriptora, ni tiene oferta de
  temporada. `calcular()` lo devuelve aparte (`empaque`, `empaqueLista`,
  `empaqueRebajado`) y `subtotal` sigue siendo solo joyas.
- **El pedido lo lleva en `empaques`** (lista de ids; dos iguales, dos veces).
  No `empaque`: ese campo fue el Empaque Premium retirado el 13-sep y sigue
  llegando en `false`. `leerPedido()` rechaza kits desconocidos, pedidos de solo
  kits y más kits que joyas; `{soloInventario:true}` (ajustar-inventario) deja
  mover kits solos.
- **En las líneas del pedido** (`detallar()`), el kit va al final con `precio` =
  lo cobrado, `lista` = sin rebaja y `empaque:true`: correo, hoja y Addi suman
  bien sin saber de kits.
- **Inventario:** `empaque-brazalete` y `empaque-charm` están en stock.json con
  `tipo:"empaque"` y 0 unidades; las unidades se cargan DESPUÉS del deploy con
  `ajustar-inventario {motivo:"reposición", empaques:[id × n]}`. Se apartan y se
  venden como cualquier unidad. `disponibilidad` los entrega aparte, en
  `empaques`; el catálogo de Meta, el ranking y «vendidas» los saltan.
- **En la página:** el bloque «¿Es para regalo? Llévalo en su empaque» lo crea
  `pintarEmpaque()` dentro de la hoja del carrito (no está en el HTML: ninguna
  página generada cambió). Solo se ofrece con disponibilidad real y unidades.
  checkout.html lo pinta en el resumen y lo manda a crear-pago.
- **Dónde más se ofrece (maquetas aprobadas por el propietario el 30-nov):**
  en el pago, una casilla plegada como la de la dedicatoria (`#extra-kit`,
  `pintarKit()` en checkout.html; él pidió que no ocupara espacio a quien no le
  interesa); en cada ficha, una franja bajo los botones (`pintarKitFicha()`);
  y en preguntas frecuentes y envíos, que aclaran que la caja de siempre sigue
  yendo sin costo. OJO: `gen_paginas.py` está atrasado frente a las páginas
  legales (les falta, p. ej., el script de Clarity): los textos del kit se
  pusieron en el generador Y a mano en las dos páginas; no regenerarlas sin
  ponerlo al día. Sus precios escritos los vigila `pruebas/kit-empaque.js`.
- **Lo que NO hace (a propósito, por ahora):** el kit no viaja en los enlaces
  `?p=` (bot, rescate) ni se reanuda con un pago caído (`reanudar` lo salta); no
  tiene página propia ni sale en la portada; la hoja de inventario no tiene aún
  sus filas de producto.
- **Desplegado el 30-nov a las 21:03 COT** (main 65859c6) y cargadas las unidades con
  ajustes «reposición» (AJ-261201-…): Doctor Doom 20, Miles Morales 10, Casco Loki 10,
  Viuda Negra 10, Loki 15, Araña 10, Pulsera Spider-Man 4/4/4 (tallas 18-20) y los kits 10 y
  10. Verificado en vivo sin crear pedidos. Falta: compra real de prueba con kit y las filas
  de estas piezas en la hoja de inventario.
- **Al desplegar (hecho):** cargar 10 y 10; avisar a la Sesión 3 (el prompt del bot
  prohíbe hoy ofrecer empaque de pago, y `disponibilidad` trae el campo nuevo
  `empaques`); en anuncios no se nombra la marca del empaque.
- Pruebas: `pruebas/kit-empaque.js` (en `correr.sh`).

## Fichas de las 6 piezas Marvel y la Pulsera Spider-Man — desplegado el 2026-11-30 (PR #72, que traía el #51)

Pedido del propietario (2026-11-14): «Prepara las fichas, aunque aún faltan los
videos». La mercancía no ha llegado. El 15-nov eligió cómo se muestran: «ponerlas
como próximamente». **No fusionar hasta que él lo diga.**

> **2026-11-30: la mercancía llegó y las seis salen a la venta.** `PRONTO` quedó
> vacío (el mecanismo se conserva) y la rama trae `main` al día (ventana
> «Avísame», Sistecrédito, mejoras de celular). Las unidades **no** van en
> stock.json: se cargan después del deploy con `ajustar-inventario`
> («reposición»), para que queden también en la hoja; hasta ese momento las seis
> se ven «Agotado». Lo de «Próximamente» que sigue abajo queda como historia.
> Pendiente aparte: la ficha del Brazalete Spider-Man (sin foto ni precio aún) y
> los videos de las seis.

- **«Próximamente» (15-nov):** los seis id están en `PRONTO` de tienda.js. Para
  `agotado()` cuentan como sin unidades aunque el inventario no haya cargado (no
  se venden nunca), pero dicen «Próximamente» en la tarjeta, la vitrina, la
  ficha, el buscador y su página, con «Avísame cuando llegue» por WhatsApp
  («llega pronto. ¿Me avisan cuando llegue?»). En la Colección Marvel van al
  final de todo, detrás de las agotadas. **Al llegar la mercancía: quitar los
  id de `PRONTO` y poner sus unidades en stock.json, en el mismo deploy.**
- **Colección Marvel, nuevo orden (aprobado por el propietario el 15-nov):**
  disponibles primero (por ventas), agotadas después y las que vienen en camino
  al final. Antes se ordenaba una sola vez con stock.json, que no descuenta lo
  vendido (Iron Man salía con 4 y en vivo tenía 0), y sin ranking no se movía;
  ahora se reordena al llegar la disponibilidad real. Cabecera nueva
  `assets/marvel-heroes-disponibles.webp` (la foto del anuncio 4, con piezas que
  sí hay); la de antes mostraba Iron Man, Escudo y Guantelete, agotados.

- **Piezas** (grupo Marvel, después de Black Panther): `doctor-doom`, `loki`,
  `casco-loki`, `viuda-negra`, `miles-morales` y `arana` («Araña»). Pantera
  Negra ya existía como `black-panther` (1-nov): solo le faltan unidades.
- **Precio: lista $105.000 es un SUPUESTO** (el de los Avengers: $95.000 del 1-nov + los
  $10.000 de lista de Black Friday, puesto al traer `main` el 21-nov; con la oferta se cobran $84.000). Si cambia:
  `p` en `DATA` de tienda.js, la tarjeta de index.html y `precio` en
  stock.json; luego `extraer_catalogo.py`, `gen_productos.py --escribir` y
  `gen_colecciones.py --escribir`.
- **Unidades: 0 en stock.json** («generado» sin tocar). Salen en gris como
  «Próximamente» (ver arriba), y el feed de Meta las manda sin existencias. Al
  llegar: quitarlas de `PRONTO`, poner
  las unidades contadas en `stock.json` (deploy) y cargar a mano la hoja
  («Existencias» con su `clave`, y `AJ-AAMMDD-LLEGADA-NN` en «Movimientos»).
- **Fotos:** las de catálogo de la marca que mandó el propietario (permiso de
  Pandora), con el encuadre de `fotos_hd.py` (fondo blanco, 90 % del cuadro):
  `assets/<id>.webp` 600 px y `assets/hd/<id>.webp` 1200 px. La de la Araña
  venía con fondo gris de estudio y se llevó a blanco. Cambiar por la foto de
  la pieza real cuando llegue, si se ve distinta.
- **Video: no hay.** Las seis NO están en `VIDEOS` de tienda.js ni en
  `herramientas/videos_joyas.json`, así que la galería muestra solo la foto y
  no pide ningún archivo que no exista. Cuando lleguen los clips: copiarlos a
  `material-sin-publicar/videos-joyas/originales/Videos pagina web/`, agregar
  `"<id>": ["<clip>"]` a `videos_joyas.json`, correr
  `videos_joyas.py <id>…` (deja `assets/vid-<id>.webp`), subir con
  `subir_media.mjs`, sumar los id a `VIDEOS` y regenerar las páginas.
  `pruebas/regresion.js` exige que `VIDEOS` y el `.json` digan lo mismo.
- **Por confirmar con el propietario:** el precio; los nombres («Casco Loki»,
  «Viuda Negra», «Araña»); y el material de Loki y Casco Loki, que en la foto
  son dorados y la tarjeta dice «Plata 925» como todos los charms.

## El pago revisa el inventario vivo, no el último conteo — desplegado el 2026-11-27 (PR #69)

Falla encontrada el 2026-11-27 (Black Friday): la página mostraba disponibles piezas que el pago
rechazaba con «se agotó». `comprobarInventario()` (`_precios.js`) leía solo `assets/stock.json`
—el último conteo a mano—, mientras `/disponibilidad` y `reservar()` cuentan conteo + ajustes −
vendido − apartado. Una pieza en 0 en el conteo y repuesta con un ajuste (Cadena Hamsa y Ojo, +3)
quedaba bloqueada en `crear-pago` y en `armar-carrito` (el bot).

- `comprobarInventario(pedido, libres)`: `libres` es lo que devuelve `disponibles()` de
  `_inventario.mjs` para los skus de `skusDeInventario(pedido)`. Con eso revisa contra el
  inventario vivo; sin eso (el almacén no respondió) sigue con el conteo, como antes.
- `crear-pago.mjs` y `armar-carrito.mjs` la llaman así. **No se tocó `stock.json`.**
- Al revés ya estaba cubierto: una pieza con conteo pero vendida la frenaba `reservar()`; ahora la
  frena además la revisión, con el mismo mensaje.
- Lo vigila `pruebas/inventario.js` (bloque «El pago revisa contra el inventario vivo»).
- Pendiente aparte: qué pasa si un pago llega después de vencido su apartado de 30 minutos.

## «Tu pago no pasó» con salidas de un toque — desplegado el 2026-11-25 (PR #67)

Primer paso de «arreglemos el pago» (propietario, 2026-11-25). De los 102 intentos web reales:
«Pagar ahora» termina pagado el 37 % de las veces (contraentrega 92 %, Addi 60 %); tras un pago
rechazado 17 de 26 clientas no volvieron, y ninguna de las que volvieron cambió de medio. La
pantalla de antes ofrecía un solo camino, «Intentar de nuevo», de vuelta al formulario.

- **`gracias.html`, `pintarFallo()`:** cuando Wompi, Addi o Sistecrédito rechazan, sale «Tu pago
  no pasó», «No se te cobró nada», el pedido en una línea y las salidas, cada una con lo que
  costaría: «Pagar con Nequi o tarjeta», «Pagar al recibir» (con el envío a la vista si lo hay),
  «Pagar a cuotas con Addi» (solo dentro de sus topes y si no fue Addi quien rechazó) y WhatsApp
  con la referencia escrita.
- **Aquí no se crea ningún cobro.** Cada salida lleva a `checkout.html?retomar=<pago>`: el pago
  deja esa forma elegida, los datos ya están (salen de `zephora.pedido` en `sessionStorage`) y la
  clienta cae en el botón de siempre, con el aviso «Tus datos ya están puestos». Ese toque es la
  confirmación —también para quien eligió contraentrega— y sigue habiendo un solo sitio que crea
  pedidos (`confirmar()` → `crear-pago`).
- **Los precios de las salidas no se calculan en `gracias.html`:** `confirmar()` guarda en
  `zephora.pedido` un bloque `salidas` (lo que da `calcular()` con cada forma de pago) y las
  `piezas`. Sin eso —quien abre el enlace en otro navegador— sale la pantalla de antes.
- **Sin confirmar:** no se sabe si a Wompi se puede llegar con el medio ya elegido; por eso el
  botón dice «Nequi o tarjeta» y es la clienta quien lo escoge allá.
- Lo vigila `pruebas/checkout.js` §3a, en celular y computador, hasta crear el pedido
  contraentrega con el servidor de verdad.
- Diagnóstico completo y lo que sigue (aviso por WhatsApp, elegir medio antes de Wompi, Nequi sin
  salir de la tienda): notas de la sesión de tienda, `sesion2-arreglar-el-pago-diagnostico-2026-11-25.md`.

## Pago en celular con resumen corto y aviso «Agregado» sin «Ir a pagar» — desplegado el 2026-11-25 (PR #66)

Salió de leer Clarity el 2026-11-25 (3 días, 57 vistas de `checkout.html`): un tercio se iba sin
bajar y lo más tocado de la página era «Ver pedido». El propietario eligió la maqueta B y pidió
quitar el «Ir a pagar» del aviso («¿no se siente el cliente acosado?»).

- **`#res-corto` en `checkout.html`, solo en celular y al llegar:** «Tu pedido · N piezas», las
  fotos en fila (hasta 5, y «+N»), las cuentas y el total, con el campo «Nombre» a la vista. Va en
  el flujo de la página, no pegado: al bajar queda la barra de siempre con el total y la escalera
  de la promo, que **ya no se muestra al llegar** (el propietario lo sabe). «Ver detalle» abre la
  lista completa y esconde el corto. En computador no cambia nada. Lo vigila `pruebas/checkout.js`.
- **Fotos del resumen:** salen de `CAT.fotos` (`fotoDe()`), no del id. Los anillos (`anillo-…-t6`)
  y Lilo y Stitch, WALL-E y Jack y Sally salían con una letra en vez de la foto, también en la
  lista de «Ver detalle» que ya estaba en vivo.
- **Aviso «✓ Agregado»** (`avisoAgregado()` en `tienda.js`): sin «Ir a pagar» (en Clarity se tocó
  2 veces en ~550 «Agregar») y dura 2,6 s. En las grillas solo sale con una noticia —al completar
  un tramo de la promo, «ya tienes 1 pieza GRATIS»—; en la ficha, las sugerencias y los kits se
  conserva siempre. Lo vigila `pruebas/campanas.js`.
- **El envío por zonas va aparte**, en `claude/envio-por-zonas` (PR #65), para el 1 de diciembre:
  los anuncios de Black Friday dicen «envío gratis pagando en línea» sin condición y no se pueden
  editar sin perder la prueba social. Esa rama trae estas dos mejoras también; al publicarla hay
  que traerle `main` primero.

## Banner de Black Friday en la portada y arreglo del kit Marvel — desplegado el 2026-11-23 (PR #64)

Pedido del propietario (2026-11-23): «en los banners principales, tener algo de Black Friday… un
video, así como los tiene Pandora o Swarovski». Eligió dos de tres maquetas y que se turnaran.

- **`#bfb` en `index.html`**, antes del banner de siempre. Dos caras que se turnan **cada 6 s**
  (decisión del propietario; 5 no daban para leer y llegar al botón): A, video de las joyas a
  pantalla completa con «−20 % en charms / −10 % en brazaletes»; C, «BLACK FRIDAY» con el video
  visto dentro de las letras, la promo de piezas gratis, tres charms con existencias y una cinta.
  Se detiene con el mouse encima, unos segundos después de tocarlo y con la pestaña oculta. Con
  «reducir movimiento» queda la cara A quieta y sin video.
- **Los números y la fecha salen de `OFERTA`** (`tienda.js`), y `data-hasta` tiene que ser la misma
  fecha: lo exige `pruebas/banner-bf.js`. Al vencer, un guion en línea y `tienda.js` quitan la
  sección y vuelve `.hbanner` (CSS: `.bfb ~ .hbanner{display:none}`). Las fotos de `.hbanner`
  quedaron con `loading="lazy"` para que no se descarguen mientras está oculto.
- **El video no está en git**: `media/bf-portada-celular-v1.mp4` (1,7 MB, 9 tomas) y
  `media/bf-portada-escritorio-v1.mp4` (1,3 MB), en Netlify Blobs (`herramientas/subir_media.mjs`).
  Son tomas originales del propietario (carpeta `videos-pauta-2026-11-21/originales`), sin IA.
  Se pide uno solo según el ancho, apenas se pinta el banner (guion en línea de `index.html`; el propietario vio que esperando a la carga completa parecía trabado), y no se
  pide con ahorro de datos. Lo que se ve al entrar es su primer cuadro
  (`assets/bf-portada-*.webp`). **Hay que subirlos a Blobs antes de publicar**; sin ellos se ve la
  portada quieta, sin error.
- **Al retirar la oferta (1-dic):** borrar la sección `#bfb` y su guion de `index.html`, el bloque
  «Banner de Black Friday» de `tienda.css` y de `tienda.js` (y la llamada `pintarBannerBF()` en
  `render`), `pruebas/banner-bf.js` y su nombre en `correr.sh`, y devolver
  `fetchpriority="high"` a la primera foto de `.hbanner`.
- **Kit de Marvel:** la caja `#cp-kit` lleva `data-base` y el manejador de «Elegir» de las tarjetas
  la tomaba por una (`closest('.pc')` daba null): cualquier toque fuera del botón reventaba desde
  el PR #61. Ahora ese manejador solo actúa dentro de una `.pc`, y tocar el título, el texto o una
  casilla del kit baja a los destacados. Lo cubre `pruebas/campanas.js`.

## Varios brazaletes por pedido — rama `claude/varios-brazaletes`, en vista previa: NO desplegado

Pedido del propietario (2026-11-23). Una clienta quiso dos Mano de Hamsa talla 18 y hubo que
cerrarle la venta por WhatsApp: el carrito guardaba **un solo brazalete** (`base`) y cada talla
nueva reemplazaba a la anterior.

- **La forma del pedido.** Ahora lleva `bases`, una lista de `{id, talla}` en el orden en que se
  eligieron; dos iguales van dos veces. `base` —el primero, o `null`— **se sigue escribiendo y
  aceptando**: lo mandan el formulario de ventas manuales de n8n, el bot (`armar_carrito`) y los
  carritos guardados en el navegador de antes. Si llegan los dos campos, manda `bases`. Tope: 10
  (`MAX_BRAZALETES`, cortafuegos como `MAX_CHARMS`).
- **Regla para quien toque el servidor:** un pedido se recorre con `brazaletesDe(pedido)`
  (`_precios.js`), **nunca con `pedido.base`**. Leer solo el primero es cobrar, apartar o despachar
  un brazalete de menos sin que nada dé error.
- **Cobro (`_precios.js`).** `calcular()` suma todos; para la promo, los brazaletes van después de
  los charms y en su orden (a igual precio sale gratis un charm antes que un brazalete, y entre dos
  brazaletes iguales, el primero). `detallar()` da **una línea por modelo y talla**; dos iguales
  son una línea con `unidades: 2` y el precio de las dos, porque la hoja de inventario casa filas
  por referencia + id + talla y dos líneas iguales se pisarían. Los pedidos ya guardados no
  cambian: se guardan por `lineas`, no por `base`.
- **Inventario.** `comprobarInventario()` ahora compara cuántos se piden de cada talla con cuántos
  quedan (antes solo miraba que la talla tuviera alguno, que con un brazalete bastaba).
  `_inventario.itemsDe()` aparta cada talla; `reanudar` reconstruye todos los brazaletes desde las
  líneas (antes se quedaba con el primero) y recorta a lo que queda.
- **Enlaces (`_carrito.mjs`, tienda.js, checkout.html).** Un trozo por brazalete; dos iguales, dos
  trozos: `p=a@18,a@18,b@19,charm*2`. La expresión regular no cambió. Antes «ganaba el primero».
- **En la tienda.** Cada talla es un interruptor: tocarla agrega ese brazalete y volver a tocarla
  lo quita; **ya no reemplaza** al que hubiera (cambiar de talla son dos toques: la nueva y
  desmarcar la vieja). «Elegido ✓» ya no quita el brazalete: abre las tallas. La tarjeta dice
  «Elegido ✓ · 17 y 19» o «· 18 ×2». En el carrito va un renglón por brazalete, la ✕ quita uno, y
  «+ Llevar otro igual» suma otro de la misma talla mientras queden unidades. Al cargar el
  inventario se recorta lo que pase de las existencias de una talla.
- **Página de pago.** Tiene sus propias copias de `gratisDe`/`calcular`/`lineas`; las tres
  entienden la lista. Manda `bases` y `base` a `crear-pago`.
- **Ventas manuales y ajustes** (`registrar-venta`, `ajustar-inventario`): aceptan `bases` además
  de `base`; cada brazalete pide su talla.
- **Lo que no se tocó:** el kit de la página Marvel sigue teniendo una sola casilla de brazalete
  (con dos, cuenta las piezas bien pero dibuja el primero); `pedido-envio` usa la misma caja
  aunque vayan varios; y la documentación de automatizaciones (`API-REANUDAR.md`, el esquema del
  bot, el formulario de n8n) sigue describiendo un solo `base` —funciona, pero la Sesión 3 debe
  actualizarla y decidir si el bot ofrece varios—.
- **Pruebas:** `pruebas/varios-brazaletes.js` (servidor, tienda, enlace y pago) y la sección 4c de
  `pruebas/checkout.js` (tres brazaletes de punta a punta).

## Kit arriba y paso al pago en la página Marvel — rama `claude/marvel-kit-y-pago`, en vista previa: NO desplegado

Pedido del propietario (2026-11-22), tras ver la maqueta. Sale de Clarity sobre `campana-marvel.html`
(291 visitas en 3 días, 80 % desde el navegador de Instagram o Facebook): el 37 % se iba después de
los destacados y solo el 42 % llegaba al combo; ~150 toques en «Agregar» contra 2 en «Comprar»; la
ficha se abría y se cerraba sin usar «Agregar a mi pulsera».

- **Kit en el primer pantallazo (`#cp-kit`, solo campañas con brazalete): «escalera de regalos».**
  El propietario vio variantes y escogió esta (2026-11-22) porque la promo de 6 piezas quedaba por
  fuera. Seis casillas que se llenan con lo que ella agrega: tres charms, el brazalete (GRATIS),
  otro charm y un sexto charm (GRATIS). El mensaje dice cuánto falta para el siguiente regalo con
  los números del carrito (`render()` se los pasa a `pintarKitCampana()`): con 3 charms «elige la
  talla de tu brazalete: te sale GRATIS»; con 4 piezas «agrega 2 más: pagas 1 y la otra es GRATIS»;
  con 5, «agrega 1 más y también te sale GRATIS»; con 6, total y ahorro. El botón es «Elegir por
  mí» (pide la talla y completa hasta 3 charms con los primeros disponibles de `data-charms`),
  «Elegir talla e ir a pagar» (ya tiene 3 charms) o «Ir a pagar». La casilla del brazalete solo
  dice GRATIS si es de verdad la pieza de menor valor. El HTML llega con la escalera vacía y **sin
  precios escritos** (`kit_de_campana()` en `gen_colecciones.py`). El párrafo del encabezado se
  esconde en estas páginas (`.cp-hero--kit`). **Cambia una decisión del 20-nov:** ya no caben los
  5 destacados en el primer pantallazo del celular; caben el kit y 3 o 4 (2 a 360 px).
- **Barra fija (toda la tienda):** con piezas dice «Tienes N piezas…», el total con «Ver pedido»
  como enlace y el botón grande «Ir a pagar →» (antes «N piezas», «Ver detalle» y «Comprar»). Solo
  CSS y texto: `.dock-info` pasa a `display:contents`. Vacía, queda como estaba.
- **Carrito (toda la tienda):** sobre el total, «Te ahorras $X · N pieza(s) gratis» (`#tot-ahorro`).
  Cuenta solo la promo, no el descuento de temporada.
- **Ficha emergente (toda la tienda):** «Agregar a mi pulsera» sube bajo el precio, en color de
  compra. En celular quedaba a ~1.200 px, fuera de la pantalla.
- `#tot-ahorro` y el cambio de sitio del botón de la ficha los hace `retoquesDePago()` en tienda.js,
  una vez, para no regenerar las ~190 páginas que copian el andamiaje de la portada. Si algún día se
  regenera todo, se pueden pasar al HTML de index.html y quitar de ahí.
- **Escalera general en la portada y en el carrito (2026-11-22, pedido del propietario tras ver la
  de Marvel):** en `index.html`, `#promo-esc` reemplaza el párrafo de «Promoción activa»; en el
  carrito (toda la tienda), las seis casillas reemplazan las barritas de `#hoja-dto`. Sin brazalete
  fijo: las piezas que la promo regala de verdad (`gratisLista`) van en la cuarta y la sexta
  casilla (`escCasillas()` en tienda.js). Las páginas de producto y kits.html conservan la caja de
  texto de la promo.
- **Escalera compacta en producto, colecciones e «Inicial y signo» (2026-11-22, rama
  `claude/pestanas-y-producto`, en vista previa: NO desplegado):** en la página de una pieza la
  caja de texto de la promo pasa a ser la escalera con ESTA pieza a medio tono
  (`pintarEscaleraProducto()`, se arma en el navegador: las páginas de producto no se
  regeneraron). En las tres colecciones y en campana-inicial-signo.html va la compacta sin pieza
  (`ESC_COMPACTA` en gen_colecciones.py + `pintarEscalerasSimples()`). Kits y checkout, sin
  escalera a propósito.
- **Fotos rotas en las escaleras (corregido en la misma rama):** se pintaban antes de que llegara
  catalogo.json y no se repintaban; en producción se veía en campana-marvel.html al llegar con
  charms de otra colección en el carrito. Las firmas de repintado ahora incluyen `!!CAT`.
- **Regalo y WhatsApp como pestañas (misma rama):** en celular (<760 px) son dos pestañas de 30 px
  pegadas al borde derecho, sobre la barra, regalo encima de WhatsApp; ya no tapan los «Agregar».
  En computador siguen redondos. Resuelve el pendiente del ícono de WhatsApp.
- En la barra, el aviso de «una más» pasó a «N piezas · ¡1 más GRATIS!»: con «Tienes» delante se
  cortaba a 375 px.

## Black Friday 2026 — precios y oferta — desplegado el 2026-11-21 (PR #59)

Pedido del propietario (2026-11-20). **Toca el cobro**: no se despliega sin su «deploy», y antes de
desplegar hay que avisar al tablero y a la Sesión 5 con la hora (hay anuncios con cifras en pesos).

- **Precio de lista +$10.000 en todas las referencias** (`DATA` en tienda.js y `precio` en stock.json).
- **`OFERTA` en tienda.js es el único sitio de la oferta**: `{nombre, hasta:"2026-11-30", charms:20,
  brazaletes:10}`. Mientras está vigente se cobra lista − % y la lista se ve tachada con su etiqueta
  (`precioHTML()` en tienda.js, `precio_html()` en herramientas/precios_tarjetas.py). Solo tachado y
  porcentaje: **ni «antes» ni «precio anterior»** en ningún texto (decisión del propietario, por la SIC).
- **Al vencer (30-nov 23:59, hora Colombia) vuelve sola al precio de lista**, en la página y en el
  servidor, sin desplegar: `catalogo.json` trae `precios` (con descuento) y `lista`, y `_precios.js`
  elige por fecha (`ofertaVigente()`, con 30 min de gracia solo en el servidor). El HTML ya generado
  sigue diciendo el precio rebajado en lo que no pinta tienda.js (totales de los kits, cuota de Addi
  de la ficha, datos estructurados): **el 1-dic conviene regenerar y desplegar** — poner `OFERTA=null`
  (o la fecha nueva), y correr la cadena de abajo. La barra de arriba vuelve sola al aviso de siempre.
- **Cadena al tocar un precio o la oferta:** `extraer_catalogo.py` → `precios_tarjetas.py` (nuevo:
  escribe el precio de las tarjetas y niveles de index.html) → `gen_colecciones.py --escribir` →
  `gen_productos.py --escribir`.
- **Contraentrega: envío gratis desde 2 piezas** (`CONTRA_GRATIS_DESDE` en tienda.js →
  `reglas.contraentregaGratisDesde`). Con 1 pieza siguen los $20.000. Servidor, carrito, checkout,
  fichas, preguntas frecuentes, envíos y boletín.
- **La promo de piezas no cambia** (4 → 1 gratis, 6 → 2) y se aplica sobre el precio final.
- **Quién más lee precios:** el feed de Meta manda `price` = lista y `sale_price` = oferta;
  `disponibilidad` devuelve `precio` (lo que se cobra hoy, ya no sale de stock.json) y `precio_lista`
  (solo con oferta vigente); las fichas llevan `priceValidUntil`; el PDF se arma con el precio del día.
- `gen_paginas.py` no conoce la línea de Clarity de las páginas legales: al regenerar hay que
  reponerla a mano (se repuso en envíos y preguntas frecuentes; las otras tres no se tocaron).

## Black Friday 2026 — pago y página «Inicial y signo» — desplegado el 2026-11-21 (PR #60)

Del estudio de conversión (2026-11-20). Va montado sobre el PR A: se despliega después de él.

- **Checkout:** los medios de pago van todos a la vista (Wompi, contraentrega, Addi), sin «Cambiar»
  (`#pago-elegido` sigue en el HTML, oculto: de ahí leen las pruebas). Sistecrédito no se muestra
  mientras `SISTE_PAUSADO`. La caja de la promo ya no dice «agrega N piezas»: solo aparece para
  celebrar una pieza gratis ya ganada (el aviso de sumar se queda en el carrito). Plazo de entrega
  a la vista (`#env-plazo`, mismas cifras de la ficha). El celular acepta +57 / 57 delante.
  «Intentar de nuevo» encuentra el formulario lleno (sale de `zephora.pedido`, sessionStorage).
- **Medición:** `InitiateCheckout` una vez por carrito y sesión (`zephora.ic` en sessionStorage), no
  en cada carga del checkout: **el conteo baja frente a antes sin que baje la intención**; no
  comparar semanas de un lado y otro del despliegue. `AddToCart` lleva el parámetro propio
  `origen` (grilla, pagina-pieza, vitrina, ficha-emergente, barra, kit).
- **Aviso «✓ Agregado · Ir a pagar»** al agregar una pieza o elegir talla (`avisoAgregado()` en
  tienda.js); el botón va al pago por `comprar()`.
- **`campana-inicial-signo.html`** (campanas.json, `tipo: inicial-signo`): tarjeta de iniciales, 12
  signos y todos los brazaletes. La portada con `?cat=Letras` o `?cat=Zodiaco` **y** `fbclid` pasa
  a esa página (`portada_cat`; el script vive en index.html entre las marcas `redir-campana` y lo
  escribe `gen_colecciones.py`). Sin fbclid, la portada filtra como siempre.

## Campañas y conversión — desplegado el 2026-11-20 (PR #56)

Salió de los clics de Clarity y de la pauta de Marvel. Lo que cambia para quien toque la tienda:

- **Páginas de campaña** (`campana-<id>.html`, `noindex`): una por tema que se pauta. Se declaran
  en `assets/campanas.json` y las genera `gen_colecciones.py`; una campaña nueva es una entrada
  ahí más correr el generador. Hoy existe `campana-marvel.html`, con las 5 piezas del anuncio
  primero (Spider-Man Pavé en lugar de Spider-Man, confirmado por el propietario). Solo el tema:
  sin menú, y el logo lleva a la portada.
- **El anuncio no se rehace.** `coleccion-marvel.html` trae un script, el primero del `<head>`,
  que pasa a la campaña a quien llega con `utm_content` igual a un id de `anuncios` en
  `campanas.json` (hoy `120255300240020022`). Las demás visitas ven la colección de siempre.
  Con `desde_meta` pasa también todo el que llega con `fbclid` (cualquier clic desde Facebook o
  Instagram): el anuncio BF 4 no lleva utm, así que la regla del `utm_content` sola no se le
  activaba. Alcanza también a BF 5 y a publicaciones normales; decisión del propietario.
- **Kits en modo campaña** (`pagina.campana` y `relacionadas` en `assets/kits.json`): Avengers,
  Azul Mar y Amuletos.
- **Ícono flotante de WhatsApp** solo en esas cuatro páginas (`.cp-wa-float`, el glifo original,
  abajo a la derecha; el regalo va a la izquierda). **Desde el PR #58 está en toda la tienda**
  (pedido del propietario): en las demás páginas lo pone `tienda.js`, con evento `Contact`; en la
  ficha de una pieza el regalo queda encima de él. No va en checkout, gracias ni páginas legales,
  que no cargan `tienda.js`.
- **La suscripción ya no se abre sola**: solo con el ícono del regalo. La casilla va premarcada
  por decisión del propietario, avisado de la Ley 1581.
- **Barra de abajo vacía**: «Elige tu primera pieza» lleva a las piezas. Los escalones del combo
  ahora hacen algo (`data-elegir-base`, `data-ir`) y una destacada agotada sale del primer
  pantallazo (`data-agotadas-a`).
- Prueba nueva: `pruebas/campanas.js`, también a 1366 y 800 px. Todo va para computador y celular.
- **Pendiente:** fotos propias para la cabecera de los kits (hay tres propuestas; el propietario
  no ha elegido). Y `gen_productos.py` se detiene en `main` porque exige el id `aviso-corto`,
  que `tienda.js` crea al vuelo: el arreglo (una línea en `IDS_DINAMICOS`) va en el PR #51. La
  tienda en vivo no se afecta; solo no se pueden regenerar fichas desde `main` hasta entonces.

## Microsoft Clarity en toda la tienda — desplegado el 2026-11-19 (PR #55)

Grabaciones de sesión y mapas de calor (pedido del propietario: «me gustaria que usaramos el
clarity»). Proyecto «Zephora Charms», código `zg8e6n5pyk`, en la cuenta de Clarity que ya usa
Bendito Hogar.

- **`assets/clarity.js`**, aparte del píxel de Meta, la CAPI y el cobro: pide la etiqueta
  después del `load` y con el navegador libre. Las 177 páginas lo cargan con `defer` en el
  `<head>`, y también los generadores `gen_productos.py` y `gen_colecciones.py`.
- **Datos personales enmascarados** (`data-clarity-mask="true"`): datos de envío del checkout
  (`#panel-datos`), todo el `<main>` de gracias, formulario de reseñas y de suscripción.
  Clarity oculta solo lo tecleado, no el texto que pinta la página; por eso va el bloque entero.
  **Una página o un formulario nuevo con datos personales tiene que llevar la máscara**:
  `pruebas/clarity.js` lo exige para todo `<form>`.
- Políticas de privacidad y de cookies (`_clck`, `_clsk`) actualizadas.
- **Al desplegar, la etiqueta `clarity.ms/tag/zg8e6n5pyk` respondía 204 vacío** (no graba, no
  rompe). Si sigue así, revisar en el panel de Clarity que el proyecto esté activo y con el
  dominio zephoracharms.com.

## Catálogo PDF del bot generado desde la tienda — desplegado el 2026-11-19 (PR #54)

El PDF que manda el bot de WhatsApp (`assets/catalogo-zephora-charms.pdf`, misma ruta: n8n no
cambió) era un diseño de Canva del 27-sep sin anillos ni piezas de noviembre, y la prueba seguía
en verde porque solo miraba los precios de lo que sí traía. El propietario eligió «que se genere solo».

- **Se genera en cada despliegue:** `netlify.toml` → `command = "node herramientas/catalogo-pdf.mjs"`,
  el primer y único paso de build del sitio (~4 s). Sale de las tarjetas de `index.html` (orden,
  nombre, descripción, sello, foto) y de `assets/catalogo.json` (precio del cobro). Promo: el texto
  de la portada; «Próximamente»: el `PRONTO` de `tienda.js` si existe. Existencias no: cada
  página dice «Consulta disponibilidad por WhatsApp».
- **Si el generador falla, falla el build** y la tienda se queda en el despliegue anterior. El
  PDF y su JSON **no van en git** (`.gitignore`); se retiró `herramientas/catalogo_pdf.py`.
- **Para cambiar el diseño** se edita `herramientas/catalogo-pdf.mjs` (fuentes OFL en
  `herramientas/fuentes/`). `pdfkit` y `sharp` están en `package.json` con versión fija.
- **`pruebas/catalogo-pdf.js`** corre el generador y exige las 166 piezas, precios del cobro,
  promo de la portada, menos de 5 MB y el comando de build.
- Al 2026-11-19: 17 páginas, 131 tarjetas, 166 piezas, 1,64 MB.

## Filtros en `disponibilidad` para bajar el costo del bot — desplegado el 2026-11-19 (PR #53)

El asesor de WhatsApp (n8n `74TjEtDnn940jh9k`) recibía siempre el catálogo entero (~50.000
caracteres, ~26.000 tokens) y el agente lo arrastra en cada vuelta del mismo mensaje: se
midieron 15 ejecuciones reales a $0,20 por mensaje de media y hasta $0,64.

- **Dos filtros, opcionales:** `?grupo=Marvel` (sin tildes ni mayúsculas: `Simbolos` =
  Símbolos; los brazaletes son `grupo=Brazaletes`) e `?ids=letra-m,stitch`. Se suman.
- **Sin filtro, o con filtros vacíos, la respuesta es la de antes byte a byte.** Con filtro se
  añaden `total`, `devueltas`, `filtro` y `recortado`; tope de 40, y lo pedido por `ids`
  entra siempre antes que el grupo. Sin resultados: 200 con listas vacías.
- **No hay `q` ni `tipo`, a propósito** (decisión del propietario): «libélula» no casa con
  «Luciérnaga Evangeline» y un buscador literal haría que el bot la diera por agotada. Y
  **`foto` se queda**: quitarla forzaba una vuelta más del agente, 48 % más caro.
- **En vivo, medido:** sin filtro 49.910 · Marvel 5.064 · Símbolos 12.387 · brazaletes 8.007 ·
  `letra-m` 689 caracteres.
- **Falta, fuera del sitio:** que la sesión de PROYECTOAUTOMA1 escriba la descripción del nodo
  `disponibilidad` en n8n (solo `grupo` e `ids`, y que sin filtro devuelve todo) y vuelva a
  medir. Hasta entonces el bot sigue pidiendo el catálogo entero, como antes.

## Datos de envío para la guía de Skydropx — función `pedido-envio` (desplegada el 2026-11-16, PR #52)

> **2026-11-30 (NO desplegado, va con el envío por zonas):** el destinatario lleva también
> el correo de la clienta, en minúsculas (`destinatario.correo`), para la orden precargada de
> Skydropx. Pedido del propietario. El documento, la dedicatoria y los datos del pago siguen sin ir.

Etapa 2 de los avisos, aprobada por el propietario el 2026-11-15 y desplegada con
su «deploy» el 2026-11-16 (diseño en la
rama `claude/avisos-whatsapp-diseno`, § 7). **Mientras `PEDIDO_ENVIO_KEY` no
exista en Netlify, responde 401 a todo.** El flujo de n8n es de la Sesión 3; la tienda solo la toca la
Sesión 2.

- **Qué es:** `netlify/functions/pedido-envio.mjs`. n8n recibe la referencia por
  el aviso de venta de la hoja y aquí pide lo que la guía necesita: nombre y
  celular, dirección con su **código DANE**, el paquete habitual, las piezas
  (nombre y cantidad) y las reglas del propietario ya resueltas. Con
  `anotar` guarda en el pedido la orden y la guía de Skydropx
  (`pedido.skydropx`). No toca el cobro, el inventario ni el estado del pedido.
- **Qué NO entrega, a propósito:** correo, documento, dedicatoria, permiso de
  publicidad, precios ni nada del pago. Un pedido por llamada y por referencia
  exacta: no hay búsqueda ni listado. Solo pedidos en firme (`pagado` de pago
  en línea, o `confirmado` de contraentrega); lo demás responde 409 sin datos.
- **Clave:** cabecera `x-zephora-automation-key` = `PEDIDO_ENVIO_KEY`, propia
  de esta función, de 32 caracteres o más, comparada en tiempo constante. Sin
  la variable en Netlify la función responde 401 a todo.
- **Reglas que pone el repo** (`REGLAS` en la función; cambiarlas ahí, con su
  prueba): declarado $46.000 en pagados; tope de $25.000 por guía; cambio de
  transportadora desde $5.000 de ahorro; Inter Rapidísimo en pagados y
  Coordinadora en contraentrega; Protección Plus solo en contraentrega; en
  contraentrega `recaudo_maximo` = el total que la clienta vio en el checkout.
- **`compra_automatica.permitida`** dice si n8n puede comprar la guía sin que
  nadie la mire. Es `false` siempre en contraentrega (se hace a mano: el
  recaudo real solo se ve al crear la guía), sin código DANE («Otro municipio»
  escrito a mano), con indicaciones de más de 70 caracteres (Skydropx las
  recorta) o si el pedido ya tiene guía.
- **Código DANE:** `assets/codigos-dane.json`, una entrada por cada ciudad de
  `assets/colombia.json`. Lo arma `herramientas/codigos_dane.mjs` desde el
  listado DIVIPOLA del DANE. **Si se agrega una ciudad a `colombia.json`, hay
  que regenerarlo**; `pruebas/pedido-envio.js` se pone roja si falta alguna.
  Skydropx acepta el DANE del municipio y rechaza los códigos postales de 4-72
  (cotizaciones de la Sesión 3, 15-nov).
- **Para ponerla a andar:** crear `PEDIDO_ENVIO_KEY` en Netlify (contexto
  Production) y la misma clave como credencial «Header Auth» en n8n; desplegar;
  probar con una referencia real pagada. Los pasos de la prueba de punta a
  punta están en el PR.
- **Funciones en el despliegue: 38 → 40** (`_dane` y `pedido-envio`).

## Correo de novedades de noviembre a las suscriptoras — función `boletin` (enviado el 2026-11-15)

Pedido del propietario (2026-11-01): contar los anillos, las charms nuevas, los
brazaletes nuevos y lo que volvió. Eligió una función en el sitio (no Broadcasts de
Resend, para no tener dos listas de bajas), remitente `novedades@`, prueba a
`zephoracharms@gmail.com` y los $15.000 solo a quien no los usó.
**No se manda a la lista hasta que el propietario diga «enviar».** Cómo se usa:
README § «Correos de novedades a las suscriptoras». Falta crear `BOLETIN_KEY`
en Netlify si no está.

*2026-11-12:* la campaña `novedades-2026-11-01` (se dejó la clave) trae ahora
también los 7 charms del 6-nov. La Pulsera Barril Pandora **no** va en el correo:
nombra a la marca, el mismo riesgo por el que `assets/ads/` deja fuera la
variante con Pandora.

## PR abiertos al 2026-11-12 — revisión y lo que decidió el propietario

Cada rama se fusionó de prueba sobre `main` (`636b791`) y se corrió
`./pruebas/correr.sh` completo. En ninguna el resultado inicia otro píxel:
172 páginas con un solo `fbq('init','2005297310144764')`. `paginas.js` ahora
lo exige (antes pedía dos y estaba en rojo en `main`).

**Decisión del propietario (2026-11-12): aplicar la tabla.** #36, #38, #40 y
#41 (rebasado) entran juntos en un solo despliegue, a través de la rama
`claude/exciting-feynman-xb99sd`; #33 y #17 se cierran con su razón.

| PR | Rama | Sale de | Pruebas | Recomendación |
|---|---|---|---|---|
| #36 | `motivo-reposicion` | `caccc2a` (30-oct) | verde | Fusionar: limpio, chico, con prueba |
| #38 | `carga-fotos-videos` | `768572a` (31-oct) | verde | Fusionar: limpio; el generador reproduce los kits idénticos |
| #40 | `prompt-asesora-anillos` | `f8c05c7` (1-nov) | 5 rojas en `prompt-bot`, **que eran de la prueba** | Fusionar: la copia es idéntica al prompt en vivo (`06924ea1`). *Corrección posterior:* el prompt estaba bien. Desde `06924ea1` el bot tiene `avisar_equipo` conectado en n8n («ya le avisé» solo si la herramienta respondió), la etiqueta `[VERIFICAR DESCUENTO]` se cambió por esa herramienta y los $15.000 son el descuento de suscriptora. Se corrigió `pruebas/prompt-bot.js` sin aflojarla: una mutación de cada caso la vuelve a poner en rojo |
| #41 | `boletin-novedades-nov` | `f8c05c7` (1-nov) | verde | Rebasar y fusionar: choca solo en ESTADO.md. El texto es del 1-nov y no incluye las piezas del 6-nov. Hace falta `BOLETIN_KEY` en Netlify; no se envía sin «enviar». Suma 2 funciones (35 → 37) |
| #33 | `portada-estilo` | `35eed4a` (28-oct) | verde | Cerrar: la portada limpia del 2-nov (#42), «como Pandora», la reemplazó. Pisa `.talla-sec`, que ahora es ventana. Choca en ESTADO.md |
| #17 | `bot-propio` | `0871739` (2-oct) | verde (no tiene pruebas propias) | Cerrar o rehacer: `conocimiento_bot.py` se cae con `KeyError: 'lleva'`, porque la promo pasó a `tramos` y escribe la promo cíclica, que ya no existe |

## Catálogo de Meta conectado al píxel nuevo — desplegado el 2026-11-12 (PR #47)

`/feeds/meta-catalogo.csv` (función `catalogo-meta.mjs`): ids de
`catalogo.json` = los del píxel, precio de `calcular()`, disponibilidad =
conteo − apartado (503 si Blobs falla). Catálogo `1450803473847516`, feed
`1920555588925923` cada hora, píxel `2005297310144764` conectado.
**Pendiente del dueño:** aceptar los términos de públicos personalizados de
`1683479286750530` (bloquea el público «IC + AddToCart sin compra, 180 d») y
crear `Lead` (solo suscripciones) como conversión en Events Manager. Detalle
en [`automatizaciones/meta-ads/CATALOGO.md`](automatizaciones/meta-ads/CATALOGO.md).
Pieza nueva → aparece sola en el feed; no hay que tocar Meta.

## Meta rehecho desde el perfil del dueño: píxel nuevo `2005297310144764` — en `main` desde el 2026-11-10 (PR #45)

Todo lo de Meta (página, cuenta `1583713932705268`, portafolio
`1499356148452488` y los píxeles `2130673404542988` y `1029982529813994`)
colgaba de un perfil de Facebook con nombre de marca, «Zephora Charms». Meta
pidió verificarlo, rechazó la cédula y soporte no pudo ayudar. Se rehízo
desde el perfil personal del dueño: portafolio `1157598043799973`, página
`1434133013118298` (con @zephora_charms conectado), cuenta «Zephora -
Principal» `1683479286750530` y píxel «Zephora web» `2005297310144764`.

- Las 174 páginas inician **solo** el píxel nuevo (antes, dos). Los
  generadores exigen 1 `fbq('init')`. *Corrección del 2026-11-12:* `paginas`
  **no** pasaba — seguía exigiendo dos `init` y quedó en rojo en `main`. Ahora
  exige uno y que sea `2005297310144764`, así que una rama vieja que traiga de
  vuelta un píxel viejo la pone en rojo.
- `_meta.js` usa el nuevo por defecto.
- **Al desplegar, en el mismo momento:** en Netlify, `META_PIXEL_ID=2005297310144764`
  y `META_CAPI_TOKEN` con el token generado en el dataset nuevo. Si se
  despliega sin cambiar las variables, la CAPI sigue mandando al píxel viejo.
- ~~Pendiente en n8n: el flujo «Purchase a Meta (CAPI)» llama a
  `/2130673404542988/events`.~~ *Resuelto (comprobado el 2026-11-12):* ese
  flujo (`h5U0fGHrW4hekjtp`) está **archivado**. Lo reemplaza «Zephora ·
  Registrar venta manual» (`VQAVkcNCZqVdP566`, sin publicar), que no habla con
  Meta directamente: llama a `registrar-venta`, y el `Purchase` sale de
  `_meta.js` con el píxel de `META_PIXEL_ID`. Ningún ID de píxel está fijo en
  n8n. Ojo: sus desplegables de piezas son de octubre (no traen anillos ni lo
  del 6-nov); hay que regenerarlos antes de publicarlo.
- Los anuncios viejos quedaron pausados. Los ID de su prueba social están en
  `anuncios-zephora/prueba-social-anuncios-2026-11-10.md` (fuera del repo).
  Solo sirven si se recupera la página vieja.

## Filtro «Religiosos» en el catálogo — en `main` desde el 2026-11-02 (PR #43)

Pedido del propietario del 2-nov: una sección de solo religiosos, aparte de
Símbolos. Botón «Religiosos» después de «Símbolos» con Virgen María, Virgen de
Fátima, Virgen Aparecida, Manos Orando con Cruz y Ángel Guardián. Es un tema
(`data-tema="Religiosos"` en la tarjeta), NO una categoría: `data-g` sigue en
Símbolos porque de ahí leen el checkout, disponibilidad.mjs, la colección
Símbolos y la hoja de la asesora. Funciona también `index.html?cat=Religiosos`.
Pieza religiosa nueva → ponerle `data-tema="Religiosos"` a su tarjeta.

## Portada limpia: círculos de categoría, sin pasos, menú lateral — en `main` desde el 2026-11-02 (PR #42)

Pedido del propietario del 2-nov («limpiar la vista del cliente, como Pandora»).

- **Guía de tallas fuera de la vista**: la sección `#talla` sigue en el HTML
  (los generadores la copian a cada página), pero `tienda.css` la esconde y
  `tienda.js` la abre como ventana con cualquier enlace a `#talla`
  («¿Qué talla es la mía?», «Tallas», `index.html#talla` de las preguntas
  frecuentes). Vale igual en fichas, kits y colecciones, sin regenerarlas.
- **Círculos de categoría** (`.cats`) debajo del recuadro de Addi y encima de los brazaletes (el propietario los movió ahí el mismo día): Charms, Brazaletes,
  Anillos, Kits, Marvel, Disney, Pixar, Letras, Zodiaco, Símbolos, Muranos.
  Los de charms llevan `data-cat` (filtran con `verCategoria`). Kits usa
  `assets/cats/kits.webp` (recorte de la foto de Azul Mar, sin el texto).
- **Orden**: brazaletes → charms → anillos. Sin «Paso uno / Paso dos».
- **«Los charms favoritos» ya no es un bloque**: el catálogo está abierto (sin
  «Ver el catálogo completo» ni «Ver todos») y arranca en el filtro
  **Favoritos**, al lado de «Personajes», con descripción nueva. `#rail-top`
  sigue en el HTML, oculto y DESPUÉS del catálogo (así `.pc[data-id]` halla
  primero la tarjeta visible): define los favoritos, `ordenarPorVentas` lo
  rehace con el inventario y lo leen extraer_catalogo.py y el píxel. Con ese
  filtro las piezas salen en el orden de los favoritos; escribir en el
  buscador pasa solo a «Todos».
- **Menú ☰**: panel lateral blanco a la derecha (84% del ancho, tope 380 px),
  con la página desenfocada detrás; la X y el velo los crea `tienda.js`, así
  que también sale en las páginas ya generadas.
- **Arreglo de paso**: la tira «Te puede interesar» alterna entre las
  categorías del carrito (antes, seis de la primera por orden de página) y
  actualiza «parecidos a …» aunque no cambien las piezas.
- Pruebas: regresion, stock, dudas, precios y suscripcion en verde. En
  `paginas` queda un 404 de `media/bloque-diario-v1.mp4` en
  coleccion-mas-vendidos que solo pasa en el servidor local (el video vive en
  Blobs; sin la guía de tallas el bloque queda más arriba y empieza a cargar).

## Piezas nuevas del 6-nov y videos que faltaban — en `main` desde el 2026-11-06 (PR #44)

Conteo del 5/6-nov del propietario y zips «Faltantes video y foto», «2» e
IMG_2476. Precios suyos: los 7 charms nuevos **$92.000**, Barril Pandora
**$82.000**.

- **Charms nuevos** (Plata 925, foto 600/1200 de `fotos-nuevas`, video
  vertical en Blobs, página propia): Corazón Liso Plateado (3) y Corazón Liso
  Rojo (2) —pasadores—, Estetoscopio con Corazón (2) y Paleta de Pintor (1) en
  Profesiones, Corazón Mom Rosa (2), Pesa Rosa con Corazón (2) y Avión, Globo y
  Maleta (4) en Símbolos.
- **Pulsera Barril Pandora** (tallas 20: 2, 21: 2), tarjeta «Baño de plata»
  como las demás de $82.000. Foto de catálogo de la marca (permiso de Pandora),
  recentrada al 90 %; el video es de la pieza real.
- **Videos de piezas que ya existían**: WALL·E, Tortuga Marina, Angel, Piscis,
  Acuario, Cáncer, Avión Globo y Pasaporte y Torre Eiffel. Clips en
  `originales/Videos pagina web/N6_<id>.MOV`.
- Siguen sin video: Clip Orquídeas Moradas y Clip Mariposas de Colores.
- Pulsera Copo de Nieve: defectuosa, sacada de la venta en vivo (3 «dañada»
  el 6-nov); sigue en el catálogo como agotada.
- stock.json: solo entradas nuevas; «generado» no se toca.

## Piezas nuevas de noviembre y anillos con talla — en `main` desde el 2026-11-01 (PR #39)

Zip «Charms nuevos» (1-nov), «Anillos y faltantes» y el inventario
`Inventario_Zephora_Nuevo_v3.csv` del propietario. Precios suyos: Avengers
$95.000, demás charms nuevos $94.000, brazaletes $82.000, anillos $115.000;
los precios de las piezas que ya existían NO cambian.

- **8 charms y 3 brazaletes nuevos** con foto 600/1200, video vertical en Blobs
  y página propia. Mano Rock: foto que pasó el propietario (la del video era
  borrosa). Black Panther: foto de origen pequeña, aceptable.
- **Anillos**: cada talla es una pieza de DATA (`anillo-<modelo>-t<talla>`),
  así carrito, cobro y reserva no cambian. El modelo (`ANI` en tienda.js) tiene
  tarjeta en el carrusel `#anillos` de la portada, página `producto-anillo-*`
  (gen_productos con un catálogo prestado), guía de talla `#guia-talla`
  (contorno en cm; tabla de numeración 5–8, el propietario la dejó así) y
  «talla fija, no ajustable». Galería: foto + video del plato; los videos en la
  mano y de regalo van en los bloques de abajo. Vitrina «Relacionados» = otros
  anillos + Marvel y las de más unidades; venta cruzada con charms, nunca con
  brazalete. Doble Corazón: foto sin el grabado «PANDORA» (pedido del
  propietario; «S925 ALE» se dejó).
- **stock.json**: entradas nuevas y las unidades que llegaron de piezas que ya
  existían (Minnie, Wall-E, Avión, Torre Eiffel, signos, Candado Rosa y
  Corazón Rosado con cadena) SUMADAS al conteo, sin tocar `generado`: lo vendido
  desde el 22-sep se sigue restando (cambiar `generado` lo reiniciaría).

## Una página por kit, manilla en la colección, agotados a la vista y X visible — desplegado el 2026-10-31 (PR #37)

Pedidos del propietario del 30 y 31-oct para que los anuncios aterricen en una
página hecha para vender.

- **`kit-<id>.html`** (8 páginas, `gen_colecciones.py`, `generar_paginas_kit`):
  arriba la foto del anuncio (`assets/kits/*.webp`), precio de la colección
  completa —de `escalera()`/`calcular()`, nunca a mano— y «Lo quiero completo»
  (pone los charms y pide la talla); debajo la tarjeta del kit; al final
  «Colecciones populares» (`pagina.popular` en `kits.json`).
- **`kits.json`**: entran Colección Azul Mar ($340.000, lista $504.000),
  Colección Amuletos ($356.000, lista $516.000; brazalete Clásica Cierre
  Barril) y Colección Avengers ($380.000), con las piezas de los anuncios.
- **Manilla en la vitrina** de cada kit, primera, con su ficha (foto y video)
  y «Elegir talla»; pestaña Brazaletes habilitada en los kits.
- **Agotados a la vista** («para causar urgencia»): en la vitrina salen al
  final de cada colección con «Agotado» y «Avísame» (WhatsApp); 2 o menos
  unidades → «Quedan N» / «Última unidad». No se pueden agregar.
- **Arreglo**: `marcarKits` buscaba `data-piezas` y los pasos traen
  `data-kit-piezas`: un paso con pieza agotada nunca se marcaba. Ahora sí, y el
  botón grande pone las disponibles y dice cuál falta (hoy Deadpool).
- **X de la ventana de suscripción** siempre visible: círculo blanco de 44 px,
  `position:sticky` arriba (la tapaba la foto del cupón en el celular).
- Texto de la asistente (copia del repo): los 8 kits y sus páginas. Falta
  publicarlo en n8n (la copia del repo sigue atrasada frente a la publicada).

## Revisión automática de vuelta en verde — desplegado el 2026-10-30 (PR #35)

- Desde el 2026-10-28 `ubuntu-latest` en GitHub Actions es 26.04 y Playwright
  1.56.1 no instala ahí las dependencias de Chromium: `pruebas` fallaba en el
  paso «Navegador» y main quedó en rojo. Se fijó `runs-on: ubuntu-24.04` en
  `.github/workflows/pruebas.yml`. Para empujar cambios a `.github/workflows`
  el token de `gh` necesita el permiso `workflow` (se agregó el 2026-10-30).
- Al subir Playwright a una versión que soporte 26.04 se puede volver a
  `ubuntu-latest`.
- **Bot de WhatsApp:** el 2026-10-29 se publicó en n8n la versión
  `b97caca8-5c8a-4224-bd72-c713bf386ef1` («Promo paga 4 lleva 2 y descuento de
  suscriptora $15.000»), hecha sobre el texto publicado (`373bf32d`), no sobre
  `automatizaciones/n8n/prompt-asesora.md`, que está atrasada frente a n8n.
  Lo que no hay que confundir: la asistente ya no escribe etiquetas entre
  corchetes, avisa al equipo con `avisar_equipo`.

## Promo «paga 4, lleva 2» y $15.000 de descuento de suscriptora — desplegado el 2026-10-29 (PR #34)

Decisión del propietario con el análisis de ventas reales (42 ventas desde
agosto; desde el 4-oct, 10 de 21 pedidos quedaron justo en 4 piezas y ninguno
llegó a 7; 30 suscritas y solo 2 usaron la letra de regalo).

- **Promoción:** `PROMO={tramos:[[4,1],[6,2]]}` en `tienda.js` → `catalogo.json`
  (`extraer_catalogo.py`). «Paga 3, lleva 1 gratis · paga 4, lleva 2 gratis»:
  con 4 piezas la de menor valor, con 6 las dos de menor valor, tope 2. Textos
  en portada, fichas, colecciones, kits, carrito, checkout, preguntas,
  términos, bot y guías (CLAUDE.md, skill de meta-ads). Ningún anuncio activo
  nombraba el tramo de 7 (revisado: 5 anuncios activos).
- **Suscripción:** $15.000 de descuento en la primera compra de **2 piezas o
  más** (charms y brazaletes cuentan igual), en vez del charm de la inicial.
  `crear-pago` lo resta después de la promo y antes de todo lo que mira el
  total (Wompi, Addi, Sistecrédito); queda en `cuentas.descuentoSuscripcion`
  y el pedido sigue marcado `regalo: 'suscriptor'`. Se gasta como se gastaba el
  regalo —contraentrega al crear, en línea al aprobarse (`_cierre`)— en el
  mismo campo `regaloUsado`, así que es una vez por correo y quien ya usó la
  letra no lo recibe además. Constantes en `_suscriptores.mjs`
  (`DESCUENTO_SUSCRIPTORA`, `MIN_PIEZAS_DESCUENTO`).
- **`descuento-suscripcion`** (nuevo, GET `?correo=`): el checkout lo pregunta
  al escribir el correo y muestra «Descuento de suscriptora −$15.000» y el total
  antes de pagar. Responde solo 15000/0; 30 consultas por IP y hora. Si la
  consulta falla, el servidor igual aplica el descuento y el checkout lo acepta
  (compara los totales sin el descuento).
- **Ventana del botón del regalo:** cupón en HTML (no imagen con texto
  quemado) con foto real recortada de la tienda (`assets/susc-pulsera.webp`),
  «$15.000» en la serif de la marca, entrada suave con `@starting-style` y sin
  movimiento con `prefers-reduced-motion`.
- **Fuera:** el selector de la letra del checkout y la instrucción de
  registrar la letra como venta manual «regalo» en la hoja de despacho.
- Suite completa en verde: **1.364 comprobaciones**.

## Bot de WhatsApp apagado del 26 al 28-oct — vuelto a publicar el 2026-10-28

El workflow `74TjEtDnn940jh9k` quedó **despublicado** después de la última
ejecución (26-oct 23:59 UTC) sin que nadie lo pidiera, y el webhook de Meta
quedó en blanco (n8n lo borra al despublicar). Unos dos días sin respuesta a
nadie. Causa no identificada: no está en el historial ni en este archivo.
Se volvió a publicar la misma versión `3beca3e2` (copia = main). **Si vuelve a
pasar:** `search_workflows` → `active`, y la última ejecución, antes que nada.

## Favoritos por existencias, Marvel por ventas y favoritos en el catálogo — 2026-10-18

Pedido del propietario. En `tienda.js` y `mas-vendidos.mjs`; `index.html` solo
cambia textos.

- **«Los charms favoritos» = los charms con más unidades libres**, 3 o más
  (`disponibles` de `mas-vendidos`, que ya descuenta lo apartado). Empate → el
  que más vendió → orden del catálogo. Sin iniciales, clips ni cadenas. Hasta
  12; con menos de 4 candidatos quedan los 8 elegidos a mano de `index.html`.
  Antes eran los más vendidos. El subtítulo dejó de decir «los que más eligen
  nuestras clientas», que con este criterio ya no sería cierto.
- **Los favoritos también están en el catálogo completo.** Antes se *movían*
  fuera de él: buscar uno en «Ver todos» decía «1 charm encontrados» sin
  ninguna tarjeta. Ahora son copias. Es seguro porque `pintarTarjetas` recorre
  todas las `.pc`, el carrito escucha por delegación y `tarjetaDe` solo lee.
  **Una pieza puede salir dos veces en la portada a propósito**: no «arreglarlo».
- **Colección Marvel abre con lo más vendido**, con `ranking` (campo nuevo de
  `mas-vendidos`: todas las piezas vendidas, de más a menos, sin cifras). Las
  agotadas van al final aunque hayan vendido; las que no han vendido conservan
  su orden.
- El botón del catálogo cuenta lo que contiene (117 charms, cada inicial como
  uno); llevaba semanas diciendo 86.
- Pruebas: `regresion.js` (portada y Marvel), `mas-vendidos.js` (ranking) y
  `paginas.js` (cuenta piezas enlazadas, no enlaces). Suite en verde.

## Mejoras del celular — desplegado el 2026-11-28, 11:19 a. m. (PR #71)

De Clarity (21–28 nov) y de los pedidos de la semana: casi todo el tráfico es
de celular y dentro de Instagram/Facebook; en el pago la mitad se va al empezar
el formulario; en Marvel se tocaba mucho lo agotado. Parte de la maqueta ya
estaba en vivo (resumen corto arriba, PR #66; «Tu pago no pasó» con salidas,
PR #67). Esto es lo que faltaba. Rama `claude/mejoras-celular`.

- **«Avísame cuando llegue»** (`netlify/functions/avisame.mjs`, almacén de Blobs
  `avisame`): lo agotado ya no manda a WhatsApp, abre una ventana corta
  (`abrirAvisame()` en `tienda.js`) con el celular y una casilla de permiso
  **sin marcar** —permiso solo para avisar de esa pieza—, y debajo una pieza
  parecida que sí hay. El encargo por WhatsApp sigue como enlace dentro de la
  ventana. **La función solo guarda la lista; no le escribe a nadie.** El
  mensaje lo mandará otra automatización con plantilla aprobada. La lista se
  lee con `GET /.netlify/functions/avisame` y la cabecera
  `x-zephora-automation-key` (la misma clave de `registrar-venta`): devuelve
  los avisos por pieza.
  - `LLEGADA` en `tienda.js` (hoy `null`): cuando el propietario confirme una
    fecha, ahí va el texto («Llega alrededor del…») y a qué piezas aplica. Sin
    eso no se promete ninguna fecha.
- **Campañas (Marvel y las demás con `data-agotadas-final`):** lo agotado queda
  junto, abajo, bajo un rótulo («Agotadas por ahora…»), cada una con su botón
  «Avísame cuando llegue». Lo disponible va primero, con «Última unidad» /
  «Últimas 2» de la disponibilidad en vivo (eso ya existía).
- **Pago (`checkout.html`):**
  - Nombre y apellido en una fila también en el celular.
  - La ciudad se pide en **un solo campo** con buscador (`iniciarLugar()`); al
    elegir, llena `#depto` y `#ciudad`, que siguen en la página (plegados) y son
    lo que lee el pedido: `crear-pago`, las pasarelas y la guía reciben lo
    mismo de siempre. «¿No aparece? Elegir por departamento» deja los dos
    selectores de antes, con su «Otro municipio…».
  - Medios de pago compactos: una línea cada uno, la explicación larga solo en
    el elegido. Siguen siendo cuatro opciones (no se juntaron Addi y
    Sistecrédito en una: cada uno tiene su tope y su aviso).
  - Barra fija abajo en el celular con el total y «Pagar» (`#pagar-fijo`). No es
    otro botón de cobro: toca `#confirmar`. Se quita cuando ese ya está a la
    vista y mientras se escribe en un campo.
  - El correo se sigue pidiendo (la maqueta no lo traía): lo necesitan Wompi y
    el comprobante.
- **«Tu pago no pasó» (`gracias.html`):** ahora ofrece también Sistecrédito, y
  si un crédito no aprobó ofrece el otro (antes escondía los dos).
- **No se construyó, a propósito:**
  - «Tus piezas siguen apartadas 30 minutos» con contador: hoy un pago
    rechazado libera las piezas enseguida. Mantenerlas apartadas es una
    decisión del propietario (ver la nota de la sesión): mientras tanto la
    pantalla no promete un apartado que no existe.
  - «Te escribimos en 15 minutos»: no hay automatización que lo cumpla todavía.
- **Pruebas:** `pruebas/mejoras-celular.js` (nueva, en `correr.sh`).

## Sistecrédito reactivado — desplegado el 2026-11-27, 2:51 p. m. (PR #70)

Estuvo en pausa del 2026-10-23 al 2026-11-27 porque su integración no funcionaba.
Sistecrédito le confirmó al propietario que activó el comercio, y el 27-nov se
comprobó con las llaves de producción y `_sistecredito.mjs` de main: crear la
transacción sin modo de pruebas responde bien, queda `Pending` y trae la URL de
pago; consultarla devuelve `Pending` con el valor correcto. Las dos referencias
de esa comprobación (`PRUEBA-SISTE-…`) no existen como pedidos y vencen solas.

- **Checkout:** `SISTE_PAUSADO=false` en `checkout.html`. «Pagar con Sistecrédito»
  vuelve como cuarta opción (desde $50.000, pide cédula). El interruptor se
  queda: con `true` la opción desaparece y quien la traía elegida vuelve a
  «Pagar ahora».
- **Portada y fichas:** se borró de `tienda.css` el bloque que lo escondía (la
  fila del recuadro de cuotas, «o a cuotas con tu crédito» de las fichas y el
  párrafo de medios de pago). Para pausarlo otra vez hay que reponerlo: está en
  el historial de `tienda.css`, 2026-10-23.
- **Bot de WhatsApp:** su texto todavía dice que está en pausa. Lo cambia la
  Sesión 3 al tiempo con el despliegue (el párrafo de Sistecrédito está en el
  historial de `prompt-asesora.md`, versión `e9838f6b`); la copia del
  repositorio se actualiza cuando ellos publiquen.
- **Pruebas:** `pruebas/checkout.js` §3 exige los cuatro medios a la vista y §3c
  exige que esté activo, que la portada lo anuncie y recorre el flujo completo
  con la página real.
- Las funciones del servidor y las variables de Netlify no se tocaron.

**Pendiente — la primera venta real:** cuando entre, confirmar que llegó el
correo «PAGADO — despachar», que se descontó el inventario y que el `Purchase`
aparece una sola vez en el píxel `2005297310144764` (el único desde el 10-nov).

## Sistecrédito como medio de pago — DESPLEGADO el 2026-10-16 (PR #29, `9554ce8`)

Al lado de Addi y con el mismo peso visual: portada (un recuadro con una fila
por crédito), línea bajo el precio de cada ficha, bloque de medios de pago y
la opción **«Pagar con Sistecrédito»** en el checkout (cédula, desde $50.000).
Aprobado por el propietario el 2026-10-15.

- **Despliegue `6ad2532973b503b1b66ee35c`**, publicado 16:39 UTC: **34
  funciones** —las nuevas son `_sistecredito`, `sistecredito-aviso` y
  `sistecredito-enlace`—, 23 redirecciones, 7 cabeceras, escaneo de secretos
  limpio. Lo mezcló una sesión desde el celular porque el computador donde se
  construyó se apagó antes del «deploy»; la otra sesión quedó avisada.
- **Flujo.** `crear-pago` crea la transacción en `api.credinet.co/pay`;
  `sistecredito-enlace` le pasa al checkout la URL de pago cuando Sistecrédito
  la tiene (segundos después; sirve una vez y vence a los ~15 min).
  `sistecredito-aviso` recibe los cambios de estado y **nunca cree el aviso**:
  vuelve a consultar la transacción con las llaves de la tienda y exige la
  firma HMAC de `extraData`. Aprobado → `cerrarPago`, igual que Wompi y Addi
  («PAGADO — despachar», `Purchase`, hoja, inventario). Rechazado o vencido →
  libera las unidades.
- **Sin «sin interés» ni número de cuotas para Sistecrédito**, en la web y en
  el bot: el plan lo pone Sistecrédito según el crédito de cada clienta. La
  frase de las 3 cuotas sin interés es solo de Addi.
- **Variables en Netlify, verificadas el 2026-10-16:** `SISTECREDITO_SUBSCRIPTION_KEY`,
  `SISTECREDITO_STORE_ID` y `SISTECREDITO_VENDOR_ID` en los cuatro contextos;
  `SISTECREDITO_SANDBOX=Rejected` **solo en `deploy-preview`** (modo de pruebas
  de la pasarela: en una vista previa tocar «Continuar con Sistecrédito» termina
  en «no aprobado» sin crédito real; con `Approved` cerraría una venta de verdad
  porque las vistas previas comparten pedidos e inventario con la tienda).
  `SISTECREDITO_AMBIENTE` no existe, así que va a Production. **Si alguna vez
  aparece `SISTECREDITO_SANDBOX` en `production`, la tienda deja de cobrar con
  Sistecrédito.**
- **Bot de WhatsApp al día: n8n `e9838f6b`**, publicado el mismo día. Confirma
  Sistecrédito, lo manda a la pantalla de pago y no promete cuotas ni interés.
  Antes de publicarlo se comprobó que el prompt de n8n quedara idéntico,
  carácter por carácter, a `automatizaciones/n8n/prompt-asesora.md`, y que el
  resto del workflow no cambiara.
- **Pruebas:** `pruebas/sistecredito.js` (57) y checkout §3c. Suite completa
  en verde con 1.338 comprobaciones.

**Pendiente:**
1. **La primera venta real con Sistecrédito.** Todo lo probado fue en modo de
   pruebas. Cuando entre, confirmar que llegó el correo «PAGADO — despachar»,
   que se descontó el inventario y que el `Purchase` aparece una sola vez en
   el píxel `2005297310144764` (el `1029982529813994` de entonces ya no se usa).
2. **Logo en vector.** El de `assets/pagos/sistecredito.webp` sale de un PNG de
   288×35 px a doble tamaño; en pantallas muy nítidas se ve un poco suave. Si
   llega el SVG o el AI original, se cambia.
3. **Variables que no están marcadas como secretas.** `SISTECREDITO_SUBSCRIPTION_KEY`
   (que además es la llave de la firma HMAC) y `ADMIN_TOKEN` se leen completas
   por API y en el panel, y el contexto `dev` de varias secretas también. Marcar
   las dos como secretas en Netlify (Environment variables → Edit → *Contains
   secret values*). No cambia lo que reciben las funciones.

## Bot de WhatsApp: memoria permanente del chat — 2026-10-14 (n8n `b708eba5`)

- **El nodo «Simple Memory» se quitó.** Guardaba la conversación en la RAM de
  n8n y se borraba sola en cada reinicio del servidor: una clienta recibió la
  bienvenida tres veces el mismo día (ejecución 3117: memoria vacía a las 13:29
  tras hablar a las 12:13 y 12:25). No hubo publicación en medio.
- Ahora el historial vive en la columna **`historial`** de la tabla «Buffer
  WhatsApp Zephora» (`NtMnCuFM8JbkPryF`), una fila por teléfono. «Guardar
  historial» lo escribe tras cada respuesta; «Leer historial del chat» →
  «Anotar mensaje del equipo» agrega lo que el equipo escribe desde el celular
  (líneas `Equipo:`). La asesora lo recibe antes del mensaje nuevo, con el
  encabezado `HISTORIAL DE ESTA CONVERSACION`, y con eso no repite el saludo.
- Tope ~8.000 caracteres por chat (≈20 idas y vueltas); se descarta lo más
  viejo. No caduca: si una clienta vuelve en un mes, el bot retoma.
- Los chats que ya existían arrancan con el historial vacío: reciben el saludo
  una última vez.

## Correo de posventa («¿cómo te fue?» + reseña) — DESPLEGADO el 2026-10-13

En `main` (`69e3821`), despliegue `6acda9fa5ac9f5c76e3d000e`: 31 funciones,
`posventa` programada `0 15 * * *`, escaneo de secretos limpio. Bot de WhatsApp
al día con esto en la versión `4742ffd8`.

- **`posventa.mjs`**, programada a diario 10:00 Colombia. A **12 días** del pago
  (`pagadoEn`, o `creado` en contraentrega y venta manual) y hasta 30 días,
  manda **un solo correo** por pedido —uno por persona si tiene varios— con
  gracias, «¿cómo te fue?» y un enlace firmado por pieza (`enlaceResena`, el
  que pone «Compra verificada»). Marca `posventa` en el pedido; nunca repite.
- Fuera: `cancelado`, `anulada`, sin pagar, regalos, sin correo, piezas que ya
  no están en el catálogo, y los correos de `POSVENTA_NO_ESCRIBIR` (variable
  de Netlify, separados por coma: quien responda pidiendo que no le escriban).
- **A todos los compradores, no solo a quien marcó la casilla** (opción B del
  propietario). La base es la finalidad nueva de la política de privacidad
  (13-oct, vía `gen_paginas.py`). Por eso el correo **no vende ni ofrece nada**;
  `pruebas/posventa.js` § 5 y § 6 lo vigilan.
- **Sin incentivo** (decisión del propietario, 27-sep y 13-oct).
- Sin aviso de entrega: el flujo de Skydropx (`ze4dI8GW96yfKGyd`) sigue
  inactivo y no hace falta; un pedido que no llegó se cancela.
- **Primer envío:** 13-oct a las 10:00 Colombia, a los pedidos pagados hace
  12–30 días. Revisar el log de la función (`posventa_enviado`).
- El prompt del bot ya dice que el enlace llega por correo a los 12 días (antes
  prometía un aviso por WhatsApp al entregar que nunca existió).

## Pauta de Meta en la hoja de inventario — 2026-10-12

- Pestaña nueva **«Meta diario»** (sheetId 977001): una fila por fecha con gasto
  (COP), checkouts (`omni_initiated_checkout`), impresiones, clics al enlace
  (`link_click`) y, por fórmula, CTR, costo por clic y costo por checkout.
  Cargada a mano del 01-sep al 12-oct (el 12 quedó incompleto).
- **«Pauta» B12:C133** (inversión y checkouts) ya no se llenan a mano: leen de
  «Meta diario» con `SUMIFS` por fecha. Con eso salen solos costo por pedido,
  ROAS y utilidad. Las fórmulas de ventas (D:J) no se tocaron.
- Flujo n8n **«Zephora · Pauta diaria»** `7t1cDPKlqDZYjRta`: cada día 6:00
  (America/Bogota) pide a Graph API v25.0 los 3 últimos días cerrados y hace
  *appendOrUpdate* en «Meta diario» por la columna Fecha (días sin entrega → 0).
  **Inactivo hasta crear la credencial «Meta Ads lectura (Zephora)»**
  (Facebook Graph API, token de usuario del sistema con `ads_read`). Solo lee.
- Al activar, las 3 primeras fechas se reescriben con lo que diga Graph: si
  difieren de la carga del conector es por la atribución, no un error.

## Hoja de inventario: campos completos — DESPLEGADO el 2026-10-12 (PR #26, `e0ee2e8`)

Verificado en vivo tras el despliegue: sobrante +1 de Ángel Guardián
(`AJ-261013-F81C6CEF`) y su reversión → en «Movimientos» dos filas nuevas,
`AJ-261013-F81C6CEF` (+1, quedan 2, motivo sobrante) y `…/reversion` (−1,
quedan 1, estado revertido); disponibilidad 1 → 2 → 1; «Existencias» quedó en 1.
`HOJA_WEBHOOK` y `HOJA_TOKEN` ya están en el `.env` local (para
`anular-venta.mjs`). Casa de los Globos: 2 en vivo y en la hoja.

- Cada movimiento lleva ahora `tipo` (venta | ajuste | cancelacion),
  `cliente`, `canal` (web | whatsapp | web→whatsapp), `total` (del pedido, con
  envío, repetido por fila), `estado` y `motivo`.
- **`cobrado` = lo cobrado de verdad**: la pieza gratis de la promo va en $0 y
  la suma da el subtotal. En ventas manuales se reparte el total del chat.
- **web→whatsapp**: el enlace del bot trae `via=wa`; el checkout lo recuerda en
  la pestaña y lo manda; crear-pago lo guarda en el registro (`canal`).
- **Ajustes** (ajustar-inventario) avisan: unidades con signo, `quedan` del CAS,
  motivo legible. Revertir → fila propia `AJ-…/reversion`.
- **Cancelaciones** avisan: `registrar-venta {anular}` y
  `herramientas/anular-venta.mjs`. Fila propia `…/cancelacion`, unidades +,
  cobrado en negativo, `quedan` con la unidad devuelta.
- ⚠ Por qué la referencia propia: n8n escribe en «Movimientos» con
  *appendOrUpdate* emparejando **referencia + id + talla**. Con la misma
  referencia, la cancelación sobrescribiría la fila de la venta.
- `anular-venta.mjs` ahora busca la referencia en `pedidos` y
  `pedidos-pruebas` (las funciones publicadas escriben en «-pruebas») y, para
  avisar a la hoja, necesita `HOJA_WEBHOOK` y `HOJA_TOKEN` en `.env` local
  (copiadas el 2026-10-12). Sin ellas cancela igual y lo dice.
- No se reenvía nada viejo: «Existencias» ya tiene el conteo del 10-oct.
- Sin cubrir a propósito: reclasificar un «regalo» viejo no avisa (no mueve
  unidades); su fila de venta sigue en la hoja.

Pruebas: las 28 baterías en verde; `hoja.js` §5–6 (crear-pago real con promo,
_cierre, prorrateo, cancelación), `registrar-venta.js` §7, ajustes.

## Conteo físico del 10-oct y ajustes de inventario — desplegado el 2026-10-10 (PR #24)

Nota del propietario `Documents/nota larga terminal/comando1.docx`. PR #24
(`claude/conteo-10-oct`) fusionado con su «deploy»: trae los tres commits de
`claude/inventario-ajustes` (sesión del 2026-10-09) más lo que faltaba de A.
No toca `stock.json` ni su `generado` (eso reinicia el contador de ventas).

**Resultado del conteo:** faltan 5 piezas — Mariposas Tricolor, Pulpo Azul
Cristal, Clip Forever Multicolor y 2 Pulsera Avengers (tallas 19 y 18) — y 4
brazaletes que estaban en otra talla o modelo (Corazón Pavé Pequeño 19 y 18,
Corazón Liso 18, Corona Pavé 18); sobran 2 charms y 7 brazaletes; el resto
cuadra con el sistema. La nota decía 7 faltantes (con Deadpool y una Avengers
talla 20), pero esas dos ya cuadraban: el «sistema 4 / 8» salía del conteo del
22-sep y después hubo dos ventas reales, ZC-260922-0932DC08 (Deadpool) y
ZC-260923-8070C0A1 (Avengers talla 20). El propietario aprobó no bloquearlas.

### Paso 1 · bloqueos (antes de desplegar, con registrar-venta «regalo»)

| Pieza | Referencia | Disponible |
|---|---|---|
| Pulpo Azul Cristal | MAN-261010-8FE00F03 | 5 → 4 |
| Clip Forever Multicolor | MAN-261010-D2E684EA | 2 → 1 |
| Pulsera Avengers talla 19 | MAN-261010-ADB09107 | 8 → 7 |
| Pulsera Avengers talla 18 | MAN-261010-98BDCD3E | 8 → 7 |
| Pulsera Corazón Pavé Pequeño talla 19 | MAN-261010-7FBB86E9 | 2 → 1 |
| Pulsera Corazón Pavé Pequeño talla 18 | MAN-261010-C8FE2353 | 1 → 0 |
| Pulsera Corazón Liso talla 18 | MAN-261010-E7F0960D | 2 → 1 |
| Pulsera Corona Pavé talla 18 | MAN-261010-329CDAE0 | 2 → 1 |
| Mariposas Tricolor (2026-10-09) | MAN-261009-71D1B995 | 1 → 0 |

Nota en cada uno: «AJUSTE conteo 10-oct: faltante». Como todo «regalo», dejaron
una fila en la hoja (es un espejo; no se le quitan filas).

### Lo desplegado

- **A · `ajustar-inventario.mjs`** — ajustes que NO son ventas. Motivos:
  `faltante | sobrante | dañada | error de conteo | bloqueo temporal` (acepta la
  etiqueta tal cual). Quita unidades (mismo CAS que las ventas) o, con
  «sobrante», las **suma** como una entrada propia en el inventario
  (`estado.sumas` en `_inventario.mjs`), también por talla. El próximo conteo
  (cuando cambie `generado`) borra esas sumas: el conteo nuevo ya las incluye.
  No manda Purchase, no escribe en la hoja, no cuenta en vendidas/más vendidos
  (estado `ajuste`). `disponibilidad.mjs` lista una talla que el conteo no tiene
  si un sobrante le dio unidades.
- **B · etiqueta con la disponibilidad real** (`tienda.js`): tarjetas, ficha,
  vitrina, kits y página de producto leen `disponibilidad`; sin dato real,
  ninguna etiqueta. `dudas.js` simula disponibilidad en local.
- **C · selector de la inicial de regalo** (`checkout.html`) para cualquiera
  con 2+ charms: «Si estás suscrita con este correo, elige tu inicial de
  regalo». `crear-pago` decide por el correo, sin cambios.

### Paso 4 · después del despliegue, con la regla nueva

Sobrantes (motivo «sobrante», nota «conteo 10-oct»), verificados en
disponibilidad el 2026-10-10:

| Pieza | Referencia | Disponible |
|---|---|---|
| Letra N | AJ-261010-FD6EB8E8 | 3 → 4 |
| Tortuga Marina Cristal | AJ-261010-3951C3E1 | 0 → 1 |
| ~~Casa de los Globos~~ | AJ-261010-6DEADAEA · **revertido** | 2 → 3 → 2 |
| Pulsera Clásica Cierre Barril talla 21 | AJ-261010-38697FE6 | 3 → 4 |
| Pulsera Clásica Cierre Barril talla 20 | AJ-261010-02903CC1 | 2 → 3 |
| Pulsera Corazón Pavé Pequeño talla 20 | AJ-261010-3D5BE187 | 1 → 2 |
| Pulsera Rosa Clásica talla 19 | AJ-261010-9D129EAD | 0 → 1 |
| Pulsera Copo de Nieve talla 18 | AJ-261010-43624209 | 2 → 3 |
| Pulsera Corazón Pavé talla 18 | AJ-261010-E502C455 | 1 → 2 |
| Pulsera Corona Pavé talla 17 | AJ-261010-37069137 | 2 → 3 |

La Pulsera Rosa Clásica no tenía ninguna talla en el conteo: la talla 19 pasó
a existir por el sobrante (disponibilidad la lista desde el PR #24).

Reclasificados como **faltante** sin anularlos (las unidades siguen
descontadas; dejan de ser «regalo» en el registro): los 8 MAN-261010-… del
paso 1 y MAN-261009-71D1B995 (Mariposas Tricolor, no apareció).

Verificado en vivo tras el despliegue: Elefantito Rosa y Mariposas Tricolor
dicen «Agotado» (ficha y tarjeta); Clip Forever «Queda 1 unidad»; el selector
de la letra aparece en ventana privada con 2 charms; armar-carrito da los
mismos totales que `_precios.js` con 3, 4 y 7 piezas (promo intacta).

**Corrección · Casa de los Globos** (aviso del propietario después del paso 4). El sobrante +1 fue un
error: en el estante hay 2, y disponibilidad ya daba 2 porque el pedido
contraentrega ZC-261003-A3DDA53F (Rionegro, $115.000) se canceló el 3-oct y su
unidad volvió al inventario. El +1 se calculó contra el conteo esperado de
la nota y no contra disponibilidad. Revertido con
`{"anular":"AJ-261010-6DEADAEA"}` → disponibilidad 2, verificado en vivo.
Quedan 9 sobrantes.

**Ese pedido sí mandó `Purchase` a Meta** (es la contraentrega cancelada de
CLAUDE.md § Pendiente 2). En el píxel 1029982529813994, el 3-oct entre las
20:00 y las 21:00 UTC (el pedido se creó a las 20:54) hay 1 Purchase de
servidor (crear-pago, al registrar el pedido) y 1 del navegador (checkout.html
de ese día), con la misma referencia como event_id: Meta los cuenta como **una
compra de $115.000 que no se cobró**. No se puede corregir: la API de
Conversiones no tiene forma de borrar ni restar un evento ya recibido, ni un
evento de «cancelación» que lo descuente. Queda anotado: al comparar ventas
reales contra lo que Meta reporta para ese periodo, hay que descontarla a mano.

### Cómo se usa la regla de ajuste

POST a `/.netlify/functions/ajustar-inventario` con la cabecera
`x-zephora-automation-key` = `VENTA_MANUAL_KEY` (la misma de registrar-venta,
en `material-sin-publicar/claves-para-n8n.txt`; nunca en el chat):

- Quitar: `{"motivo":"faltante","charms":["deadpool"],"nota":"…"}` ·
  brazalete: `{"motivo":"dañada","charms":[],"base":{"id":"pulsera-avengers","talla":"19"}}`
- Sumar: `{"motivo":"sobrante","charms":["letra-n"],"nota":"conteo 10-oct"}`
- Revertir: `{"anular":"AJ-…"}` (idempotente; también un MAN- reclasificado).
- Reclasificar un «regalo» de total 0: `{"reclasificar":"MAN-…","motivo":"faltante"}`
  — no mueve unidades; deja de contar como venta.
- Una unidad por pieza nombrada (repetir el id = más unidades). Responde
  `{referencia:"AJ-…", motivo, signo, restante}`. Listo para un formulario de n8n.

**Regla antes de cada ajuste:** comparar el número real del estante con lo
que dice `disponibilidad` **en ese momento** (`/.netlify/functions/disponibilidad`),
nunca con un conteo esperado escrito en un mensaje o una nota: ese número
puede venir de `stock.json` o de un día anterior y no ver ventas nuevas ni
pedidos cancelados que devolvieron la unidad. Ajuste = estante − disponibilidad
(negativo → faltante; positivo → sobrante). Si da 0, no se ajusta. Casos del
10-oct: Deadpool y Avengers talla 20 (ventas posteriores) y Casa de los Globos
(pedido cancelado).

## Reseñas del Excel del propietario — cargadas el 2026-10-06

El propietario pasó su base de reseñas (`Pictures
eviews zephora`: Excel
*Clientas_y_fotos_Zephora_Sin_Fechas.xlsx* + zip de fotos + hojas de
contacto numeradas) y confirmó que **son clientas reales y cada foto es de la
clienta de su reseña**. Se cargaron **163 de 167** al almacén que lee la página
(`resenas-pruebas`, ver el OJO de `herramientas/resenas.mjs`), ya aprobadas,
con `herramientas/importar-resenas.mjs`. Sin despliegue: la página ya pintaba
lo que hubiera en el almacén. En vivo: **4,9 de 5 · 179 reseñas**.

- **Omitidas 4** que ya estaban publicadas desde el formulario (Excel #2, #5,
  #6 y #13 = «Andrea V»): la misma clienta no sale dos veces.
- **Nombre como «Nombre I.»**, igual que las fijas de la portada; sin
  «Compra verificada» (no hay pedido web detrás): dicen «Reseña en la página».
- **Sin fecha real** (el Excel no la trae): `fecha` va detrás de la más
  vieja publicada y la página no la muestra. El orden lo manda `orden`
  (abajo).
- Ids `tienda/impNNN-xxxxxx` (NNN = ID del Excel): volver a correr no duplica
  y respeta las que alguien haya ocultado. Hasta 3 fotos por reseña (la
  clienta del Excel #53 trae 5). Fotos sin EXIF, ≤1280 px.
- Numeración de fotos ↔ archivos del zip: 1–88 = IMG_1571–1658, 89 =
  IMG_1658(1), 90–99 = IMG_1659–1668 (no hay IMG_1669), 100–111 =
  IMG_1670–1681, 112–153 = los de nombre UUID en orden alfabético. Faltaba la
  hoja de contacto 1–20; se comprobó a ojo con una propia.
- **Deshacer todo el lote:** `node herramientas/importar-resenas.mjs <lote> --ocultar`.
  Una sola: `node herramientas/resenas.mjs ocultar tienda/impNNN-…`.
- El lote (`lote.json` + fotos) tiene nombres de clientas: **no va a git**.
  Copia en `Pictures\reviews zephora\lote-importado-2026-10-06`.

**Lo que se cuenta es lo que se ve (propietario, 2026-10-06).** «Si decimos
179 reseñas tenemos que mostrarlas todas; si tenemos menos, bajamos el
número.» Desde entonces la función no tiene tope de 30, y una reseña de solo
estrellas (sin texto ni foto: no hay tarjeta) no cuenta ni para el total ni
para el promedio: las 4 del Excel así (#4, #21, #29, #37) siguen aprobadas
pero no se ven ni se cuentan. Las 3 tarjetas fijas de la portada sí entran
en el número (tienda.js, `contarFijas`). Resultado: **178 reseñas, 178
tarjetas**. Con más de 12 tarjetas los puntos pasan a «4 / 178».

**Orden, también del propietario:** primero las de mejor foto con joyas que
hoy están en la tienda; las de piezas que ya no se venden se publican, pero
no entre las primeras. Va en el campo `orden` de cada reseña, por grupos de
mil: 0 foto clara de pieza actual (41) · 1000 foto aceptable (50) · 2000
solo texto (40) · 3000 foto floja (13) · 4000 pieza que ya no está (22:
collares, letras deslizables de cuero o strass, bus, taza, moto, copas,
bicicleta, carro, maleta, brazalete dorado…) · 5000 solo foto, sin texto
(9). Dentro de cada grupo, el texto más completo primero. La clasificación
de las 153 fotos fue a ojo contra `producto-*.html`; la primera foto de cada
reseña es la mejor de las suyas. Las nuevas del formulario no traen `orden`
y entran solas: con foto en 999,5 (tras las claras), sin foto en 1999,5.
Mover una: `node herramientas/resenas.mjs orden <id> <n>`.

## 🔒 Reclamado — contenido orgánico, retomado el 2026-09-20

Regla 4 de `CLAUDE.md`. El propietario pidió un plan de escalamiento integral
(inventario, conversión, pauta, contenido, automatizaciones) y el frente que
salió priorizado para arrancar ya es **contenido orgánico**: parado desde el
2026-09-08, doce días, cero piezas publicadas.

**Alcance: `automatizaciones/contenido/` y `assets/` para lo que ahí se
prepare.** Genuinamente disjunto del encargo de conversión que sigue abierto
en `claude/zephoracharms-conversion-funnel-nom9ph` — no toca `index.html`,
`tienda.js`, `tienda.css` ni `netlify/functions/`. Se borra al terminar.

## 🚧 ENCARGO ABIERTO — la web completa, en bucle, hasta que convierta

**Reclamación de trabajo (regla 4 de `CLAUDE.md`), abierta el 2026-09-19.**
El propietario encarga **rehacer el sitio entero hasta que quede profesional y
convertidor**, trabajando en bucle: revisar, arreglar, desplegar, volver a
mirar. No es una tarea con final escrito — es un ciclo.

> **2026-09-24 · Cambio de mano: la sesión de terminal toma la tienda.** Por
> decisión del propietario, la sesión web dejó de tocar la tienda y el encargo
> siguió desde una terminal local, en la rama `claude/tienda-paginas-producto`
> (salida de `origin/main` en `b63a35c`).

> **2026-09-26 · Páginas por producto: FUSIONADO a `main` (PR #5, un solo
> despliegue) con confirmación explícita del propietario («deploy»).** La
> tienda queda **liberada**: otra sesión puede tocar `index.html`, `tienda.js`,
> `tienda.css` y los generadores, leyendo antes lo de abajo. Suite local 860 ✓,
> 0 ✗; `pruebas/paginas.js` 95 ✓ contra la vista previa.
>
> **Qué entró:**
> - 135 páginas `producto-<id>.html` generadas por `herramientas/gen_productos.py`
>   (nunca a mano; slug = id de `catalogo.json`), con píxel por pieza:
>   `ViewContent`/`AddToCart` `content_type 'product'` y `InitiateCheckout`
>   **solo** desde checkout.html con los ids del carrito (antes contaba doble).
> - **Tocar una joya lleva a su página** (portada, colecciones, relacionadas y
>   lupa); la ficha emergente quedó como galería ampliada dentro de la página
>   de la propia pieza. Decisión del propietario, 2026-09-26.
> - **Vitrina** (`.vit`): carrusel con pestañas —Relacionados, cada colección,
>   Iniciales, Brazaletes— en todas las fichas y en cada kit de `kits.html`. El
>   generador deja el hueco (`vitrina()` en gen_colecciones.py) y tienda.js lo
>   llena desde `assets/catalogo.json` con nombres y precios de `DATA`. En la
>   ficha de un brazalete no hay pestaña de brazaletes (el carrito lleva uno).
>   Los pasos de los kits son botones que agregan sin ir a la portada.
> - Colección Símbolos, sitemap (144 URL) y robots; `force = true` en las
>   reglas 404 de `netlify.toml` (antes el sitio servía ESTADO.md, CLAUDE.md,
>   docs/… con 200); iniciales a $86.000 (se anunciaban a $76.000); fotos de 25
>   iniciales (faltan Ñ y Q, caen a la del grupo); Bogotá 1 día hábil.
> - Encargos de `automatizaciones/tienda/ORDEN.md`: `registrar-venta.mjs`,
>   suscripción con charm de regalo (`suscribir`, `suscriptores-export`,
>   regalo en crear-pago/webhook, botón de regalo flotante), `resenas.mjs` con
>   moderación y `vendidas.mjs`. Variables secretas ya en Netlify:
>   `VENTA_MANUAL_KEY`, `SUSCRIPCION_SECRETO`, `SUSCRIPTORES_KEY` (las de n8n
>   están en `material-sin-publicar/claves-para-n8n.txt`, fuera de git: el
>   propietario debe borrarlo tras copiarlas).
>
> **Aprendido (no redescubrir):**
> - `abrirFicha` sumaba un `bloquearFondo(true)` cada vez que se repintaba
>   abierta (al agregar desde ella, al llegar el inventario) y cerrarla quitaba
>   uno: la página quedaba sin scroll y la suscripción esperando para siempre.
>   Estaba en producción. Ahora solo bloquea al abrirse; lo vigila paginas.js.
> - Netlify sirve y redirige las páginas **sin `.html`**: una prueba que espere
>   la URL exacta pasa en local y falla en la vista previa (`llegaA()`).
> - Los generadores: no escribir su código con heredocs de bash (convierten
>   `\n` de Python en saltos reales); escribir a archivo y empalmar.
> - `display` gana a `[hidden]` (`.btn[hidden]{display:none}`); un `padding`
>   abreviado pisa el lateral de `.wrap`; CSS `fill` gana al atributo del SVG.
>
> **Pendiente (espera datos del propietario):** credenciales de Addi (hoy
> sigue por WhatsApp); ~~fotos y textos de reseñas~~ (cargadas el 2026-10-06, ver
> § *Reseñas del Excel*); hora de corte de Bogotá si
> se quiere «pide hoy, llega mañana»; fotos de Ñ y Q. El prompt del bot de
> WhatsApp aún dice «Bogotá 1-2 días» (lo lleva la sesión del bot). **No
> fusionar** `claude/zephora-charms-automation-rzbthc` (rama del bot: toca
> `catalogo.json`, `_precios.js` y `disponibilidad.mjs`).

> **2026-09-26 (tarde) · Ficha, segunda parte — rama `claude/tienda-ficha-2`,
> PR #6.** **Fusionado a `main` el 2026-09-26 con confirmación del propietario
> («Hagamos deploy»); la tienda queda liberada.** Encargo:
> `automatizaciones/tienda/ENCARGO-FICHA-2.md` (llegó con la rama de
> documentación `claude/charming-sagan-l4q2eq`, ya mezclada: solo docs y la
> skill de pauta). Suite local 914 ✓ · 0 ✗; `paginas.js` 111 ✓ contra la
> vista previa.
>
> **Qué entra:**
> - **Carrito sin fotos** (el error que ya veían las clientas): `imgDe()`
>   buscaba la foto en las tarjetas de la página; en kits, colecciones y
>   fichas casi no hay tarjetas. Ahora lee `assets/catalogo.json`, que se
>   carga en todas las páginas (`catalogoListo`), y nunca pinta
>   `<img src="">` (`miniatura()`: foto o monograma).
> - **Empaque** = «caja, paño y dedicatoria escrita a mano, sin costo» en todo
>   el sitio (confirmado por el propietario). Se fueron «bolsa», «caja de
>   lujo» y una pregunta frecuente que aún ofrecía el Empaque Premium
>   retirado. `paginas.js` lo vigila en lo publicado.
> - **Cuatro bloques con foto o video** en cada ficha (entre tallas y
>   relacionadas), con los textos del propietario; en brazaletes, «baño de
>   plata hipoalergénico», nunca «plata». Las cifras del bloque 3 salen de
>   `reglas`.
> - **Reseñas**: una sola lista para toda la tienda en cualquier ficha
>   (decisión del propietario); hasta 3 fotos (el navegador las reduce a
>   1600 px) y 1 video (≤ 20 s, 3,5 MB), moderados; los medios se sirven solo
>   si la reseña está aprobada (o con el enlace firmado del correo). Nunca
>   como `AggregateRating` del producto.
> - **Menú «Categorías»** desplegable (clic/toque) y acordeón en el celular;
>   colecciones sin página propia van a `index.html?cat=<grupo>#charms`.
> - **Más vendidos** (`coleccion-mas-vendidos.html` +
>   `netlify/functions/mas-vendidos.mjs`): unidades de pedidos que salieron,
>   solo piezas con ≥ 3 libres; el sello solo en lo que vendió; con < 30
>   ventas, relleno aparte sin sello ni iniciales.
> - § 4 del encargo (relacionados que cambian la ficha en el mismo panel) no
>   se construyó: lo resolvió la decisión de que tocar una joya lleva a su
>   página (y «atrás» vuelve).
>
> **Videos: dónde viven y cómo se suben (no se comitean).** Almacén `media`
> de Netlify Blobs, de todo el sitio (vista previa y producción ven los
> mismos). Comprimir con la receta de § videos más `cropdetect` (los del
> celular traen franjas negras grabadas), subir con
> `node herramientas/subir_media.mjs <archivo-vN.mp4>` (no pisa claves) y
> referenciar `media/<archivo>`. Cambiar un video = subir `-v2` y cambiar la
> referencia: se cachea un año. Las portadas `.webp` sí van en `assets/`.
>
> **Aprendido (no redescubrir):**
> - **Funciones v2 + regla de `netlify.toml`: `req.url` llega con la URL
>   ORIGINAL**, sin los parámetros que agrega la regla (`?f=:splat` no
>   aparece). Los videos daban 404 solo en la vista previa. Leer de la ruta.
> - Netlify redirige `index.html?x` → `/?x` y `pagina.html` → `pagina`: una
>   prueba que espere la URL exacta pasa en local y falla en la vista previa.
> - El Chromium de Playwright no trae H.264: los `.mp4` salen en pausa y con
>   controles. Para comprobar la reproducción, `chromium.launch({ channel:
>   'chrome' })` (el Chrome instalado sí reproduce).
> - Los heredocs de bash convierten `\n` de Python en saltos reales (pasó dos
>   veces): escribir el código con Write y empalmar con un script.
> - `mas-vendidos` en la vista previa ya muestra ventas reales (19 pedidos
>   registrados al 2026-09-26).
>
> **Después, en el mismo PR:**
> - **Fotos y videos sin descarga fácil**: sin clic derecho ni arrastre
>   (tienda.js), sin «guardar imagen» al mantener presionado
>   (`-webkit-touch-callout`), videos con `controlslist="nodownload"` y sin
>   ventana flotante. No es protección absoluta (una captura siempre puede).
> - **Fotos mejoradas en Flow por el propietario**: 40 piezas. Flow devuelve el
>   nombre con una fecha pegada (`x.jpg_20260926193134.jpg`) o con nombres
>   propios («Jewelry_piece…»): esas se identifican a ojo contra el catálogo.
>   Su fondo es gris (224–243): se lleva a blanco subiendo el punto blanco de
>   toda la foto antes de `entrar_fotos.py`. Al cambiar fotos, subir el `?v=`
>   de sus tarjetas en index.html y `VFOTO` en tienda.js (fotos que salen de
>   catalogo.json).
> - **Paquete para Flow**: `material-sin-publicar/fotos-para-flow/` y
>   `Fotos-Zephora-para-Flow.zip` (169 fotos en JPG, con índice). Las de
>   producto de la web miden 440 px.
> - **Marca**: el propietario tiene **permiso de Pandora**; las fotos con
>   «PANDORA» grabado (Buzz, Lilo & Stitch, Hulk, Jasmine, Jack y Sally…) se
>   dejan tal cual. No volver a señalarlo.
>
> **2026-09-27 · PR #7 (`claude/tienda-ajustes-3`), fusionado con
> confirmación del propietario («Deploy»):**
> - **Fotos de reseñas**: eran enlaces a `/resenas?medio=…` en otra pestaña y
>   algunos celulares las descargaban; ahora son botones que abren el visor
>   `#lb` de la propia página.
> - **Regalo de suscripción = el charm de la inicial** que elija la clienta
>   (decisión del propietario: ninguna pieza fija aguanta la promoción; las
>   iniciales suman 66 unidades). Checkout: campo `#regalo-inicial` (solo
>   letras con unidades) si este navegador está suscrito y hay 2+ charms;
>   viaja en `cliente.regaloInicial`; la hoja de despacho dice la letra o
>   que hay que preguntarle. La letra NO se aparta al pedir: sale del
>   inventario al registrar la venta manual «regalo».
> - **Kit Luz y Sueños** (primero en `assets/kits.json`; nombre y lema
>   propuestos por la sesión, el propietario puede cambiarlos).
> - **kits.html y Más vendidos** traen al bajar lo mismo que una ficha:
>   bloques con foto/video, reseñas de la tienda (sin formulario) y videos
>   de clientas. Las reseñas se cargan en cualquier página con `#rp-lista`.
> - **Vitrina → ficha**: en los carruseles de fichas y kits, tocar foto o
>   nombre abre la ficha emergente (con «Ver la página completa»); la ficha
>   toma la foto del catálogo si la pieza no tiene tarjeta en la página.
>   En Más vendidos la tarjeta sigue siendo enlace a la página.
> - **Addi, en pausa** por decisión del propietario (2026-09-27). Pasos que
>   se le dieron: registrarse como aliado, pedir integración por API para
>   e-commerce propio, credenciales de sandbox y producción (Client ID/Secret
>   y usuario/contraseña de notificaciones), callback
>   `/.netlify/functions/addi-webhook`, regreso `/gracias.html`; las claves
>   van a `material-sin-publicar/claves-addi.txt`, nunca al chat.
>
> **2026-09-28 · PR #8 (`claude/tipografia-contraste`), fusionado con
> confirmación del propietario («Deploy»):**
> - **Tipografía y contraste**: se mantienen Cormorant Garamond + Jost; grises
>   de marca que pasan WCAG AA (`--gris:#5E5463`, `--gris-suave:#6E6473`,
>   `--pagar:#9E4E68`), texto a 400, mínimo 12 px, precios y botones a 600.
>   Las zonas oscuras (hoja del carrito, pie) conservan grises claros.
>   Prueba nueva: `pruebas/paginas.js` §12 mide el contraste de todo texto
>   visible (con la hoja abierta) en portada, ficha, kits y checkout.
> - **Addi**, con el texto del propietario: «¿Monto alto? Divide tu compra en
>   3 cuotas sin interés pagando con Addi» (lleva a WhatsApp; la integración
>   sigue en pausa).
> - **Videos** de bloques y de clientas: la portada va también de fondo y
>   cada video empieza a bajar 600 px antes de entrar en pantalla; nada se
>   descarga al cargar la página.
> - Se retira la etiqueta «Ver detalle» de las tarjetas.
> - **Barra del descuento por cantidad** (1 · 2 −8% · 3 −15% · 4+ −25%, de
>   las reglas): en el checkout, pegada bajo la barra del resumen y visible
>   con él cerrado, con «Ya ahorras $X» y lo que desbloquea el siguiente
>   charm; y en la hoja del carrito, en una tarjeta «Descuento por
>   cantidad». Verde al llegar al máximo. Pruebas: `checkout.js` 2ba y los
>   carritos al azar de `precios.js`.
> - Hoja del carrito despejada: notas (empaque, Addi, medios de pago) en
>   lista con íconos. Arreglado `.tot-row[hidden]`: con solo el brazalete
>   salía «Descuento promo − $0».
> - **Fotos**: las 40 de Flow están a 1024 px en `material-sin-publicar/
>   fotos-mejoradas`, pero la página las sirve a 440 px. Propuesto
>   publicarlas a 880 px (srcset); las ~140 restantes solo existen a 440 px
>   y necesitan pasar por Flow. Espera respuesta del propietario.
>
> **2026-10-02 · PR #11 (`claude/videos-joyas`), fusionado con confirmación
> del propietario («Deploy»):**
> - **Videos de cada joya**: 130 clips del celular (zip de Drive en
>   `material-sin-publicar/videos-joyas/originales`), identificados a ojo contra
>   el catálogo en `herramientas/videos_joyas.json` → 117 joyas (90 charms y
>   brazaletes, 25 iniciales). Frente y reverso unidos con fundido: Escudo,
>   Olaf, Lilo & Stitch, Hulk, Caballo. `herramientas/videos_joyas.py`:
>   estabiliza (vidstab, temblor medio 0,85 % → 0,31 %), endereza los 13
>   grabados con el celular de lado («giro»), recorta 4:5 a 720 × 900, sin
>   audio. Archivos en Blobs `media/joya-<id>-v3.mp4` (v1/v2 quedan allí);
>   portadas `assets/vid-<id>.webp`. **Revisar siempre que la joya quede
>   derecha, no solo el tamaño del archivo** (el propietario lo pidió
>   explícito y 13 salieron acostados en v2).
> - **Galería en la página de la pieza**: foto, video y vistas extra se
>   deslizan ahí mismo, 4:5, con miniaturas (▶ en la del video); el video corre
>   solo a la vista y se baja al primer toque. La ficha usa la misma
>   `armarGaleria()`, también en 4:5.
> - **Fotos de 880 px** (`assets/hd/`, `herramientas/fotos_hd.py`) de las 41 de
>   Flow, solo en las galerías (`FOTOS_HD`); la rejilla sigue a 440. Lilo &
>   Stitch incluida (permiso de Pandora). Nueva: Atrapasueños Azul.
>   Descartada: Blancanieves de Flow (piedra inventada en el moño).
> - **Pendiente del propietario**: si el Ángel Guardián real lleva la cruz con
>   piedras de su foto de Flow; qué pieza es IMG_1453 (separador plateado con
>   palabras grabadas, no está en el catálogo); fotos de Flow de Avengers y
>   Psicología (no venían en el zip); 18 piezas sin video.
>
> **2026-10-02 · PR #12 (`claude/galeria-deslizar`), fusionado con
> confirmación del propietario («Deploy»):**
> - **La página no bajaba al deslizar sobre la galería** (reporte del
>   propietario): `.fx-gal{touch-action:pan-x}` descarta el desliz vertical que
>   empieza sobre ella; ahora `pan-x pan-y`. Afectaba también a la ficha.
>   Para probar gestos táctiles usar `Input.dispatchTouchEvent` por CDP:
>   `synthesizeScrollGesture` no movía ni la portada (falso negativo).
> - El botón de regalo se aparta mientras se ve la línea del precio en la
>   página de la pieza (con la galería 4:5 lo tapaba); recién cerrada la
>   ventana de suscripción sigue visible.
> - Revisión de las 135 páginas (390 y 1280 px): sin más hallazgos.
>
> **2026-10-02 · PR #13 (`claude/resena-formulario`), fusionado con
> confirmación del propietario («Deploy»):**
> - Formulario de reseña en el celular: la fila Fotos/Video (grid) no encogía
>   por debajo del texto de los campos de archivo y la página pasaba de 390 a
>   763 px. Columnas `minmax(0,1fr)` y, bajo 520 px, una sola columna.
> - Quitar una reseña publicada: enlace «Rechazar» de su correo de moderación
>   (ahora dice «Reseña quitada»), o `node herramientas/resenas.mjs`
>   (`ocultar <id>` / `publicar <id>`; ocultar no borra).
> - **HALLAZGO SIN CORREGIR — almacenes de producción**: `_pedidos.mjs`,
>   `_inventario.mjs`, `_suscriptores.mjs` y `resenas.mjs` eligen el almacén
>   real solo si `process.env.CONTEXT === 'production'`, y en ejecución no lo
>   es: la tienda real guarda en `pedidos-pruebas` (45), `suscriptores-pruebas`
>   (9), `resenas-pruebas` (14) e `inventario-pruebas`, compartidos con las
>   vistas previas. Corregirlo pide migrar esos datos; espera decisión del
>   propietario (se le ofreció el 2026-10-02). Cualquier herramienta que lea
>   esos almacenes debe usar hoy los «-pruebas».
>
> **2026-10-02 · PR #15 (`claude/promo-lleva4-paga3`, incluye el PR #14
> `claude/checkout-una-pagina`), fusionado con confirmación del propietario
> («Deploy»):**
> - **Checkout de una página** (PR #14): sin cédula, sin pasos, sin volver a
>   preguntar la forma de pago del carrito (una línea con «Cambiar»), sin
>   pregunta de envío, sin «He leído y acepto» (línea «Al confirmar aceptas…»
>   con los tres enlaces), sin «Te puede interesar»; dedicatoria e
>   indicaciones plegadas tras una casilla. `documento` es opcional en
>   crear-pago y la hoja de despacho no imprime un «CC» vacío.
> - **Políticas al día** (envíos gratis sin mínimo pagando en línea,
>   contraentrega $20.000, Wompi, Resend, n8n; FAQ) y margen de las páginas
>   legales en el celular. `pruebas/regresion.js` amarra las tarifas de las
>   políticas a `catalogo.json`.
> - **Promo única «Lleva 4, paga 3»**: brazalete y charms cuentan igual; por
>   cada 4 piezas sale gratis la de menor valor, cíclica (8 → 2, 12 → 3).
>   Fuente: `PROMO` en tienda.js → `reglas.promo` (extraer_catalogo.py) →
>   `_precios.js` (`piezasGratis`, `calcular().gratis`, `detallar().gratis`) y
>   checkout.html; mismo desempate en los tres (a igual precio, charms antes
>   que el brazalete). **Ya no existen `escalaCharms`, `descuentoBrazalete` ni
>   `minCharmsParaDescuento`.** Banner fijo «ARMA TU SET… ¡LLEVA 4 Y EL 4° ES
>   GRATIS!», un solo recuadro en portada y fichas (sin cuadrícula ni selector
>   de paquetes), pieza gratis tachada con GRATIS en carrito, checkout y
>   correo, barra de 4 casillas. Kits, colecciones, FAQ, términos, hoja del
>   asesor, skill de Meta Ads y prompt del bot reescritos.
> - **Portada**: sin «Compra por categoría» (siguen en el menú ☰), reseñas en
>   carrusel con todas las de la tienda (con foto primero, las de texto con
>   recuadro de comillas), brazaletes y charms abren con lo más vendido
>   (`mas-vendidos`), brazaletes con solo el primer nivel y «Ver más», charms
>   favoritos en cuadrícula. **Sin botón flotante de WhatsApp**: el contacto
>   está en ☰ › Contacto (WhatsApp y correo).
> - **Fichas**: una sola sección de reseñas, «Lo que dicen nuestras clientas»,
>   con el formulario debajo (se quitó «Todas las reseñas de la tienda» de
>   fichas, kits y Más vendidos); «Completa tu set» a la vista en todas.
> - **Probado y descartado por el propietario**: carrito y pago en una sola
>   página completa de paleta clara (d076e5b, revertido en 54d5d77). No
>   volver a proponerlo igual.
> - **Pendiente**: el video del banner principal (lo graba el propietario);
>   revisar anuncios activos que mencionen el 30 % del brazalete o la escalera.
>
> **2026-10-04 · PR #19 (`claude/promo-3x2`, incluye el PR #18
> `claude/carrito-claro-addi`), fusionado con confirmación del propietario
> («Deploy»):**
> - **Promo «paga 3, lleva 1 gratis · paga 5, lleva 2 gratis»**, con tope:
>   con 4 piezas sale gratis la de menor valor, con 7 las dos de menor valor,
>   y con 8 o más siguen siendo 2 («dejemos la promoción hasta ahí»).
>   `PROMO={tramos:[[4,1],[7,2]]}` en tienda.js → `reglas.promo` →
>   `_precios.js` y checkout.html. Reemplaza «lleva 4, paga 3» cíclica. (Hubo
>   una versión intermedia «lleva 3, paga 2» que no llegó a producción: el
>   propietario la corrigió antes del deploy.)
> - **Carrito («Tu selección») en paleta clara**: bloque al final de
>   tienda.css que pisa las reglas oscuras; contraste WCAG AA en verde.
> - **Addi entre las formas de pago del checkout**: tercera opción; con Addi
>   aparece la cédula (obligatoria) y «Continuar por WhatsApp» abre el chat con
>   el pedido y todos los datos (piezas, talla, gratis, total, nombre, cédula,
>   celular, correo, dirección, barrio, ciudad, indicaciones). No crea pedido
>   ni aparta inventario: la venta se registra al aprobarse (registrar-venta).
> - **Descartado por el propietario el 2026-10-02**: carrito y pago en una
>   sola página completa (revertido). El carrito sigue siendo la hoja.
>
> **2026-10-08 · PR #22 (`claude/addi-integracion`), fusionado con
> confirmación del propietario («deploy»):**
> - **Addi integrado** (integración custom `zephoracharms-ecommerce` del portal
>   de aliados): «Pagar con Addi» ya no va a WhatsApp. `crear-pago` pide la
>   cédula, revisa los topes ($50.000 – $3.000.000), aparta 2 h 15 min y crea
>   la solicitud en Addi antes de los correos (si Addi no responde: libera y
>   ofrece WhatsApp). `addi-callback` (Basic Auth con las credenciales de
>   notificación, responde el mismo cuerpo) cierra el pedido con `_cierre.mjs`,
>   el mismo cierre que ahora usa `wompi-webhook`. `gracias.html?modo=addi`
>   consulta `estado-pedido`.
> - **Addi a la vista**: cuota «hasta 3 de $X sin interés» bajo el precio de
>   las fichas y bajo el total del carrito (sin interés solo hasta $600.000,
>   plan Addi Pago), recuadro bajo la promo en la portada, widget oficial de
>   Addi en las 135 fichas (no se ve hasta que Addi active la cuenta). La
>   píldora del hero se quitó a pedido del propietario.
> - **Correos**: con Addi dicen «ADDI — esperando que Addi apruebe» y «aprobado
>   por Addi» (no «Wompi»).
> - **Variables en Netlify** (secretas): `ADDI_CLIENT_ID`, `ADDI_CLIENT_SECRET`,
>   `ADDI_NOTIF_USUARIO`, `ADDI_NOTIF_CLAVE`; y `ADDI_ALLY_SLUG`. Claves en
>   `material-sin-publicar/claves-addi.txt` (nunca al repo).
> - **Ojo con las pruebas en la vista previa**: comparten `inventario-pruebas`
>   con producción. La prueba del propietario (ZC-261008-D3C41A3A) apartó las
>   2 Mickey y el Stitch; se liberó a mano y quedó `prueba-cancelada`.
>
> **2026-10-09 · PR #23 (`claude/fotos-hd`), fusionado con confirmación del
> propietario («deploy»):**
> - **Fotos de producto nítidas y con el mismo encuadre**: las 134 pasan de
>   440 px con la joya a tamaños distintos a cuadradas, fondo blanco, centradas
>   y con el lado largo de la joya al 90 % (pedido del propietario).
>   `assets/hd/<foto>.webp` 1200 px (galerías, compartir, fotos del bot) y
>   `assets/<foto>.webp` 600 px (rejilla, carrito). `?v=20261009` en todas.
> - **Fuentes**: 41 de Flow (1024 px, sin IA) y 93 ampliadas ×2 con Recraft
>   Crisp Upscale de Kie, que no redibuja (Topaz de Kie fallaba con «internal
>   error»; los fallos no cobran). Costo total 70 créditos ≈ USD 0,35; clave de
>   Kie en `C:\Users\Martin\anuncios-zephora\.env`. Revisadas una por una,
>   sellos S925 con zoom. Material y registro en `material-sin-publicar/fotos-hd/`.
>   Herramientas: `herramientas/fotos_hd.py` (arma assets/ y assets/hd/) y
>   `herramientas/fotos_kie.py` (solo para fotos NUEVAS de 440 px).
> - **Camaleón Verde**: la foto muestra la misma pieza en sus dos tonos; ahora
>   lo dice sobre la foto (`ANOTACIONES` en fotos_hd.py) y en la descripción
>   (`NOTAS_PIEZA` en gen_productos.py): cambia de color con la temperatura.
> - **Pendiente de fotos nuevas** (vienen así desde el original): Letra K
>   cortada en el borde; Ñ y Q usan la foto «LOVE».
>
> **Espera datos del propietario:** que Addi active la cuenta (su config
> pública dice `isActiveAlly: false`; el propietario lo gestiona en el portal
> o con soporte_aliados@addi.com); hora de corte y mensajería para 24 h en Bogotá (no se publica
> sin eso);  almacenamiento externo
> si se quieren videos largos en reseñas. Paleta: se mantiene la original.

> **2026-09-29 · Ventas manuales registradas; CAPI y hoja reparados. Sin
> código nuevo** (solo configuración de Netlify y n8n; un despliegue para que
> las funciones leyeran las variables). El `ARRANQUE-SESION.md` de ese día se
> escribió sin saber que `registrar-venta`, las claves, el arreglo de fotos
> del carrito y la suscripción ya estaban en producción desde los PR #5–#8.
>
> - **4 ventas registradas con `registrar-venta`** (vigentes): Tatán
>   `MAN-260929-F1F8CFE6`, Mari `-365BD9FE`, Stefanny `-5B62818C` (las tres
>   Addi, con pago `otro` y nota «Addi», porque la función no acepta `addi`)
>   y la letra S de regalo `-EE607645`. Las referencias anteriores del mismo
>   día quedaron anuladas (fueron reenvíos para que llegara el Purchase).
>   Corazón Luminoso talla 20 quedó en 0. La de Mariana (moño rosa talla 18)
>   entró por la web y no se registra.
> - **CAPI no mandaba nada desde el 2026-08-13:** `META_PIXEL_ID` en Netlify
>   apuntaba al píxel viejo `2130673404542988` (400 «object does not exist»).
>   Se quitó la variable: el código ya usa `1029982529813994` por defecto.
> - **Una venta de chat necesita celular o correo:** con solo el nombre, Meta
>   responde 400 subcódigo `2804050` («no hay suficientes datos de cliente»).
>   Mandar siempre `telefono` a `registrar-venta`.
> - **Hoja de inventario:** 403 porque la tienda manda la cabecera
>   **`X-Zephora-Token`** (`_hoja.mjs`) y la credencial de n8n tenía otro
>   nombre y otro valor. `HOJA_TOKEN` nuevo en Netlify y en la credencial
>   «Hoja Inventario (entrada)». Además, «Agregar Fila a Movimientos» fallaba
>   con 2+ piezas por petición («Multiple matches found», tapado por
>   `onError`): se cambió por un solo nodo que agrega o actualiza por
>   `referencia + id + talla`. Existencias sí se actualizaba.
> - **Pendiente:** cargar en Movimientos las ventas web que faltan (403 desde
>   ~2026-09-19 y pedidos de 2+ piezas desde el 2026-08-20). En Existencias,
>   cada pieza se corrige sola con su próxima venta; la verdad sigue siendo
>   `disponibilidad` (stock.json − Blobs), no la hoja.

**Rama de trabajo:** `claude/tienda-paginas-producto` (antes
`claude/zephoracharms-conversion-funnel-nom9ph`)
**Alcance:** todo el frente de tienda. **Regla 1 de `CLAUDE.md`**: una sola
sesión a la vez sobre `index.html`, `tienda.js`, `tienda.css` y los
generadores; quien los tome, que lo anote aquí antes de empezar (hoy, desde
el 2026-09-26, tras fusionar el PR #6, nadie los tiene reclamados).

### Lo primero que hay que entender: qué NO detectan las pruebas

Este es el aprendizaje más caro de la jornada del 2026-09-19, y vale más que
cualquier lista de tareas. **Tres fallos reales llegaron a producción con la
suite en verde y el despliegue limpio:**

1. **Una página que nadie enlazaba.** `coleccion-marvel.html` estuvo un día
   desplegada sin que ninguna otra página apuntara a ella. Respondía 200.
2. **Enlaces que no hacían nada.** En `kits.html`, cuatro de los seis enlaces
   del menú eran anclas a secciones que solo existen en la portada, y los dos
   logotipos apuntaban a `#top` —el principio de la propia página—, así que no
   había forma de volver al inicio. HTML válido, cero errores.
3. **Secciones sin un solo estilo.** Las de la primera página de colección
   salieron crudas porque usé clases que no existían en `tienda.css`. Las
   pruebas de datos pasaban: el carrito calculaba bien.

Los tres los encontró **una persona mirando el sitio**, no una batería. La
regla que sale de aquí, y que este encargo necesita porque va a producir muchas
páginas:

> **Ningún cambio visual se da por bueno sin verlo renderizado**, y ninguna
> página nueva sin comprobar (a) quién la enlaza, (b) que sus enlaces lleven a
> algún sitio, y (c) que sus secciones tengan estilos.

En el entorno de ejecución remota se puede levantar `python3 -m http.server` y
mirar con Playwright (`pruebas/node_modules` ya lo trae). **La red hacia
`zephoracharms.com` está bloqueada por política**, así que contra producción no
se puede verificar desde aquí: eso lo hace el propietario.

### Qué está en el aire hoy

Último despliegue: `6aaeb1e2`, commit `1570d5a`, 2026-09-19 16:01 UTC.

- **Los charms son Plata Esterlina 925 con sello grabado; los brazaletes son
  baño de plata** sobre base de latón de calidad joyería con e-coating. Los tres
  niveles de brazalete valen **$78.000 / $82.000 / $88.000**. Revertido el
  2026-09-22 — ver esa entrada antes de tocar nada de material.
- **`tienda.css` y `tienda.js`** — el CSS y el motor del carrito salieron de
  `index.html`. Los comparten la portada y todas las páginas generadas.
- **`coleccion-marvel.html`** — 15 piezas, generada.
- **`kits.html`** — cuatro kits con la escalera de descuento aplicada a cada
  uno. **Sin descuento propio**: decisión del propietario, y por eso
  `_precios.js` no se tocó.
- **Franja de atajos** en la portada: Kits · Marvel · Brazaletes · Charms.
- **El bot de WhatsApp** al día en material y sin precios escritos a mano.

### Beneficios gratis, Addi y promo (2026-09-21) — ya en `main`

> *2026-11-12:* esta rama y `claude/charming-sagan-l4q2eq` ya están enteras
> en `main` (`git merge-base --is-ancestor`); el aviso de «sin fusionar» de
> abajo es historia. La promo que se nombra aquí tampoco es la vigente: ver
> CLAUDE.md § *El tercer dije*.

Rama `claude/beneficios-gratis-addi-promo`, sobre `main` en `503cd3a`. A pedido
directo del propietario: explotar en la página lo que ya se regala con la
compra, y hacer más visible la financiación con Addi. **Solo copy y
maquetado — `tienda.js` y `_precios.js` sin tocar, ninguna mecánica de precio
cambió.**

- **Promo reescrita.** «Lleva 4, paga 3» pasó a «Paga 3 y llévate el 4º
  gratis» (banner) y «Paga 3, el 4º gratis» (escalera). Se confirmó con el
  propietario que la promo real es de 4 charms, no de 3 como se dijo al
  pedirlo — la mecánica no cambió, solo el rótulo.
- **Empaque gratis (caja, paño, tarjeta con dedicatoria) ahora se dice en
  tres sitios:** la franja de beneficios de la portada (`.bens`, ahora con 5
  columnas en escritorio), el carrito (`.sheet-tot`) y el resumen de
  `checkout.html`. El paño nunca se había mencionado en el sitio — el
  propietario confirmó que ya se incluye, así que es copy nuevo sobre un
  hecho viejo, no un beneficio nuevo que haya que empezar a dar.
- **Addi, más visible, sigue sin ser un botón de pago real.** Wompi no lo
  soporta (ver § *Addi* más arriba) y esa decisión no cambió. Se agregó
  «Difiere tu compra hasta en 3 cuotas sin interés con Addi» en el carrito y
  un aviso equivalente en el paso de pago de `checkout.html`, ambos apuntando
  a WhatsApp con `data-wa="pagos"`. `checkout.html` no tenía el listener
  genérico de clics a `wa.me` que sí tiene `tienda.js`; se le agregó uno
  mínimo, solo para enlaces `data-wa` ya presentes al cargar, para no dejar
  ese clic sin medir.
- **`.sheet-tot` es del bloque `chrome` que `gen_colecciones.py` copia de
  `index.html`** — el cambio ahí se propagó a `kits.html` y
  `coleccion-marvel.html` corriendo el generador (`python
  herramientas/gen_colecciones.py --escribir`), no editándolos a mano.
- **Verificado sin navegador:** sintaxis de los `<script>` inline
  (`node --check`), balance de etiquetas HTML (`html.parser` de Python) y de
  llaves en `tienda.css`, y el generador corrió limpio las dos veces.
- **Sin verificar: cómo se ve renderizado de verdad.** Es justo la regla de
  este encargo (arriba: *ningún cambio visual se da por bueno sin verlo*).
  Esta sesión corre en Windows, donde Playwright ya dio problemas antes
  (queda memoria de eso); no se reintentó aquí. **Falta que alguien lo mire
  con el sitio servido, o revisar en `zephoracharms.com` tras fusionar**,
  antes de dar esto por terminado. Puntos a mirar primero: que las 5 columnas
  de `.bens` no se vean apretadas en escritorio, y que los tres avisos
  nuevos del carrito no lo hagan crecer más de lo que cabe en pantalla.
- **Además, en la misma rama (2026-09-22):** foto y nombre de
  `luciernaga-you-are-my-light` cambiados a pedido del propietario — la
  foto de cristales de colores no era la pieza real, la reemplazó por la
  que mandó él, y el nombre visible pasa a **«Luciérnaga Evangeline»**.
  El `id` interno no cambió (lo usan `stock.json`, `catalogo.json` y el
  feed de Meta), solo el archivo de la foto (misma ruta,
  `?v=20260922`), el nombre en `index.html`/`tienda.js`, y
  `catalogo.json` regenerado con `extraer_catalogo.py`.

**Ojo al fusionar: hay otra rama esperando además de esta.**
`claude/charming-sagan-l4q2eq` (otra sesión, 2026-09-22) está pusheada
con la reconciliación de inventario del conteo físico —renombra tres
Muranos («Bola» → «Murano») y ajusta `stock.json`—, también sobre
`503cd3a`. No toca los mismos archivos que esta rama en las mismas
líneas (ni el mismo producto), así que no debería haber conflicto real,
pero **las dos siguen sin fusionar a `main`** — alguien tiene que
mezclar ambas, revisar que `extraer_catalogo.py` corrido después del
merge deje un `catalogo.json` consistente con las dos series de
cambios, y solo entonces desplegar.

### Lo que falta, por orden de impacto

1. **La prueba de compra real de punta a punta.** Comprar un brazalete a
   $118.000 y confirmar que Wompi cobra exactamente eso. **Arrastra desde el
   2026-09-18 y solo la puede hacer el propietario.** Hasta que no esté hecha,
   el cambio de precios no está confirmado contra dinero real.
2. ~~**La página de kits no avisa si una pieza se agotó.**~~ **Resuelto
   2026-09-20.** Cada paso de la escalera (`.kit-paso`) ya trae en
   `data-piezas` los ids que necesita (generador: `gen_colecciones.py`), y
   `tienda.js` los revisa contra el mismo `agotado()` que usa el resto del
   sitio en cuanto carga `stock.json`. Si algún id falta, ese paso —solo ese,
   no el kit entero— se convierte en un enlace a WhatsApp con `waEncargo()`
   (el mismo patrón que ya existe para charms sueltos), en vez de prometer un
   carrito que el checkout rechazaría. Si la pieza agotada es el brazalete
   base, los cuatro pasos caen porque todos lo incluyen — no hizo falta
   caso especial. Probado a mano con Playwright vaciando temporalmente
   `stock.json` (nunca comiteado así): un charm agotado bloquea solo el paso
   que lo necesita, el brazalete agotado bloquea los cuatro. Sigue siendo
   conteo estático de build, no lo apartado en vivo —igual que el resto de
   `tienda.js`—, así que puede tardar hasta el próximo build en reflejar una
   venta que agote justo en ese momento.
3. **Creativo nuevo para la pauta.** El argumento que queda en pie: **con
   brazalete el tercer dije cuesta $44.050 en vez de $95.000** (recalculado con
   `calcular()` el 2026-09-22; con el brazalete a $118.000 eran $32.050 — al
   bajar el brazalete, el 30% que se le descuenta pesa menos, así que el tercer
   dije sale *más* caro). El de «todo es Plata 925» ya no es cierto y no puede
   usarse. Los seis anuncios activos no mencionan precio ni material, así que
   tampoco ahora hubo que pausar ninguno.
4. **Reponer inventario.** Sigue siendo el cuello de botella real del negocio,
   no la pauta: faltan 14 letras que nunca se compraron. Ver `CLAUDE.md`.
5. **Las secciones que faltan:** Brazaletes, Destacados y «Para regalar».
   Símbolos es la mejor colección temática que nadie ha pedido —21 de 29 piezas
   con 3+ unidades—. **Disney, Zodiaco, Pixar y Profesiones NO se pueden hacer
   todavía**: tienen 1, 0, 0 y 0 piezas con inventario suficiente. Una página de
   agotados convierte peor que no tenerla.
6. **`anular-venta.mjs` no corrige el `Purchase` que ya salió a Meta** —
   § Pendientes 7, baja prioridad.
7. ~~**Los pasos de la escalera de kits armaban el carrito con dijes elegidos
   por el sistema, no por la clienta.**~~ **Resuelto 2026-09-20, a pedido
   directo del propietario tras verlo en su celular** (ver captura de
   `kits.html`): pedía «brazalete + 2 dijes» y la tienda le ponía dos dijes
   cualquiera en el carrito sin que él los hubiera tocado. El enlace de cada
   paso ya solo pone el brazalete (`p=`); los dijes del kit van en `sug=` y
   **nunca entran solos al carrito** — `tienda.js` los resalta en el
   catálogo (borde rosa + etiqueta «Sugerido»), abre el catálogo completo y,
   si comparten categoría (el caso normal), filtra a esa categoría con el
   mismo `aplicarFiltro()` que ya usan las tarjetas de la portada — si no,
   el filtrado se salta y queda «Todos», nunca oculta piezas. Un aviso
   arriba del catálogo (`.sug-banner`) explica qué está pasando. El
   descuento que se gana al agregarlos se ve en el resumen del carrito que
   **ya existía** (`#row-save`, `#desc-nota`) — no hubo que inventar una
   segunda forma de mostrarlo. Probado de punta a punta con Playwright:
   aterrizar con `sug=spider-man,esfera-telarana-spider-man,mascara-spider-man-roja`
   filtra a Marvel, resalta los tres, y agregarlos uno por uno con clics
   normales de "Agregar" llega exactamente a $324.850 / ahorras $78.150 —
   los mismos números que muestra kits.html para "3 dijes". `k=` en el
   enlace es solo el nombre del kit para ese aviso; se arma con nodos de
   texto, no `innerHTML`, porque viene de la URL.
8. ~~**La franja de atajos (Kits · Marvel · Brazaletes · Charms) ocupaba media
   pantalla en celular antes del catálogo, y solo existía en la portada.**~~
   **Resuelto 2026-09-20, a pedido del propietario.** Se movió a un menú (☰)
   nuevo junto a la lupa de la cabecera, y se agregó un quinto ítem, **Envíos**
   (`envios-y-devoluciones.html`). Como `<header class="top">` es un bloque
   compartido (`bloques()` en `gen_colecciones.py`), el menú aparece también en
   `kits.html` y `coleccion-marvel.html` sin tocarlas a mano — antes esos
   atajos solo existían en la portada. `checkout.html` y las páginas legales
   tienen su propia cabecera simplificada (sin lupa tampoco) y se dejaron
   igual, a propósito: no es el lugar para invitar a navegar afuera. El menú y
   la búsqueda se cierran entre sí para no superponerse. Probado con
   Playwright en las tres páginas: abre, navega, cierra con clic afuera.

### Trampas que ya se pagaron — no redescubrirlas

- **`tienda.js` da por hecho el diseño de la portada.** Accede sin protección a
  unos 60 elementos por `id`, y antes también al carrusel del hero por clase.
  Una página generada a la que le falte uno **se queda sin carrito entero**: las
  tarjetas se ven, se tocan, y no pasa nada. Por eso las páginas generadas
  llevan contenedores vacíos al final del HTML. **Al hacer una página nueva,
  mirar la consola del navegador.**
- **La cabecera que se copia de `index.html` trae enlaces relativos a esa
  página.** `arregla_nav()` en el generador lo resuelve: un ancla se respeta si
  esa sección existe aquí, y si no, se reescribe hacia `index.html`.
- **El precio vive en cuatro sitios** —`DATA` en `tienda.js`, las tarjetas de
  `index.html`, los encabezados de nivel, y `stock.json`— y de ahí sale
  `catalogo.json`, que es lo que lee el servidor al cobrar. **Cambiar precios
  por `id`, NUNCA por número:** ocho charms valen exactamente lo mismo que un
  brazalete, y un buscar-y-reemplazar por cifra les cambia el precio sin dar
  ningún error.
- **Al tocar `tienda.js` hay que correr `extraer_catalogo.py`.** Si no, el
  servidor cobra con datos viejos. El extractor se para con un error en vez de
  escribir un catálogo a medias; eso ya salvó una.
- **`generado` de `stock.json` es un interruptor, no una fecha.** Cambiarlo
  pone a cero lo vendido de todo el catálogo.
- **Un número de precio que no se pueda reproducir con `calcular()` no se
  escribe.** Ni en una página, ni en un documento, ni en un guion.
- **El prompt del bot de WhatsApp está escrito SIN TILDES.** Buscar «baño» o
  «latón» devuelve cero y hace creer que está limpio.
- **Solo `main` despliega**, y cada despliegue son ~15 créditos. Un push que
  solo cambia `.md` se salta el despliegue (regla `ignore` de `netlify.toml`),
  así que documentar es gratis. **Volver a la rama después de empujar `main`**:
  ya pasó quedarse en `main` y commitear ahí sin querer.
- **`regresion` y `dudas` fallan en el entorno remoto** por elementos que no se
  hacen visibles, no por el código. Se comprobó con `git stash` contra `main`.
  Todo lo demás tiene que estar en verde.

### Cómo trabajar en bucle

La skill `/loop` de Claude Code repite un encargo por intervalos o se
autorregula. Para este frente, un ciclo que funciona:

1. **Mirar** una página renderizada (Playwright, celular a 390px primero: por
   ahí entra casi toda la venta).
2. **Elegir un fallo concreto** — algo que confunda, mienta o no lleve a
   ninguna parte. No refactorizar por gusto.
3. **Arreglarlo en el generador** si la página es generada, nunca en el HTML
   de salida: la próxima corrida lo pisa.
4. **Suite completa** (`bash pruebas/correr.sh`) y volver a mirar el render.
5. **Desplegar junto con otros cambios**, no de a uno: son ~15 créditos cada
   vez.
6. **Anotar aquí** lo aprendido, sobre todo lo que las pruebas no detectan.

**Qué significa «convertidor» en este sitio, con datos y no con opinión:** de
quien aterriza, el 35% agrega al carrito —eso está sano—; de ahí a iniciar
checkout cae al 31%, y esa es la fuga real. El cuello no es el configurador.
Medir siempre en checkouts, nunca en clics: el anuncio con mejor CTR de la
cuenta (15,43%) fue de los peores en conversión.

---

## Kits, atajos en la portada y la colección enlazada — 2026-09-19

**Está en el aire.** Despliegue `6aaeaf8fbcc64e0008b25006`, commit `4caad3c`,
publicado a las 15:52:06 UTC, 22 segundos de construcción, sin errores. 8
archivos nuevos —3 páginas generadas, entre ellas `kits.html`—, 16 funciones,
14 redirecciones y 7 reglas de cabecera. El escaneo de secretos revisó 268
archivos y no encontró ninguno.

**Salió junto con el trabajo de la otra sesión** (`envio-estado`, PR #1): su
rama ya había mezclado la nuestra, y al actualizar contra `main` no hubo un
solo conflicto. Aun así se comprobó a mano lo que un merge limpio puede borrar
en silencio —**los dos `fbq('init')` en las cuatro páginas, las cabeceras
`no-cache` de `tienda.css` y `tienda.js`, y los 135 precios cuadrados entre
`tienda.js`, `catalogo.json` y `stock.json`**—, porque limpio no significa
correcto. Su batería de envío-estado quedó en verde también.

### `kits.html` — cuatro kits, y la escalera aplicada a cada uno

La página a la que apunta la pauta. Cada kit muestra el mismo conjunto a 1, 2,
3 y 4 dijes con lo que cuesta en cada escalón, así el descuento progresivo se
ve aplicado sobre lo que la clienta mira y no como una regla abstracta en otra
sección. **El escalón de 3 va marcado**: es donde entra el 30% del brazalete
además de la escala por cantidad, y el descuento salta de ~5% a ~20%.

| Kit | 1 dije | 2 | 3 | 4 |
|---|---|---|---|---|
| Spider-Man | $213.000 | $292.800 | **$324.850** | $367.600 |
| Vengadores | $213.000 | $292.800 | **$324.850** | $367.600 |
| Fe y Protección | $204.000 | $276.240 | **$308.700** | $343.600 |
| Azul Profundo | $220.000 | $288.880 | **$315.900** | $351.600 |

**DECISIÓN DEL PROPIETARIO: los kits NO llevan descuento propio.** Se evaluó
añadir uno —incluso con los números sobre la mesa, que daban margen de sobra— y
se descartó a favor de enseñar la escalera que ya existe. La consecuencia buena
es que **`_precios.js` no se tocó**: el archivo que firma el cobro quedó igual,
y ningún kit puede prometer un número que el checkout no vaya a cobrar, porque
cada precio sale de `calcular()`.

Un kit es **un enlace con el carrito ya armado** (`?p=`), el mismo formato que
ya usan el rescate y el bot de WhatsApp. El brazalete va **sin talla** a
propósito: la elige la clienta.

> **Por qué el kit no se definió como «exactamente estas piezas».** Con esa
> regla, añadir un quinto dije habría hecho perder el descuento y **subir el
> total $108.000 por un dije de $95.000** — añadir una pieza costaría más que la
> pieza. Se calculó antes de escribir nada. Si algún día se retoma el descuento
> propio de kit, la regla tiene que ser «el carrito **contiene** el kit».

`assets/kits.json` es dato editable a mano: añadir un kit no es tocar código.

### Los atajos, y una página que estuvo un día huérfana

**`coleccion-marvel.html` se desplegó el 2026-09-18 sin que ninguna página del
sitio la enlazara.** Solo se llegaba por el anuncio. La suite pasó y el
despliegue salió limpio: **ni las pruebas ni Netlify detectan una página
inalcanzable**. Al publicar una página nueva, comprobar a mano quién la enlaza.

Se añadió una franja de cuatro atajos bajo la barra de beneficios —Kits,
Marvel, Brazaletes, Charms— y la tarjeta de categoría de Marvel ahora lleva a su
página. **Hubo que quitarle el `data-cat`**: el manejador de `tienda.js`
intercepta las tarjetas que lo llevan, así que con él puesto el clic nunca
habría salido de la portada.

> **Las tarjetas de categoría SÍ filtran**, por `data-cat` desde `tienda.js`. El
> `href="#charms"` es solo el respaldo sin JavaScript. Queda escrito porque en
> la conversación se afirmó lo contrario —que las seis hacían lo mismo— y era
> falso: se leyó el HTML sin leer el manejador.

Tres conteos que estaban desactualizados y ahora salen del catálogo: Marvel
decía 9 charms y son 15, Símbolos decía 31 y son 29, y el atajo de Charms dice
117, no 135 —135 es el catálogo entero, con los 18 brazaletes dentro—.

También se corrigió que las páginas generadas enlazaban `tienda.css` **dos
veces**: el bloque extraído de `index.html` ya terminaba en ese `<link>` y la
plantilla ponía otro. No rompía nada, pero lo iba a heredar cada colección
nueva.

### Qué falta

1. **La prueba de compra real de punta a punta** sigue pendiente desde el
   despliegue anterior: un brazalete a $118.000, mirando que Wompi cobre eso.
   La red hacia el sitio está bloqueada por política en el entorno remoto, así
   que esto solo se puede hacer desde fuera.
2. **La página de kits no avisa si una pieza se agotó.** `disponibilidad.mjs`
   protege el cobro, pero con la pauta apuntando ahí y **3-4 kits de stock de
   cada uno**, se va a notar rápido.
3. **Creativo nuevo para la pauta:** todo el catálogo es Plata 925 con sello, y
   el tercer dije cuesta $32.050 en vez de $95.000. Ninguna de las dos cosas
   está dicha en ningún anuncio.

## Plata 925 en todo, precios nuevos de brazalete y la primera colección — 2026-09-18

**Está en el aire.** Despliegue `6aad81721f0dd1000817b2be`, commit `3193789`,
publicado a las 18:23:04 UTC, 20 segundos de construcción, sin errores. 19
archivos nuevos, 14 funciones desplegadas, 12 redirecciones y **7 reglas de
cabecera** (eran 5: las dos nuevas son el `no-cache` de `tienda.css` y
`tienda.js`). El escaneo de secretos revisó 261 archivos y no encontró ninguno.

### Lo que cambió, en ocho commits

| | |
|---|---|
| `b8ab95c` | Anota el hueco de `anular-venta.mjs` con Meta CAPI (§ Pendientes 7) |
| `93389ed` | Saca el CSS y el motor del carrito de `index.html` a `tienda.css` y `tienda.js` |
| `ebdb9e8` | `coleccion-marvel.html`, primera página de colección, generada |
| `59d2c90` | Estilos de las páginas de colección |
| `9650110` | Arregla el extractor de catálogo, que la extracción dejó sin fuente |
| `8e234d9` | **Brazaletes a Plata 925 y precios a $118.000 / $138.000 / $158.000** |
| `1d3b1e9` | Corrige el apunte de Addi: sí se acepta, fuera de la pasarela |
| `3193789` | Foto de la Pulsera Avengers en la portada de la colección |


### 2026-09-22 · Revertido: los brazaletes vuelven a baño de plata, pisos a 78/82/88

El dato del proveedor del 2026-09-18 era erróneo. **Los charms siguen siendo
Plata Esterlina 925 con sello grabado; los brazaletes son baño de plata** sobre
base de latón de calidad joyería con capa e-coating, como antes de `8e234d9`.
Y los tres niveles pasan de $118.000 / $138.000 / $158.000 a
**$78.000 / $82.000 / $88.000**.

**Por qué este cambio era más peligroso que el del 18**, y qué se hizo:

1. **Los tres pisos nuevos coinciden con precios que ya tienen 30 charms** — 5
   en $78.000, **22 en $82.000**, 3 en $88.000. Un `sed` por número habría
   movido 22 charms sin error visible, y **contar piezas por precio tampoco
   sirve para verificar**, porque no distingue un brazalete de un charm. Se
   cambió y se verificó **por `id`**, los 18. Comprobado: 0 charms movidos.
2. **El material iba en dirección contraria al precio.** De las 148 apariciones
   de «Plata 925», la mayoría son charms, que siguen siéndolo: un
   buscar-y-reemplazar global habría borrado la afirmación *correcta* de 117
   piezas. El discriminador es `pc-mark--b` (18 brazaletes) frente a `pc-mark`
   (91 charms) en `index.html`, y el `if(esB)` en `tienda.js`, `checkout.html`
   y `disponibilidad.mjs`.
3. **El texto viejo estaba íntegro en git**, en `8e234d9^`. La parte de material
   se restauró desde ahí en vez de reescribirla — importa sobre todo en la
   respuesta de níquel/hipoalergenia, que es la única con consecuencia
   sanitaria y no se debe redactar de nuevo a ojo.

**Lo que había publicado y era falso**, ya corregido: la FAQ afirmaba
literalmente **«No son baño de plata: son plata»**, y esa frase estaba
duplicada en el **JSON-LD `FAQPage`**, que es lo que indexa Google; y
`terminos-y-condiciones.html` declaraba el material en **cláusula contractual**,
con la Ley 1480 citada en la misma página. Los dos regenerados y verificados.

**Consecuencia comercial que conviene no pasar por alto:** el argumento del
tercer dije se debilita. Pasa de $32.050 a **$44.050**, porque el 30% de
descuento del brazalete se calcula sobre un brazalete más barato.

**Cuarta fuente de precio, y casi se escapa: `stock.json`.** No la escribe
`extraer_catalogo.py` —la mantiene `herramientas/reponer.mjs` desde la hoja de
cálculo— así que regenerar el catálogo **no la toca**. Y sí lleva `precio`:
`disponibilidad.mjs:104` lo lee de ahí, que es **lo que el bot de WhatsApp le
cotiza a la clienta**. Sin corregirla, el bot habría dicho $118.000 mientras la
web cobraba $78.000. Se corrigió por `id`, **sin tocar `generado`**, que es el
interruptor con el que `_inventario.mjs` detecta un conteo nuevo: cambiarlo
habría reseteado la cuenta de vendidos.

> Y la lección de verificación, que es peor que el fallo: la primera
> comprobación cruzada **dio verde sin comprobar nada**. `items` de
> `stock.json` es un diccionario por `id`, y se leyó como lista de objetos con
> campo `id`; el mapa salió vacío y los 135 contrastes se saltaron en silencio.
> Una verificación que no puede fallar no es una verificación: **que imprima
> cuántas piezas comparó**, no solo que no encontró nada.

Verificado: 18 brazaletes a 78/82/88 coincidiendo en `tienda.js`,
`catalogo.json` y `stock.json` — 135 piezas contrastadas, 0 desajustes · 0 charms con precio movido ·
0 sellos `pc-mark--b` diciendo 925, 91 sellos de charm intactos · `precios.js`,
`stock.js`, `checkout.js`, `disponibilidad.js`, `enlace.js`, `armar-carrito.js`
en verde · ficha de brazalete, kits, marvel y FAQ comprobadas en el navegador,
sin errores de JS. `dudas.js` y `regresion.js` siguen fallando por entorno
(timeout antes de la primera aserción, 0 comprobaciones corridas), así que la
guarda invertida de `dudas.js` se verificó a mano contra el DOM.

**Al mezclar con `main` apareció el riesgo documentado del repo**, y conviene
saber cómo se resolvió: `main` traía 13 commits, entre ellos un conteo físico
de inventario del 2026-09-22 y el renombrado de la línea de muranos
(`Bola` → `Murano`) más `Luciérnaga Evangeline`. Ocho archivos se tocaban por
ambos lados, **incluidos los tres que llevan precio**. El único conflicto que
git marcó fue la tabla `DATA` de `tienda.js`; los otros siete los fusionó solo,
que es justo el modo de fallo peligroso. Se resolvió tomando **`main` como
base** —sus 4 renombrados y su conteo— y reaplicando encima **solo los 18
precios de brazalete, por `id`**. Después se regeneró todo lo derivado y se
contrastaron de nuevo las 135 piezas: 0 desajustes, los nombres de `main`
intactos y los 18 precios puestos.

**Desplegado y publicado el 2026-09-22.** Despliegue `6ab30993`, commit
`965a206`, publicado a las 23:05 UTC en 19 s, 16 funciones y 13 archivos
nuevos. Y **el bot de WhatsApp quedó actualizado en la misma tanda**, que es lo
que evita la contradicción: el prompt en vivo (workflow `74TjEtDnn940jh9k`,
versión activa `5093ad1a`) afirmaba que los brazaletes eran 925 en cinco
puntos y, peor, **prohibía expresamente decir «baño de plata»** y traía el
ejemplo de la regla dura invertido. Corregidos los cinco, con la sección de
oxidación distinguiendo ahora la plata del baño con e-coating. Verificado
leyendo la versión **publicada**, no el borrador; los otros 28 nodos intactos.

> Recordatorio para la próxima: **el archivo del repo y el prompt del bot son
> dos copias distintas**. Cambiar `automatizaciones/prompts/asesor-whatsapp.md`
> no toca el bot en vivo, y el bot no se entera de un despliegue de la web.

**Corrección del 2026-09-23, y es la parte que importa:** ese recordatorio
señala el archivo equivocado. `automatizaciones/prompts/asesor-whatsapp.md`
**no es** la copia del bot: es otro artefacto, un asesor en modo borrador con
`{{DISPONIBILIDAD_JSON}}` pegado a mano que nunca se desplegó. La copia exacta
del prompt en producción —carácter por carácter, con la versión publicada
anotada— vive en `automatizaciones/n8n/prompt-asesora.md`, y la revisa
`pruebas/prompt-bot.js` en cada corrida.

O sea que **hay dos archivos que parecen ser el prompt del asesor de WhatsApp**,
con nombres lo bastante parecidos como para confundirlos, y ya se confundieron.
El bot quedó bien porque se editó también en n8n, por otra vía; si solo se
hubiera tocado el archivo, la corrección no habría llegado a ninguna clienta.
Puestos avisos cruzados en los dos `README.md` de esas carpetas. No se
fusionaron los archivos porque no son lo mismo: uno está vivo y el otro es una
idea guardada.

**Lo que se arregló ese mismo día**, todo copias que habían pasado a afirmar
925 en el giro del 18 y seguían afirmándolo después del giro del 22:

- `automatizaciones/n8n/prompt-asesora.md` — sincronizado con la versión viva
  `5093ad1a`. (El bot en sí ya estaba bien.)
- `pruebas/prompt-bot.js` — **la prueba afirmaba la falsedad y la exigía.**
  Escribía la verdad a mano, así que en el segundo giro no solo no avisó: pasó
  a poner en rojo cualquier prompt correcto. Ahora lee los dos materiales de los
  campos `material` de `disponibilidad.mjs` y comprueba la dirección, sea cual
  sea. Si vuelve a girar, la prueba gira sola. Verificado con el prompt viejo
  delante: tres comprobaciones en rojo.
- `herramientas/hoja_para_asesor.py` y su PDF — es lo que se le carga a un
  asesor de IA externo, así que estaba diciéndole a una clienta que el brazalete
  era plata. Mismo arreglo de raíz: el material sale de `disponibilidad.mjs`.
  **Borrado el PDF del 20**, que ya no se puede usar. El del 23 lo reemplaza.
- `README.md` — el bloque de materiales decía «todo es plata» en el documento
  de entrada del repo.

### 2026-09-22 (tarde) · Once textos que se escaparon, y la ficha que se «trababa»

El propietario lo encontró mirando el sitio en su iPhone, con la suite en
verde. **Las dos cosas que fallaron son las dos que esta sección ya advertía.**

**1 · Textos.** La corrección de la mañana cambió el material donde el código
bifurca por tipo de pieza (`pc-mark--b`, `if(esB)`, `disponibilidad.mjs`) y
las páginas generadas, pero **dejó intactas las frases de marketing que meten
a los dos materiales en una sola afirmación**: el título y los cuatro
metadatos, el JSON-LD, la barra de beneficios («Charms y brazaletes en Plata
Esterlina 925»), la cabecera **PASO UNO · El brazalete** («En Plata Esterlina
925 legítima, con el sello S925 grabado»), la lista de compra tranquila
(«Materiales garantizados: … tanto en charms como en brazaletes») y el pie.
Once sitios.

> **Por qué no los vi:** verifiqué con `grep` por las cadenas que sabía que
> había cambiado, y conté sellos. Ninguna de esas comprobaciones puede
> encontrar una frase que nunca toqué. **La búsqueda buena no es «¿cambié lo
> que quería?» sino «¿queda algo que nombre brazalete y 925 en la misma
> línea?»** — ese grep los saca los once de golpe, y es el que queda escrito
> aquí para la próxima vez que cambie un material.

También quedó un comentario en `index.html` que decía «la afirmación de
material no se toca — decisión del propietario, 2026-09-18» y congelaba la
versión vieja. Reescrito para que diga lo contrario: esa línea nombra **dos**
materiales a propósito y unificarla vuelve a publicar la falsedad.

**2 · La ficha se sentía trabada en iOS.** Dos causas sumadas, y ninguna
aparece en las pruebas porque **ninguna es un error: es comportamiento
correcto de CSS**.

- `body{overflow:hidden}` **no bloquea el scroll en Safari de iOS**. La ficha
  es `position:fixed`, así que el dedo arrastraba el fondo por debajo: se mueve
  algo, pero no lo que estás mirando. Lo único que lo bloquea de verdad es
  fijar el propio `body`, guardando y devolviendo la posición.
- Y al devolverla, `html{scroll-behavior:smooth}` convertía el salto en **un
  barrido de más de un segundo desde arriba**. Medido: al cerrar iba por 94 px
  y solo llegaba a los 3.339 guardados pasado 1,2 s. Eso es literalmente «se
  queda corrido». Se arregla con `behavior:'instant'`.
- De paso, `overscroll-behavior:contain` en la capa y en la caja, y
  `touch-action:pan-x` en la galería, para que arrastrar en vertical **sobre
  la foto** lo reciba la ficha y no la tira horizontal.

El bloqueo lo lleva ahora un **contador**, porque la ficha y la hoja del
carrito lo comparten: cerrar la ficha abierta desde el carrito no debe soltar
el fondo mientras el carrito siga abierto.

Comprobado con navegador en iPhone 13 y Pixel 7: fondo no movible con la ficha
abierta, posición recuperada exacta (3339 → 3339) medida a los 120 ms sin dar
tiempo a ninguna animación, y el `body` vuelve a `static` tras dos aperturas
seguidas. Las ocho pruebas del dinero, en verde.

#### La causa de verdad de la ficha trabada: `display:grid` con `max-height`

Lo de arriba (el bloqueo de fondo y el `behavior:'instant'`) era real y hacía
falta, **pero no era esto**. El propietario volvió a reportarlo tras ese
despliegue, con capturas donde la foto se queda clavada arriba y el texto pasa
por debajo, cortado.

`.fx-box` era `display:grid` con `max-height:90dvh`. **Una rejilla con alto
máximo dimensiona sus filas automáticas contra el alto disponible, no contra su
contenido.** Medido en iPhone: la ficha da 598 px, la foto 358 y el texto 836
—1.194 en total—, pero las filas se apretaban hasta sumar **864**. Cada
elemento desbordaba *su* fila y se pintaba sobre la siguiente. 330 px de
solapamiento. El scroll funcionaba perfectamente; lo que estaba roto era la
maquetación.

En una sola columna no hay nada que rejillar: son dos bloques apilados.
`display:block` de base, y la rejilla solo dentro de `@media(min-width:700px)`,
que es donde de verdad hace falta para las dos columnas.

Verificado: contenido 1.194 = desplazable 1.194 en iPhone 13 y 1.196 = 1.196 en
Pixel 7, la foto sale de la pantalla al desplazar (33 → −367 px), y escritorio
sigue a dos columnas. Revisado también **mirando la captura**, no solo los
números.

> **La lección, que es la misma tres veces hoy:** las tres veces el fallo lo
> encontró el propietario mirando el sitio, con la suite en verde, y las tres
> veces yo había verificado lo que había cambiado en vez de lo que el cliente
> ve. Aquí además me quedé en la primera causa plausible —el scroll— y la
> arreglé sin comprobar que fuera *la* causa. Medir `scrollHeight` contra la
> suma de los hijos habría señalado la rejilla en un minuto.

Para este caso queda una comprobación reproducible: **en la ficha, la suma de
los altos de `.fx-ph` y `.fx-tx` tiene que ser igual al `scrollHeight` de
`.fx-box`.** Si no cuadra, hay solapamiento, y ninguna prueba de datos lo ve.

**Pendiente, y solo lo puede hacer el propietario:** comprar un brazalete de
**$78.000** y confirmar que Wompi cobra exactamente eso. Es la única prueba de
que `catalogo.json` se regeneró de verdad.

### Los brazaletes son Plata 925, no baño

**Decisión del propietario con confirmación del proveedor (2026-09-18):** todo
el catálogo es Plata Esterlina 925 legítima **con sello S925 grabado**,
brazaletes incluidos. Lo anterior era un error de información del proveedor, no
de la tienda. **No lo deshagas:** el sitio decía lo contrario de forma explícita
y deliberada —`terminos-y-condiciones.html` llegaba a afirmar «No son plata
maciza»— y esa redacción conservadora era correcta con la información de
entonces.

El costo no cambió: sigue rondando los $18.000 por brazalete.

Se corrigió en diez sitios: `index.html` (título, descripciones, datos
estructurados, barra de beneficios, sección de brazaletes y las 18 etiquetas de
tarjeta), la ficha de producto y el carrito (`tienda.js`), el resumen del
checkout, los términos, las tres respuestas de las FAQ **y sus datos
estructurados**, `disponibilidad.mjs` y el prompt del asesor. Las páginas
legales se cambiaron en `gen_paginas.py`, no en el HTML: la próxima corrida las
habría pisado.

**Y en el bot de WhatsApp, que es lo que no se ve desde el repo.** El prompt del
workflow `74TjEtDnn940jh9k` decía que los brazaletes eran baño de plata **e
instruía al modelo a corregir a la clienta** («nunca llames plata a secas a un
brazalete: es publicidad enganosa»). Actualizado y publicado el mismo día,
versión `71db6652`. Se cambió también el aviso de oxidación: ahora dice que la
plata sí se oxida, brazaletes incluidos, **y que eso no da lugar a devolución**
— sin esa frase, el primer brazalete que se oscurezca trae un reclamo de
garantía que antes no existía.

> **Trampa al auditar el prompt del bot:** está escrito **sin tildes**. Buscar
> «baño» o «latón» devuelve cero y hace creer que está limpio. Hay que buscar
> «bano» y «laton».

### Precios de brazalete: $118.000 / $138.000 / $158.000

Desde $68.000, $78.000 y $88.000. **El encargo original citaba $58.000 /
$68.000 / $78.000**, que son los precios de antes del alza del 2026-09-13:
ejecutarlo literal habría dejado un nivel sin tocar y otro con el precio del
vecino.

**La trampa que hay que recordar para el próximo cambio de precios: ocho charms
valen exactamente lo mismo que un brazalete** —los cuatro clips y Corazón Mamá
e Hija a $78.000, y Corazón de Filigrana, Elefantito Rosa y Corazón Árbol de la
Vida a $88.000—. Un buscar-y-reemplazar por cifra les cambia el precio **sin dar
ningún error**. Se cambió por `id`, y se comprobó: 0 charms tocados.

El precio vive en cuatro sitios y los cuatro quedaron cuadrados —la tabla `DATA`
de `tienda.js`, las tarjetas de `index.html`, los tres encabezados de nivel y
`stock.json`—, comprobado pieza por pieza: 135 piezas, 0 desajustes. `generado`
de `stock.json` no se tocó: es un interruptor, no una fecha.

Los seis casos de compra, navegador contra servidor: 1 charm $95.000 · brazalete
nivel 1 $118.000 · nivel 2 $138.000 · nivel 3 $158.000 · brazalete + 3 charms
$324.850 · + 4 charms $367.600. Contraentrega suma $20.000 en todos.

**El argumento de venta se hizo más fuerte, no más débil:** con el brazalete más
caro, el 30% pesa más. Con la Pulsera Avengers **el tercer charm cuesta $32.050**
en vez de $95.000. Ese número no está en ningún anuncio todavía.

### El motor salió de index.html, y eso rompió el extractor

`index.html` era un solo archivo de 3.474 líneas con todo el CSS y el JS dentro.
Ahora viven en `tienda.css` y `tienda.js`, que comparten `index.html` y las
páginas de colección. Fue extracción pura, sin cambiar lógica.

**Lo que se llevó por delante:** `extraer_catalogo.py` leía la tabla `DATA` de
`index.html` y dejó de encontrarla. Es decir, la tubería que mantiene al
servidor cobrando lo mismo que muestra la página quedó cortada. **Se paró con un
error en vez de escribir un catálogo a medias**, que es justo para lo que estaba
escrita así. Ahora lee de las dos fuentes: `tienda.js` para `DATA` y las reglas,
`index.html` para las tarjetas.

**Al tocar `tienda.js`, acordarse de correr el extractor.** Si no, el servidor
cobra con los datos viejos.

### La primera página de colección — `coleccion-marvel.html`

A esto apunta la pauta: quien hace clic en un anuncio de Marvel aterriza en una
página de Marvel, no en la portada. Trae el catálogo acotado a las 15 piezas del
grupo, el brazalete base, y todo el material de confianza —tallas, videos,
reseñas, pagos y envío— porque ahí llega tráfico frío.

**No se escribe a mano: la genera `herramientas/gen_colecciones.py`** extrayendo
de `index.html` el andamiaje del carrito y las tarjetas por `data-id`. Añadir una
colección son ~10 líneas en la lista `COLECCIONES`; como los grupos ya viven en
`catalogo.json`, una pieza nueva entra sola en la suya.

Tres cosas que salieron de construirla y no hay que redescubrir:

1. **`tienda.js` da por hecho el diseño de la portada.** Accede sin protección a
   ~60 elementos por `id`, y además al carrusel del hero por clase. Sin ese
   carrusel, la página se quedaba **sin carrito entero** —las tarjetas se veían,
   se tocaban, y no pasaba nada—. Se le puso guarda. **Al hacer la siguiente
   colección, mirar la consola del navegador**: pueden quedar más supuestos así.
2. **Las páginas generadas necesitan contenedores vacíos** (`#q`, `#q-x`,
   `#full-cat`, `#resto-grid`, `#filters`, `#rail-top`, `#letras-grid`…) solo
   para que el script no reviente. Van ocultos al final del HTML, comentados.
3. **Las secciones nuevas salieron sin un solo estilo** y nadie lo detectó: las
   pruebas de datos pasaban porque el carrito calculaba bien. Lo cazó mirar la
   página renderizada. **Un cambio visual no se da por bueno sin verlo.**

### Qué falta comprobar, y no se pudo desde la sesión

La red hacia `zephoracharms.com` está **bloqueada por política** en el entorno de
ejecución remota, así que esto se verificó por el conector de Netlify y no
contra el sitio vivo. Queda pendiente, desde una terminal o un navegador:

1. **Una compra real de punta a punta**, con un brazalete, mirando que el total
   de la pasarela sea el de la página.
2. **Que el bot de WhatsApp siga recibiendo.** n8n toca la configuración del
   webhook en Meta al publicar y ya se ha quedado en blanco sin avisar. Si no
   responde: `GET /1868981540432885/subscribed_apps`.
3. **Que los mensajes sigan llegando a la app de WhatsApp Business**, no solo al
   bot (coexistencia).
4. **La página de colección en un celular de verdad.**

### Lo siguiente, y es de pauta

Los seis anuncios activos **no mencionan precio ni material**, así que no hubo
que pausar ninguno y no se pausó: reactivar reinicia el aprendizaje, y el de
mármol lleva 10.389 impresiones acumuladas. Lo que sí queda pendiente es
**creativo nuevo**: que todo sea Plata 925 con sello grabado es un argumento que
la tienda no tenía, y el tercer charm a $32.050 tampoco está dicho en ningún
lado.

## Endpoint de confirmación de envío por WhatsApp (Skydropx) — fusionado el 2026-09-18

**PR #1**, merge commit `07a2ea9`. Código completo y revisado (5 revisiones de
tarea + revisión final de toda la rama, con una corrección aplicada y su
re-revisión) — ver `docs/superpowers/plans/2026-09-18-envio-estado-skydropx.md`
para el detalle de esa revisión, incluida la lista de decisiones tomadas.

**Alcance:** `docs/superpowers/specs/2026-09-18-skydropx-whatsapp-design.md`,
`docs/superpowers/plans/2026-09-18-envio-estado-skydropx.md`, y un endpoint
nuevo y aislado: `netlify/functions/_envios.mjs` + `envio-estado.mjs` +
`pruebas/envio-estado.js`, más dos líneas en `netlify.toml` (ruta
`/envio-estado` y bloqueo de `/docs/*`) y una en `pruebas/correr.sh` y
`pruebas/README.md`. **No toca** `index.html`, el checkout, ni ningún otro
archivo de `netlify/functions/`.

**Qué es:** automatización nueva, disjunta del bot de ventas de
`automatizaciones/conversion/BOT-WHATSAPP-ARQUITECTURA.md` (frente aparte, sin
relación de código). Cuando Skydropx marca un envío como despachado o cambia
de estado, un flujo de n8n (correo → HTTP → WhatsApp) le avisa a la clienta.
Skydropx es solo panel web, sin API — el diseño completo, incluida la
autenticación del endpoint nuevo y la plantilla para Meta, está en la spec.

**Lo que falta para que sirva de algo en producción, y no es código:**
correos de muestra de Skydropx (uno por cada uno de sus seis tipos de evento,
para escribir el nodo de n8n que los reconoce), aprobación de la plantilla
`actualizacion_envio` en Meta, y poner `ENVIO_ESTADO_KEY` en Netlify + como
credencial Header Auth en n8n. Todo del propietario — ver § 7 de la spec.

## Precios, envío gratis y tanda nueva de videos — 2026-09-13

Aprobado por el propietario, mezclado a `main` (`522e375`, avance rápido) y
**desplegado el 2026-09-13**.

**Está en el aire.** Despliegue `6aa6ff72bdfc8c000871da6d`, publicado a las
19:54:47 UTC, 20 segundos de construcción, sin errores. 32 archivos nuevos
—4 páginas y 28 recursos—, 14 funciones desplegadas, 12 redirecciones y 5
reglas de cabecera sin fallos. El escaneo de secretos revisó 256 archivos y no
encontró ninguno.

### Lo que se publicó, en once commits

| | |
|---|---|
| `bdd498a` | Envío gratis siempre y +$10.000 en las 135 piezas |
| `d8a26e1` | Tanda nueva de videos — cierra el vencimiento del 19-sep |
| `f70e953` | Retirado el Empaque Premium de Regalo |
| `af3c7e9` | El peso real en el comentario del observer de videos |
| `6915850` | Reseñas reales de las clientas · medios de pago con ficha |
| `5b30ce8` | Logotipo de Addi |
| `aa2e564` | Nequi, Daviplata, PSE, Visa, Mastercard |
| `28f3b8b` | Bancolombia — el cuadro de medios de pago queda completo |
| `e9501a5`+`8d978a5` | Mezcla con el mapa de fotos de WhatsApp de la otra sesión |
| `522e375` | Versiona portadas de video y logotipos contra la caché |

Todo en un solo despliegue: son ~15 créditos cualquiera que sea el tamaño, así
que juntarlos era lo correcto (§ *Al desplegar*).

**La suite antes de mezclar: 551 comprobaciones en verde.** En rojo solo
`regresion` y `dudas`, que fallan **igual en `main` sin tocar nada** —se
comprobó con `git stash`— por elementos que no se hacen visibles en el entorno
de ejecución remota, no por este cambio. `checkout` completo en verde, que era
el que no se podía dar por bueno a ciegas.

### La mezcla con lo de la otra sesión, que salió limpia y no lo era

Mientras esto se preparaba, otra sesión metió **ocho commits en `main`**: el
mapa de fotos por pieza para que el bot de WhatsApp mande la imagen en el chat.
Tocaron tres de los archivos de aquí —`catalogo.json`, el extractor y
`_precios.js`— y **git mezcló sin un solo conflicto**. Eso no significa que
estuviera bien, que es justo lo que avisa `CLAUDE.md`.

Lo que había que comprobar a mano, y se comprobó:

- El extractor conserva las dos cosas: saca el mapa de fotos **y** ya no busca
  el precio del empaque. Corre y da 135 piezas con precio y foto.
- `_precios.js` exporta `fotos` (lo necesita `disponibilidad.mjs`) y sigue
  forzando `empaque` a `false`.
- **Los dos `fbq('init', …)` siguen en los tres HTML.** Es la comprobación que
  `CLAUDE.md` pide explícitamente: una mezcla descuidada borra el píxel nuevo
  —y con él el `Purchase` de servidor— sin que nada dé error.
- El `catalogo.json` que produjo el merge textual **no era el que sale del
  extractor**. Regenerado, cambiaban 40 líneas.

### Un defecto que salió de ahí y se arregló

Esas 40 líneas no eran un dato distinto: eran las 27 letras en otro orden. El
código nuevo recorría un `set` de Python, y el orden de un `set` cambia entre
ejecuciones. O sea que **regenerar el catálogo sin tocar nada producía un diff
de 40 líneas**.

No es cosmético: el extractor pisa ese archivo cada vez que se mueve un precio,
y si su salida no es reproducible, ese ruido tapa el cambio de verdad —que es
exactamente el cambio que hay que poder revisar antes de cobrar—. Ahora recorre
`data['charms']` en su orden, y dos corridas seguidas, o con otra
`PYTHONHASHSEED`, dan el mismo archivo byte a byte.

### Por qué se tocó el precio

El checkout perdía el **89% entre `InitiateCheckout` y `AddPaymentInfo`** (360 →
40 en 30 días). La causa no era el precio de la joya sino **el choque del envío
en el último paso**: el carrito típico se quedaba en ~$152.000 y el envío gratis
empezaba en $180.000, así que casi nadie lo alcanzaba y el total crecía
$15.000–$25.000 justo al ir a pagar.

Los tres cambios van juntos y no se pueden separar sin romper la cuenta:

| Qué | Antes | Ahora |
|---|---|---|
| `reglas.envioGratisDesde` | 180000 | **0** — gratis siempre |
| `reglas.envio.contraentrega` | 25000 | **20000** |
| `reglas.envio.anticipado` | 15000 | 15000 — *ya no se cobra*, pero es el costo real que asume la tienda |
| Precio de las 135 piezas | — | **+$10.000 cada una**, sin excepciones |

`envioGratisSoloAnticipado` **sigue en `true`**: la contraentrega paga envío
siempre, porque ahí la transportadora cobra el recaudo y el paquete puede
devolverse sin cobrar.

Los $10.000 absorben el envío que la tienda ahora regala. Con márgenes del 88%
en charms y del 71% en pulseras cabe de sobra. Los precios se editan **en
`index.html`** —única fuente— y de ahí los copia
`herramientas/extraer_catalogo.py` a `assets/catalogo.json`; `assets/stock.json`
se sincroniza aparte y quedó **135/135 cuadrado pieza por pieza**.

### La trampa que había en el camino

Con umbral 0, las dos barras de «cuánto te falta para el envío gratis»
**dividían por cero**: `subtotal/0`. En `index.html` y en `checkout.html`. Con
carrito vacío eso es `0/0` = `NaN` y el ancho de la barra queda roto en mitad
del paso de pago. Las dos se esconden ahora mientras el umbral sea 0, y los
textos que citaban «$180.000» solo aparecen si vuelve a haber umbral. **Si algún
día se restablece un mínimo, basta con subir `envioGratisDesde` y la barra
reaparece sola** — no hay nada más que tocar.

### Qué se verificó antes de dar esto por bueno

- **`netlify/functions/_precios.js` no tiene ningún número escrito a mano**: lee
  precios, escalas y tarifas de `catalogo.json` por `require`. Si cliente y
  servidor calcularan distinto, el checkout rechazaría el pedido sin avisar y la
  venta se perdería en silencio.
- **Los 6 casos de compra del encargo**, navegador contra servidor, idénticos:

  | Carrito | Anticipado | Contraentrega |
  |---|---|---|
  | 1 charm | $95.000 | $115.000 |
  | 1 pulsera sola | $68.000 | $88.000 |
  | pulsera + 3 charms | $282.200 | $302.200 |

- **Los 40 carritos al azar** de `pruebas/precios.js`, también idénticos.
- **Las 16 baterías en verde**, con la salvedad de `dudas`, que ya fallaba
  igual en `main` sin tocar nada (`fill` sobre un elemento invisible — no es de
  este cambio).

### Tres pruebas estaban clavadas a la tabla de precios vieja

Se pusieron rojas **con el sitio perfectamente sano**, que es el peor tipo de
rojo porque enseña a ignorarlo. Se arreglaron leyendo el dato en vez de
repetirlo:

- `pruebas/_pieza.js` buscaba «un brazalete de $58.000»; ahora coge el más
  barato con unidades.
- `pruebas/stock.js` comparaba contra `257350` y `55650` escritos a mano; ahora
  contra lo que devuelve `calcular()`.
- `pruebas/precios.js` afirmaba «por debajo del umbral cada forma de pago paga
  su tarifa», que con umbral 0 ya no existe; ahora comprueba la regla de verdad
  y **detecta sola** si algún día vuelve un umbral.

**Regla que sale de aquí:** una prueba que repite una cifra del catálogo se
rompe el día que cambia un precio. La cifra se lee de `catalogo.json` o de
`calcular()`, nunca se copia.

### Se retiró el Empaque Premium de Regalo

**Decisión del propietario (2026-09-13):** confunde por su precio y **nunca lo
pidió nadie**. Confirma la hipótesis que este mismo documento dejó anotada hace
semanas —«$40.000 sobre un brazalete de $58.000 son un 69% adicional; el bump no
convierte por precio y no por diseño»—: no era un problema de diseño y no había
que rediseñarlo otra vez.

Se retiró de los seis sitios donde vivía: la sección `#empaque-destacado` de la
portada (borrada entera, con su CSS), la casilla del carrito, el order bump del
paso de pago, el renglón del resumen, el cálculo de las tres calculadoras y la
respuesta de la FAQ. `reglas.empaque` ya no existe en `catalogo.json` y el
extractor dejó de buscarlo.

**Lo que se queda:** el empaque de regalo normal, que siempre fue gratis y sigue
yendo en todos los pedidos. Y la **dedicatoria escrita a mano**, que estaba
atada al Premium y ahora se ofrece a todo el mundo sin cobrar: no cuesta
inventario ni logística —la tarjeta ya va en la caja— y es el dato que dice qué
pedido es un regalo, que le sirve al bot de WhatsApp.

#### La trampa del retiro, que es la parte que importa

Quitar la interfaz no basta. `empaque:true` sobrevive en tres sitios que nadie
controla desde el repo:

1. El **localStorage** de cualquier clienta que lo marcó — el carrito se guarda
   una semana.
2. Los **enlaces de recuperación ya enviados**, que llevan `&e=1`.
3. Los **pedidos pendientes** guardados con su línea de empaque, que
   `reanudar.mjs` reconstruye.

Sin interfaz que lo muestre ni casilla que lo quite, heredarlo sería **cobrar
$40.000 que la clienta no puede ver en ninguna línea ni quitar de ninguna
forma**. Así que no se borró el campo: se **fuerza a `false` en cada puerta de
entrada** —las dos lecturas del checkout, la de `index.html`, `reanudar.mjs` y,
la última y la que de verdad manda, `leerPedido()` en `_precios.js`—. Un cuerpo
manipulado que mande `empaque:true` al servidor cobra exactamente lo mismo:
comprobado.

`pruebas/checkout.js § 2bb` existe para eso y no se borra: compara el total de
un carrito guardado con `empaque:true` contra el mismo carrito sin él, y hace lo
propio con un enlace `&e=1`.

**Regla general, que vale para el próximo retiro:** quitar algo que se cobraba
no es borrar su interfaz, es **cerrar todas las puertas por las que ese dato
todavía puede llegar**. El dato viejo vive en navegadores y correos que ya
salieron, y ahí no llega ningún despliegue.

### Tanda nueva de videos

Los tres `.mov` del propietario reemplazan a los tres de la tanda del 12 de
septiembre, con la misma receta de arriba (720px, CRF 30, `-an`, faststart):
**47,6 MB → 4,5 MB**, 13,5 s · 11,6 s · 9,3 s.

1. Clienta abre su regalo y luce el brazalete con charms de corazón, mariposa y
   piedra azul.
2. Charm de cristal azul recién sacado de la caja, montado en la pulsera.
3. Brazalete Zephora con charms de Marvel en muñeca masculina.

**Esto cierra el vencimiento del 19 de septiembre**: el video con la fecha
quemada ya no está en el sitio.

**El video 1 vuelve a abrir con una caja de Pandora**, igual que el anterior, y
**el propietario decidió otra vez publicarlo completo (2026-09-13)**. No lo
"arregles" por tu cuenta. Lo que sí se cambió, y es decisión de esta sesión: la
**portada** ya no es el logo de Pandora a pantalla completa sino el brazalete
Zephora en la muñeca —la portada es el fotograma que se ve sin que nadie le dé
play, así que era la superficie más expuesta de todas—. Las portadas 1 y 3 se
sacan del segundo 9,4 y del 6,5 respectivamente, no del segundo 1 de la receta:
en esos videos el producto no aparece hasta después.

**Los textos de Instagram de esta tanda no se han escrito.**

## Videos de clientas — publicado el 2026-09-12

**Está en el aire.** Despliegue `6aa5dafe092f3b00082bd52f`, commit `1ac3445`.
Verificado contra el sitio vivo: los tres `.mp4` y sus portadas responden 200
con el tipo correcto, los dos `fbq('init')` siguen ahí, y checkout y la página
de gracias responden 200. Llena el hueco que había quedado reservado en
«Guardamos momentos».

**Qué trae:** carrusel de tres videos verticales de clientas en `#historia`,
más el reemplazo de la foto del banner de marca (la anterior tenía errores de
producto) y del video del novio (versión con cierre de logo).

### Cómo se preparan los videos — receta, no improvisación

Los originales del celular pesaban 16–22 MB cada uno (1080×1920, más de 1 MB
por segundo). **No se suben así.** FFmpeg no está instalado en el sistema; se
usa aislado sin tocar Windows:

```bash
npm install ffmpeg-static      # dentro de una carpeta temporal, no del repo
node -e "console.log(require('ffmpeg-static'))"   # da la ruta al binario
```

Y por cada video:

```bash
ffmpeg -i ORIGEN.mov -vf scale=720:-2 -c:v libx264 -preset slow -crf 30 \
  -profile:v main -pix_fmt yuv420p -movflags +faststart -an assets/NOMBRE.mp4
ffmpeg -ss 1 -i ORIGEN.mov -frames:v 1 -vf scale=720:-2 assets/NOMBRE-portada.webp
```

`-an` quita la pista de audio: los videos llevan solo música de fondo y se
reproducen silenciados, así que el audio era peso muerto. Resultado: **57,7 MB
→ 5,4 MB los tres**, con portadas de 185 KB en total.

**Por qué no hay `autoplay` en el HTML.** Aun comprimidos, los videos pesan
dieciocho veces el resto de la página. Con `preload="none"` solo viaja la
portada; un `IntersectionObserver` los arranca cuando la sección entra en
pantalla y los pausa al salir. Quien nunca baje hasta ahí no gasta un byte en
video. **Si alguien agrega `autoplay` al `<video>`, deshace esto sin que se
note**, porque en escritorio con buena conexión se ve igual.

`muted` y `playsinline` tampoco son estilo: los navegadores de celular solo
reproducen solos los videos silenciados, y sin `playsinline` iOS abre el video
a pantalla completa.

### Dos decisiones del propietario, tomadas con la información delante

1. **El primer video muestra una caja de Pandora**, abierta en el segundo 3 con
   un brazalete de Zephora dentro, mientras el texto dice «sorpréndela con un
   brazalete de Zephora Charms». Se advirtió el riesgo de marca —es más visible
   que las fotos que `TRIAJE-FOTOS.md` obligó a recomponer— y **el propietario
   decidió publicarlo completo el 2026-09-12**. No es un descuido: no lo
   "arregles" por tu cuenta. Si se quiere revertir, la versión limpia se saca
   cortando los primeros 4,8 segundos:
   `ffmpeg -ss 4.8 -i ORIGEN.mov ...` (mismos parámetros de arriba) → 10,8 s.
2. **Ese mismo video lleva quemado «Éste 19 de Septiembre».** Caduca. Después
   del 19 hay que sacarlo o reemplazarlo, o la página de inicio queda anunciando
   una fecha pasada.

### Pendiente

- ~~**Antes del 19 de septiembre:** sacar o reemplazar el primer video, por la
  fecha quemada.~~ **Resuelto el 2026-09-13**: la tanda nueva reemplaza los tres
  videos y ninguno lleva fecha quemada.
- Los textos de Instagram para estos tres videos se redactaron en sesión y
  **no están en el repo**. Los tres son **pilar 1** del
  `CALENDARIO-EDITORIAL.md` —POV, alcance, cierre en perfil— así que van sin
  escalera de precios y con comentario disparador. No publicarlos seguidos:
  la doctrina prohíbe rachas de un solo pilar en las dos direcciones.

## Segunda tanda de la landing — publicado el 2026-09-11

Despliegue `6aa47c76f24f7a000822ee58`, commit `3459846`. Verificado contra el
sitio vivo: los dos `fbq('init')` intactos, y checkout, `stock.json` y la
página de gracias responden 200.

- **Se corrigió un desborde horizontal en celular** que hacía que la página se
  deslizara a la derecha hacia un vacío blanco. **La causa fue un arreglo mal
  colocado:** el `min-width:0` de `.plata-in` había quedado dentro de
  `@media(min-width:700px)`, así que solo aplicaba en escritorio. En celular la
  rejilla seguía dimensionándose al ancho mínimo del carrusel (~814px). Ahora
  está en la regla base. **Lección: los arreglos de este tipo van en la regla
  base salvo que haya una razón para lo contrario** — el bug de rejilla existe
  en todos los anchos, no solo donde se vio primero.
- **La calculadora de talla es desplegable.** Buena parte de las clientas ya
  sabe su talla. El menú y dos enlaces más apuntan a `#talla`, así que un
  script corto la abre al llegar por ahí: caer en una calculadora cerrada
  después de pedir «Tallas» sería peor que no tener el enlace.
- **La franja que decía «Armar mi pulsera» ahora ofrece el agente con IA por
  WhatsApp**, y el botón flotante quedó solo con el ícono. Quitar ese botón no
  dejó huérfano el catálogo: hay otros 20 enlaces a brazaletes y charms.

**El cambio con más consecuencia no se ve:** los clics a WhatsApp ya no cuentan
todos como `InitiateCheckout`. El evento se declara por enlace con
`data-wa-evento`: el banner del agente y el botón flotante mandan `Contact`,
y sin ese atributo se conserva `InitiateCheckout` para los enlaces de compra
real —carrito y encargos—. **Por qué importa:** `InitiateCheckout` es el evento
con el que optimiza la pauta. Contar consultas ahí le enseña a Meta a buscar
gente que pregunta en vez de gente que compra, y con WhatsApp en el lugar del
botón principal eso habría pasado con casi todos los clics de la página.
**Al agregar un enlace nuevo a `wa.me`, decidir cuál de los dos eventos le
corresponde.**

## Poda de la landing — publicado el 2026-09-11

**Está en el aire.** Despliegue `6aa427aa9dde3c0009facc35`, commit `975ee38`,
publicado 16:09 UTC. Verificado contra el sitio vivo, no solo contra el panel:
los dos `fbq('init')` siguen ahí, el checkout responde 200 y `stock.json`
carga. Solo cambió `index.html`.

El origen fue una crítica de un competidor de joyería fina (Juli & Co) y,
después, la conducta real de compra. Lo que se hizo, y el porqué, para que
nadie lo deshaga sin saber:

- **El banner del hero solo lleva prueba social encima de la foto.** El botón
  y la línea de medios de pago bajaron a una franja propia después de los
  beneficios: encima de la imagen obligaban a un degradado que se comía media
  foto en celular, que es por donde más se compra.
- **Fuera «Cómo funciona».** No por estética: la clienta no sigue el paso a
  paso, compra el charm suelto o el brazalete suelto. En su lugar subió el
  descuento progresivo, que explica el precio justo antes de los catálogos.
- **Fuera la tarjeta «Promo de la semana».** Repetía lo que la escalera ya
  dice —el nivel 3 anuncia el −30% del brazalete— y el envío gratis ya vive en
  el ticker superior.
- **Brazaletes en carrusel.** Eran 18 modelos en tres parrillas apiladas y es
  la categoría que menos se vende. Los filtros siguen funcionando: esconden
  tarjetas y el carrusel deja de darles columna.
- **El catálogo completo de charms arranca cerrado.** Son 86 piezas.
- **En Plata 925, un carrusel con las cinco piezas que tienen segunda vista**
  (las declaradas en `FOTOS`). Se cruza a la segunda foto al pasar el cursor.
  **Si se quiere ampliar, el cuello de botella es fotográfico, no de código:**
  solo esas cinco tienen segunda toma.

**Tres trampas que costaron una ronda cada una y no hay que redescubrir:**

1. **Un hijo de rejilla no baja de su ancho mínimo de contenido.** El carrusel
   de Plata 925 aplastó la columna de texto hasta partir el título palabra por
   palabra, en escritorio. Se arregla con `min-width:0` en los hijos de
   `.plata-in`. Apareció en una captura del propietario, no en las
   comprobaciones estructurales — que no ven nada renderizado.
2. **El `.rail` sangra 16px a cada lado** para llegar al borde de la pantalla
   en celular. Dentro de una columna de escritorio eso se sale del contenedor;
   ahí hay que cancelarlo.
3. **Las flechas del carrusel estaban atadas por `id`** a una sola instancia.
   Ahora recorren cada `.rail-wrap`. Al agregar un carrusel nuevo, no hacen
   falta ids.

**Dos cosas pendientes, a propósito:**

- ~~El hueco donde iba la foto de «Guardamos momentos» está reservado para un
  **carrusel de video UGC**~~ — **hecho el 2026-09-12**, ver el bloque de
  trabajo en curso al principio de este documento.
- **El botón flotante de WhatsApp lleva `data-wa="flotante"`** por una razón
  concreta: el listener cuenta *todo* clic a `wa.me` como `InitiateCheckout`,
  que es el evento con el que optimiza la pauta. Un botón siempre visible se
  toca de forma casual. Si la señal se ensucia, la etiqueta permite separarlo
  en Meta o excluirlo del tracking con una línea. Nota aparte: el repo ya
  documentaba que WhatsApp salió del hero porque traía preguntas que la página
  responde y no terminaban en pedido — se repone por decisión del propietario,
  sabiendo eso.

## Mercancía nueva y rediseño del hero — cerrado el 2026-09-11

Las dos sesiones que trabajaban en paralelo cerraron y todo está en `main`.
El reclamo que vivía aquí se borra; queda el resultado y la regla que salió de
la jornada, más abajo.

**Lo que entró:**

- **29 unidades de letra.** Doce iniciales que nunca se habían comprado pasan de
  cero a dos —F G H I P R T U W X Y Z— y C, J, M y N suben a tres. **Ñ y Q son
  las únicas que siguen en cero**: no entraron en el pedido.
- **La pulsera Avengers vuelve** con 8 unidades en cada talla (18, 19, 20). Es
  además la base que le faltaba al set de Marvel: la otra clásica solo existe en
  20 y 21.
- **22 charms de reposición** y **seis referencias nuevas** —Groot Bebé, Casco
  Iron Man, Máscara Un Gran Poder, Esfera Telaraña Spider-Man, Spider-Man Pavé y
  Máscara Spider-Man Roja—, todas a $85.000, con foto.
- **El rediseño del hero** de la otra sesión, con su carrusel panorámico y la
  regla `ignore` de `netlify.toml` que se salta el despliegue cuando el push solo
  cambia documentación.

**Tres cosas que se aprendieron y no hay que volver a descubrir:**

1. **`generado` de `stock.json` no es una fecha, es un interruptor.** Cambiarlo
   pone a cero el contador de lo vendido de *todo* el catálogo, porque
   `_inventario.mjs` asume que un `generado` nuevo es un recuento físico que ya
   descuenta lo vendido. Para **sumar** mercancía no se toca. Solo se cambia
   cuando de verdad se recuenta todo.
2. **La rejilla del catálogo está escrita a mano.** Son 82 `<article class="pc">`
   en `index.html`; `DATA` solo lleva los precios. Una pieza añadida solo a `DATA`
   tiene precio y **no existe para la clienta**. Cada alta son tres sitios: `DATA`,
   la tarjeta y `stock.json` — y después `extraer_catalogo.py`, o el servidor cobra
   sin ella.
3. **Una foto de hero pesa lo que se le deje pesar.** El carrusel llegó con 922 KB
   a 2752 px de ancho, con `fetchpriority="high"`, para pintarse a 390 px en el
   móvil por donde entra casi toda la venta. A 1600 px y calidad 84 son 295 KB sin
   diferencia visible en escritorio.

**Pendiente inmediato:** el despliegue está construido y **esperando tras el
candado** (`Unlock deploys` en el panel). Cuando se suelte, publica de una vez
esto, el rediseño del hero y los dos commits de septiembre que Netlify saltó por
falta de créditos. Justo después hay que mirar la lista de despliegues: si un
commit que tocó `.html`, `netlify.toml` o `netlify/functions/` sale como
**saltado**, la regla `ignore` está mal.
### El deploy no lo hace una sesión — lo hace `main`

Esta confusión ya costó créditos, así que queda escrita. **Netlify no sabe qué
sesión, terminal o computador empujó.** Está conectado al repositorio y publica
cuando algo llega a `main`. No existe «desplegar desde este chat»: existe
«llegó algo a `main`».

De ahí sale la única regla que controla el gasto:

> **Empujar a una rama `claude/*` cuesta cero. Solo llegar a `main` publica, y
> cada publicación son ~15 créditos.**

Con eso, dos sesiones en paralelo no cuestan más que una. Pueden trabajar y
empujar cuanto quieran a sus ramas; lo que se junta es **la mezcla**, que se
hace una sola vez, cuando todas las ramas vivas están listas, y sale en un
único deploy. Lo caro nunca fue trabajar en paralelo: fue mezclar de a poco.

**Repartir por archivo, no por tema.** Dos tareas que suenan distintas acaban
en el mismo archivo —ver la sección de reparto entre sesiones, más abajo—. El
reparto de esta jornada salió de mirar *dónde vive cada cosa*: el inventario
está en `assets/stock.json` y el catálogo en `const DATA=` dentro de
`index.html`, así que reponer unidades y rehacer la página no se pisan aunque
ambas suenen a «tocar la tienda».

**Antes de cerrar una rama, actualizarla contra `main`.** `git fetch --all` y
`git merge origin/main` **dentro de la rama propia**, nunca al revés. Una rama
que salió de un punto viejo arrastra versiones anteriores de `ESTADO.md`,
`CLAUDE.md` y del `<head>` con el doble píxel; mezclarla sin actualizar revierte
trabajo **sin dar ningún conflicto ni error**. Es el fallo que este repo ya pagó
tres veces.

**Y el candado del panel: puesto el 2026-09-11.** Hasta esa fecha no había
ninguno —`Auto publishing is on`— y con los créditos recién recargados eso
significaba que cualquier push a `main` salía al aire sin preguntar.
El botón está en la misma página de Deploys: **`Lock to stop auto publishing`**
cuando no lo está, y **`Unlock deploys`** cuando sí. Ese texto es la forma rápida
de saber en qué estado se está —y la única, porque **el conector de Netlify no
expone este dato**: devuelve el despliegue vivo y las URL, no el auto-publish.
Una sesión no puede comprobarlo por su cuenta; hay que mirar el panel.

Con el candado, un push a `main` **sí construye** pero no publica: el despliegue
queda listo y se suelta con un clic. Es lo que conviene mientras haya varias
sesiones abiertas —protege del push accidental sin dejar `main` y producción
separados en silencio—. Quitar el candado publica lo último que haya quedado
esperando, así que se quita cuando se ha decidido publicar, no antes.
## 🚧 Trabajo en curso — rediseño landing inspirado en crítica de competidor · 2026-09-10

**Reclamación de trabajo, según la regla 4 de `CLAUDE.md` § *Cómo se reparte el
trabajo entre sesiones*.** Se borra cuando esta rama se mezcle.

**Rama:** `claude/zephora-empaque-hero`
**Alcance:** solo `index.html` — dos secciones nuevas entre `#historia` y
`#reseñas`, en este orden:
1. `#plata-925` — desarrolla el bullet de "Plata Esterlina 925 verificada"
   (que se queda igual en la barra de beneficios) en una sección de
   autoridad técnica. Habla solo de **charms** (plata esterlina sólida),
   nunca de brazaletes (que son latón con baño de plata — línea ~1032 de
   `index.html`, no confundir los dos). No compara con Pandora ni nombra
   réplicas — ver `automatizaciones/contenido/TRIAJE-FOTOS.md` línea 211,
   "Compatible con charms Pandora" sigue sin resolver, no se tocó aquí.
2. `#empaque-destacado` — sube el bloque de Empaque Premium (antes solo un
   checkbox de 46px dentro del carrito) a un bloque visual a mitad de página.
3. `#promo` (descuento progresivo) — **se movió**, no se creó: antes iba
   justo después de `#beneficios` (la segunda cosa que se veía en toda la
   página); ahora va después de `#empaque-destacado`, tras las secciones de
   confianza. El mecanismo de descuento no cambió, solo la posición.
4. `.bens` (barra de beneficios) — de 6 bullets a 4. Se quitaron
   "Compatibles con charms Pandora" (duplicado del hero) y "Envío a toda
   Colombia" (duplicado del ticker superior `.ann`) — la info sigue en el
   sitio, solo dejó de repetirse. Grid de desktop ajustado de 3 a 4 columnas
   para que no quede una fila coja.
5. `#hero` (antes dos columnas) — ahora banner panorámico de ancho completo
   con 2 fotos (Avengers + marca) rotando cada 5s, mismo mecanismo 100% CSS
   que `.ann`, con botón de pausa. Spec y plan en
   `docs/superpowers/specs/2026-09-10-hero-carousel-design.md` y
   `docs/superpowers/plans/2026-09-10-hero-carousel.md`. El asset viejo
   (`pulsera-zephora-armada-con-charms-en-plata-925.webp`, vertical 502×900)
   ya no se usa en el hero, pero **sigue en uso en `#plata-925`** — no
   borrarlo.

No toca `netlify/functions/`, checkout, ni el checkbox real del carrito
(`#pack`), que sigue siendo el mecanismo de compra.

**Las 4 ideas de la crítica de Juli & Co ya están implementadas** en esta
rama (empaque, autoridad Plata 925, densidad, y ahora el hero). Falta
revisión visual del usuario antes de considerar la fusión a `main`.

**⚠️ Esta sesión NO fusiona a `main`.** Los créditos de Netlify se recargaron
el 2026-09-11 y el auto-publish sigue encendido — cualquier push a `main`
ahora sí publica solo. Hay otra sesión trabajando en paralelo en
`claude/charming-sagan-l4q2eq` (mercancía nueva: `assets/stock.json`,
`assets/*.webp`, `herramientas/entrada/`); el reparto es por archivo, no por
tema, y la mezcla a `main` la hace esa sesión, en un solo paso, cuando ambas
ramas estén listas. Esta rama queda commiteada, empujada y actualizada contra
`main` (`git merge origin/main`, sin conflictos), lista para esa mezcla —
pero sin empujar más desde aquí.

## 🚧 Trabajo en curso — contenido orgánico · 2026-09-07

**Reclamación de trabajo, según la regla 4 de `CLAUDE.md` § *Cómo se reparte el
trabajo entre sesiones*.** Se borra cuando esta rama se mezcle.

**Rama:** `claude/zephora-charm-content-strategy-ktc7fi`
**Alcance:** solo documentación de contenido y `netlify.toml`. **No toca
`netlify/functions/`, ni el checkout, ni `index.html`.**

Qué trae:

| Archivo | Qué es |
|---|---|
| `automatizaciones/contenido/CALENDARIO-EDITORIAL.md` | Doctrina editorial: frecuencia por red, cuatro pilares, calendario quincenal de Amor y Amistad y ocho guiones listos para grabar. Precios del guion 5/6 corregidos y verificables |
| `automatizaciones/contenido/BRIEF-FLOW.md` | Encargo para la sesión de Flow: presupuesto de créditos, triaje de «pauta meta 2026», las tres formas de hacer video, y la frontera de qué no puede generar |
| `automatizaciones/contenido/TRIAJE-FOTOS.md` | Censo de las 35 fotos de la carpeta, con el hallazgo de riesgo de marca Pandora |
| `automatizaciones/contenido/COSTOS-FLOW.md` | Registro real de créditos gastados en Flow, generación por generación |
| `automatizaciones/contenido/ANALISIS-PLAN-GEMINI.md` | Contraste de un plan externo de contenido contra los datos reales del repo |
| `automatizaciones/contenido/verificar-precios-guiones.js` | Corre cada precio de los guiones contra `calcular()`; falla nombrando el que se descuadre |
| `CLAUDE.md` | Tres hallazgos enlazados desde la sección de contenido |
| `netlify.toml` | Regla `ignore` para no desplegar cuando el push solo cambia `.md` |

### La sesión de estrategia se cierra — el trabajo sigue desde la terminal

**2026-09-08.** La sesión de estrategia (en la nube, Opus) **termina aquí**. Todo
lo que decidió está escrito en esta rama; **nada quedó solo en un chat**. No hay
que reabrirla: cuesta más que la sesión local y no sabe nada que no esté en
estos archivos.

Lo demostró el propio flujo: la sesión de Flow leyó estos documentos, hizo el
triaje **y encontró un error de precios en el calendario**, sin que las dos
sesiones se hablaran ni una vez. **El repo ya es el canal; funciona.**

**Desde ahora, una sola sesión lleva contenido** —la de la terminal—, que es
además lo que pide la regla 1 de `CLAUDE.md`. Arranca así:

```bash
git fetch --all
git checkout claude/zephora-charm-content-strategy-ktc7fi
```

Y lee, en este orden: este bloque · `automatizaciones/contenido/BRIEF.md` ·
`CALENDARIO-EDITORIAL.md` · `BRIEF-FLOW.md` · `TRIAJE-FOTOS.md`.

**Lo siguiente que hay que hacer, por orden y sin gastar un crédito:**

1. ~~**Borrar el creativo «No es Pandora… pero todos creen que sí»**~~ — **hecho
   2026-09-08.** Movido (no borrado, por si hace falta de referencia) a
   `pauta meta 2026/NO USAR - riesgo de marca/`, fuera de la carpeta de
   trabajo. No vuelve a aparecer en ningún triaje futuro de esa carpeta.
2. ~~Recomponer el fondo del set `0bd627e3`~~ — **hecho, pero por un método
   distinto al planeado.** El recorte-y-pegado (`rembg` + `componer_fondo.py`,
   descrito en versiones anteriores de este punto) quedó **superado**: se veía
   antinatural, sin interacción real de luz entre la joya y el fondo. El
   propietario corrigió el alcance de la regla de oro — no es que la foto no
   se pueda tocar, es que **la forma y el diseño de la joya deben quedar
   idénticos**, la foto sí puede regenerarse.

   > **Método vigente desde 2026-09-08: imagen de referencia en Flow.** Se sube
   > la foto real de la pieza (ej. `662562d4-...jfif`) como referencia y se le
   > pide a Flow una fotografía profesional nueva, con instrucción explícita de
   > mantener diseño/forma/conteo de piedras idénticos. Resultado: fotos con
   > luz y sombra reales, publicables tal cual. Dos sets ya terminados y
   > aceptados por el propietario:
   > - **Set "fe y suerte"** (manos orando + virgen María + trébol + herradura
   >   / Corazón Liso) — 3 formatos en `pauta meta 2026/recompuestos/`.
   > - **Set "letra-a"** (esfera azul + flor azul + atrapasueños + letra-a /
   >   Corona Pavé) — resolución completa en `pauta meta 2026/fondos/`.
   >
   > Prompts usados y plantilla completa: ver el chat de la sesión de Flow o
   > pedir que se reconstruyan — misma estructura para cualquier set nuevo:
   > *"usa esta imagen de referencia... mantén diseño/forma/piedras idénticos
   > ... cambia el entorno a [fondo de marca]... NO incluir texto/logotipos/
   > otra marca."*
   >
   > **Pendiente con este método:** set "hamsa + gatito" (prompt ya escrito,
   > más delicado — pide excluir 2 de los 4 dijes de la referencia, revisar
   > con cuidado) y las 4-5 planchas de portada, una por pilar de contenido.
   >
   > Dos fotos que parecían necesitar trabajo y no: `762070262` (manos orando
   > sola) y `762650437` (bases de pulsera) ya estaban terminadas, sin Pandora.

2b. **Nuevo, no estaba en el plan original: video con joya en Flow —
   funciona, pero solo con un modelo específico.** El propietario probó subir
   la foto de referencia también en modo video ("Ingredientes"):

   | Modelo | Resultado con la pulsera de referencia |
   |---|---|
   | **Veo 3.1 Fast** | **Sostiene el diseño intacto.** Probado dos veces (acercamiento + cenital, 8s fijos, ~18-20 créditos c/u). Es el **único** autorizado para clips con joya |
   | Omni 1.1 Flash | **La desfiguró visiblemente.** Descartado para cualquier plano con producto — sigue sirviendo para b-roll sin joya, y es el único que permite bajar a 4s |

   Con esto quedan **tres formas de hacer video** fijadas en `BRIEF-FLOW.md`
   § *Las tres formas de hacer video*: (1) imagen en Flow, gratis; (2) video
   en Flow con Veo 3.1 Fast + referencia, con joya, ~20 créditos/clip; (3)
   grabación real del propietario, para TikTok. Detalle y créditos gastados
   (saldo verificado: 206 de 250) en `COSTOS-FLOW.md`.

   **Ya hecho con este método:** el plano de establecimiento de Amor y
   Amistad (prioridad 1 de `BRIEF-FLOW.md` § Tarea 2b), dos cortes, **con la
   pulsera incluida** — mejor de lo planeado originalmente (iba a ser solo
   ambiente vacío).

   **Siguiente pendiente, prompt ya escrito y listo para pegar:** el
   creativo de pauta con movimiento (prioridad 2 de Tarea 2b) — la pulsera
   girando sobre sí misma, estilo publicitario. Falta que el propietario lo
   genere en Flow (Ingredientes, Veo 3.1 Fast, 8s) y lo revise.
3. **Sesión de fotos de las nueve letras**, dos tomas cada una: catálogo sobre
   blanco (recortable) y estilo de vida. Desbloquea toda la rama de imagen.

   > **Resuelto 2026-09-08.** El propietario confirmó que la `letra-a` de
   > `662562d4` (y sus tres composiciones) **sigue siendo stock vigente**, no
   > un lote anterior. No cambia el plan: esa foto no sirve como catálogo
   > (ángulo, sobre la caja Pandora, parcialmente ocluida), así que **las
   > nueve letras siguen necesitando su sesión de fotos igual**. Lo único que
   > cambia es que ya hay una foto de contexto usable de `letra-a` mientras
   > tanto — no de catálogo, pero sí de «se ve así».
4. **Grabar los guiones 1 a 4**, y el 5 con los precios ya corregidos.
5. **Guion 8, la historia de sondeo de las 14 letras**, el viernes 19.

**Fechas que no se mueven:** Amor y Amistad es el **sábado 19 de septiembre**, y
las fechas límite de pedido son **10 sept** (resto del país), **14** (ciudades
principales) y **16** (Bogotá).

---

### Hay tres sesiones en contenido, y no pueden hablarse

Comprobado el 2026-09-08: **las sesiones no se alcanzan entre sí.** La de
estrategia corre en la nube y las otras en la máquina del propietario; el canal
entre sesiones no las conecta. Se intentó y falló. **El único canal compartido
es el repo**, que es justo lo que dice la regla 4 de `CLAUDE.md`.

| Sesión | Rama | Qué hace |
|---|---|---|
| Estrategia de contenido | `claude/zephora-charm-content-strategy-ktc7fi` | Doctrina editorial, guiones, encargo de Flow |
| Google Flow | trabaja sobre la rama de arriba | Triaje de «pauta meta 2026» e imagen |
| Automatización de contenido | `claude/social-content-automation-n1rh2j` | `ANALISIS-PLAN-GEMINI.md` + 8 líneas a `BRIEF.md` |

Las dos ramas **no chocan** —archivos distintos, merge limpio— y sus
conclusiones coinciden: la tercera sesión recontó el inventario por su cuenta y
le dio **25/58/46**, los mismos números que `CALENDARIO-EDITORIAL.md`. Eso
confirma que el **24/59/46 del `BRIEF.md` § 1.1 está desactualizado** y hay que
corregirlo al reconciliar.

Pero que no choquen es lo peligroso, no lo tranquilizador: es literalmente el
patrón que `CLAUDE.md` describe —«git no ve nada raro ahí»—. **Antes de escribir
en `automatizaciones/contenido/`, leer las dos ramas.**

### Resuelto el 2026-09-11 — esta rama sí se mezcla

Aquí decía que la rama no se mezclaba porque la cuenta no tenía créditos de
Netlify y cualquier push a `main` intentaba desplegar. **Las dos mitades de esa
frase cambiaron el 2026-09-11:** los créditos se recargaron, y el auto-publish
quedó bloqueado en el panel (`Lock to stop auto publishing`), así que un push a
`main` construye y **espera** en vez de publicar.

El plan que dejó escrito se cumplió tal cual: **se mezcla todo de una vez y sale
un único despliegue** —esta rama, la de la mercancía nueva y los dos commits de
septiembre que Netlify saltó por falta de créditos—. Ese despliegue sí se
construye (`netlify.toml` no es `.md`) y es justo el que instala la regla
`ignore`; desde ahí, los pushes de solo documentación se saltan solos.

**Queda una comprobación para después de publicar**, que es la delación que la
propia regla pide: si un commit que tocó `.html`, `netlify.toml` o
`netlify/functions/` aparece como **saltado** en la lista de despliegues, la
regla `ignore` está mal y hay que revisarla.

La sincronización entre sesiones de contenido sigue siendo sobre la rama
compartida, no sobre `main`, por lo que explica el párrafo de arriba.
---
## ⚠️ Consolidación de ramas — 2026-08-20

**El tronco es `main`.** Se creó consolidando las nueve ramas `claude/*` que
tenía el repo, ninguna de las cuales era un tronco: la que publicaba Netlify se
llamaba `claude/install-frontend-design-skill-8t655e`, por el nombre de la tarea
que la abrió.

No era cosmético. Sin tronco, tres sesiones construyeron en paralelo **lo mismo
dos veces**: el `Purchase` server-side, el rescate de carritos y el registro de
pedidos. Cada duplicado costó una reconciliación y en un caso estuvo a punto de
hacer que Meta contara el doble de compras.

`main` contiene todo lo de las ocho ramas fusionables. Queda fuera
`claude/sephora-whatsapp-response-system-682wvv` — ver abajo.

### Los paneles ya están cambiados — 2026-08-22

1. **GitHub → default branch → `main`. Hecho**: `git ls-remote --symref origin
   HEAD` devuelve `refs/heads/main`.
2. **Netlify → Branch to deploy → `main`. Hecho**: el despliegue de producción
   `6a88fa3a` (2026-08-22 01:24 UTC) sale de `main`, commit `c05b86c`, y es el
   que sirve `zephoracharms.com`.
3. Falta borrar las ramas `claude/*` ya fusionadas.

> **Y esto invierte la regla anterior: empujar a
> `claude/install-frontend-design-skill-8t655e` ya no publica nada.** Es lo
> primero que hay que saber al retomar, porque el documento decía lo contrario
> y una sesión dio por desplegado (`f903e06`) un trabajo que se quedó en esa
> rama sin llegar al aire. **Lo que sale a producción es lo que se empuja a
> `main`.** Antes de anunciar un despliegue, comprobarlo: el conector de
> Netlify da la rama y el commit del despliegue vivo, y desde una terminal con
> red vale `curl -s https://zephoracharms.com/checkout.html | grep …` buscando
> algo que solo exista en el cambio.

### La rama que no se fusionó

`claude/sephora-whatsapp-response-system-682wvv` tiene otro árbol de archivos
(`data/`, `docs/`, `scripts/`) y un `index.html` anterior al checkout: fusionarla
retrocedería la tienda. Lo que vale de ahí ya se rescató —el prompt del asesor,
en `automatizaciones/prompts/asesor-whatsapp.md`—. Lo que queda por minar son
las **28 macros de WhatsApp** en `docs/whatsapp/macros-para-copiar.md`, útiles
pero con cifras falsas hoy (Addi como medio de pago, precios viejos, envío
gratis mal aplicado). **No copiar de ahí sin contrastar contra `_precios.js`.**
Se deja como archivo histórico, no se borra.

> **Este repo se trabaja desde varias sesiones a la vez y ya ha habido pushes
> rechazados por historial divergente.** Antes de empujar, `git fetch` y mirar
> qué llegó: en una sola jornada entraron por otra sesión un `CLAUDE.md` y el
> doble píxel de Meta. Mezclar en vez de forzar.
>
> **Y mirar antes de mezclar, no solo antes de empujar** — ver
> *[Ramas abiertas de otras sesiones](#ramas-abiertas-de-otras-sesiones)*, más
> abajo. Hoy hay tres sin mezclar, y una trae una **segunda implementación
> completa del rescate de carritos** que ya está en producción por otro camino.

Para ver qué se hizo y por qué, `git log`: los mensajes de commit explican el
razonamiento, no solo el cambio.

---

## Ramas abiertas de otras sesiones

Al cierre de esta sesión, `main` —la rama que publica— está al día y todo lo
que describe este documento vive ahí. **Pero hay tres ramas de otras sesiones sin
mezclar**, y no son "unos commits pendientes": dos de ellas salieron de un punto
anterior al trabajo de esta jornada y **reconstruyeron por su cuenta piezas que
ya existen**. Mezclarlas a ciegas no da un conflicto de git — da dos sistemas
haciendo lo mismo, que es la clase de fallo mudo del que trata la sección de
abajo.

| Rama | Qué trae | Con qué choca |
|---|---|---|
| `claude/zephora-charms-automation-hub-5aihdu` | `recuperar-carritos.mjs` + `_pendientes.mjs`, `disponibilidad.mjs`, `_atribucion.mjs`, contratos y prompts en `automatizaciones/` | **Lo grave.** Salió de `e889bd7`, antes del registro de pedidos y del rescate. `_pendientes.mjs` es otro registro de pedidos —no tiene `_pedidos.mjs`— y `recuperar-carritos.mjs` es **otro rescate de abandonados**. En producción ya corre `rescate.mjs`. Mezclado tal cual, la tienda tendría dos cosas persiguiendo el mismo pedido y **dos correos por clienta** |
| `claude/revision-pantalla-pauta-cmv7uz` | En `index.html`: `eventID` propio en cada evento de navegador, `content_ids` en `ViewContent`, y evita que tocar "Pedir" dos veces cuente dos `Lead` | Salió de antes del **doble píxel**: su bloque `<head>` tiene un solo `fbq('init', …)`. Mezclarlo sin cuidado **borra el píxel nuevo** y con él el `Purchase` de servidor. El contenido vale —el `Lead` repetido es un problema real—; lo que hay que rehacer a mano es el bloque del `<head>` |
| `claude/sephora-whatsapp-response-system-682wvv` | Macros y system prompt para atender WhatsApp con otra IA, `docs/whatsapp/`, `scripts/` | Añade `data/stock.json` (el bueno está en la raíz) y su propio `package.json` + `package-lock.json` en la raíz, donde ya hay uno que existe por una razón concreta —ver la tabla de decisiones—. El grueso es documentación y no toca la tienda |

**El orden que menos duele:** primero la de WhatsApp (casi no toca código),
después la del píxel (un archivo, rehaciendo el `<head>` a mano), y la de
automatizaciones **la última y decidiendo pieza por pieza qué se queda** — no
merge directo. De esa rama lo que no está duplicado es `disponibilidad.mjs` y
`_atribucion.mjs`; el rescate y el registro de pedidos ya están resueltos aquí.

> **`disponibilidad.mjs` ya se trajo** (2026-08-21, rama
> `claude/zephora-charms-automation-rzbthc`): la función, el `disponibles()` de
> `_inventario.mjs` y `pruebas/disponibilidad.js`, con `git checkout` de esos
> tres archivos y nada más. Salió gratis porque `_precios.js` es idéntico en las
> dos ramas y `_inventario.mjs` allí es este mismo más 33 líneas — se comprobó
> con `git diff` antes de tocar nada. **No hay que volver a traerlo**, y lo que
> queda de esa rama sigue siendo `_atribucion.mjs` y nada más.

---

## Lo primero: el bloqueo de despliegues, y qué lo causó

Durante un tiempo producción estuvo congelada en el commit `cdd8865`, con seis
commits probados que nadie había visto. **El diagnóstico inicial era erróneo y
conviene dejar escrito el bueno**, porque el error se repite fácil.

No eran «minutos de build». Netlify cobra por **créditos**, y un despliegue de
producción cuesta **~15 créditos fijos, dure lo que dure**. Este sitio construye
en 8–16 segundos, así que el razonamiento «300 minutos son 1.800 builds» daba
una sensación de holgura que no existía: **el plan gratuito son ~20 despliegues
al mes**. Se hicieron 18 en dos semanas construyendo la pasarela y se fueron 270
de 300 créditos. Ancho de banda y ejecuciones no llegaron a 35 créditos entre
los dos: el consumo es de publicar, no de vender.

**Con el saldo en cero, Netlify bloquea los despliegues a nivel de cuenta.** Está
comprobado: con el sitio vinculado por CLI, `netlify deploy --build --prod`
devuelve `403 Forbidden`. El `link` funciona y el `deploy` no, que es la firma de
un bloqueo por saldo y no de un problema de credenciales.

De ahí sale la conclusión que más importa recordar: **construir fuera de Netlify
no esquiva el bloqueo.** No es una tarifa por operación que se pueda evitar
empaquetando en otro lado; es una puerta cerrada en la cuenta.

Las salidas, ya evaluadas:

| Opción | Veredicto |
|---|---|
| **Plan pago de Netlify** | **Lo que se hizo.** Desbloquea de inmediato y da margen de sobra (~66 despliegues). Es suscripción mensual, se cancela cuando se quiera y volver a Free no rompe nada: el dominio propio y las funciones ya corrían en el plan gratuito. **Es mensual y se sigue cobrando solo**: si se decide cancelar, el recordatorio va el mismo día que se decide, no "más adelante". Al cierre de esta sesión van **19 despliegues de los ~66** del ciclo |
| **GitHub Actions + Netlify CLI** | **Sigue valiendo, pero no por lo que se creía.** No ahorra créditos ni desbloquea nada — el 403 es de cuenta. Vale por otra razón: que las pruebas corran antes de publicar. Necesita un `NETLIFY_AUTH_TOKEN` en los secrets de GitHub |
| **Cloudflare Pages** | Gratis, permite comercio y no penaliza por despliegue (500/mes). Pero **no es «mudar el repositorio»**: es cirugía sobre la infraestructura de pagos. Ver el detalle abajo. Decisión meditada para más adelante, con la tienda estable — nunca bajo presión |
| **Vercel** | **Descartada.** Su plan gratuito prohíbe el uso comercial en los términos, y esto es una tienda que cobra |
| **Abrir otra cuenta gratuita** | **Descartada.** Es lo que los términos prohíben, y el modo de falla es mucho peor que el actual: quedarse sin créditos deja la tienda arriba cobrando; una suspensión la tumba sin aviso. Además no arregla nada, reinicia un reloj — y cada mudanza obliga a rehacer dominio, certificado, variables de Wompi y Resend, y la URL de eventos |

**Lo que costaría Cloudflare, para que la decisión sea informada.** El código usa
`crypto.createHash` síncrono (WebCrypto es asíncrono y contagia `await` a todos
sus llamadores), `crypto.timingSafeEqual` (no existe en workerd), `randomBytes`,
`Buffer` y `require()` de JSON; el flag `nodejs_compat` cubre buena parte, pero
queda pasar a ESM, cambiar `exports.handler` por `onRequest(context)` y
`process.env` por `context.env`. Y esas líneas no son cualquiera:
`crear-pago.js:49` es el hash de integridad de los cobros y
`wompi-webhook.js:39-49` la verificación de firma de los eventos. Más DNS,
traducir `netlify.toml` y **cambiar la URL de eventos en Wompi**, que falla en
silencio: el pago se aprueba, la clienta paga, la tienda no se entera.

**La disciplina que de verdad evita repetir esto: agrupar.** Los 18 despliegues
fueron ritmo de obra. Una tienda montada, tocando catálogo y precios, hace 2 o 3
al mes, y ahí el plan gratuito sobra. Varios commits en la rama salen en **un
solo despliegue** y cuestan 15 créditos, no 15 por commit.

---

## Pendientes

### 1 · Fotos de producto — cerrado

**Ya no falta ninguna.** Las 129 piezas del catálogo tienen foto; no queda ni
una tarjeta con el marcador "Foto en camino". El marcador y su CSS se dejan en
su sitio para la próxima pieza que entre sin imagen.

> Ojo con el nombre del archivo del Stitch. `stitch-azul` **es el plateado**, no
> el azul. La foto que tenía antes era copia byte a byte de `stitch.webp` —el
> azul esmaltado, que es otra pieza— y se borró.
>
> La que llegó venía como `stitch-azul.webp⁠.webp`: extensión duplicada y un
> **U+2060 invisible** en medio, cortesía de copiar el nombre desde un chat. La
> página no la habría encontrado nunca y la tarjeta habría seguido diciendo
> "Foto en camino" sin que nada fallara. Al subir una foto conviene comprobar el
> nombre con `ls -1b assets/`, que muestra los caracteres invisibles.
>
> Venía además a 1078×1046 y 58 KB, contra los 440×440 y ~13 KB del resto. Se
> reescaló: **10,8 KB**. Servir 1080 px para pintar 440 es cuadruplicar la
> descarga en un móvil, que es donde compra casi todo el mundo aquí.

**Las otras dos no faltaban: estaban guardadas con el nombre equivocado.** El
propietario detectó que el catálogo tenía tres piezas duplicadas bajo dos
nombres cada una, y al mirar las fotos quedó confirmado:

| Ficha retirada | Era en realidad | Se quedó |
|---|---|---|
| `elsa` | Cenicienta —moño con diadema y vestido turquesa, no la trenza de Elsa— | `cenicienta`, que ya tenía las 2 unidades |
| `nina-con-arcoiris` | El corazón con madre e hija y arcoíris de circonias | `corazon-mama-e-hija`, con sus 2 unidades |
| `tortuga-azul-grande` | La misma tortuga de cristal, otra foto | `tortuga-marina-cristal` |

En cada caso sobrevivió el id **con inventario**, y se le enchufó la foto que
estaba bajo el nombre equivocado. Las tres retiradas tenían stock 0, así que no
se dejó de vender nada.

> **El duplicado de Mamá e Hija estaba publicado a dos precios**: $68.000 en la
> ficha con inventario y $80.000 en la que tenía la foto. Lo confirmó el
> propietario: el bueno es **$68.000**. Merece decirse porque es la clase de
> cosa que un duplicado esconde — dos precios para la misma pieza, y la clienta
> comprando por el que encuentre primero.

#### Calidad de las fotos, no ausencia de fotos

Cerrado que no falte ninguna, lo que queda es de qué son. Casi ninguna está
borrosa: **están sucias**. Son capturas de fichas de proveedor, con lo que
traía la ficha dentro —collages de tres paneles donde la pieza ocupa un tercio
del cuadro, contadores de galería quemados en el píxel («8/8», «10/10»,
«8/9»), textos sobrepuestos («4pc/set», «REAL SHOT», logos de marca) y el
sello rojo «S925 / Real Sterling Silver»—.

De la revisión de las 108 salieron 18 con alguno de esos defectos. La tanda
del 2026-08-20 arregló 13. En esta entraron **7 reemplazos y una segunda
vista**, todos desde originales de 1200×1200 o más:

| Pieza | Qué tenía |
|---|---|
| `guantelete-del-infinito` | Collage de 3 piezas + logo Disney + sello + una línea negra suelta |
| `bola-rosa-con-flores` | Collage de 3 paneles; el charm medía **96×127 px reales** de los 440 |
| `mickey-mouse`, `stitch` | Sello S925 |
| `pulsera-avengers`, `pulsera-corona-pave`, `pulsera-corona-con-cristales` | Sello «Real Sterling Silver» |

El guantelete además gana segunda vista (`guantelete-del-infinito-2.webp`,
registrada en `FOTOS`): el collage que se retiró mostraba frente y dorso, y
perder el dorso habría sido perder información que el catálogo ya daba.

> **Cómo distingue el sello de una pieza roja**, que es donde estaba el riesgo:
> no por el color. Deadpool, Iron Man, el moño de Minnie y la manzana de
> Blancanieves son rojos de verdad, y pintarlos encima habría sido mucho peor
> que el sello. Lo que separa al sello es que es una **isla**: un trozo suelto
> rodeado de fondo, sin contacto con el cuerpo de la pieza. El rojo del producto
> siempre cuelga del cuerpo plateado.
>
> Hizo falta una segunda guarda. En el creativo de marketing con la mano de la
> modelo —`pulsera-zephora-armada-con-charms-en-plata-925`, que no es
> producto-sobre-blanco— se coló como «sello» una franja de piel de 21×127 px, y
> borrarla habría destrozado la foto. Se descarta por forma: el sello es una
> insignia redonda, y un rojo seis veces más alto que ancho no lo es.
>
> Y una advertencia de lectura: en el informe, **«sin isla de sello» no
> significa «limpia»**. Si el sello toca la pieza no forma isla y cae en ese
> montón. Por eso el recuento de los que sí lo tocan va aparte.

> **El sello se puede borrar sin cambiar la foto, cuando no toca la pieza.** Se
> hizo con `pulsera-copo-de-nieve`: el reemplazo que llegó venía a 225×225 —183
> px de pulsera contra los 349 de la que había—, así que en vez de cambiarla se
> le quitó el sello a la buena. El sello vivía sobre fondo liso en la esquina
> opuesta a la pulsera (10 px de plata dentro de la caja, y son antialias), y se
> rellenó tomando el color de fondo de cada fila. Conserva los 349 px.
>
> Sirve solo cuando el sello no se superpone a la pieza; hay que comprobarlo
> antes, no darlo por hecho. Donde valga, es mejor que cualquier reemplazo,
> porque no cuesta resolución.

#### El sello no era el único defecto: el fondo con panel

El propietario señaló piezas que el barrido del sello no tocaba —Sulley, Buzz,
Iron Man—, y tenía razón: **ese barrido buscaba una sola cosa.** El resto lo
había revisado a ojo y sobre miniaturas, que es donde no se ve ni el panel de
Sulley ni el texto grabado de Buzz.

De revisar las 111 **a resolución real** salió un defecto nuevo: varias
capturas no vienen sobre blanco sino sobre un **panel gris recortado dentro del
cuadro** (246 sobre 255). En la rejilla la tarjeta aparece con un recuadro más
oscuro que sus vecinas. Corregidas con `herramientas/blanquear_fondo.py`:
`sulley`, `gato-cheshire`, `bola-azul-con-flor-rosa`, `esfera-azul-con-cristales`.

> **Truco para verlo**: montar las fotos sobre un lienzo blanco puro. El panel
> se delata solo, y ninguna medición automática hizo falta. Al revés: dos de
> mis candidatos eran falsos. `torre-eiffel-y-camara` mide (254,254,252) contra
> 255 —uno a tres niveles, invisibles— y en `stitch-azul` lo que se tomaba por
> panel era la sombra de la pieza. Las dos guardas están en el script y cortan
> antes de escribir, no después.

**`pulsera-mickey-mouse-pave` queda fuera**: no tiene un panel plano sino un
degradado lila de foto de estudio con una tela al fondo. Blanquearlo la
destroza; necesita foto nueva.

#### Lo que NO se toca, y por qué

- **«PANDORA» grabado en la pieza** — se lee en `buzz-lightyear`, `spider-man`,
  `jack-y-sally`, `jasmine`, `wall-e`, `princesa-bella`, `dalmata-2`, `hulk` y
  `hulk-2`. Borrar el sello de un proveedor es quitar algo que se le añadió *a
  la foto*; borrar un grabado es cambiar *el producto que la clienta recibe*.
  Lo segundo falsea la ficha, así que es decisión del propietario y no un
  retoque. Encaja con el criterio que ya se aplicó al dejar fuera el creativo
  de pauta que nombraba a Pandora.
- **La insignia «Luminous»** de `pulsera-corazon-luminoso` y **las flechas** de
  `trebol-verde-giratorio`. Parecen añadidos sobrantes y no lo son: enseñan que
  el corazón brilla y que el trébol gira —lo que literalmente lo nombra—.
  Quitarlas borra la razón de comprarlos. Mismo criterio que el camaleón.

**Lo que sigue sin reemplazo**, porque no llegó o porque el que llegó era peor:

- `escudo-capitan-america` y `corazon-arbol-de-la-vida` — nadie mandó una.
- `atrapasuenos-azul` — la que llegó viene a 158×318 y la actual tiene la pieza
  a 386×329. Quitarle el «8/9» costaría nitidez, que es exactamente el cambio
  que se revirtió con el osito. Se queda hasta que aparezca una grande.
- El **sello del proveedor: resuelto en 11 de 11**. `herramientas/quitar_sello.py`
  hizo el barrido: quedaban 11 fotos con sello (no ~30 — la tanda del 20 se
  llevó el resto al cambiar 39 fotos). Ocho se limpiaron sin tocar la pieza,
  más `pulsera-copo-de-nieve` que se hizo antes a mano. **Las dos que había
  dado por imposibles no lo eran**: en `osito-con-rosa-y-corazon` y
  `pulsera-sol-con-cadena-seguridad` el sello está sobre blanco y lo que
  entraba en su caja era el halo del propio sello, no la pieza. Ya están
  limpias. La única que de verdad no se puede es `escudo-capitan-america`,
  donde el sello está pegado al segundo charm — y esa ya estaba en la lista
  por el logo de Disney.
- La foto que se ve **al compartir el sitio** por WhatsApp o Facebook
  (`og:image`) es `pulsera-armada-con-muranos-camaleon-verde-y-atrapa.jpg`:
  800×600, luz de casa, fondo de sala. Es la primera impresión en cada enlace
  compartido y en cada anuncio, y cambiarla rinde más que cualquiera de las de
  arriba.

> Meter fotos dejó de ser un `cp` a mano: `herramientas/entrar_fotos.py` limpia
> el nombre, lo empareja contra una pieza real, reescala a 440×440 al 90% de
> llenado —la mediana del catálogo; conservar el margen del original deja la
> tarjeta encogida al lado de sus vecinas— y compara los píxeles de producto
> del original contra los del actual. No escribe nada sin `--aplicar`.
>
> Dos cosas que ese script **no** puede decidir, y por eso enseña la hoja de
> antes/después en vez de bloquear: no ve el desenfoque, solo cuenta píxeles; y
> cuando los paneles de un collage traen fondo propio, el panel entero cuenta
> como pieza y la foto vieja sale inflada. Ahí avisa de una pérdida que no
> existe —pasó con `bola-rosa-con-flores`, que se comprobó a mano—.

#### Cambiar una foto no basta: hay que subir la versión de la URL

El despliegue del 22-08 salió correcto —las fotos limpias estaban en `main` y
Netlify las subió— y aun así el propietario abrió la tienda y **seguía viendo
los sellos**. No era su navegador: `netlify.toml` sirve `assets/*.webp` con
`max-age=604800`, y como el archivo conserva el nombre, quien haya entrado en la
última semana se queda con la copia vieja hasta siete días. Recargar del lado de
uno no lo arregla del lado de la clienta.

Lo único que salta una caché ya escrita es **cambiar la URL**, así que las 119
referencias de `index.html` y los cuatro constructores de `checkout.html` llevan
`?v=AAAAMMDD`. Comprobado en el navegador: 119 de 119 con versión, ninguna rota,
ningún 404, y ninguna petición sale ya sin versión.

> **Al cambiar una foto hay que subir esa versión.** Está escrito también en
> `netlify.toml`, junto a la cabecera que lo causa, porque es ahí donde se mira
> cuando algo no aparece. Si no se sube, el cambio no lo ve quien ya tenía la
> foto anterior — y esa es justo la gente que ya conoce la tienda.

#### La foto del empaque también depende de lo que va dentro

Otra sesión estableció que el Premium son **dos kits distintos** —brazalete y
charm— y escribió el texto desde el carrito para no prometer la caja que no es.
El mismo razonamiento vale para la imagen, y ahí quedaba el hueco: un pedido de
solo charms veía la foto con la bolsita guardapolvo y el brazalete dentro de la
caja.

Las dos fotos que mandó el propietario resultaron ser justo los dos kits, y se
distinguen por lo que el propio texto nombra: la del lazo rosa trae **bolsita
guardapolvo y folleto** —los dos del kit de brazalete—; la otra no tiene ninguna
de las dos y su caja es pequeña. Así que `empaque.webp` va con brazalete y
`empaque-charm.webp` con charms, y tanto el bump como la línea del resumen las
eligen desde el carrito.

> Si la correspondencia estuviera al revés, se cambia en dos sitios de
> `checkout.html` (`pintarBump` y `lineas`). Sale de mirar las fotos, no de que
> nadie lo confirmara.

#### Cuidado con lo que se sube a `assets/`: esa carpeta se publica

Al mezclar para desplegar aparecieron en `assets/` cinco
`WhatsApp Image 2026-08-22….jpeg` que **no son fotos de producto**: son capturas
de conversaciones con clientas —nombres de pila, un usuario de Instagram, fotos
suyas y sus mensajes—. Nada las enlazaba, pero **cada push a `main` publica**, y
habrían quedado accesibles en `zephoracharms.com/assets/…` para cualquiera que
probara la URL. No se desplegaron: están en `material-sin-publicar/`, fuera del
repo y recuperables del commit `bc826a3`.

Son buen material de prueba social —hay clientas contando que la pieza les
encantó—, pero eso se publica como testimonio recortado y con permiso, no como
captura de un chat con el nombre a la vista. Las reseñas de la portada ya siguen
ese formato.

**La regla para la próxima vez: `assets/` es carpeta pública.** El material en
bruto va a `material-sin-publicar/`, que está en `.gitignore`. Allí se movieron
también los dos originales del empaque (4 MB que se desplegaban sin usarse).

#### Fondo de estudio: recorte, no blanqueo

`pulsera-mickey-mouse-pave` era la última con fondo raro, y no se arreglaba
como las otras: no tiene un panel plano sino un **degradado lila con tela
blanca de atrezo**. Blanquear el lila dejaba la tela y sus sombras.

Lo que funcionó fue separar por componentes: la tela toca el borde de la foto y
la pulsera no, así que se distinguen sin mirar el color. Se borra el atrezo con
su halo, se lleva a blanco el lila y sus sombras, y se respeta todo lo que cae
dentro de la pieza dilatada.

> El intento anterior —recortar la pulsera con máscara y pegarla sobre blanco—
> salió pálida y fina: la máscara se comía los bordes oscuros que le dan cuerpo,
> y en la rejilla se notaba al lado de sus vecinas. Conviene recordarlo: en
> plata sobre fondo claro, recortar por umbral quita justo lo que define la
> pieza.

#### Fotos retocadas con IA — decisión del propietario

Las cinco piezas que no se podían limpiar por retoque se resolvieron con
imágenes pasadas por Gemini (`Gemini_Generated_Image_*.webp`):
`escudo-capitan-america`, `corazon-arbol-de-la-vida`, `atrapasuenos-azul`,
`osito-con-rosa-y-corazon` y `pulsera-sol-con-cadena-seguridad`.

Al compararlas contra la foto anterior aparecen diferencias de detalle —las
orejas del osito salen texturadas y no lisas, el cierre de la pulsera del sol
pasa de sol a sol con luna, el aro del escudo de calado a liso—. **Se planteó
al propietario y decidió publicarlas**: son sus piezas y sus fotos, considera
que son retoques de estudio que no se apartan del producto real, y asume el
riesgo. Queda anotado aquí para que la próxima sesión no lo replantee.

La línea que sí conviene mantener, y que no está en discusión, es la del
grabado: retocar la foto es una cosa y cambiar el producto que la clienta
recibe es otra. Donde una diferencia sea grande, se pregunta.

> De paso, el intento de comparar destapó que dos de esas cinco nunca fueron
> imposibles de limpiar. Si alguna vez se quiere volver a la foto original
> retocada en vez de la de Gemini, están en el commit `682ed97`.

#### Qué mandar para que la foto quede bien — medido, no supuesto

Los tamaños salen de medir la página en el navegador a los anchos y densidades
reales, no del CSS:

| Dónde se pinta | CSS px | En un móvil (DPR 3) pide | Archivo hoy |
|---|---|---|---|
| Tarjeta de la rejilla | 152–227 | 456–681 px | 440 ✓ |
| Ficha de producto | 330–352 | 990 px | 440 — **la estira 2,3×** |
| Miniatura de la galería | 40 | 120 px | de sobra |

Los **440×440 están bien elegidos para la rejilla** —456 pedidos contra 440
servidos, prácticamente exacto— y **cortos para la ficha**, que llegó después.
En escritorio la ficha estira 1,6×; en móvil, 2,3×.

**Manda siempre el original más grande que tengas, mínimo 1200 px de lado.**
No es para guardarlo así: es que reducir se puede y ampliar no. De los 27
archivos de la tanda del 2026-08-21, 20 venían entre 192 y 225 px y por eso no
entró ninguno — estirarlos a 440 los deja peor que lo que ya había.

Lo que hace que una foto sirva, por orden de veces que lo ha roto:

1. **Una pieza por foto.** El defecto más común no es el desenfoque sino el
   collage: la captura de la ficha del proveedor trae tres paneles, y la pieza
   acaba ocupando un tercio del cuadro. En `bola-rosa-con-flores` el charm
   medía 96×127 px reales de los 440 que se pintaban.
2. **Nada quemado encima.** Sellos «S925 / Real Sterling Silver», logos de
   marca, contadores de galería («8/8», «10/10»), textos tipo «4pc/set» o
   «REAL SHOT». No se pueden quitar después sin repintar la foto.
3. **Fondo liso, claro.** Blanco a ser posible. Los fondos rosa o lila rompen
   la rejilla aunque la pieza esté bien.
4. **La pieza llenando el cuadro.** El catálogo tiene una mediana del 90%. Si
   viene con mucho margen, `entrar_fotos.py` recorta y reencuadra sola, así que
   esto es lo menos crítico de los cuatro.

Lo que **no** importa, para no perder tiempo ahí: el formato (webp, jpg, png y
jfif entran igual, se convierten), el peso del original (se recomprime a ~14 KB)
y el nombre del archivo — el emparejamiento con la pieza se hace mirando la
imagen, no leyendo el nombre. Nombrarla con el id ayuda, pero `download (7).webp`
también sirve.

> Para la foto que se ve **al compartir el sitio** (`og:image`) la regla es otra:
> horizontal **1200×630**, no cuadrada, y con la pieza centrada porque WhatsApp
> y Facebook recortan los bordes.

**Si algún día se decide arreglar la ficha**, los originales de 1200×1200 de esta
tanda siguen en el historial, en `assets/webp2/` del commit `cb5c39c` de `main`.
Subir el catálogo entero de 440 a 880 lo llevaría de 1,8 MB a ~3,6 MB; como la
rejilla carga en diferido y la ficha abre de una en una, lo sensato sería una
copia grande solo para la ficha, no subir las 108.

### 2 · Domicilio

No se publica, por decisión del propietario. Queda anotado que el **artículo 50 de
la Ley 1480 de 2011** pide dirección de notificación judicial en comercio
electrónico; hoy las políticas señalan WhatsApp y el correo como canales oficiales
de notificación. Si algún día aparece una dirección, va en
`herramientas/gen_paginas.py` (no en los HTML: se regeneran).

### 3 · Factura electrónica

La página dice que no se emite y que se entrega comprobante digital. Es la
redacción que pidió el propietario. Conviene que lo valide un contador: con NIT
registrado, la obligación de facturar electrónicamente depende del régimen, y es
un texto público.

### 4 · Pasarela de pago — cobrando

**El sitio cobra.** Se hizo un pago real de prueba por Wompi y quedó aprobado.
El repo está conectado a Netlify, las funciones desplegadas y las llaves
puestas. Lo que queda de esta línea de trabajo:

- **Correo.** **Configurado.** La cuenta de Resend existe, `zephoracharms.com`
  quedó verificado por DNS. En Netlify están puestas **dos** de las tres:
  `RESEND_API_KEY` (marcada como secreta) y `CORREO_TIENDA`. **`CORREO_DESDE`
  no está**, y no hace falta: `_correo.js` cae a
  `Zephora Charms <pedidos@zephoracharms.com>`, que es el valor que se
  documentaba. Comprobado contra el panel el 2026-08-28. Falta la
  comprobación de punta a punta —ver abajo—.

  > `CORREO_TIENDA` faltaba y arreglaba **dos** cosas. La evidente: sin ella
  > `avisoTienda()` salía sin mandar nada y la tienda no recibía copia de ningún
  > pedido. La que no se ve: `_correo.js:156` la usa como `reply_to` del correo
  > a la clienta, así que sin ella las respuestas iban a
  > `pedidos@zephoracharms.com` —un buzón que no existe— y se perdían.
- **Addi.** **Corrección importante: no es cuestión de que Wompi «lo active».**
  Wompi confirmó que Addi **no hace parte de su pasarela**, así que la espera
  que estaba anotada aquí no lleva a ninguna parte. Integrarlo exige hacerlo
  por cuenta propia, contra Addi directamente, y eso es un frente nuevo
  —credenciales, su propio flujo de aprobación y su propio webhook—, no
  «devolver el chip al checkout».

  Aplazado a una etapa posterior por decisión del propietario. Mientras tanto
  se sigue ofreciendo por WhatsApp desde la sección de medios de pago, con
  `data-wa="pagos"` para medir cuántas lo piden — que además es el dato con el
  que decidir si vale la pena esa integración.

> **La llave pública se transcribió mal una vez** (un `1` donde iba una `l`) y
> costó una hora de diagnóstico, porque el error que da Wompi —«No se pudo
> cargar la información del undefined»— no apunta a nada. Antes de dar una
> llave por buena: `curl https://production.wompi.co/v1/merchants/<llave>`.

### 4a · `Purchase` a Meta desde el servidor — dos píxeles mientras se resuelve el negocio

**El código funciona; el bloqueo era del negocio de Meta, no del sitio.** El
píxel original (`2130673404542988`, "zephora charms pixel 1") corre en una
cuenta publicitaria (`1583713932705268`, la real, la que tiene la campaña) que
**no pertenece a ningún portafolio comercial** — quedó suelta en la capacidad
individual de la cuenta de Facebook. Sin portafolio dueño, nadie —ni la persona,
ni un usuario del sistema— puede generar un token de Conversions API para ese
píxel: Meta pide ser administrador o desarrollador *del portafolio comercial*
que lo posee, y ese píxel no tiene uno. Confirmado con datos, no solo con la
pantalla de error: `ads_get_dataset_details` de ese píxel muestra
`server_last_fired_time` en época cero — nunca en su vida recibió un evento de
servidor.

**La solución no fue arreglar el píxel viejo — fue crear uno nuevo donde sí hay
control.** `1029982529813994` ("zephora charms pixel web") vive dentro del
portafolio **"Zephora Charms"**, donde el usuario del sistema **"Netlify CAPI"**
ya es Admin. Con `META_CAPI_TOKEN` generado ahí, el `Purchase` de servidor por
fin sale.

**Por qué hay dos píxeles en el HTML y no uno.** Mover la cuenta publicitaria
real al portafolio (para que use el píxel nuevo directamente) o compartirle el
píxel nuevo choca con el mismo muro: Meta limita cuántos activos puede
mover/compartir un portafolio comercial "nuevo" hasta cumplir **varias
semanas** de antigüedad con sus políticas — probado por los tres caminos
(reclamar la cuenta, compartir con socio, conectar activo) y los tres dan el
mismo aviso. No hay atajo de interfaz; es una restricción de cuenta, igual que
fue el bloqueo de despliegues de Netlify más arriba.

Mientras tanto, `index.html`, `checkout.html` y `gracias.html` inicializan
**los dos píxeles** (`fbq('init', …)` dos veces): el viejo sigue recibiendo
exactamente lo mismo que hoy, así que **la campaña activa no pierde señal**; el
nuevo recibe lo mismo por navegador **y además** el `Purchase` de servidor
desde `wompi-webhook.mjs` (que apunta al nuevo vía `META_PIXEL_ID` en Netlify,
no por código — `_meta.js` ya leía esa variable con el viejo como default).

**Cuándo quitar el segundo píxel.** En cuanto pasen las semanas y se pueda
compartir `1029982529813994` con la cuenta publicitaria `1583713932705268` (o
reclamar la cuenta hacia el portafolio), conviene migrar del todo al nuevo y
sacar el `fbq('init', '2130673404542988')` de los tres HTML — dos píxeles
permanentes solo duplican datos sin necesidad. Revisar primero en Business
Settings → Cuentas publicitarias si ya deja reclamar una segunda cuenta.

**Lo que no hay que romper:** los dos lados —`_meta.js` y `gracias.html`—
mandan la referencia del pedido como identificador del evento (`event_id` /
`eventID`), y eso es lo único que impide que Meta cuente cada compra dos veces
dentro de un mismo píxel. `pruebas/meta.js` lo vigila.

Ya hecho, para no repetirlo:

1. ~~Generar el token~~ — hecho, con el píxel nuevo vía Events Manager →
   Configuración → Conversions API → *Generar token de acceso*, ya con permiso
   real. `META_CAPI_TOKEN` puesto en Netlify, marcada como secreta.
2. Falta: probar con `META_TEST_EVENT_CODE` (Events Manager → *Probar
   eventos*) y confirmar en Events Manager que el `Purchase` del píxel nuevo
   aparece **una sola vez** por compra, no dos — eso confirma que la
   deduplicación navegador/servidor funciona de verdad ahí. **Quitar la
   variable de prueba al terminar.**

### 4e · La hoja de despacho — por qué se perdió un pedido

**Costó un producto.** Una clienta pidió que se lo entregaran en un local
concreto y lo escribió en «Indicaciones para la entrega». El campo viajaba bien
—llegaba al servidor, se guardaba en el registro— pero **no se imprimía en
ningún correo**. El pedido salió sin la indicación y se perdió. La tienda acabó
leyendo los datos en el panel de Resend, que es el último sitio donde alguien
mira mientras empaca.

La causa: **el correo de la tienda era el recibo de la clienta con otro
título** — misma plantilla, mismos campos. Nunca imprimió `notas`,
`dedicatoria`, `documento` ni `correo`. Nada falló: la tienda cobró, los correos
salieron, no hubo un solo error. Otro fallo mudo, y de los caros.

Ahora los dos correos tienen plantillas separadas, porque tienen trabajos
distintos:

| Correo | Qué es |
|---|---|
| A la clienta (`plantilla`) | Un **comprobante**: qué compró y cuánto pagó |
| A la tienda (`plantillaTienda`) | Una **orden de trabajo**: qué meter en la caja, qué escribir a mano, qué poner en la guía |

La hoja de despacho abre con lo que se pierde si se lee en diagonal —
**indicaciones de entrega y dedicatoria, destacadas en rojo y antes que la
dirección**— y sigue con qué empacar (con talla y unidades), destinatario
completo con documento, dirección y cuentas. El **asunto** avisa `⚠ CON
INDICACIONES` / `✎ DEDICATORIA`, porque el correo se ve primero en una lista y
lo que no está ahí se empaca sin abrirlo.

**Y ahora la tienda se entera de que le pagaron.** El «Pago recibido» iba solo a
la clienta: con pago en línea, el único correo interno salía al **crear** el
pedido —antes de que existiera el pago— y la bandeja no distinguía lo cobrado de
lo abandonado. `wompi-webhook` manda ahora `pagoTienda()` al aprobarse, **con la
hoja completa otra vez**, indicaciones incluidas: quien empaca no debería tener
que buscar el correo anterior. Y el correo de creación con pago en línea dice
explícitamente *«sin confirmar todavía, no despachar aún»*.

> **`CORREO_TIENDA` ha faltado dos veces, y ahora ya no puede tumbar nada.** La
> primera dejó a la tienda sin copia de ningún pedido. La segunda tiró a la
> basura la hoja de despacho del pedido de prueba `ZC-260816-9561CFF4`: el
> comprobante de la clienta salió bien —Resend, la llave y el dominio estaban
> perfectos— y la copia interna no, con `{"tienda":{"enviado":false,"motivo":"sin
> CORREO_TIENDA"}}` en el log como única señal. «Falla hacia adelante» estaba mal
> aplicado ahí: no mandar el correo no salvaba ninguna venta, solo perdía el
> pedido. Ahora hay **destinatario por defecto** (`zephoracharms@gmail.com`, que
> ya iba en el pie de todos los correos, así que no es ningún secreto), el valor
> se pasa por `.trim()` —un espacio al pegarlo en Netlify se comportaba como
> ausencia— y el resultado dice `destinatarioPorDefecto` para que el log lo
> cuente. `rescate.mjs` usa el mismo camino: antes se rendía y los carritos
> abandonados del día no los veía nadie.
>
> Si vuelve a faltar, el sitio donde mirar es **Netlify → Site configuration →
> Environment variables**, y no basta con que la variable exista: sus **Scopes**
> tienen que incluir *Functions* y sus **deploy contexts**, *Production*. Una
> variable creada solo para *Builds* se ve en el panel y la función no la lee.

> **La regla que sostiene esto, y la prueba que la vigila.** Ningún dato que la
> clienta escriba puede quedarse sin imprimir. `pruebas/correo-tienda.js`
> comprueba la cadena entera y **sin nombrar los campos a mano**: saca la lista
> de lo que acepta `crear-pago`, y exige que cada valor aparezca en el HTML y en
> el texto plano; y saca los `name=` del formulario, y exige que todos estén
> dentro de `datos()`. El día que el checkout gane un campo y alguien olvide la
> plantilla, sale en rojo aquí — en vez de descubrirse con un paquete perdido.

### 4f · Hoja de inventario automática — a medias, esperando Google

**El hueco que cierra.** La tienda no tenía dónde ver cuánto le quedaba de nada.
`stock.json` dice lo que había el día del conteo y lo vendido desde entonces vive
en el almacén de Blobs, invisible. Se notó reponiendo después de las pruebas del
16 de agosto: hubo que **preguntarle al propietario de memoria** qué se había
vendido, porque no había dónde mirarlo. Una memoria no es un inventario.

**Diseño acordado:** Netlify → webhook de n8n → Google Sheets, con dos pestañas
(*Movimientos*, una fila por pieza vendida; *Existencias*, lo que queda). Solo
ventas cobradas. Y la reposición se hace apuntando el recuento físico en la hoja
y convirtiéndolo a `stock.json` con **un paso explícito**.

> **La hoja es un espejo, no un mando.** Lo que decide si se puede vender sigue
> siendo `stock.json` más el contador de Blobs. Si la hoja se volviera un
> inventario paralelo editable, habría dos sistemas afirmando cosas distintas
> sobre la misma pieza — y este repo ya sabe cómo acaba eso. Por lo mismo, el
> aviso lleva `quedan` **calculado dentro del mismo CAS que confirma la venta**
> (`confirmar()` en `_inventario.mjs`): la hoja *muestra* ese número, no lo
> deduce. Una hoja que hace su propia resta acaba discrepando del inventario que
> de verdad manda.

**Hecho y desplegado (lado Netlify):** `_hoja.mjs` manda un aviso por venta
cobrada. Contraentrega lo dispara `crear-pago` al confirmar; el pago en línea lo
dispara `wompi-webhook` al aprobarse —y no antes, porque hasta que Wompi aprueba
no ha salido nada del inventario, y apuntar ventas que se declinan infla lo
vendido y esconde existencias que sí están—. Vigilado por `pruebas/hoja.js`.

- Variables: `HOJA_WEBHOOK` (URL del webhook) y `HOJA_TOKEN` (opcional, viaja
  como cabecera `X-Zephora-Token`, **no en la URL**: las URLs quedan en logs e
  historiales). Sin `HOJA_WEBHOOK` no se manda nada y no pasa nada.
- Cada intento deja línea `hoja_inventario` en el log. No es adorno: un aviso
  perdido deja la hoja con **más existencias de las que hay**, que es la
  dirección peligrosa del error. Por eso la referencia va en el cuerpo — mejor
  reintentar y que n8n deduplique, que callarse.

**Ya no está bloqueado — el circuito está vivo (comprobado 2026-08-22).** Otra
sesión conectó una cuenta de servicio de Google y publicó el workflow
**«Zephora · Hoja de Inventario»** (`K1J4pHYfvd6QuAq8`, activo). `HOJA_WEBHOOK` y
`HOJA_TOKEN` están puestos en Netlify: el webhook recibe de verdad. Ha entrado
por ahí la venta del **19 de agosto** (`ZC-260819-DDCEF41D`, Letra E) y la del
**21** (`ZC-260821-A4C64EC2`, tres charms, $223.050).

> **Pero la pestaña *Movimientos* no se está escribiendo.** En las dos
> ejecuciones, el nodo «Agregar Fila a Movimientos» falla con
> `Multiple matches found` —un `paired_item_multiple_matches` de n8n: el nodo
> resuelve `$('Separar Movimientos').item` después de que «¿Ya está anotada?»
> haya colapsado varios ítems en uno—. *Existencias* sí se actualiza, así que
> **hay saldo pero no histórico**, que es justo lo que hacía falta para reponer
> por rotación en vez de «subir todo a 4».
>
> Y **la ejecución queda marcada como `success`**, porque el error se captura
> como dato y el flujo sigue. Otro fallo mudo de la colección: el sitio donde
> hay que mirarlo es el nodo, no el estado de la ejecución.

**Lo que falta, en orden:** arreglar el nodo de *Movimientos* → el paso de
recuento físico → `stock.json` con `herramientas/reponer.mjs`.

> **El agujero que no cubre nada de esto: la venta cerrada por WhatsApp.** Solo
> se apunta lo cobrado por la web. Una venta por chat no llega a la hoja, no
> toca el contador de reservas y no cambia `stock.json` — o sea que **la página
> sigue ofreciendo una pieza que ya no está, y la vendería**. Pasó el
> 2026-08-22 con el último brazalete Avengers. Mientras exista venta por
> WhatsApp, hay que bajar la pieza a mano en `stock.json` el mismo día.

### 4c · Dónde queda el registro de cada pedido

**Lo enseñó la primera venta real.** El detalle de qué se pidió vivía solo en el
correo a la tienda: si Resend falla, si cae en spam o si alguien lo borra, la
tienda cobró y no sabe qué despachar — el log solo decía «2 piezas, $159.440».
Hubo que reconstruir el pedido desde el total.

Ahora hay tres copias, y ninguna depende de las otras:

| Dónde | Qué trae |
|---|---|
| **Registro en Blobs** (`_pedidos.mjs`) | El pedido entero: piezas, tallas, dirección, cuentas, estado, transacción de Wompi |
| **Log de `crear-pago`** | El evento `pedido_creado` lleva ahora las `lineas` — lo que hay que empacar. Sin dirección ni contacto a propósito: eso no va en un log |
| **Correo a la tienda** | Como antes |

Se consulta desde la terminal, sin exponer ningún endpoint nuevo en un sitio
que cobra:

```sh
netlify blobs:get pedidos ZC-260812-35FCB0D5
```

(`netlify blobs --help` lista los subcomandos de la versión instalada.)

Dos decisiones de esa pieza:

- **Almacén y clave aparte del inventario.** El de inventario es una sola clave
  que todos los pedidos reescriben con CAS; meter ahí los pedidos añadiría
  contención a la pieza más delicada y la haría crecer sin límite.
- **El aviso de Wompi fusiona, no reescribe.** El evento no trae ni las piezas
  ni la dirección: si el estado se guardara encima, el registro perdería justo
  lo que sirve para despachar.

Guarda **datos personales** —nombre, teléfono, correo, dirección—, que es lo que
hace falta para enviar y lo mismo que ya viaja en el correo. Sujeto a la Ley
1581; conviene que la política de privacidad diga dónde se guardan. Del pago no
se guarda nada: la tarjeta no pasa por el sitio en ningún momento.

### 4d · Rescate de checkouts abandonados

Una clienta que escribió nombre, celular, correo y dirección, eligió sus piezas
y no llegó a pagar es la persona más caliente que tiene la tienda. Hasta ahora
se perdía en silencio: el pedido quedaba en `esperando-pago` y nadie volvía a
mirarlo. Con el registro de pedidos ya se pueden encontrar.

`rescate.mjs` corre **una vez al día a las 9:00 de Colombia** y le manda a
`CORREO_TIENDA` la lista, con un enlace de WhatsApp listo para tocar en cada
uno.

> **Avisa a la tienda; no le escribe a la clienta.** Es la decisión importante
> de esta pieza. Escribirle automáticamente a alguien que dejó sus datos **para
> comprar**, no para recibir mensajes, es terreno resbaladizo bajo la Ley 1581:
> la finalidad autorizada era la compra. Y en esta tienda la venta se cierra
> hablando, así que un mensaje del propietario, con su tono y respondiendo
> dudas, recupera más que un automático. Lo que se automatiza es *encontrarlos*,
> que es el trabajo que no se hace nunca.

La ventana tampoco es un capricho: **antes de 2 horas** la clienta puede seguir
en la pasarela, y escribirle es interrumpir una compra que iba a ocurrir sola;
**después de 7 días** el mensaje se lee como vigilancia y no como servicio.
Tampoco se avisa dos veces del mismo pedido — un correo que repite lo de ayer se
deja de abrir.

Si Resend falla, no se marca ninguno y mañana vuelven a salir: un fallo de
correo no puede hacer que se pierdan.

**Falta comprobar que Netlify dispare el `schedule`** — se ve en Functions →
`rescate`, o forzándolo desde el panel.

### 4b · Lo que quedó del bloqueador de inventario

El servidor ya **comprueba inventario antes de cobrar**: rechaza con 409 lo
agotado, lo que pide más unidades de las que hay, y las tallas sin existencias
—con un mensaje que dice qué se agotó y qué tallas sí quedan, y el checkout
lleva a corregir la selección o a pedirlo por encargo—. Eso cierra el caso
corriente: pagar algo que se acabó hace rato.

**La carrera ya está cerrada** (`netlify/functions/_inventario.js`). Dos
clientas que compraban la última unidad en el mismo minuto pasaban las dos,
porque `stock.json` es un archivo que se lee, no un almacén que se reserve.
Ahora `crear-pago` **aparta** las unidades a nombre de la referencia antes de
mandar a nadie a pagar; el webhook las **confirma** si el pago entra y las
**libera** si se declina, se anula o falla; y una reserva sin pagar caduca sola
a los 30 minutos, que es lo que tarda un checkout abandonado en devolver lo que
tenía cogido.

Tres decisiones de esa pieza que no conviene deshacer:

- **Compare-and-swap, no leer-restar-escribir.** La documentación de Blobs dice
  que no hay control de concurrencia y que gana la última escritura. Un
  `leer → restar → escribir` habría tenido exactamente el mismo defecto que
  estábamos arreglando, solo que más difícil de ver. Cada escritura va con
  `onlyIfMatch` sobre el etag leído: si alguien escribió en medio, `modified`
  vuelve en `false` y se reintenta sobre el estado nuevo.
- **Una sola clave para todo el inventario**, no una por pieza. Un pedido toca
  varias piezas y tiene que apartarlas todas o ninguna; con una clave, un solo
  CAS cubre el pedido entero y la atomicidad sale gratis. A cambio los pedidos
  concurrentes compiten por la misma clave, que al volumen de esta tienda es
  irrelevante y el reintento lo absorbe.
- **Consistencia fuerte.** Con la eventual, una reserva recién escrita puede
  tardar hasta un minuto en verse — justo la ventana de la carrera.

> **2026-09-17 · El hueco que quedaba: un pedido confirmado que se cancela
> después.** `confirmar()` mueve las unidades a `vendido` y borra la reserva —
> hasta ahí, perfecto. El problema aparece con un **contraentrega**: confirma
> al crearse, no al entregarse, porque se trata como venta en firme desde el
> primer momento (la alternativa, dejarlo caducando media hora como cualquier
> reserva, congelaría una pieza cara en un pedido que ya es real). Si la
> clienta cancela después de eso, `liberar()` no sirve — solo borra una
> *reserva pendiente*, y a esta altura la reserva ya no existe. Pasó el
> 2026-09-14: un contraentrega de 4 piezas (una pulsera Avengers y tres
> charms) canceló después de confirmado, y las cuatro quedaron bloqueadas para
> siempre — la tienda las tenía en la mano y las mostraba agotadas, entre ellas
> Corazón Mamá e Hija, que se quedó en cero sin que faltara ninguna unidad
> real.
>
> Se cierra con `anular(referencia, items)` en `_inventario.mjs`, simétrica a
> `confirmar()` pero al revés: resta de `vendido` en vez de sumar. No puede
> reconstruir sola qué había en el pedido —la reserva ya no está—, así que
> quien la llama tiene que traerlo; en la práctica sale de `lineas` en el
> registro de `_pedidos.mjs` (§ 4c), que ya es la fuente de qué llevaba un
> pedido. Es idempotente por una razón distinta a `confirmar()`: sin una
> reserva que la frene sola, correrla dos veces por error restaría dos veces
> de `vendido` — la misma sobreventa que toda esta pieza existe para evitar,
> por el lado de anular en vez de por el de vender. `estado.anuladas` es esa
> memoria, y se limpia junto con `vendido` cuando `stock.json` trae un conteo
> nuevo: pasado ese punto, ya no hay nada que esa marca deba seguir evitando.
>
> Se aplica con `herramientas/anular-venta.mjs <referencia> --aplicar` —mismo
> criterio que `reponer.mjs`, dry-run por defecto—, corriendo en la máquina de
> quien lo use, con un `NETLIFY_AUTH_TOKEN` personal en `.env`: no se expone
> un endpoint nuevo en un sitio que cobra para una operación que es una
> decisión humana, no algo que deba poder disparar una petición HTTP de
> cualquiera. Probado en `pruebas/inventario.js` § 1b — anular, repetir sin
> restar dos veces, y no bajar de cero si `items` trajera más de lo vendido.

Y sigue **fallando hacia adelante**, como todo lo demás: si Blobs no está
configurado, no responde, o el CAS no converge en seis intentos, la venta pasa
y queda registrado en el log con el motivo. La reserva es una red de seguridad,
no un peaje. En el log de `crear-pago`, el campo `reserva` del evento
`pedido_creado` dice si las unidades se apartaron de verdad — es lo primero que
hay que mirar si algún día aparece una sobreventa. **Confirmado funcionando en
producción** (`"reserva":"reservado"`).

> **Al reponer inventario, `vendido` se reinicia solo.** `stock.json` dice
> cuántas unidades hay; el almacén solo cuenta lo comprometido desde la última
> vez. Si al reponer una pieza a 5 se siguiera restando la que se vendió antes,
> la tienda ofrecería 4 — y el desfase crecería con cada venta hasta dejar de
> vender cosas que están en la mano, **sin dar ningún error**. La señal es el
> campo `generado` de `stock.json`: cuando cambia, lo vendido vuelve a cero
> porque el conteo nuevo ya lo descuenta. Las reservas en vuelo no se tocan.
> Queda un `inventario_repuesto` en el log cada vez que pasa.

### Los fallos silenciosos — el patrón que más caro salió

Los tres problemas que más tiempo consumieron en esta jornada **no dieron ningún
error**. La tienda cobraba, los correos salían, el `Purchase` viajaba, y en
pantalla no había nada raro:

1. **Las funciones eran v1.** Netlify solo inyecta `NETLIFY_BLOBS_CONTEXT` en
   v2, así que `getStore()` lanzaba y todo caía al camino de emergencia: se
   vendía sin apartar inventario.
2. **Después, la librería no entraba en el bundle.** El `require` estaba dentro
   de un `try` para que un paquete ausente no tumbara la función — y el
   rastreador de dependencias de Netlify no ve un require escondido en el cuerpo
   de una función, así que nunca la empaquetaba. La protección causó el fallo
   que pretendía sobrevivir. Mismo síntoma: cero.
3. **La foto con el nombre roto** (§ 1). Extensión duplicada y un **U+2060
   invisible** en medio: la página no habría encontrado nunca el archivo y la
   tarjeta habría seguido diciendo "Foto en camino" sin que nada fallara.

**El «falla hacia adelante» es la decisión correcta —ninguna de estas cosas debe
costar una venta— pero tiene un precio: convierte cada error en algo que solo se
ve leyendo un log.** Es el precio que se paga a cambio de no tumbar la tienda, y
hay que pagarlo a conciencia: cada red de seguridad que se añada tiene que traer
consigo **cómo se va a notar que se rompió**.

De ahí sale el cambio de método que conviene mantener: `pruebas/inventario.js`
§ 6 comprueba **la forma del código** y no solo su comportamiento — que las
funciones exporten el handler v2, y que el import de `@netlify/blobs` sea
estático. Ninguna prueba de comportamiento las habría cazado, porque en local
siempre se usa el almacén falso. Lo mismo vale para el nombre de un archivo:
`ls -1b assets/` enseña los caracteres invisibles.

**Antes de añadir la próxima red de seguridad, la pregunta es qué la delata
cuando falle** — un campo en el log como el `reserva` de `pedido_creado`, un
tamaño esperado en la salida del despliegue como los ~306 KB, o una prueba que
mire el mecanismo y no el resultado. Sin eso, la red nueva se cae sola y nadie
se entera hasta que alguien va a leer un log por otro motivo.

### 5 · Piezas sueltas que el propietario pidió y están bloqueadas

| Qué | Qué falta |
|---|---|
| **Empaque Premium destacado** en el carrito | **Hecho.** Llegó la foto real del empaque (`assets/empaque.webp`) y el bump dejó de ser una casilla de texto: lleva miniatura de 46 px, badge «Recomendado para regalo» y la línea «Bolsa, caja, saquito y tarjeta», con la misma gramática que una pieza del carrito. La descripción decía «Caja, bolsa y tarjeta» y se quedaba corta: el propietario confirmó que todo lo que sale en la foto es lo que recibe la clienta por los $40.000, y ahí va también el saquito. De las dos fotos de empaque se eligió la del lazo rosa: a 46 px la otra es una mancha blanca, y esta además enseña el saquito y la pieza dentro de la caja. En el resumen del checkout el empaque deja de ser la excepción sin foto —se le quitó el `l.id==='empaque'?null:`— y entra por el camino normal. Sigue en pie la nota del precio: el problema del bump probablemente no es el diseño sino que $40.000 sobre un brazalete de $58.000 es un 69% adicional; antes de rediseñarlo otra vez, probar bajarlo |
| **Logos de medios de pago** al pie del carrito | Los **archivos oficiales** de cada marca. Visa, Mastercard, Nequi, Bancolombia y Daviplata son marcas registradas con guías de uso; no se dibujan aproximaciones |
| Micro-leyenda de confianza | **Hecha y cerrada.** Bajo el botón de pagar del carrito sale *«Pago procesado por Wompi (Bancolombia)»*, la misma frase que el pie del checkout. **Lo del retracto se descartó por decisión del propietario**, que lo resolvió por otra vía: no va en la leyenda ni en la página, y no hay nada más que hacer ahí. (Había además un motivo para no ponerlo: la política de devoluciones recoge la excepción del artículo 47 para bienes claramente personalizados, y el titular de la tienda es «Personalización total») |

### 5b · Lo que está esperando algo del propietario

Ninguna de estas se puede resolver desde el repo: o se comprueban en un panel
al que solo entra él, o son decisiones de negocio que arrancan con él. Se
juntan aquí para que quien retome no las tenga que ir pescando por el
documento.

**Comprobaciones** (todo el código está desplegado; falta mirar que haya
quedado bien):

- [x] Que el despliegue diga el número correcto de functions. **Comprobado el
      2026-08-20**: el despliegue `c7942f0` reporta **9 functions** —las 8 de
      entonces más `_hoja`— y `crear-pago`/`wompi-webhook` pesan ~385 KB, o sea
      que `@netlify/blobs` entró. Ver *Al desplegar*.
- [x] **Que Netlify registre el `schedule` del rescate. Comprobado**: el
      despliegue lo reporta como `{"cron":"0 14 * * *","name":"rescate"}`, que
      son las 9:00 de Colombia. Queda ver una ejecución real con pedidos
      dentro. No hay que esperar a
      mañana: se fuerza desde Functions → `rescate` en el panel.
- [ ] Que el **`Purchase` salga una sola vez** por compra en Events Manager —
      es lo que confirma la deduplicación navegador/servidor— y **quitar
      `META_TEST_EVENT_CODE`** al terminar (§ 4a).
- [ ] **Despachar el pedido pendiente y reponer `stock.json`.** Al cambiar el
      campo `generado`, lo vendido vuelve a cero solo (§ 4b).

**Decisiones:**

- **Precio del Empaque Premium.** Los $40.000 sobre un brazalete de $58.000 son
  un 69% adicional; la hipótesis es que el bump no convierte por precio y no
  por diseño (§ 5).
- **Venta sugerida de brazalete.** Proponer el brazalete a quien lleva charms
  sueltos. Sin decidir: si va, dónde va y con qué texto. Cuidado con dónde —
  la tabla de decisiones ya explica por qué en el carrito no se mete nada que
  compita con el botón de pagar.
- **GitHub Actions como puerta de despliegue.** Hoy las pruebas avisan pero no
  bloquean. Convertirlas en puerta exige apagar el despliegue automático en
  Netlify y desplegar desde el flujo con un `NETLIFY_AUTH_TOKEN` (ver *Cómo
  comprobar que nada se rompió*).
- **Addi.** No lo activa Wompi: es integración propia contra Addi, un frente
  nuevo entero. Aplazado; mientras tanto se mide por WhatsApp con
  `data-wa="pagos"`, y ese dato es justamente con el que decidir (§ 4).

### 5c · Conversión: lo que se montó y por qué

Primer tramo del trabajo de conversión. La decisión de fondo la tomó el
propietario: **la venta se cierra en el checkout de la web, no por WhatsApp** —
por WhatsApp se estaban cayendo—. Todo lo de abajo sale de ahí.

- **El CTA del hero es «Armar mi pulsera», no WhatsApp.** Antes el botón grande
  sacaba a la clienta de la página hacia una conversación que hay que atender a
  mano. WhatsApp sigue, en secundario y como *asesoría*. Conserva su `data-wa`,
  así que la medición del salto al chat no cambió.
- **Venta cruzada al fijar el brazalete** (`#xs`). La promo «brazalete + 3
  charms = 30%» estaba anunciada arriba en una tarjeta y no en el momento de
  decidir. Ahora aparece al confirmar la talla y **se apaga sola al llegar a 3
  charms**, que es donde el 30% ya está activo. La cifra que muestra es el
  descuento que gana sobre lo que **ya lleva** —misma disciplina que
  `#desc-nota`—, nunca una rebaja del total: el charm que añada lo paga.
- **El envío gratis salió a la barra fija.** Falta y barra de progreso en el
  dock. Antes el umbral solo lo veía quien abría el detalle; el resto armaba sin
  saber que le faltaban $20.000 para no pagar envío.
- **Casilla de consentimiento en el checkout** (`#optin`), sin marcar y
  opcional. Es el requisito que faltaba para poder automatizar la recuperación
  de carritos escribiéndole **a la clienta**: bajo la Ley 1581 la finalidad que
  autorizó esos datos era la compra. Viaja con el pedido, la guarda el registro
  —que ya lleva fecha, o sea prueba de cuándo se dio— y el correo diario de
  `rescate` marca quién autorizó.

> **El permiso solo se concede con un booleano `true`.** `crear-pago` es un
> endpoint público: `optin: "false"`, `1` o `"no"` son valores que en JavaScript
> pasan por verdaderos y fabricarían una autorización que nadie dio.
> `pruebas/checkout.js` lo vigila.

**El fallo mudo de este tramo, para la colección:** el aviso de venta cruzada se
oculta con `[hidden]`, pero tenía `display:flex` propio y el display gana. Nació
visible y **vacío** antes de elegir brazalete, y no se iba al llegar a 3 charms.
Ni un error en consola. Lo cazó recorrer el flujo en el navegador, no las
pruebas que ya existían. Está resuelto con `.xs[hidden]{display:none}` —igual
que `.pc[hidden]` y `.tallas[hidden]`— y cubierto por `pruebas/regresion.js` § 6.

> **Y tres pruebas estaban clavadas al estilo en vez de a la regla.** Al pasar
> el CTA del hero a secundario, `regresion.js` seguía midiendo `a.btn--wa`: se
> fue a un botón verde a 1.900 px de scroll y dio «FUERA» con el hero intacto.
> Otra buscaba el píxel por `a.btn--wa[data-wa="hero"]` en vez de por `data-wa`.
> Y la nueva usaba `:not([disabled])` para las tallas cuando el bloqueo real de
> la página es `aria-disabled` — elegía una talla agotada y salía un rojo que no
> era del sitio. Las tres ahora apuntan a la regla: *el CTA principal cae sobre
> el pliegue*, *el salto a WhatsApp mide*, *la talla libre confirma*.

**Segundo tramo (22 de agosto).** Tres cosas más, todas dentro del checkout:

- **El catálogo completo ya no vive detrás de un botón**, y el paso de entrega
  sugiere piezas de las mismas categorías que las que ya lleva («Te puede
  interesar»). Nunca ofrece lo agotado —mandarla a un 409 en la pantalla de
  pago es el peor sitio para descubrirlo— ni las iniciales, que se eligen a
  propósito y no se sugieren.
- **El bump del Empaque Premium, en el paso de pago y antes de la casilla de
  términos.** Ese orden no es estético: aceptar los términos es la última
  puerta antes de pagar, y meter una oferta entre el consentimiento y el botón
  añade un artículo al pedido después de que la clienta ya aceptó.
  `pruebas/checkout.js` § 2b comprueba el orden, no solo que el bump exista.
  Va **sin foto a propósito** (§ 5) y diciendo lo que la página nunca decía:
  que el **empaque de regalo normal ya va incluido y sin costo**, y qué suma
  el Premium encima. Ver «+$40.000» sin saber qué se compra que no se tenga ya
  gratis explica su conversión mejor que la falta de foto.

  **El contenido lo dio el propietario el 2026-08-22, y son dos cajas
  distintas**, así que el texto se escribe desde el carrito y no está fijo en
  el HTML: prometer la caja que no es se descubre al abrir el paquete.

  | Lo que lleva el pedido | Lo que anuncia el bump |
  |---|---|
  | Brazalete o pulsera | Caja grande de dos piezas a la medida del brazalete, bolsita de tela guardapolvo, bolsa de regalo con cinta, folleto y la tarjeta con la dedicatoria |
  | Solo charms | Caja pequeña, bolsa de regalo y la tarjeta con la dedicatoria |

  > **De la lista del propietario se dejó fuera la «tarjeta de postventa»**, que
  > el empaque de brazalete sí trae. Las fotos de ese empaque enseñan que la
  > tarjeta es **de Pandora**: anunciarla aquí afirma que el pedido llega con
  > respaldo de posventa de otra marca, que es exactamente lo que se decidió no
  > decir con la foto (§ 1). No es un olvido; si algún día el empaque lleva
  > tarjeta propia, entra sola.

  Un precio y dos cajas: hoy los $40.000 cubren la que corresponda al pedido.
  Si el costo de las dos no es parecido, eso es una decisión de precio que no
  se toma desde el repo.
- **Validación en vivo en el paso 1.** Antes el error solo salía al pulsar
  «Continuar»: se podía escribir mal el correo arriba del todo y enterarse
  nueve campos más abajo. Ahora cada campo habla cuando la clienta termina con
  él, con tres reglas que separan el aviso útil del regaño:

  | Cuándo | Qué hace | Por qué |
  |---|---|---|
  | Al salir del campo (`blur`) | Marca si lo escrito está mal | Marcar «correo inválido» en la primera letra es regañar a quien va por la mitad |
  | Al salir de un campo **vacío** | No marca nada | Dejarlo para después es legítimo; de lo que falta ya avisa «Continuar» |
  | Mientras escribe, **ya marcado** | Quita el rojo en cuanto queda bien | Corregir y seguir viendo rojo es la otra forma de mentirle |

  Las reglas viven en un solo sitio (`REGLAS` en `checkout.html`): las usa el
  aviso en vivo y las usa el «Continuar», que sigue siendo la red de seguridad
  de lo que quedó vacío. Dos listas separadas acabarían diciendo cosas
  distintas del mismo campo. De paso, el campo mal llenado ahora lleva
  `aria-invalid` y su mensaje colgado con `aria-describedby`: el borde rojo
  solo existe para quien lo ve.

**Reseñas con foto de clienta — intentado y retirado (22 de agosto).** El
propietario pasó cinco capturas de historias con conversaciones de WhatsApp y
DM, todas autorizadas por las clientas y con nombre. De ahí salieron tres
reseñas nuevas más una cuarta, y la foto de una clienta que etiquetó a la
tienda. **Se publicaron y se quitaron el mismo día: la calidad no daba.**

Las fotos venían de chat, o sea comprimidas dos veces, y salían entre 379 y 646
px de ancho. En la captura de revisión pasaban; en la página, al lado de las
fotos de catálogo, se veían blandas. **Y eso se podía saber antes de
publicar:** estaban a la vista y se dieron por buenas igual. Para la próxima
tanda, el listón es el que ya tienen las reseñas viejas — foto que aguante los
~380 px de la tarjeta sin verse lavada—, y se compara contra una de esas antes
de montarla, no después.

Lo que sí quedó aprendido, y vale para las fotos que vengan:

- **La captura no se publica, se recorta.** El pantallazo trae la interfaz de
  WhatsApp, la foto de perfil de la clienta y, en una, la línea del `+57`. Lo
  autorizado es que salga su foto, no su conversación. Las cinco capturas se
  quitaron de `assets/` —donde estaban públicas— y viven solo en el historial.
- **Sin cita inventada.** Una de las clientas no escribió reseña: publicó la
  pulsera puesta y etiquetó a la tienda. Su foto fue bajo la línea que ya
  prometía eso («Etiquétanos y aparece aquí»), acreditada con su `@`, y no como
  una reseña con palabras que nadie dijo.
- **Dos clientas con el mismo nombre de pila no se distinguen inventándoles
  apellido.** Había ya una «Adriana M.» de Bogotá y llegó otra Adriana de
  Bogotá; la nueva entró sin inicial.
- La marcación de una tarjeta de reseña se saca de las que ya existen
  (estrellas, etiqueta «Foto de la clienta»), no se reescribe a mano.

> **El empaque de Pandora en las fotos de reseña sí va, y es decisión del
> propietario (2026-08-22): es el empaque que la tienda vende, con permiso.**
> Queda escrito para que otra sesión no lo lea como un descuido y lo quite. Lo
> que sigue en pie es la frontera del § 5c: el permiso es sobre el **empaque**,
> no sobre prometer **posventa** de otra marca — por eso la «tarjeta de
> postventa» sigue fuera del texto del bump.

### 6 · «A veces se borran las joyas» — cerrado

Ya no es un misterio, y **la causa no era la que se estaba persiguiendo**. La
pista que faltaba la dio el propietario: *«llega un momento en el que disminuye
mucho el área de selecciones»*, con una captura de la tienda en producción.

**Las joyas nunca se borraron.** En esa captura el resumen dice «3 charms ·
$255.000» mientras en pantalla solo asoma una pieza, cortada a la mitad. El dato
estaba íntegro; lo que se encogió fue la ventana por la que se veía.

La causa, en el carrito viejo:

```
.sheet-body{overflow-y:auto; flex:1 1 auto}   ← única zona con scroll
.sheet-tot {flex:0 0 auto}                     ← empaque, pago, subtotales,
                                                  total, dos botones y la nota
```

Todo el bloque de abajo era fijo. A medida que creció —y creció mucho al sumarle
las opciones de pago y el desglose— le comió la altura a la lista hasta dejarla
en unos 65 px: con cuatro piezas se veía una. En un teléfono, la clienta llegaba
a pagar $200.000 sin poder ver qué llevaba.

**Arreglado en `5858207`.** La hoja tiene ahora *una sola zona que rueda*
(`.sheet-scroll`) con la lista **y** los extras dentro; abajo queda fijo solo lo
que decide la compra: total y botón de pagar. Y `.sheet-body` lleva
`min-height:96px` para que la lista no pueda volver a colapsar.

> **La lección.** Las tres protecciones de persistencia que se escribieron antes
> —no guardar en el primer render, releer en `pageshow`, sincronizar por el
> evento `storage`— se construyeron sobre la hipótesis de que el carrito se
> estaba vaciando. Era falsa. Se quedan porque valen por sí solas, pero no eran
> esto. El síntoma que describió el usuario («desaparecen») se tradujo demasiado
> rápido a una causa técnica («se borra el estado») sin preguntar antes qué se
> veía en pantalla. Una captura habría ahorrado el rodeo entero.

**Confirmado en producción por el propietario.** El caso está cerrado.

### 7 · `anular-venta.mjs` no corrige el `Purchase` que ya salió a Meta — baja prioridad

**Detectado el 2026-09-18, al revisar el embudo real contra Meta Ads.**
`crear-pago.mjs` manda el `Purchase` de un pedido contraentrega **al crearse**,
no al confirmarse el pago (ver la cabecera de esa función y de `_meta.js`): es
una decisión ya tomada, no un bug, porque hay un pedido en firme que se
despacha. `anular-venta.mjs` sabe deshacer esa venta —devuelve el inventario y
marca el pedido `cancelado`— pero **no manda nada a Meta**: el `Purchase` que ya
salió se queda como si la venta hubiera ocurrido.

**Por qué es baja prioridad y no se arregla ahora:** el propietario confirma
que el rastreo real (vía Interrápidísimo y otras transportadoras) muestra que
la inmensa mayoría de los contraentrega sí se pagan, y en lo corrido solo hubo
**una cancelación, y ni siquiera llegó a enviarse** — cero devoluciones después
de despacho. Con ese historial, el sobreconteo es teórico, no un problema
medido. Además el evento va al pixel nuevo (`1029982529813994`), que **hoy no
alimenta ninguna campaña activa** — las campañas leen del pixel viejo
(`2130673404542988`). Importará más el día que el portafolio madure y se
comparta el pixel nuevo con la cuenta de anuncios (ver § Meta Ads de
`CLAUDE.md`).

**Si se retoma:** decidir el mecanismo antes de tocar código — no hay hoy forma
de saber, sin mirar la transportadora a mano, cuáles contraentrega se pagaron
de verdad, así que "esperar confirmación de pago" para mandar el `Purchase`
exigiría antes construir esa confirmación (integración con el rastreo, o un
paso manual). Alternativa más barata: que `anular-venta.mjs` mande una
corrección o un evento de reversa a Meta cuando se aplique — no investigado
todavía cuál soporta mejor la Conversions API de Meta.

---

## Decisiones que no hay que deshacer sin darse cuenta

| Decisión | Por qué |
|---|---|
| Los **charms son Plata 925**; solo los **brazaletes** son latón con baño de plata y e-coating | Describir un charm como enchapado es publicidad engañosa sobre el producto de más margen. Ya se coló una vez en un texto entregado y hubo que corregirlo antes de publicar. Hay un `grep` que lo vigila (ver `pruebas/README.md`) |
| La **Plata 925 sí se oxida** sola, y la página lo dice de frente | Prometer lo contrario fabrica un reclamo a los tres meses. Además vende mejor: la plata que se oscurece es la plata de verdad |
| El umbral de **envío gratis mide mercancía, no total** | Si contara el total, el propio envío ayudaría a alcanzarlo y un pedido de $156.400 saldría "gratis" por sumarle $25.000 de envío |
| **`InitiateCheckout`** en cada clic a WhatsApp; **`Lead`** solo en el pedido armado | El checkout ocurre fuera del sitio, así que el salto al chat es lo último medible. Abrir el detalle del pedido dejó de dispararlo para no contar doble |
| **`stock.json` es dato, no código** | Actualizar disponibilidad no debe obligar a tocar el HTML. Y si el fetch falla, la página vende como antes de que existiera: una caída de red no puede bloquear una venta |
| Las **cinco páginas de información no se editan a mano** | Las genera `herramientas/gen_paginas.py`. Editarlas directo las desincroniza entre sí y el próximo `python3 herramientas/gen_paginas.py` pisa el cambio |
| Las tres **piezas sin foto no están escondidas** | Tienen stock real: ocultarlas es dejar de vender inventario que existe, que es justo el problema que las trajo al catálogo |
| Los **agotados tampoco se esconden** | Salen en gris con "Pedir por encargo", que manda a WhatsApp con el nombre de la pieza. La venta no se pierde, se mueve al chat |
| Las etiquetas de urgencia solo con **1 o 2 unidades reales** | No se inventa escasez donde no la hay |
| El aviso del **siguiente tramo de descuento** dice lo que baja sobre lo que YA lleva, y nunca que el total baje | Porque el total no baja: el charm que añada lo paga. La cifra que se muestra —lo que aumenta el descuento sobre las piezas ya elegidas— es comprobable en el propio resumen del carrito. Prometer un ahorro que no existe es de la misma familia que inventar escasez, y se descubre en la pantalla de pago. `pruebas/precios.js` comprueba la cifra en los 40 carritos al azar |
| El **total a cobrar lo calcula el servidor**, nunca el navegador | El monto que viaja por el cliente se puede alterar desde la consola. `crear-pago` solo acepta identificadores y recalcula; `pruebas/precios.js` vigila que ambas calculadoras coincidan |
| Al cambiar un precio, **correr `herramientas/extraer_catalogo.py`** | El checkout y el servidor leen `assets/catalogo.json`, que se genera desde index.html. Si se olvida, la batería `precios` sale en rojo |
| El **webhook de Wompi verifica la firma** de cada evento | Su URL es pública: sin verificación, cualquiera manda un POST diciendo «pagado» |
| `Purchase` **solo con estado APPROVED consultado a la API** de Wompi | Dispararlo por un parámetro de URL regalaría una página de «pagado» y ensuciaría la optimización de campañas |
| El **envío gratis es solo del pago anticipado** | La contraentrega cuesta comisión de recaudo y riesgo de devolución: regalarle el envío es subsidiar la opción más cara. Lo delicado no es la regla sino no prometerla y quitarla al final — por eso cada opción muestra su costo antes de elegir, y quien ya pasó el umbral con contraentrega ve por qué y un botón que aplica el cambio |
| La **acción principal de la página es armar y comprar**; WhatsApp es asesoría | Decisión del propietario: por WhatsApp se estaban cayendo las ventas. Un CTA principal que saca a la clienta a un chat convierte la compra en una conversación que hay que atender a mano, y depende de que alguien responda. WhatsApp no se quita —rescata cuando hay dudas o el pago falla— pero deja de ser la vía por defecto. `pruebas/regresion.js` § 1 comprueba que el CTA principal caiga sobre el pliegue, sin nombrar su estilo |
| El aviso de venta cruzada **se apaga al llegar a 3 charms** | En 3 ya está activo el 30% del brazalete y el 15% de los charms: seguir empujando después es pedir por pedir, y un aviso que no se calla nunca se deja de leer. Y la cifra es siempre el descuento sobre lo que **ya lleva**, nunca una rebaja del total |
| La **autorización de comunicaciones va sin marcar y no condiciona la compra** | Una casilla premarcada no es consentimiento, y condicionar la venta a aceptarla tampoco. Es lo que separa poder escribirle después por una promo de solo poder responder por su pedido |
| **No hay salida a WhatsApp en el carrito** | A esa altura la clienta ya decidió comprar; una opción de menor compromiso pegada al botón de pagar se come checkouts terminados en vez de sumar pedidos. WhatsApp sigue en el resto de la página y en el checkout **si el pago falla**, que es donde rescata una venta en vez de robarla |
| Los **medios de pago anunciados son los que Wompi tiene habilitados** | Se sacan de `accepted_payment_methods` de su API. Prometer uno que la pasarela no ofrece se descubre con la clienta ya decidida, buscando un botón que no existe. Por eso Addi salió del checkout y quedó como opción por WhatsApp |
| El correo de la tienda es una **hoja de despacho**, no una copia del recibo | Los dos tienen trabajos distintos, y compartir plantilla costó un pedido: las indicaciones de entrega no se imprimían en ninguna parte. Lo que se lee al empacar abre por lo que se pierde si se lee en diagonal —indicaciones y dedicatoria— y lleva documento y unidades, que el recibo no necesita |
| **Ningún dato que la clienta escriba puede quedarse sin imprimir** | Es la regla, y `pruebas/correo-tienda.js` la comprueba sin nombrar campos: los saca de lo que acepta `crear-pago` y de los `name=` del formulario. Un campo nuevo queda vigilado solo; olvidar la plantilla sale en rojo en vez de descubrirse con un paquete perdido |
| Los **correos no pueden tumbar una venta** | Sin `RESEND_API_KEY` no se manda nada y el pedido sigue; si Resend falla, se registra y el cobro continúa. Perder un comprobante es molesto; perder una compra cobrada porque el proveedor de correo estaba lento, no |
| El **«Pago recibido» sale del webhook**, no de `gracias.html` | La clienta puede cerrar el navegador antes de volver, y el pago fue bueno igual |
| La comprobación de inventario **falla hacia adelante** | Solo bloquea con un dato claro de que no hay. Si `stock.json` no se puede leer, la venta pasa: una lectura fallida no puede costar una compra buena |
| `crear-pago` y `wompi-webhook` son **funciones v2** (`export default`, en `.mjs`) | No es estilo: Netlify solo inyecta `NETLIFY_BLOBS_CONTEXT` en v2, y sin esa variable `getStore()` lanza y la reserva de inventario se cae al camino de emergencia — la tienda vende, nada se rompe, y no se aparta nada. Ya pasó: estuvo así en producción una jornada entera y se detectó leyendo el log, no porque algo fallara. `pruebas/inventario.js` § 6 lo vigila. Los módulos auxiliares siguen en CommonJS porque no hacía falta tocarlos |
| Ahora **sí hay `package.json` en la raíz** | `pruebas/package.json` explica que no lo había a propósito, para que Netlify no instalara dependencias. Esa decisión se tomó con cero dependencias; la reserva necesita `@netlify/blobs` **dentro de las funciones**, y sin declararla el bundler no la incluye, las funciones se caen al arrancar y el sitio deja de cobrar. Sigue sin haber comando de build (`command = ""`): lo único que cambia es que Netlify instala esa dependencia antes de empaquetar |
| Las pruebas **no clavan datos del catálogo**: los leen de `stock.json` o los miden en pantalla | Al retirar tres piezas duplicadas, dos baterías se pusieron rojas con la página en lo cierto: una esperaba «77 tarjetas» y otra nombraba `elsa` entre los agotados. Un número o un id escrito a mano convierte cada cambio de catálogo en una falla falsa, y las fallas falsas enseñan a ignorar el rojo. Lo que hay que comprobar es la regla —que al limpiar la búsqueda vuelvan **todas**, que un agotado salga en gris y bloqueado—, no una cifra concreta. **Y vale para las piezas, no solo para las cifras:** seis baterías tenían clavado `pulsera-avengers` como brazalete de prueba, y al venderse su última unidad (2026-08-22) media suite se puso roja con el servidor haciendo lo correcto —rechazar un agotado—. Ahora la pieza se elige del inventario en `pruebas/_pieza.js` |
| La reserva de inventario **se prueba con latencia** | `pruebas/inventario.js` mete demora en el almacén falso para que las dos lecturas ocurran antes de cualquier escritura. Sin eso, las dos operaciones corren una tras otra, la prueba pasa, y no ha probado nada — el mismo error que dio verde a un pago que no cobraba |
| La **verificación del comercio en Wompi** también falla hacia adelante | Solo bloquea con un 404 explícito. Existe porque una llave mal transcrita mandaba a todas las clientas a una pantalla de error sin retorno |

---

## Cómo comprobar que nada se rompió

```sh
./pruebas/correr.sh
```

Diez baterías: los bugs de la auditoría inicial y la venta cruzada, en un
navegador real; disponibilidad y tallas; la calculadora, la ficha y el buscador;
que el servidor cobre lo mismo que promete la página en 40 carritos al azar; la
reserva de inventario, el registro de pedidos y el rescate de abandonados; que
la hoja de despacho imprima **todo** lo que la clienta escribió; el `Purchase` a
Meta; y la compra completa de punta a punta, ejecutando las funciones de Netlify
reales dentro de Node. Sale con código 1 si algo queda en rojo. Detalle en
[`pruebas/README.md`](pruebas/README.md), incluidas dos comprobaciones de texto
por `grep` que no están automatizadas.

Desde ahora **corren solas en cada push**, con GitHub Actions
(`.github/workflows/pruebas.yml`). El repo es público, así que esos minutos son
gratis e ilimitados y no tienen nada que ver con los créditos de Netlify.

Ojo con lo que ese flujo **no** hace: avisa, no bloquea. Netlify publica igual
cuando llega el push, porque el despliegue lo dispara el repositorio y no
Actions. Para que las pruebas fueran una puerta de verdad habría que apagar el
despliegue automático en Netlify y desplegar desde el flujo con un
`NETLIFY_AUTH_TOKEN` en los secrets de GitHub. Es una decisión del propietario y
no hace falta para tener el aviso.

Si una prueba falla, **mira primero si el error está en la prueba**. Ya pasó
cuatro veces, y las cuatro la página tenía razón:

- Una aserción esperaba 13 charms de Disney cuando en pantalla hay 15.
- Otra daba por hecho que dos charms de $85.000 suman $170.000, sin restar el
  descuento por cantidad.
- Los carritos generados pedían más unidades de las que hay en inventario, o no
  elegían talla —y «Elegir» en un brazalete no lo mete al carrito: abre el
  selector, y lo que confirma la pieza es tocar la talla—.
- Las fixtures pedían la talla 18 de `pulsera-avengers`, que solo tiene la 20.

**Pero una vez fue al revés y conviene recordarlo**: la batería del checkout dio
verde a un pago que en producción no cobraba. Comprobaba que los campos del
formulario estuvieran bien armados, pero no *por dónde viajaban* — iban por POST
y Wompi los lee de la URL. Una prueba que solo mira el contenido y no el
mecanismo puede estar certificando nada.

---

## Al desplegar

> **Último despliegue: `9554ce8` (2026-10-16, 16:39 UTC), Sistecrédito — 34
> functions, 23 redirecciones, escaneo de secretos limpio.** El detalle está al
> principio de este documento; cada sección fechada de arriba dice qué trajo su
> despliegue.
>
> *Histórico —* `4e89afe` (2026-08-28, 12:18 UTC) — 14 functions, 12
> redirecciones, escaneo de secretos limpio. Trajo la fundación de conversión:
> `reanudar`, `armar-carrito`, `_carrito`, el rescate que le escribe sola a quien
> autorizó, y el carrito por URL en las dos páginas. Comprobado en vivo:
> `/armar-carrito` responde `{"error":"Solo POST"}` y `/reanudar` sin `ref`
> redirige a la tienda.
>
> **Y una trampa que costó una ronda:** esa sesión clonó
> `claude/zephora-charms-automation-rzbthc`, cuyo `CLAUDE.md` era de cinco días
> antes y todavía decía que la rama publicada era
> `claude/install-frontend-design-skill-8t655e`. Se mezcló ahí, se anunció como
> desplegado, y no había salido nada al aire: `main` iba 70 commits por delante.
> **El contenedor clona un punto, no la verdad**: `git fetch --all` y mirar
> `origin/main` antes de dar por buena cualquier instrucción sobre ramas, aunque
> venga del propio `CLAUDE.md`.

**Ya no se arrastra nada.** El repo está conectado a Netlify y **cada push a
`main` publica** (antes era `claude/install-frontend-design-skill-8t655e`; ver
*Consolidación*, arriba: empujar ahí ya no saca nada al aire). `netlify.toml` trae
publicación, funciones, redirecciones y cabeceras.

Recordar que **cada publicación cuesta ~15 créditos**, así que conviene juntar
cambios en vez de empujar de a uno (ver el bloque de arriba).

También se puede publicar a mano con `npx netlify-cli deploy --prod`, pero
**mejor que sea el recurso de emergencia y no la costumbre.** El CLI sube *el
directorio donde uno está parado*, sin preguntar: ya pasó que un repo
descomprimido dejó una carpeta anidada dentro y se publicó **una copia completa
de la tienda** colgando de `/proyecto-1-claude-install-frontend-design-skill-8t655e/`.
Por esa ruta se saltaban todos los bloqueos —`/pruebas/`, `/herramientas/`,
`ESTADO.md`— porque las reglas apuntan a la raíz. El siguiente despliegue desde
git lo borró solo, porque cada despliegue es una instantánea completa.

En la salida de cualquier despliegue hay que confirmar que diga **40 functions**
—las mismas que archivos hay en `netlify/functions/` (`ls netlify/functions | wc -l`)—:
`_addi`, `_atribucion`, `_carrito`, `_cierre`, `_correo`, `_dane`, `_envios`, `_hoja`,
`_inventario`, `_meta`, `_pedidos`, `_precios`, `_rango`, `_sistecredito`,
`_suscriptores`, `_boletin`, `addi-callback`, `ajustar-inventario`,
`armar-carrito`, `boletin`, `catalogo-meta`, `crear-pago`, `descuento-suscripcion`, `disponibilidad`, `envio-estado`, `estado-pedido`,
`mas-vendidos`, `media`, `pedido-envio`, `posventa`, `reanudar`, `registrar-venta`, `rescate`,
`resenas`, `sistecredito-aviso`, `sistecredito-enlace`, `suscribir`,
`suscriptores-export`, `vendidas`, `wompi-webhook`;
si no salen, el sitio queda sin cobrar y hay que restaurar el despliegue
anterior.

> **Este número sube cada vez que se añade un módulo a `netlify/functions/`, y
> hay que actualizarlo aquí el mismo día.** Eran 8 hasta que entró `_hoja.mjs`,
> 9 hasta que la consolidación trajo `_atribucion.mjs` y `disponibilidad.mjs`
> —el despliegue `6a88fa3a` reportó 11—, 14 desde que la fundación de
> conversión trajo `reanudar.mjs`, `armar-carrito.mjs` y `_carrito.mjs`, 31 en
> el despliegue de posventa (2026-10-13), 34 desde Sistecrédito, 35 con
> `descuento-suscripcion` (nadie la anotó aquí) 37 con el boletín y **38 con `catalogo-meta`** (2026-11-12)
> (2026-10-16, despliegue `6ad2532973b503b1b66ee35c`). Entre el 14 y el 31 nadie
> la actualizó durante semanas.
> Una cifra vieja en esta comprobación es peor que no tenerla: la próxima
> persona ve «9» donde el documento pide «8», da por bueno el desajuste, y la
> comprobación deja de servir justo para lo que existe — detectar que las
> funciones no se empaquetaron y el sitio quedó sin cobrar.

Y que `crear-pago` y `wompi-webhook` pesen ~306 KB, no ~295 KB: esos ~11 KB de
diferencia son `@netlify/blobs` empaquetado. *(Al 2026-10-16 pesan ~399 KB y
~394 KB, con más módulos dentro; lo que sigue valiendo es que no caigan de
golpe unos 11 KB respecto al despliegue anterior.)* Si vuelven al tamaño de antes, la
dependencia no entró y la tienda está vendiendo sin reservar —seguirá cobrando,
porque eso falla hacia adelante, pero la carrera de la última unidad estaría
otra vez abierta y nadie se enteraría—.

**La comprobación que de verdad cierra el caso está en el log**, no en la
salida del despliegue: el evento `pedido_creado` de `crear-pago` trae un campo
`reserva`. `reservado` es lo bueno; `sin-almacen` significa que se está
vendiendo sin apartar nada.

Netlify Drop **no sirve** desde que existen las funciones: sube archivos
estáticos y no monta `netlify/functions/`, así que un sitio soltado a mano
queda sin cobrar. Si hace falta desplegar a mano, es con la CLI
(`netlify deploy --prod`), que sí las empaqueta.

> El dominio `zephoracharms.com` lo sirve el proyecto de Netlify
> **`fanciful-trifle-64ca74`**. Los proyectos llamados `zephoracharms` y
> `zephora-charms` solo tienen URL `.netlify.app`: desplegar en el equivocado
> "funciona" sin cambiar nada de lo que ve el público.

Las variables de entorno (llaves de Wompi, Resend) viven **solo** en Netlify,
nunca en el repo. La lista completa, en la sección *Cobrar en la web* del README.

Al tocar el píxel, verificar en **Events Manager → Probar eventos** antes de dar
el cambio por bueno.
