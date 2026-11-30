/* «Avísame cuando llegue»: la lista de espera de una pieza agotada.
 *
 *   POST { id, talla?, celular, acepta: true, web: '' }  → guarda el aviso pedido
 *   GET  (cabecera x-zephora-automation-key)             → la lista, por pieza
 *
 * Aquí SOLO se guarda la lista. El mensaje de WhatsApp lo manda después otra
 * automatización, con una plantilla aprobada por Meta: este archivo no escribe
 * a nadie.
 *
 * Reglas, las mismas de suscribir.mjs:
 * - La autorización (Ley 1581) solo cuenta como booleano `true`, y la casilla
 *   de la página llega sin marcar. Es un permiso para UNA cosa: avisar de esa
 *   pieza. No suscribe a nada más.
 * - `web` es un campo trampa oculto: lleno es un bot, y recibe el mismo 200.
 * - Responde igual exista o no el aviso: no sirve para averiguar celulares.
 * - Un aviso por pieza y celular: repetirlo solo le cambia la fecha.
 *
 * Almacén de Blobs `avisame`, una llave por aviso: `<id>|<talla o ->/<celular>`.
 */
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { getStore } from '@netlify/blobs';

const require = createRequire(import.meta.url);
const CAT = require('../../assets/catalogo.json');
const INV = require('../../assets/stock.json');

const TIENDA = 'avisame';
const JSON_H = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const json = (c, d) => new Response(JSON.stringify(d), { status: c, headers: JSON_H });
const MENSAJE = 'Listo. Te avisamos por WhatsApp apenas llegue.';

let inyectado = null;
function almacen() {
  if (inyectado) return inyectado;
  try { return getStore({ name: TIENDA, consistency: 'strong' }); }
  catch (e) { console.error('avisame: sin almacén —', e.message); return null; }
}

/* Freno de buena fe contra ráfagas, en la memoria de esta instancia. */
const intentos = new Map();
function frenar(ip) {
  const ahora = Date.now(), ventana = 10 * 60 * 1000;
  const lista = (intentos.get(ip) || []).filter(t => ahora - t < ventana);
  lista.push(ahora);
  intentos.set(ip, lista);
  if (intentos.size > 5000) intentos.clear();
  return lista.length > 8;
}

/* 10 dígitos que empiezan por 3; acepta +57 / 57 delante, como el checkout. */
function celularDe(v) {
  let c = String(v == null ? '' : v).replace(/\D/g, '');
  if (c.length === 12 && c.startsWith('57')) c = c.slice(2);
  return /^3\d{9}$/.test(c) ? c : null;
}

function autorizada(req) {
  const esperada = String(process.env.VENTA_MANUAL_KEY || '');
  const recibida = String(req.headers.get('x-zephora-automation-key') || '');
  if (!esperada || !recibida) return false;
  const a = Buffer.from(esperada), b = Buffer.from(recibida);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function lista() {
  const s = almacen();
  if (!s) return null;
  const { blobs } = await s.list();
  const porPieza = {};
  for (const { key } of blobs) {
    const a = await s.get(key, { type: 'json' });
    if (!a || !a.id) continue;
    const k = a.id + (a.talla ? '|' + a.talla : '');
    (porPieza[k] = porPieza[k] || { id: a.id, nombre: CAT.nombres[a.id] || a.id, talla: a.talla || null, avisos: [] })
      .avisos.push({ celular: a.celular, cuando: a.cuando, pagina: a.pagina || null });
  }
  const piezas = Object.values(porPieza).sort((x, y) => y.avisos.length - x.avisos.length);
  piezas.forEach(p => p.avisos.sort((x, y) => String(x.cuando).localeCompare(String(y.cuando))));
  return { total: piezas.reduce((n, p) => n + p.avisos.length, 0), piezas };
}

export default async (req) => {
  if (req.method === 'GET') {
    if (!autorizada(req)) return json(401, { error: 'No autorizado' });
    const l = await lista();
    return l ? json(200, l) : json(503, { error: 'La lista no está disponible en este momento' });
  }
  if (req.method !== 'POST') return json(405, { error: 'Solo POST' });

  let d;
  try { d = JSON.parse((await req.text()) || '{}'); } catch (_) { return json(400, { error: 'JSON inválido' }); }
  if (d.web) return json(200, { ok: true, mensaje: MENSAJE });                 // trampa: bot

  const id = String(d.id || '').slice(0, 80);
  if (!Object.prototype.hasOwnProperty.call(CAT.nombres, id)) return json(400, { error: 'No conocemos esa pieza' });
  /* La talla solo vale si esa pieza la tiene en el inventario. */
  const tallas = INV.items && INV.items[id] && INV.items[id].tallas;
  let talla = d.talla == null || d.talla === '' ? null : String(d.talla).slice(0, 6);
  if (talla && !(tallas && Object.prototype.hasOwnProperty.call(tallas, talla))) talla = null;
  const celular = celularDe(d.celular);
  if (!celular) return json(400, { error: 'El celular debe tener 10 dígitos y empezar por 3' });
  if (d.acepta !== true) return json(400, { error: 'Falta tu permiso para escribirte por WhatsApp' });

  const ip = String(req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (frenar(ip || 'sin-ip')) return json(429, { error: 'Demasiados intentos. Prueba en unos minutos.' });

  const s = almacen();
  if (!s) return json(503, { error: 'No pudimos guardarlo. Escríbenos por WhatsApp y te avisamos.' });
  try {
    await s.setJSON(`${id}|${talla || '-'}/${celular}`, {
      id, talla, celular, acepta: true, cuando: new Date().toISOString(),
      pagina: String(d.pagina || '').slice(0, 80) || null,
      texto: 'Acepto que Zephora me escriba por WhatsApp solo para avisarme de esta pieza.',
    });
  } catch (e) {
    console.error('avisame: no se guardó —', e.message);
    return json(503, { error: 'No pudimos guardarlo. Escríbenos por WhatsApp y te avisamos.' });
  }
  console.log(JSON.stringify({ evento: 'avisame_pedido', id, talla }));
  return json(200, { ok: true, mensaje: MENSAJE });
};

export const _interno = { usar(falso) { inyectado = falso; }, celularDe, TIENDA };
