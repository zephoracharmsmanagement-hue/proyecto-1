'use strict';
/* Prepara un cobro. Es la única pieza que decide cuánto se cobra.
 *
 * Recibe del checkout QUÉ pidió la clienta y sus datos de envío; nunca el
 * monto. Recalcula el total con _precios.js, genera una referencia única y la
 * firma con el secreto de integridad de Wompi, que solo existe aquí dentro.
 *
 * Contraentrega no pasa por la pasarela: se registra el pedido y se responde
 * sin firma, porque no hay nada que cobrar todavía.
 *
 * Variables de entorno (Netlify → Site configuration → Environment variables):
 *   WOMPI_LLAVE_PUBLICA     pub_prod_… (o pub_test_… mientras se prueba)
 *   WOMPI_INTEGRIDAD        prod_integrity_… — NUNCA en el repo ni en el HTML
 *   URL_SITIO               https://zephoracharms.com (opcional; Netlify ya da URL)
 *   PEDIDOS_WEBHOOK         opcional: a dónde avisar de cada pedido nuevo
 *   ADDI_CLIENT_ID / ADDI_CLIENT_SECRET   pago con Addi (ver _addi.mjs)
 *   SISTECREDITO_*                        pago con Sistecrédito (ver _sistecredito.mjs)
 *
 * Addi tampoco pasa por Wompi: se le pide a Addi una «solicitud de crédito» y
 * se manda a la clienta a la URL que devuelve. El resultado llega después a
 * addi-callback. Si Addi no responde, no hay pedido a medias: se liberan las
 * unidades y el checkout ofrece cerrarlo por WhatsApp, como antes.
 *
 * Sistecrédito igual, con una diferencia: su URL de pago no llega en la
 * respuesta sino segundos después, así que el checkout la pide a
 * sistecredito-enlace y el resultado llega a sistecredito-aviso.
 */
import crypto from 'node:crypto';
import { leerPedido, comprobarInventario, skusDeInventario, calcular, detallar, cop,
  PedidoInvalido, SinInventario, fotos, brazaletesDe, esDestinoEspecial } from './_precios.js';
import { reservar, confirmar, liberar, disponibles } from './_inventario.mjs';
import { anotarVenta } from './_hoja.mjs';
import { guardar, marcar } from './_pedidos.mjs';
import { pedidoRecibido, avisoTienda } from './_correo.js';
import { purchase, hashearCliente } from './_meta.js';
import { guardar as guardarSenales } from './_atribucion.mjs';
import { descuentoPara, usarDescuento } from './_suscriptores.mjs';
import { configuracion as configAddi, crearSolicitud } from './_addi.mjs';
import { crearTransaccion, MINIMO as minimoSiste } from './_sistecredito.mjs';

/* Cuánto se apartan las unidades de un pedido con Addi. Addi decide entre 20
   segundos y 10 minutos y deja la solicitud abierta hasta 2 horas: la reserva
   tiene que durar más que eso, o una compra aprobada a la hora y media
   llegaría a confirmar() sin reserva y no se descontaría. */
const VIGENCIA_ADDI_MS = (2 * 60 + 15) * 60 * 1000;

/* Y con Sistecrédito. La transacción vence a los ~15 minutos y el aviso puede
   tardar unos minutos más: 45 cubren las dos cosas con margen. */
const VIGENCIA_SISTE_MS = 45 * 60 * 1000;

const CHECKOUT_WOMPI = 'https://checkout.wompi.co/p/';

const CORS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

const responder = (codigo, cuerpo) =>
  new Response(JSON.stringify(cuerpo), { status: codigo, headers: CORS });

/* Referencia del pedido. Tiene que ser única de verdad: Wompi rechaza una
   referencia repetida, y dos pedidos con la misma referencia son dos pagos que
   no se pueden distinguir al conciliar. Fecha para poder leerla de un vistazo
   en el panel, y 8 bytes de azar para que no colisione. */
function referencia() {
  const d = new Date();
  const dia = d.toISOString().slice(2, 10).replace(/-/g, '');
  return `ZC-${dia}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

/* La firma que Wompi exige para creer el monto:
   SHA256(referencia + monto_en_centavos + moneda + secreto_de_integridad).
   Sin ella, cualquiera abre el checkout con el precio que quiera. */
function firmar(ref, centavos, moneda, secreto) {
  return crypto.createHash('sha256')
    .update(`${ref}${centavos}${moneda}${secreto}`)
    .digest('hex');
}

/* Los datos de la clienta. Se recortan y se validan aquí también: el navegador
   ya los validó, pero el navegador no es de fiar —esta función es una URL
   pública que cualquiera puede llamar sin pasar por el formulario—. */
/* La dedicatoria va escrita a mano en una tarjeta de ~9×5 cm: caben unas 6
   líneas de ~33 caracteres. 180 con espacios, como el maxlength de
   checkout.html (pedido del propietario, 2026-12-09). */
const DEDICATORIA_MAX = 180;

function leerCliente(c) {
  if (!c || typeof c !== 'object') throw new PedidoInvalido('Faltan los datos de envío');
  const txt = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

  const cliente = {
    nombre: txt(c.nombre, 60),
    apellido: txt(c.apellido, 60),
    tipodoc: ['CC', 'CE', 'NIT', 'PP', 'TI'].includes(c.tipodoc) ? c.tipodoc : 'CC',
    documento: txt(c.documento, 15),
    celular: txt(c.celular, 12).replace(/\D/g, ''),
    correo: txt(c.correo, 120).toLowerCase(),
    depto: txt(c.depto, 60),
    ciudad: txt(c.ciudad, 60),
    direccion: txt(c.direccion, 120),
    adicional: txt(c.adicional, 80),
    barrio: txt(c.barrio, 80),
    notas: txt(c.notas, 400),
    /* Se lee entera (con un techo amplio) para poder rechazarla abajo si pasa
       de DEDICATORIA_MAX: recortarla en silencio dejaría en la tarjeta una
       frase cortada que nadie pidió. */
    dedicatoria: txt(c.dedicatoria, 2000),
    /* Autorización de comunicaciones comerciales, separada de la compra.
     *
     * Se guarda con el pedido porque es la prueba de la autorización: la Ley
     * 1581 pide poder demostrar cuándo y para qué se dio, y el registro del
     * pedido ya lleva fecha. Booleano estricto —no `Boolean(c.optin)` sobre
     * cualquier cosa— para que un `"false"` o un `1` colados en el cuerpo no
     * se conviertan en un permiso que nadie dio: esta llamada es pública. */
    optin: c.optin === true,
  };

  if (cliente.dedicatoria.length > DEDICATORIA_MAX) {
    throw new PedidoInvalido(`La dedicatoria puede tener máximo ${DEDICATORIA_MAX} caracteres (lo que cabe en la tarjeta); la tuya tiene ${cliente.dedicatoria.length}`);
  }
  if (cliente.nombre.length < 2) throw new PedidoInvalido('Falta el nombre');
  if (cliente.apellido.length < 2) throw new PedidoInvalido('Falta el apellido');
  /* El documento dejó de pedirse (decisión del propietario, 2026-10-02: las
     transportadoras ya no lo exigen y era un campo más donde se caía la
     compra). Si llega —un enlace viejo, el bot— se guarda; si no, nada. */
  if (!/^3\d{9}$/.test(cliente.celular)) {
    throw new PedidoInvalido('El celular debe tener 10 dígitos y empezar por 3');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cliente.correo)) {
    throw new PedidoInvalido('El correo no es válido');
  }
  if (!cliente.depto) throw new PedidoInvalido('Falta el departamento');
  if (!cliente.ciudad) throw new PedidoInvalido('Falta la ciudad');
  if (cliente.direccion.length < 5) throw new PedidoInvalido('Falta la dirección');

  return cliente;
}

/* ¿Wompi reconoce este comercio?
 *
 * Existe porque pasó: las llaves estaban puestas, la firma era correcta, y aun
 * así toda clienta que elegía pagar en línea terminaba en una pantalla de
 * Wompi que decía «No se pudo cargar la información del undefined». La cuenta
 * no estaba activa en producción, y el sitio no tenía forma de saberlo: la
 * redirección es un viaje de ida.
 *
 * Se le pregunta a Wompi antes de mandar a nadie. Si responde que el comercio
 * no existe, el checkout ofrece contraentrega o WhatsApp en vez de un callejón
 * sin salida. Y el día que la cuenta se active, esto empieza a pasar solo, sin
 * tocar una línea.
 *
 * Falla hacia adelante a propósito: solo bloquea con un 404 explícito. Si la
 * consulta se cae por red o por lentitud, se deja pasar el pago — no vamos a
 * perder una venta buena por un chequeo que no pudo hacerse. */
async function comercioActivo(llave) {
  const host = llave.startsWith('pub_test_') ? 'sandbox' : 'production';
  try {
    const r = await fetch(`https://${host}.wompi.co/v1/merchants/${llave}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (r.status === 404) {
      console.error(`Wompi no reconoce la llave pública (${host}): comercio inexistente`);
      return false;
    }
    return true;
  } catch (e) {
    console.error('No se pudo verificar el comercio en Wompi, se deja pasar:', e.message);
    return true;
  }
}

/* Aviso de pedido nuevo. Best-effort a propósito: si el aviso falla, el cobro
   sigue su curso. Perder una notificación es molesto; perder una venta porque
   el webhook de avisos estaba caído, no. */
async function avisar(carga) {
  const url = process.env.PEDIDOS_WEBHOOK;
  if (!url) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(carga),
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) {
    console.error('No se pudo avisar del pedido', carga.referencia, e.message);
  }
}

/* Las cookies que planta el pixel de Meta.
 *
 * `_fbc` guarda el clic en el anuncio y `_fbp` identifica el navegador: son las
 * dos señales con las que Meta ata una compra a la pauta que la produjo. Llegan
 * en el cuerpo porque el webhook de Wompi es servidor a servidor y no las ve
 * nunca — ver la cabecera de _atribucion.mjs.
 *
 * Se validan como todo lo que entra por aquí: esta es una URL pública y esto
 * viaja a Meta en claro. El formato lo fija Meta, `fb.1.<ms>.<identificador>`;
 * lo que no encaje se descarta entero en vez de ensuciar el emparejamiento. */
const COOKIE_PIXEL = /^fb\.\d\.\d{1,20}\.[\w-]{1,200}$/;
const cookiePixel = v => (COOKIE_PIXEL.test(String(v == null ? '' : v)) ? String(v) : null);

/* La IP real de la clienta. Netlify la pone en su propia cabecera; del
   x-forwarded-for solo sirve la primera entrada, que las siguientes son los
   proxies por los que pasó. */
function ipCliente(headers) {
  /* Defensivo a propósito: en producción esto siempre es un Request con
     cabeceras, pero esta función vive dentro del camino del cobro y un ayudante
     de atribución que lance por una cabecera ausente tumbaría la venta entera.
     Vale la misma regla que para todo lo de Meta aquí: si no se puede saber, no
     se sabe, y no pasa nada más. */
  const leer = k => {
    try { return (headers && typeof headers.get === 'function' && headers.get(k)) || ''; }
    catch (_) { return ''; }
  };
  return leer('x-nf-client-connection-ip')
    || leer('x-forwarded-for').split(',')[0].trim()
    || null;
}

/* Por lo mismo que ipCliente: nunca lanza si no hay cabeceras. */
function agenteCliente(headers) {
  try {
    return (headers && typeof headers.get === 'function' && headers.get('user-agent')) || null;
  } catch (_) { return null; }
}

/* Lo que llevó el pedido, en la forma que Meta espera para `contents`. La talla
   no entra: un brazalete es el mismo producto en cualquiera de ellas, y Meta
   cuenta productos, no unidades de inventario. */
function contenidosDe(pedido) {
  const cuenta = {};
  brazaletesDe(pedido).forEach(b => { cuenta[b.id] = (cuenta[b.id] || 0) + 1; });
  pedido.charms.forEach(id => { cuenta[id] = (cuenta[id] || 0) + 1; });
  return Object.entries(cuenta).map(([id, quantity]) => ({ id, quantity }));
}

export default async (req) => {
  if (req.method !== 'POST') {
    return responder(405, { error: 'Solo POST' });
  }

  let cuerpo;
  try {
    cuerpo = JSON.parse((await req.text()) || '{}');
  } catch (_) {
    return responder(400, { error: 'El pedido no llegó en JSON válido' });
  }

  /* Addi se cobra por adelantado —mismo envío que «Pagar ahora»—, así que para
     el cálculo es un pago anticipado más (leerPedido lo lee así). Lo que cambia
     es la pasarela. */
  const addi = cuerpo.pago === 'addi';
  /* Sistecrédito, igual que Addi: crédito de un tercero, cobrado por adelantado. */
  const siste = cuerpo.pago === 'sistecredito';
  const medio = addi ? 'addi' : siste ? 'sistecredito' : null;

  let pedido, cliente, cuentas;
  try {
    pedido = leerPedido(cuerpo);
    cliente = leerCliente(cuerpo.cliente);
    if (medio) {
      /* Addi y Sistecrédito operan con cédula de ciudadanía, y la necesitan
         para aprobar el crédito. */
      cliente.tipodoc = 'CC';
      cliente.documento = String(cliente.documento || '').replace(/\D/g, '');
      if (!/^\d{5,10}$/.test(cliente.documento)) {
        throw new PedidoInvalido(`Para pagar con ${addi ? 'Addi' : 'Sistecrédito'} necesitamos tu cédula (solo números)`);
      }
    }
    /* Destinos especiales: la transportadora no recauda allá, y el envío se
       cobra completo por adelantado. La página ya no ofrece la contraentrega
       para esos departamentos; esto es por si alguien la manda igual. */
    if (pedido.pago === 'contraentrega' && esDestinoEspecial(cliente.depto)) {
      throw new PedidoInvalido('A ese departamento solo enviamos con pago anticipado');
    }
    /* Con lo que hay disponible ahora, no con el último conteo: es la misma
       cuenta que le mostró la página. Si el almacén no responde, `disponibles`
       devuelve null y se revisa contra el conteo. */
    comprobarInventario(pedido, await disponibles(skusDeInventario(pedido)));
    cuentas = calcular(pedido, undefined, cliente.depto);
  } catch (e) {
    if (e instanceof PedidoInvalido) return responder(400, { error: e.message });
    /* 409, no 400: el pedido está bien formado, es el mundo el que cambió. El
       checkout lo distingue para decirle a la clienta qué ajustar. */
    if (e instanceof SinInventario) return responder(409, { error: e.message, agotado: true });
    throw e;
  }

  if (cuentas.total <= 0) {
    return responder(400, { error: 'El total del pedido es cero' });
  }

  /* Descuento de suscriptora: $15.000 en la primera compra de 2 piezas o más
   * (_suscriptores.mjs). Se resta DESPUÉS de la promo y ANTES de todo lo que
   * mira el total —topes de Addi, mínimo de Sistecrédito, la firma de Wompi—,
   * así que lo que se cobra es esto. Nunca deja el pedido sin cobro: con 2
   * piezas el total ronda los $150.000. */
  let descSusc = 0;
  try { descSusc = await descuentoPara(cliente.correo, pedido); } catch (_) { descSusc = 0; }
  if (descSusc && cuentas.total > descSusc) {
    const total = cuentas.total - descSusc;
    cuentas = Object.assign({}, cuentas, { descuentoSuscripcion: descSusc, total, centavos: total * 100 });
  } else {
    descSusc = 0;
  }

  /* Los topes de Addi para la tienda. El checkout ya deshabilita la opción
     fuera de ellos, pero el checkout no manda. */
  if (addi) {
    const tope = await configAddi(cuentas.total);
    if (cuentas.total < tope.min || cuentas.total > tope.max) {
      return responder(400, {
        error: `Addi aplica para compras entre ${cop(tope.min)} y ${cop(tope.max)}. `
          + 'Puedes elegir otro medio de pago.',
      });
    }
  }
  if (siste && cuentas.total < minimoSiste()) {
    return responder(400, {
      error: `Sistecrédito aplica para compras desde ${cop(minimoSiste())}. Puedes elegir otro medio de pago.`,
    });
  }

  const ref = referencia();

  /* Aparta las unidades antes de prometer nada.
   *
   * comprobarInventario() ya miró si hay, pero mirar no aparta: entre esa
   * lectura y el cobro cabe otra clienta comprando la misma última unidad. Esto
   * lo cierra apartándolas a nombre de esta referencia, y va aquí —antes de los
   * correos y del aviso— para no mandarle un comprobante a quien no vamos a
   * poder despachar.
   *
   * Si no se puede reservar (Blobs caído, sin configurar), devuelve ok igual y
   * la venta sigue: la reserva es una red de seguridad, no un peaje. */
  let reserva;
  try {
    reserva = await reservar(ref, pedido, addi ? VIGENCIA_ADDI_MS : siste ? VIGENCIA_SISTE_MS : undefined);
  } catch (e) {
    if (e instanceof SinInventario) return responder(409, { error: e.message, agotado: true });
    throw e;
  }

  const sitio = (process.env.URL_SITIO || process.env.URL || '').replace(/\/$/, '');

  /* El descuento de suscriptora ya está en `cuentas`. Aquí se marca el pedido
   * y se gasta el beneficio al CONFIRMARSE: contraentrega aquí mismo (se
   * confirma al crearse), pago en línea en _cierre al aprobarse. Si al gastarlo
   * resulta que otro pedido lo usó primero (dos pedidos a la vez), este ya va
   * cobrado con el descuento: queda en el log para que la tienda lo vea. */
  const regalo = descSusc ? 'suscriptor' : null;
  if (regalo && pedido.pago === 'contraentrega') {
    const uso = await usarDescuento(cliente.correo, ref);
    if (!uso.ok) console.error(JSON.stringify({ evento: 'descuento_suscriptora_doble', referencia: ref, motivo: uso.motivo }));
  }

  /* Queda en el log de la función: es el registro de que el pedido se creó, y
     con qué total, antes de que la clienta llegue a la pasarela. Al conciliar,
     esto es lo que se compara contra lo que Wompi diga que cobró. */
  const lineas = detallar(pedido);

  console.log(JSON.stringify({
    evento: 'pedido_creado',
    referencia: ref,
    total: cuentas.total,
    pago: medio || pedido.pago,
    piezas: pedido.charms.length + brazaletesDe(pedido).length,
    ciudad: `${cliente.ciudad}, ${cliente.depto}`,
    /* Queda escrito si las unidades se apartaron de verdad o si la reserva se
       saltó por lo que fuera. Al conciliar un sobreventa, esto es lo primero
       que hay que mirar. */
    reserva: reserva.modo,
    regalo,
    /* Qué se pidió, en el propio log. Sin esto, la primera venta real obligó a
       reconstruir el pedido desde el total porque el detalle solo existía en un
       correo. Van las piezas y la talla —lo que hace falta para alistar— y no
       la dirección ni el contacto: eso vive en el registro de pedidos, no en
       un log que se consulta desde cualquier parte. */
    lineas: lineas.map(l => ({ id: l.id, nombre: l.nombre, talla: l.talla, unidades: l.unidades })),
  }));

  /* El pedido entero, guardado aparte del correo. Si Resend falla o el correo
     se pierde, esto sigue diciendo qué despachar y a dónde. */
  /* Por dónde llegó, para la hoja de inventario: el enlace que arma el bot de
     WhatsApp (armar-carrito.mjs) lleva `via=wa`, y el checkout lo reenvía. Se
     guarda en el registro porque el pago en línea se anota en la hoja después,
     desde _cierre.mjs, cuando esta petición ya no existe. */
  const canal = cuerpo.via === 'wa' ? 'web→whatsapp' : 'web';

  const registro = await guardar(ref, {
    estado: pedido.pago === 'contraentrega' ? 'confirmado' : 'esperando-pago',
    pago: medio || pedido.pago, lineas, cuentas, cliente, regalo, canal,
  });
  if (!registro.ok) {
    console.error(JSON.stringify({
      evento: 'pedido_sin_registrar', referencia: ref, motivo: registro.motivo,
    }));
  }

  /* Addi: la solicitud se crea ANTES de los correos y del aviso. Si Addi no
     la acepta (credenciales, comercio sin activar, caída), la clienta no
     recibe un «pedido recibido» de algo que nunca llegó a la pasarela: se
     liberan las unidades y el checkout le ofrece WhatsApp. */
  let solicitudAddi = null;
  if (addi) {
    solicitudAddi = await crearSolicitud({ referencia: ref, cliente, lineas, cuentas, sitio, fotos });
    if (!solicitudAddi.ok) {
      console.error(JSON.stringify({
        evento: 'addi_sin_solicitud', referencia: ref, motivo: solicitudAddi.motivo,
        detalle: solicitudAddi.detalle || null,
      }));
      await liberar(ref);
      await marcar(ref, { estado: 'no-llego-a-addi', motivo: solicitudAddi.motivo });
      return responder(503, {
        error: 'Addi no está disponible en este momento. Puedes elegir otro medio de pago, '
          + 'o escribirnos y te enviamos el enlace de Addi por WhatsApp.',
        whatsapp: true,
      });
    }
    console.log(JSON.stringify({ evento: 'addi_solicitud_creada', referencia: ref, total: cuentas.total }));
  }

  /* Sistecrédito: la transacción también se crea antes de los correos, por la
     misma razón. Su id se guarda en el pedido: es con lo que sistecredito-enlace
     consulta la URL de pago y con lo que se comprueba cada aviso. */
  let transaccionSiste = null;
  if (siste) {
    transaccionSiste = await crearTransaccion({ referencia: ref, cliente, cuentas, sitio, ip: ipCliente(req.headers) });
    if (!transaccionSiste.ok) {
      console.error(JSON.stringify({
        evento: 'sistecredito_sin_transaccion', referencia: ref, motivo: transaccionSiste.motivo,
        detalle: transaccionSiste.detalle || null,
      }));
      await liberar(ref);
      await marcar(ref, { estado: 'no-llego-a-sistecredito', motivo: transaccionSiste.motivo });
      return responder(transaccionSiste.rechazada ? 400 : 503, {
        error: transaccionSiste.mensaje
          || 'Sistecrédito no está disponible en este momento. Puedes elegir otro medio de pago.',
      });
    }
    await marcar(ref, { sistecreditoId: transaccionSiste.id, sistecreditoEstado: transaccionSiste.estado });
    console.log(JSON.stringify({ evento: 'sistecredito_transaccion_creada', referencia: ref, total: cuentas.total,
      transaccion: transaccionSiste.id }));
  }

  await avisar({
    evento: 'pedido_creado',
    referencia: ref,
    pago: medio || pedido.pago,
    total: cuentas.total,
    totalTexto: cop(cuentas.total),
    envio: cuentas.envio,
    lineas,
    cliente,
  });

  /* Comprobante a la clienta y copia a la tienda. En paralelo y sin dejar que
     un fallo de correo tumbe el pedido: allSettled, no all. */
  const correos = { referencia: ref, lineas, cuentas, pago: medio || pedido.pago, cliente, regalo };
  const [aCliente, aTienda] = await Promise.allSettled([
    pedidoRecibido(correos), avisoTienda(correos),
  ]);
  console.log(JSON.stringify({
    evento: 'correos_pedido', referencia: ref,
    cliente: aCliente.status === 'fulfilled' ? aCliente.value : { enviado: false, motivo: 'excepción' },
    tienda: aTienda.status === 'fulfilled' ? aTienda.value : { enviado: false, motivo: 'excepción' },
  }));

  const base = {
    referencia: ref,
    total: cuentas.total,
    centavos: cuentas.centavos,
    envio: cuentas.envio,
    envioGratis: cuentas.envioGratis,
    descuento: cuentas.descuento,
    descuentoSuscripcion: cuentas.descuentoSuscripcion || 0,
    lineas: detallar(pedido),
    regalo,
  };

  /* Las señales de atribución del navegador.
   *
   * Solo existen en esta petición: viene del navegador de la clienta, con sus
   * cookies del pixel, su IP y su user-agent. Los datos personales se hashean
   * aquí, así que de aquí en adelante no vuelve a viajar un correo en claro. */
  const senales = {
    usuario: hashearCliente(cliente),
    fbp: cookiePixel(cuerpo.fbp),
    fbc: cookiePixel(cuerpo.fbc),
    ip: ipCliente(req.headers),
    ua: agenteCliente(req.headers),
    contenidos: contenidosDe(pedido),
    total: cuentas.total,
  };

  if (pedido.pago === 'contraentrega') {
    /* Nada que firmar: se paga al mensajero. El pedido queda registrado y la
       confirmación de existencias sigue haciéndose por WhatsApp, como hoy.
       La reserva se confirma ya: no hay pasarela de la que esperar un aviso, y
       dejarla caducando media hora liberaría unidades de un pedido en firme. */
    const cierre = await confirmar(ref);

    /* A la hoja de inventario. Contraentrega es la única venta que se cierra
       aquí: el pago en línea la anota `wompi-webhook` al aprobarse, porque hasta
       ese momento no ha salido nada del inventario. `quedan` sale del propio CAS
       que acaba de confirmar, así que es el número cierto y no una resta de la
       hoja. Nunca se espera a que esto salga bien para responder. */
    await anotarVenta({
      referencia: ref, pago: 'contraentrega', cuando: new Date().toISOString(),
      ciudad: `${cliente.ciudad}, ${cliente.depto}`,
      total: cuentas.total, lineas, restante: cierre.restante,
      cliente, canal, estado: 'contraentrega pendiente',
    });

    /* El Purchase de contraentrega sale de aquí y no del webhook, porque para
       este pedido no hay webhook: nunca pasa por Wompi. Es el único momento en
       que consta que el pedido existe.
       *
       * Sí se cuenta como compra, con el mismo criterio que ya usaba el pixel
       * desde checkout.html: todavía no hay plata cobrada, pero hay un pedido
       * en firme que se despacha, y contarlo es lo que hace comparable el
       * embudo contra el de pago anticipado. Los dos mandan la referencia como
       * event_id, así que Meta cuenta una compra y no dos.
       *
       * Aquí las señales no se guardan: se usan de una vez y se acaban. Guardar
       * lo que nadie va a recoger solo deja datos de clientas dando vueltas. */
    const aMeta = await purchase({
      referencia: ref, total: cuentas.total, cuando: Date.now(), senales,
    });
    console.log(JSON.stringify({
      evento: 'meta_purchase', referencia: ref, pago: 'contraentrega',
      enviado: aMeta.enviado, motivo: aMeta.motivo || null,
      atribuido: aMeta.atribuido || false,
    }));

    return responder(200, Object.assign({ modo: 'contraentrega' }, base));
  }

  if (medio) {
    /* Las señales para el Purchase que se mandará al aprobarse el crédito. */
    const guardadoCredito = await guardarSenales(ref, senales);
    if (guardadoCredito.modo !== 'guardado') {
      console.log(JSON.stringify({
        evento: 'atribucion_no_guardada', referencia: ref, modo: guardadoCredito.modo,
      }));
    }
    if (addi) return responder(200, Object.assign({ modo: 'addi', url: solicitudAddi.url }, base));
    /* La URL casi nunca está todavía: el checkout la pide a sistecredito-enlace. */
    return responder(200, Object.assign({ modo: 'sistecredito', url: transaccionSiste.url || null,
      consulta: `/.netlify/functions/sistecredito-enlace?ref=${encodeURIComponent(ref)}` }, base));
  }

  const llave = process.env.WOMPI_LLAVE_PUBLICA;
  const integridad = process.env.WOMPI_INTEGRIDAD;
  if (!llave || !integridad) {
    console.error('Faltan WOMPI_LLAVE_PUBLICA o WOMPI_INTEGRIDAD en el entorno');
    /* Este pedido no va a llegar a la pasarela: devolver las unidades al
       mostrador ahora, en vez de tenerlas congeladas media hora por un pago
       que nunca se va a intentar. */
    await liberar(ref);
    await marcar(ref, { estado: 'no-llego-a-la-pasarela', motivo: 'faltan las llaves de Wompi' });
    return responder(503, {
      error: 'El pago en línea no está configurado todavía. Puedes pedirlo '
        + 'contraentrega o escribirnos por WhatsApp.',
    });
  }

  if (!(await comercioActivo(llave))) {
    await liberar(ref);
    await marcar(ref, { estado: 'no-llego-a-la-pasarela', motivo: 'Wompi no reconoce el comercio' });
    return responder(503, {
      error: 'El pago en línea no está disponible en este momento. Puedes elegir '
        + 'pago contraentrega aquí mismo, o escribirnos y lo cerramos por WhatsApp.',
    });
  }

  /* Guarda las señales para el Purchase que mandará el webhook cuando Wompi
     confirme. Va aquí, ya pasadas todas las salidas de emergencia, para no
     dejar en el almacén pedidos que nunca van a llegar a la pasarela.
     No bloquea la venta: guardar() nunca lanza. */
  const guardado = await guardarSenales(ref, senales);
  if (guardado.modo !== 'guardado') {
    console.log(JSON.stringify({
      evento: 'atribucion_no_guardada', referencia: ref, modo: guardado.modo,
    }));
  }

  return responder(200, Object.assign({
    modo: 'wompi',
    checkout: CHECKOUT_WOMPI,
    llavePublica: llave,
    firma: firmar(ref, cuentas.centavos, 'COP', integridad),
    redirect: `${sitio}/gracias.html`,
  }, base));
};

/* Se exportan para que las pruebas comprueben la firma y la referencia sin
   tener que levantar Netlify. */
export const _interno = { referencia, firmar, leerCliente, cookiePixel, ipCliente, agenteCliente, contenidosDe };
