'use strict';
/* Lo que el bot de WhatsApp le dice a una clienta, contrastado con lo que la
 * tienda de verdad cobra y vende.
 *
 * ── Por qué existe ──
 *
 * El prompt del sistema es una copia de las políticas de la tienda, y una copia
 * se desincroniza. Ya pasó tres veces, y las tres las descubrió una clienta, no
 * una prueba:
 *
 *   · **Envíos.** El prompt decía «15.000 anticipado, 25.000 contraentrega,
 *     gratis desde 180.000» cuando la tienda ya daba envío gratis con pago
 *     anticipado sin mínimo. El bot le cobraba de palabra a cada clienta un
 *     envío que era gratis.
 *   · **Addi.** No había sección de medios de pago, así que a quien preguntó le
 *     dijo que no lo aceptábamos. Sí se acepta, y el botón de Addi de la propia
 *     tienda lleva a esa conversación.
 *   · **Material.** El prompt ordenaba «los brazaletes son baño de plata, nunca
 *     llames plata a secas a un brazalete». Desde el 2026-09-18 todo es Plata
 *     925 —por eso la Pulsera Avengers pasó de $58.000 a $118.000— y esa regla
 *     le pisó al servidor la respuesta correcta delante de una clienta.
 *
 * Ninguna de las tres dio error en ningún sitio. El bot respondía con aplomo.
 *
 * ── Qué comprueba, y qué no ──
 *
 * No juzga la redacción ni el tono: comprueba **afirmaciones verificables**
 * contra `catalogo.json`, que es de donde sale el cobro. Si una cifra del
 * prompt no se puede reconciliar con las reglas reales, esto se pone en rojo.
 *
 * La primera comprobación es la más importante y la más aburrida: que la copia
 * versionada siga siendo la que está publicada. Sin eso, el resto revisa un
 * texto que ya nadie usa y da una falsa tranquilidad.
 */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..');

let fallos = 0;
const ok = (m, d) => console.log(`  ✓ ${m}${d ? ' — ' + d : ''}`);
const mal = (m, d) => { fallos++; console.log(`  ✗ FALLA ${m}${d ? ' — ' + d : ''}`); };
const comprobar = (c, m, d) => (c ? ok(m, d) : mal(m, d));

const COPIA = path.join(RAIZ, 'automatizaciones', 'n8n', 'prompt-asesora.md');
const CAT = require(path.join(RAIZ, 'assets', 'catalogo.json'));
const reglas = CAT.reglas;

/* El prompt va dentro de un bloque ```text en el documento. */
function leerPrompt() {
  const doc = fs.readFileSync(COPIA, 'utf8');
  const m = doc.replace(/\r\n/g, '\n').match(/```text\n([\s\S]*?)\n```/);   // CRLF en Windows
  if (!m) throw new Error('no se encontró el bloque ```text en ' + COPIA);
  return m[1];
}

/* «20.000» → 20000. Solo cifras con separador de miles: así no se cuelan los
   «925» del material ni los «2 cm» de la talla. */
function platas(texto) {
  const out = new Set();
  for (const m of texto.matchAll(/(\d{1,3}(?:\.\d{3})+)/g)) {
    out.add(Number(m[1].replace(/\./g, '')));
  }
  return out;
}

function main() {
  const prompt = leerPrompt();

  console.log('\n1 · El material, que ya costó una venta en cada dirección');

  /* Esta comprobación NO sabe de qué está hecho un brazalete, y es a propósito.
     El material cambió dos veces en cinco días —el 18 de septiembre los
     brazaletes pasaron a Plata 925, el 22 volvieron a baño de plata porque el
     dato del proveedor era erróneo— y las dos veces el prompt del bot se quedó
     atrás afirmando lo contrario que el servidor.

     La primera versión de esta prueba escribía la verdad a mano, así que en el
     segundo giro no solo no avisó: pasó a EXIGIR la afirmación falsa. Una
     prueba que se equivoca en la misma dirección que el código no protege de
     nada, y encima da confianza.

     Así que la dirección la lee del único sitio donde el material es dato y no
     prosa: los campos `material` de `disponibilidad.mjs`, que es lo que el bot
     recibe en cada consulta. Si vuelve a cambiar, esto cambia solo. */
  const FUENTE = path.join(RAIZ, 'netlify', 'functions', 'disponibilidad.mjs');
  const servidor = fs.readFileSync(FUENTE, 'utf8');

  function materialDe(empuja) {
    const bloque = servidor.slice(servidor.indexOf(empuja));
    const m = bloque.match(/material:\s*'([^']+)'/);
    if (!m) throw new Error(`no se encontró el material de ${empuja} en ${FUENTE}`);
    return m[1];
  }
  const matBrazalete = materialDe('brazaletes.push(');
  const matCharm = materialDe('piezas.push(');
  const es925 = s => /925/.test(s);

  console.log(`  · según el servidor: charm «${matCharm}» · brazalete «${matBrazalete}»`);

  comprobar(es925(matCharm),
    'el servidor sigue diciendo que los charms son Plata 925',
    'si esto cambia, revisa el resto de esta sección antes que nada');

  comprobar(/Plata Esterlina 925/i.test(prompt),
    'el prompt nombra la Plata Esterlina 925 de los charms');

  /* Una AFIRMACIÓN sobre el brazalete es una línea que lo nombra junto al
     material, sin ninguna señal de que lo esté prohibiendo o corrigiendo. Las
     reglas que arreglan el problema nombran las dos cosas a la vez —«el
     brazalete NO es Plata 925: es baño de plata»— y contarlas como afirmación
     fue un falso positivo real en la primera corrida de esta prueba. */
  const niega = /NUNCA|NO es|no es\b|no digas|jamas|jam[áa]s|dejo de ser|dej[óo] de ser|en vez de|de memoria/i;

  /* Por trozo de frase, no por línea entera. La primera línea del prompt dice
     «charms en Plata Esterlina 925 y brazaletes con bano de plata»: nombra las
     dos familias y los dos materiales, y es exactamente la frase correcta. Una
     línea que contenga «brazalete» y «925» no afirma nada por sí sola — hay que
     mirar a qué familia está pegado cada material. */
  const trozos = prompt.split('\n')
    .filter(l => !niega.test(l))
    .flatMap(l => l.split(/[,;:.·]| y /))
    .filter(s => /brazalete|pulsera/i.test(s));

  const dicen925 = trozos.filter(s => /925|plata esterlina/i.test(s));
  const dicenBanio = trozos.filter(s => /ba[ñn]o de plata|ba[ñn]ad|enchapad|lat[oó]n/i.test(s));

  const [debe, noDebe, comoSeLlama] = es925(matBrazalete)
    ? [dicen925, dicenBanio, 'Plata 925']
    : [dicenBanio, dicen925, 'baño de plata'];

  comprobar(debe.length > 0,
    `el prompt afirma que el brazalete es ${comoSeLlama}, igual que el servidor`);

  comprobar(noDebe.length === 0,
    `y ninguna línea le atribuye al brazalete lo contrario`,
    noDebe.length ? noDebe[0].trim().slice(0, 100) : undefined);

  /* El error de fondo de las dos veces no fue un material equivocado: fue una
     frase que mete a las dos familias en el mismo saco. Mientras sean
     materiales distintos, el prompt no puede tener ninguna. */
  if (es925(matCharm) !== es925(matBrazalete)) {
    const enElMismoSaco = prompt.split('\n').filter(l =>
      /toda? la joyeria|toda? la joyer[íi]a|todo (lo que vendemos|es plata)|todo el catalogo|todo el cat[áa]logo/i.test(l) &&
      /925|plata/i.test(l) && !niega.test(l));
    comprobar(enElMismoSaco.length === 0,
      'no mete charms y brazaletes en el mismo saco: son materiales distintos',
      enElMismoSaco.length ? enElMismoSaco[0].trim().slice(0, 100) : undefined);
  }

  comprobar(/campo `?material`?/i.test(prompt),
    'manda al campo material del servidor en vez de afirmarlo de memoria');

  console.log('\n2 · Las cifras de dinero salen de las reglas reales');

  /* El descuento de suscriptora (desde el 2026-10-29) también es $15.000, la
     misma cifra que la tarifa de envío anticipado que NO se puede nombrar. Sus
     líneas se apartan de esta cuenta y su monto se comprueba en la sección del
     descuento contra _suscriptores.mjs; cualquier otro $15.000 sigue en rojo. */
  const enElPrompt = platas(prompt.split('\n')
    .filter(l => !/DESCUENTO POR SUSCRIBIRSE|de descuento en su primera compra|se descuentan los 15\.000|los 15\.000 los resta el checkout/i.test(l)).join('\n'));
  /* Lo que la tienda cobra por envío (por zonas, desde el 2026-11-25): una
     pieza paga según el pago, los destinos especiales su precio fijo. Cualquier
     otra cifra es cobrar de palabra algo que el checkout no cobra. */
  const permitidas = new Set([reglas.envio.anticipado, reglas.envio.contraentrega, reglas.envioEspecial.precio]);
  if (reglas.empaque) permitidas.add(reglas.empaque);
  /* El kit de empaque (2026-11-30): su precio, el umbral y lo que queda con la rebaja. */
  if (reglas.kitEmpaque) { const k = reglas.kitEmpaque; [k.precio, k.desde, Math.round(k.precio * (100 - k.pct) / 100)].forEach(n => permitidas.add(n)); }
  /* Los dos totales de ejemplo del bloque del kit («por ejemplo $…»): uno que
     pasa del umbral y otro que no. Valen solo si salen de calcular() con piezas
     reales —cinco charms Marvel; un brazalete Avengers con dos charms—, así que
     al cambiar los precios (la oferta de turno) vuelven a salir en rojo y hay
     que ponerlos al día en el prompt. */
  if (reglas.kitEmpaque) {
    const P = require(path.join(RAIZ, 'netlify', 'functions', '_precios.js'));
    [{ charms: ['hulk', 'loki', 'arana', 'deadpool', 'wolverine'] },
      { bases: [{ id: 'pulsera-avengers', talla: '18' }], charms: ['hulk', 'loki'] }]
      .forEach(c => permitidas.add(P.calcular(P.leerPedido(c)).subtotal));
  }
  /* El mínimo de Sistecrédito («compras desde $50.000», de vuelta el
     2026-11-27): sale de _sistecredito.mjs, que es quien lo exige. */
  const minSiste = /SISTECREDITO_MINIMO\) \|\| (\d+)/.exec(
    fs.readFileSync(path.join(__dirname, '..', 'netlify', 'functions', '_sistecredito.mjs'), 'utf8'));
  comprobar(!!minSiste, 'se encuentra el mínimo de Sistecrédito en _sistecredito.mjs', minSiste && minSiste[1]);
  if (minSiste) permitidas.add(Number(minSiste[1]));

  /* Los precios de ejemplo («84.000 en Black Friday, precio de lista
     105.000», el pie de una foto) son precios de verdad: valen si están en el
     catálogo y la línea no habla de envío, que es lo que esta sección cuida. */
  const deCatalogo = new Set([...Object.values(CAT.precios), ...Object.values(CAT.lista || {})]);
  const enLineasDeEnvio = platas(prompt.split('\n').filter(l => /env[ií]o|contraentrega/i.test(l)).join('\n'));
  const intrusas = [...enElPrompt].filter(n => !permitidas.has(n) && !(deCatalogo.has(n) && !enLineasDeEnvio.has(n)));
  comprobar(intrusas.length === 0,
    'ninguna cifra del prompt contradice catalogo.json',
    intrusas.length ? 'sobra: ' + intrusas.map(n => '$' + n.toLocaleString('es-CO')).join(', ') : undefined);

  for (const [que, n] of [['una pieza con pago anticipado', reglas.envio.anticipado],
    ['una pieza contraentrega', reglas.envio.contraentrega], ['destinos especiales', reglas.envioEspecial.precio]]) {
    comprobar(enElPrompt.has(n), `dice lo que de verdad se cobra por envío: ${que}`, '$' + n.toLocaleString('es-CO'));
  }
  comprobar(new RegExp(reglas.envioGratisDesdePiezas + ' PIEZAS O MAS el envio es GRATIS', 'i').test(prompt),
    `anuncia el envío gratis desde ${reglas.envioGratisDesdePiezas} piezas, que es argumento de venta`);
  comprobar(!/SIN MONTO MINIMO|sin monto m[ií]nimo|GRATIS a toda Colombia/i.test(prompt),
    'ya no promete envío gratis sin condición');
  {
    const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const faltan = reglas.envioEspecial.departamentos.filter(d => !sinTildes(prompt).includes(sinTildes(d)));
    comprobar(faltan.length === 0 && /SOLO con pago anticipado/i.test(prompt),
      'nombra los destinos especiales y que allá no hay contraentrega', faltan.join(', ') || undefined);
  }

  console.log('\n3 · No ofrece lo que la tienda retiró');

  const premium = prompt.split('\n').filter(l =>
    /empaque premium/i.test(l) && !/SE RETIRO|se retir|NO lo menciones|no existe/i.test(l));
  comprobar(premium.length === 0,
    'no ofrece el Empaque Premium, que se retiró el 2026-09-13',
    premium.length ? premium[0].trim().slice(0, 90) : undefined);

  comprobar(!('empaque' in CAT.precios),
    'y el catálogo tampoco lo trae, así que las dos fuentes concuerdan');

  console.log('\n4 · Las promociones, que son el mejor argumento de venta');

  /* Un cliente pregunto que promociones habia y el bot no supo responder,
     aunque las reglas ya le llegaban dentro de disponibilidad: sencillamente el
     prompt no las nombraba. Ahora las explica, y aqui se comprueba que los
     porcentajes que dice sean los que de verdad se cobran. */
  /* Desde el 2026-10-04 la regla es: con 4 piezas, 1 gratis; con 6, 2 gratis
     (el segundo tramo bajó de 7 a 6 piezas el 2026-10-29), con brazalete y
     charms contando igual y tope de 2. Desde el 2026-12-02 la tienda y los
     anuncios la dicen «lleva 4, paga 3 · lleva 6, paga 4» (antes, «paga 3 y
     llévate 1 gratis»). Se comprueba con los números de las reglas, no
     escritos aquí. */
  const [[p1, g1], [p2, g2]] = [reglas.promo.tramos[0], reglas.promo.tramos[reglas.promo.tramos.length - 1]];
  comprobar(new RegExp(`lleva ${p1}, paga ${p1 - g1}`, 'i').test(prompt) && new RegExp(`lleva ${p2}, paga ${p2 - g2}`, 'i').test(prompt),
    `anuncia «lleva ${p1}, paga ${p1 - g1}» y «lleva ${p2}, paga ${p2 - g2}»`);
  comprobar(/charms(, anillos)? y brazaletes cuentan igual/i.test(prompt),
    'dice que el brazalete cuenta como una pieza más');
  comprobar(/MENOR valor sale gratis/i.test(prompt),
    'dice que la gratis es la de menor valor');
  comprobar(new RegExp(`con ${p1} piezas`).test(prompt) && new RegExp(`con ${p2} piezas salen gratis las ${g2}`).test(prompt) && /nunca prometas 3/i.test(prompt),
    `explica los dos tramos (${p1} → ${g1}, ${p2} → ${g2}) y que no pasa de ${g2}`);
  /* La promo vieja no puede seguir anunciándose como vigente: el bot la
     cobraría de palabra y el checkout no. Solo se admite nombrándola para
     decir que cambió. */
  const viejas = prompt.split('\n').filter(l => /\b(8|15|25|30)\s*%/.test(l) && !/ya NO hay|cambio/i.test(l));
  comprobar(!viejas.length, 'no anuncia los porcentajes de la promo vieja como vigentes',
    viejas.length ? viejas[0].slice(0, 80) : '');

  /* La ley de este repo: un número de precio que no se reproduce con
     calcular() no se escribe. Ya costó una corrección pública cuando un
     documento interno publicó tres totales de ejemplo que no cuadraban. */
  comprobar(/nunca los PESOS|no calcules|NI SIQUIERA|ni siquiera aproximado/i.test(prompt),
    'tiene prohibido calcular totales de ejemplo: esos salen de armar_carrito');

  console.log('\n5 · Qué hace cuando algo está agotado');

  /* Preguntaron por la Libélula Morada, estaba agotada, y el bot contestó
     «colgantes de mariposas, flores o algo en tono morado» sin nombrar una sola
     pieza real. Nadie compra una descripción. La causa estaba en el servidor
     —`disponibilidad` no devolvía el grupo— y se arregló ahí, pero el prompt
     tiene que pedirlo explícitamente o el modelo vuelve a generalizar. */
  comprobar(/apenas la repongamos|cuando la repongamos|aviso de reposicion/i.test(prompt),
    'promete avisar cuando se reponga');

  comprobar(/campo `?grupo`?/i.test(prompt),
    'usa el campo grupo para buscar alternativas del mismo estilo');

  comprobar(/NOMBRALAS|con nombre propio|nombre y foto/i.test(prompt),
    'exige nombrar las piezas alternativas, no describirlas en abstracto');

  console.log('\n6 · El saludo, que lo lee toda clienta nueva');

  comprobar(!/\*\*/.test(prompt),
    'sin asteriscos dobles: WhatsApp usa uno solo y con dos se ven los símbolos');

  comprobar(/ADDI SI SE ACEPTA|ADDI SÍ SE ACEPTA/i.test(prompt),
    'Addi sigue declarado como medio de pago aceptado');

  console.log('\n7 · Lo que la tienda publicó el 2026-09-22');

  /* Tres cambios del sitio que el prompt tenía que alcanzar, y que no dan error
     en ninguna parte si se quedan atrás: Addi pasó de estar escondido en un
     acordeón a anunciarse en el carrito y en el checkout, se publicó lo que va
     gratis con cada pedido, y la promo cambió de redacción sin cambiar de
     mecánica. */

  /* Addi. El fallo peligroso no era negarlo —eso ya estaba arreglado— sino
     meterlo en la lista de medios que se pagan dentro del checkout, porque ahí
     no se cobra: Wompi no lo soporta y Addi termina por WhatsApp. */
  const lineaMedios = prompt.split('\n').find(l => /^MEDIOS DE PAGO/.test(l)) || '';
  comprobar(!/addi/i.test(lineaMedios),
    'no mete Addi en la lista de medios que se eligen en el checkout',
    /addi/i.test(lineaMedios) ? lineaMedios.slice(0, 90) : undefined);

  comprobar(/3 cuotas sin interes|3 CUOTAS SIN INTERES/i.test(prompt),
    'dice la frase pública de Addi: hasta 3 cuotas sin interés');

  /* Desde el PR #18 (2026-10-04) el checkout sí tiene «Pagar con Addi»: no
     cobra, abre WhatsApp con el pedido y los datos. El bot tiene que saber que
     existe —si dice que no hay botón, contradice la pantalla que ella tiene
     delante— y reconocer el mensaje con que llega, que sale de checkout.html. */
  comprobar(!/no hay ningun boton de Addi/i.test(prompt),
    'ya no dice que en el checkout no hay botón de Addi');
  comprobar(/«Pagar con Addi»/.test(prompt),
    'nombra la opción «Pagar con Addi» del checkout');
  const checkout = fs.readFileSync(path.join(RAIZ, 'checkout.html'), 'utf8');
  const saludoAddi = (checkout.match(/'(Hola, Zephora Charms\. Quiero pagar este pedido con Addi[^'\\]*?):?\\n'/) || [])[1];
  comprobar(!!saludoAddi && prompt.includes(saludoAddi),
    'reconoce el mensaje con que llega Addi desde el checkout',
    saludoAddi || 'no se encontró el mensaje de Addi en checkout.html');

  /* Lo que va gratis con cada pedido. El paño nunca se había mencionado en la
     web y ahora está publicado: si lo lee ahí y el bot no lo conoce, lo niega.
     Las palabras cambiaron otra vez el 2026-09-27 —«caja de lujo» y «tarjeta
     con dedicatoria» pasaron a ser solo «caja» y «dedicatoria escrita a
     mano»— y la sección 11 vigila esa versión, la que manda hoy. */
  for (const [que, re] of [
    ['la caja', /\bcaja\b/i],
    ['el paño para la plata', /pa[ñn]o para (limpiar )?(la )?(su )?plata/i],
    ['la dedicatoria escrita a mano', /dedicatoria/i],
  ]) {
    comprobar(re.test(prompt), `nombra ${que} entre lo que va incluido sin costo`);
  }

  /* Y no ofrece ninguna caja de pago. Se quitó el upsell de «cajas premium»
     porque la página ya llama «de lujo» a la que va incluida: ofrecer algo por
     encima le hace dudar de la que sí le llega. Misma heurística por contexto
     que el material: la palabra puede aparecer, pero solo en una línea que la
     prohíba. */
  const ofreceCaja = prompt.split('\n').filter(l =>
    /cajas? premium|empaque (especial|de pago)/i.test(l) &&
    !/no ofrezcas|NO OFREZCAS|SE RETIRO|no existe|no lo menciones/i.test(l));
  comprobar(ofreceCaja.length === 0,
    'no ofrece ninguna caja ni empaque de pago por encima del incluido',
    ofreceCaja.length ? ofreceCaja[0].trim().slice(0, 90) : undefined);

  /* La promo: el chat y la página tienen que decir lo mismo palabra por
     palabra o la clienta cree que son dos ofertas. Desde el 2026-12-02 el
     banner de tienda.js dice «¡LLEVA 4, PAGA 3! · Lleva 6, paga 4» (del
     2026-10-02 al 1-dic fue «¡Paga 3 y llévate 1 gratis!»). Se lee del banner,
     no se escribe aquí. La redacción vieja solo puede salir para decir que ya
     no se usa. La del 2026-09-22 («paga 3 y llévate el cuarto gratis»)
     acompañaba a la escalera vieja y ya no sale en ninguna parte. */
  const banner = fs.readFileSync(path.join(RAIZ, 'tienda.js'), 'utf8')
    .match(/ARMA TU SET:<\/b>[^<]*<b>¡([^<!]+)!<\/b>\s*·\s*([^<'✨]+?)\s*✨/);
  const llano = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  comprobar(!!banner && [banner[1], banner[2]].every(t => llano(prompt).includes(llano(t))),
    `usa la redacción del banner: «${banner ? banner[1] + ' · ' + banner[2] : '(no se encontró el banner en tienda.js)'}»`);
  const promoAnterior = prompt.split('\n').filter(l => /paga 3 y ll[eé]vate 1 gratis/i.test(l) && !/NO digas|antes era/i.test(l));
  comprobar(promoAnterior.length === 0,
    'y «paga 3 y llévate 1 gratis» solo sale para decir que ya no se usa',
    promoAnterior.length ? promoAnterior[0].trim().slice(0, 90) : undefined);

  const promoVieja = prompt.split('\n').filter(l => /paga 3 y ll[eé]vate el cuarto gratis/i.test(l));
  comprobar(promoVieja.length === 0,
    'y ya no usa la de la escalera vieja, «paga 3 y llévate el cuarto gratis»',
    promoVieja.length ? promoVieja[0].trim().slice(0, 90) : undefined);

  console.log('\n8 · Los nombres de pieza que el prompt escribe a mano');

  /* El prompt cita una pieza por su nombre: el ejemplo con el que se le enseña
     a buscar alternativas por concepto. Cuando la tienda renombró cuatro piezas
     —Luciérnaga «You Are My Light» → Luciérnaga Evangeline, y tres «Bola» →
     «Murano»—, la única que el prompt nombraba a mano resultó ser una de ellas.
     Nada falló: el bot seguía ofreciendo un nombre que la clienta ya no veía.
     Por eso los nombres citados se declaran aquí y se contrastan contra
     catalogo.json, que es lo que ve la página. */
  const NOMBRES_CITADOS = ['Luciernaga Evangeline'];

  /* El prompt está escrito sin tildes a propósito, así que comparar exige
     quitarlas de los dos lados. Buscar «Luciérnaga» con tilde da cero y parece
     que está limpio. */
  const plano = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const delCatalogo = new Set(Object.values(CAT.nombres).map(plano));
  const promptPlano = plano(prompt);

  for (const nombre of NOMBRES_CITADOS) {
    comprobar(promptPlano.includes(plano(nombre)),
      `el prompt sigue citando «${nombre}»`);
    comprobar(delCatalogo.has(plano(nombre)),
      `y «${nombre}» sigue siendo el nombre que la clienta ve en la página`);
  }

  console.log('\n9 · No promete un aviso o un silencio que no puede cumplir');

  /* Desde la versión 06924ea1 (2026-11-01) el bot SÍ tiene cómo avisar:
     la herramienta avisar_equipo, conectada en n8n (le manda un WhatsApp al
     equipo). Así que «ya le avisé» es verdad, pero solo si la herramienta
     respondió: el prompt tiene que condicionarlo. Lo que sigue sin existir es
     dejar de responder.

     Historia (antes de avisar_equipo): el bot solo tenía disponibilidad,
     armar_carrito y enviar_foto, y ninguna le avisaba a nadie ni pausaba la conversación. Esas dos
     cosas existen en el workflow (aviso al propietario, marcar chat como
     humano) pero se disparan solas por otros caminos —un envío fallido, que el
     propietario escriba a mano—, nunca porque la IA lo decida. Si el prompt le
     hace decir «ya avisé» o «no responderé más», es la misma familia de fallo
     que Addi o el material: una promesa que el sistema no respalda. */
  const prometeAviso = /ya (le )?avis[eé]|ya (le )?not|ya (le )?dej[eé] la notificaci[oó]n/i;
  const prometeSilencio = /no (te )?volver[eé] a responder|no enviar[eé] m[aá]s respuestas|me quedar[eé] (en silencio|callad)/i;

  const lineasAviso = prompt.split('\n').filter(l => prometeAviso.test(l));
  const avisoCondicionado = /avisar_equipo/.test(prompt) &&
    /Solo di «ya le avise» si la herramienta respondio sin error/i.test(prompt);
  comprobar(lineasAviso.length === 0 || avisoCondicionado,
    'solo dice «ya avisé» si avisar_equipo respondió sin error',
    lineasAviso.length && !avisoCondicionado ? lineasAviso[0].trim().slice(0, 90) : undefined);

  const lineasSilencio = prompt.split('\n').filter(l => prometeSilencio.test(l));
  comprobar(lineasSilencio.length === 0,
    'no hay ninguna promesa de silencio, que el bot tampoco puede cumplir',
    lineasSilencio.length ? lineasSilencio[0].trim().slice(0, 90) : undefined);

  comprobar(/no tienes forma de avisarle a nadie|no es una herramienta que tengas/i.test(prompt) ||
    (avisoCondicionado && /no te calles ni dejes de responder/i.test(prompt)),
    'el propio prompt le explica a la IA qué puede prometer y qué no');

  /* Hasta el 2026-11-25 el prompt decía «en breve te escriben». Se cambió: el
     bot no sabe cuándo responde el equipo, así que no promete plazo y da el
     horario si le preguntan. */
  comprobar(/NUNCA PROMETAS CUANDO TE ESCRIBE EL EQUIPO/i.test(prompt) && /lunes a sabado/i.test(prompt)
    && /el equipo (revisa|le confirma|lo verifica)/i.test(prompt),
    'ofrece la alternativa honesta: el equipo responde por el chat, sin prometer cuándo, y con su horario');

  console.log('\n10 · El saludo no repite su propia pregunta');

  /* Casi toda clienta llega por un botón de la página con un mensaje ya
     escrito. Ninguno de esos botones pregunta algo concreto —dicen que hay una
     duda, no cuál es—, y el saludo ya invita a contarla. Una clienta real
     escribió el genérico y el bot, siguiendo la regla de «si ya preguntó algo,
     respondele debajo», le agregó una segunda pregunta idéntica a la que el
     saludo acababa de hacer. Se vio robótico en la captura que lo reportó.

     Los textos se leen de los propios botones en index.html —vía el enlace
     wa.me, que es la fuente real— para que esto no se desactualice si algún
     día cambia la redacción del botón. */
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  const aperturas = [...html.matchAll(/wa\.me\/\d+\?text=([^"]+)"/g)]
    .map(m => decodeURIComponent(m[1]))
    .filter(s => /tengo una duda|pulseras y charms/i.test(s));
  const unicas = [...new Set(aperturas)];
  comprobar(unicas.length >= 2,
    'encontró los botones genéricos de contacto en index.html para verificar contra ellos',
    `${unicas.length} encontrados`);

  /* `plano` y `promptPlano` ya se declararon en la sección 8: el prompt está
     escrito sin tildes a propósito, y comparar con tildes da falso positivo
     aquí también —ya pasó al escribir esta misma sección—. */
  for (const apertura of unicas) {
    comprobar(promptPlano.includes(plano(apertura)),
      `el prompt cita el botón «${apertura.slice(0, 40)}…», sin tildes pero igual`);
  }

  comprobar(/no le agregues nada debajo|NO le agregues nada debajo/i.test(prompt),
    'y le dice a la IA que NO responda debajo cuando el mensaje es uno de esos genéricos');

  console.log('\n11 · La actualización del 2026-09-27');

  /* `plano` y `promptPlano` ya existen (sección 8): sin tildes de los dos
     lados, porque el prompt no las lleva y el sitio sí. */

  // 1 · Tiempos de entrega, leídos de la página que los publica, no copiados
  //     a mano. Bogotá va SEPARADA de los municipios cercanos.
  const envios = fs.readFileSync(path.join(RAIZ, 'envios-y-devoluciones.html'), 'utf8');
  /* Hay dos tablas en la página —«Cobertura y costos» y «Tiempos de
     entrega»— con la misma forma de fila. Acotar a la segunda, o la prueba
     compara los tiempos contra la tabla equivocada. */
  const seccionTiempos = envios.split(/<h2>2\. Tiempos de entrega<\/h2>/)[1]
    .split(/<h2>/)[0];
  const filas = [...seccionTiempos.matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)]
    .map(m => [m[1].trim(), m[2].trim()]);
  comprobar(filas.length >= 4, 'encontró la tabla de tiempos de entrega en envios-y-devoluciones.html',
    `${filas.length} filas`);
  /* El sitio escribe el rango con guion en (1 – 2) y el prompt lo dice en
     prosa (1 a 2 dias) — mismo dato, otra forma. Comparar la frase entera
     sería un falso positivo seguro. Se comparan solo los números: los que
     trae la tabla tienen que aparecer, en ese orden, cerca del nombre del
     destino dentro del prompt. */
  for (const [destino, plazo] of filas) {
    const numeros = plazo.match(/\d+/g) || [];
    // «Ciudades principales (Medellín, Cali...)» en el prompt es «Ciudades
    // principales como Medellin, Cali o Barranquilla»: mismo destino, otra
    // frase. Se busca solo lo que va antes del paréntesis.
    const destinoBuscado = destino.split('(')[0].trim();
    const iDestino = promptPlano.indexOf(plano(destinoBuscado));
    const ventana = iDestino >= 0 ? promptPlano.slice(iDestino, iDestino + 100) : '';
    const numerosVentana = ventana.match(/\d+/g) || [];
    const encajan = numeros.every((n, i) => numerosVentana[i] === n);
    comprobar(iDestino >= 0 && encajan,
      `dice el tiempo de «${destino}»: ${plazo}`,
      iDestino < 0 ? 'no se encontró el destino' : `numeros cerca: ${numerosVentana.join(',')}`);
  }
  comprobar(/pide hoy y te llega manana/i.test(promptPlano),
    'advierte que nunca hay que prometer «pide hoy y llega mañana»');

  // 3 · Empaque: las palabras que la página usa hoy, ninguna de las viejas.
  const empaque = prompt.split('\n').filter(l => /EMPAQUE\./.test(l))[0] || '';
  comprobar(/\bcaja\b/i.test(prompt) && /pa[ñn]o/i.test(prompt) && /dedicatoria/i.test(prompt),
    'nombra caja, paño y dedicatoria como lo incluido');
  const vieja = prompt.split('\n').filter(l =>
    /caja de lujo|tarjeta impresa|con su bolsa/i.test(l) &&
    !/NO digas|no digas/i.test(l));
  comprobar(vieja.length === 0,
    'no queda «caja de lujo», «tarjeta impresa» ni «con su bolsa» afirmándolo',
    vieja.length ? vieja[0].trim().slice(0, 90) : undefined);

  // 5 · Descuento por suscribirse (desde el 2026-10-29; antes, charm de
  //     regalo): el monto y el mínimo salen de _suscriptores.mjs, no de la
  //     memoria de nadie.
  const suscriptores = fs.readFileSync(
    path.join(RAIZ, 'netlify', 'functions', '_suscriptores.mjs'), 'utf8');
  const monto = suscriptores.match(/DESCUENTO_SUSCRIPTORA\s*=\s*(\d+)/);
  const minPiezas = suscriptores.match(/MIN_PIEZAS_DESCUENTO\s*=\s*(\d+)/);
  comprobar(!!monto && !!minPiezas, 'encontró DESCUENTO_SUSCRIPTORA y MIN_PIEZAS_DESCUENTO en _suscriptores.mjs');
  if (monto && minPiezas) {
    const texto = Number(monto[1]).toLocaleString('es-CO').replace(/,/g, '.');
    comprobar(prompt.includes(`${texto} pesos de descuento`) && prompt.includes(`${minPiezas[1]} piezas o mas`),
      `dice la condición real: ${texto} de descuento desde ${minPiezas[1]} piezas`);
  }
  comprobar(!/se lleva de regalo el charm de su inicial|elige la letra/i.test(prompt),
    'ya no promete el charm de la inicial de regalo');
  /* Antes: etiqueta [VERIFICAR DESCUENTO] en el mensaje. La clienta la veía,
     así que desde 06924ea1 el pedido de suscriptora por WhatsApp va por
     avisar_equipo y el prompt prohíbe las etiquetas entre corchetes. */
  comprobar(/suscrita[^\n]*avisar_equipo/i.test(prompt) &&
    /NO escribas ninguna etiqueta entre corchetes/i.test(prompt),
    'el pedido de suscriptora por WhatsApp va a avisar_equipo, sin etiqueta visible');

  // 6 · Enlaces directos por producto: el patrón tiene que ser el real.
  comprobar(prompt.includes('producto-{id}.html'),
    'usa el patrón real de las páginas de producto');
  const ejemploId = 'mickey-mouse';
  comprobar(fs.existsSync(path.join(RAIZ, `producto-${ejemploId}.html`)) &&
    prompt.includes(`producto-${ejemploId}.html`),
    `el ejemplo que da (producto-${ejemploId}.html) existe de verdad`);

  // 7 · Kits: la composición sale de kits.json, no de una lista copiada.
  const KITS = require(path.join(RAIZ, 'assets', 'kits.json')).kits;
  comprobar(prompt.includes('zephoracharms.com/kits.html'),
    'manda a kits.html para el precio real de cada kit');
  for (const k of KITS) {
    const piezas = [k.base, ...k.charms].map(id => CAT.nombres[id]);
    comprobar(piezas.every(nombre => promptPlano.includes(plano(nombre))),
      `el prompt nombra las piezas del «${k.nombre}»`,
      piezas.filter(n => !promptPlano.includes(plano(n))).join(', ') || undefined);
  }
  comprobar(/NUNCA des el precio de un kit de memoria/i.test(prompt),
    'prohíbe dar el precio de un kit de memoria');

  // 8 · Reseñas: no promete nada a cambio.
  comprobar(/resena/i.test(promptPlano) && /nunca promet.*resena|resena.*nunca promet/i.test(promptPlano.replace(/\n/g, ' ')),
    'no promete nada a cambio de una reseña');

  console.log('\n12 · El catálogo en PDF');

  /* El bot ya puede mandar el catálogo como documento (herramienta
     enviar_catalogo). El PDF es una foto del día: los precios los vigila
     pruebas/catalogo-pdf.js, pero las existencias no, así que el prompt tiene
     que obligar a confirmar con disponibilidad antes de cerrar. */
  comprobar(/enviar_catalogo/.test(prompt),
    'conoce la herramienta que manda el catálogo');
  comprobar(!/No tienes un catalogo para enviar/i.test(prompt),
    'ya no le dice a la clienta que no hay catálogo');
  comprobar(/puede estar agotada hoy/i.test(prompt) && /disponibilidad/i.test(prompt),
    'advierte que una pieza del catálogo puede estar agotada y manda a confirmar');

  console.log('\n13 · Las fotos de las letras');

  /* El prompt decía que las 27 iniciales comparten una sola foto. Dejó de ser
     cierto el 2026-09-25, cuando casi todas recibieron la suya, y el bot seguía
     mandando la M diciendo «la tuya va en ese mismo estilo». Lo que hay se lee
     de catalogo.json, no de este archivo. */
  const fotosLetras = Object.entries(CAT.fotos).filter(([id]) => id.startsWith('letra-'));
  const propias = fotosLetras.filter(([id, f]) => f === id + '.webp').length;
  const genericas = fotosLetras.length - propias;
  if (propias) {
    comprobar(!/no tienen foto individual/i.test(promptPlano),
      'no dice que las letras comparten una sola foto', `${propias} de ${fotosLetras.length} tienen la suya`);
  }
  if (genericas) {
    comprobar(/foto del abecedario/i.test(promptPlano) && /nunca digas que la foto del abecedario es la inicial/i.test(promptPlano),
      'avisa que la foto del abecedario no es la inicial pedida', `${genericas} letras con foto general`);
  }

  console.log('\n14 · La clienta que escribe por un pedido que ya hizo');

  /* El correo de compra y la página de gracias abren WhatsApp con «Escribo
     por mi pedido ZC-…». El bot le contestaba con el saludo de «¿qué joya
     estás buscando?» a quien acababa de pagar (2026-10-09). El mensaje y los
     estados se leen de las funciones que los producen, no se copian aquí. */
  const correo = fs.readFileSync(path.join(RAIZ, 'netlify', 'functions', '_correo.js'), 'utf8');
  const apertura = (correo.match(/'(Hola, Zephora Charms\. Escribo por mi pedido) '/) || [])[1];
  comprobar(apertura && promptPlano.includes(plano(apertura)),
    'reconoce el mensaje con que llegan del correo de compra', apertura || 'no se encontró en _correo.js');
  comprobar(/estado_pedido/.test(prompt), 'conoce la herramienta estado_pedido');

  const fuenteEstado = fs.readFileSync(path.join(RAIZ, 'netlify', 'functions', 'estado-pedido.mjs'), 'utf8');
  const cuerpoSimplificar = (fuenteEstado.match(/function simplificar[\s\S]*?\n}/) || [''])[0];
  const estados = [...new Set([...cuerpoSimplificar.matchAll(/return '([a-z]+)'/g)].map(m => m[1]))];
  const seccion = promptPlano.slice(promptPlano.indexOf('si escribe por un pedido que ya hizo:'));
  const sinCubrir = estados.filter(e => !new RegExp('^- ' + e + '\\b', 'm').test(seccion));
  comprobar(estados.length >= 4 && sinCubrir.length === 0,
    'dice qué responder en cada estado que devuelve estado-pedido', sinCubrir.join(', ') || estados.join(', '));

  /* «aprobado» incluye contraentrega (crear-pago lo deja «confirmado» sin
     cobrar nada): el mensaje no puede decir que ya se recibió el pago. */
  comprobar(!/tu pago ya esta confirmado/i.test(promptPlano),
    'no le dice «tu pago ya está confirmado» a una contraentrega');
  comprobar(/nunca:\s*-\s*prometas un dia de despacho/i.test(seccion),
    'no promete un día de despacho');

  console.log('\n15 · El correo de posventa');

  /* El prompt decía que el enlace para reseñar llegaba por WhatsApp al
     entregarse el pedido; ese aviso nunca se encendió. Lo que existe desde el
     2026-10-13 es el correo de posventa, y los días salen de su código. */
  const posventa = fs.readFileSync(path.join(RAIZ, 'netlify', 'functions', 'posventa.mjs'), 'utf8');
  const dias = (posventa.match(/const DIAS_DESPUES = (\d+);/) || [])[1];
  comprobar(dias && promptPlano.includes(`a los ${dias} dias de su compra`),
    'dice cuándo llega el correo de reseña, con los días de posventa.mjs', dias ? `${dias} días` : 'no se encontró DIAS_DESPUES');
  comprobar(!/aviso automatico que llega solo por whatsapp cuando se entrega/.test(promptPlano),
    'ya no promete un aviso por WhatsApp al entregar, que no existe');

  console.log('\n16 · La memoria del chat');

  /* Simple Memory vivía en la RAM de n8n y se borraba en cada reinicio: el
     2026-10-14 una clienta recibió la bienvenida tres veces el mismo día.
     Desde entonces el historial vive en la tabla «Buffer WhatsApp Zephora» y
     le llega a la asesora antes del mensaje, con este encabezado. */
  comprobar(promptPlano.includes('historial de esta conversacion'),
    'sabe que un HISTORIAL DE ESTA CONVERSACION significa que ya hablaron');
  comprobar(/si lo trae, no mandes el saludo/.test(promptPlano),
    'y que entonces no se repite la bienvenida');

  console.log(fallos
    ? `\nPrompt del bot: ${fallos} en rojo`
    : '\nPrompt del bot en verde ✓');
  if (fallos) process.exitCode = 1;
}

main();
