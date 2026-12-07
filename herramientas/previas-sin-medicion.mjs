/* Vistas previas sin píxel de Meta ni Clarity (2026-12-07, aprobado por el
 * propietario).
 *
 * Las vistas previas de Netlify (deploy-preview-N--… y las ramas) sirven el
 * mismo HTML que producción, así que cada vez que alguien las abría para
 * revisar un cambio, el píxel 2005297310144764 contaba visitas, vistas de
 * producto y carritos que no son de clientas: del 20-nov al 2-dic llegaron
 * ~800 eventos desde esas direcciones (~1,4 % del total), y Clarity grababa
 * esas sesiones mezcladas con las reales.
 *
 * Netlify corre esto solo en los contextos deploy-preview y branch-deploy
 * (netlify.toml), antes del catálogo en PDF. En el árbol que va a publicar:
 *   · quita el fbq('init', …) de cada página: sin init, fbq('track') no manda
 *     nada a ningún píxel, y tampoco hay de dónde sacar la CAPI automática;
 *   · deja assets/clarity.js vacío.
 * El repositorio no cambia: lo que se toca es la copia que construye Netlify.
 *
 * En producción no hace nada, y además se niega por su cuenta si CONTEXT dice
 * production: dos candados, porque quitar el píxel de la tienda de verdad
 * dejaría la pauta a ciegas sin dar error en ningún sitio.
 *
 *   CONTEXT=deploy-preview node herramientas/previas-sin-medicion.mjs [carpeta]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const INIT = "fbq('init','2005297310144764');";
export const CONTEXTOS = ['deploy-preview', 'branch-deploy'];
const APAGADO = "/* Vista previa: píxel apagado (herramientas/previas-sin-medicion.mjs). */";
const CLARITY = '/* Vista previa: Clarity apagado (herramientas/previas-sin-medicion.mjs). */\n';

function paginas(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const r = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...paginas(r));
    else if (e.name.endsWith('.html')) out.push(r);
  }
  return out;
}

export function limpiar(raiz, contexto) {
  if (!CONTEXTOS.includes(contexto)) return { saltado: true, contexto };
  let conPixel = 0;
  for (const f of paginas(raiz)) {
    const h = fs.readFileSync(f, 'utf8');
    if (!h.includes(INIT)) continue;
    fs.writeFileSync(f, h.split(INIT).join(APAGADO));
    conPixel++;
  }
  const cl = path.join(raiz, 'assets', 'clarity.js');
  const clarity = fs.existsSync(cl);
  if (clarity) fs.writeFileSync(cl, CLARITY);
  return { saltado: false, contexto, conPixel, clarity };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const raiz = path.resolve(process.argv[2] || '.');
  const r = limpiar(raiz, process.env.CONTEXT || '');
  if (r.saltado) {
    console.log(`previas-sin-medicion: contexto «${r.contexto || 'sin CONTEXT'}», no se toca nada.`);
  } else {
    console.log(`previas-sin-medicion: píxel apagado en ${r.conPixel} páginas; Clarity ${r.clarity ? 'apagado' : 'no estaba'}.`);
    /* Si no encontró ni una página con el píxel, el formato del init cambió y
       esto dejó de servir: mejor que la vista previa falle y se note. */
    if (!r.conPixel) { console.error('previas-sin-medicion: no encontré ningún ' + INIT); process.exit(1); }
  }
}
