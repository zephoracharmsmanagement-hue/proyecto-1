'use strict';
/* Vistas previas sin píxel ni Clarity (2026-12-07).
 *
 * Las previas de Netlify sirven el mismo HTML que producción y contaban como
 * visitas reales en el píxel (~800 eventos del 20-nov al 2-dic) y en Clarity.
 * herramientas/previas-sin-medicion.mjs los apaga en la copia que publica
 * Netlify, solo en deploy-preview y branch-deploy. Aquí se comprueba que:
 *   · en una previa no queda ningún fbq('init') y Clarity queda vacío;
 *   · en producción (o sin CONTEXT) no toca NADA: ese es el fallo caro, la
 *     tienda sin píxel y la pauta a ciegas sin un solo error;
 *   · netlify.toml lo corre en los dos contextos de previa y no en [build];
 *   · todas las páginas escriben el init igual, para que el reemplazo las
 *     alcance a todas.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const RAIZ = path.join(__dirname, '..');

let fallos = 0;
const comprobar = (c, m, d) => { if (c) console.log(`  ✓ ${m}${d ? ' — ' + d : ''}`); else { fallos++; console.log(`  ✗ FALLA ${m}${d ? ' — ' + d : ''}`); } };

function copia() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'previas-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  for (const f of ['index.html', 'checkout.html', 'llegada.html', 'gracias.html']) fs.copyFileSync(path.join(RAIZ, f), path.join(dir, f));
  fs.copyFileSync(path.join(RAIZ, 'assets', 'clarity.js'), path.join(dir, 'assets', 'clarity.js'));
  return dir;
}
const leerTodo = dir => ['index.html', 'checkout.html', 'llegada.html', 'gracias.html', 'assets/clarity.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8'));

async function main() {
  const { limpiar, INIT, CONTEXTOS } = await import(require('url').pathToFileURL(path.join(RAIZ, 'herramientas', 'previas-sin-medicion.mjs')).href);

  console.log('\n1 · En una vista previa se apagan');
  for (const ctx of CONTEXTOS) {
    const dir = copia();
    const r = limpiar(dir, ctx);
    const [ix, co, ll, gr, cl] = leerTodo(dir);
    comprobar(!r.saltado && r.conPixel === 4 && [ix, co, ll, gr].every(h => !h.includes("fbq('init'")),
      `${ctx}: ninguna página queda con fbq('init')`, `${r.conPixel} páginas`);
    comprobar([ix, co, ll, gr].every(h => h.includes("fbq('track'") || h.includes('fbq(')),
      `${ctx}: el resto del código del píxel sigue ahí (sin init no manda nada, y no se rompe nada)`);
    comprobar(!/clarity\.ms/.test(cl) && cl.length < 200, `${ctx}: assets/clarity.js queda vacío`);
  }

  console.log('\n2 · En producción no toca nada');
  for (const ctx of ['production', '', undefined, 'dev']) {
    const dir = copia(), antes = leerTodo(dir);
    const r = limpiar(dir, ctx);
    const despues = leerTodo(dir);
    comprobar(r.saltado && despues.every((h, i) => h === antes[i]), `contexto ${JSON.stringify(ctx)}: las páginas y Clarity quedan iguales`);
  }

  console.log('\n3 · Netlify lo corre solo en las previas');
  const toml = fs.readFileSync(path.join(RAIZ, 'netlify.toml'), 'utf8').replace(/\r\n/g, '\n');
  const NL = String.fromCharCode(10);
  const bloque = n => { const k = toml.indexOf('[context.' + n + ']'); if (k < 0) return ''; const r = toml.slice(k).split(NL).slice(1); const fin = r.findIndex(l => l.startsWith('[')); return r.slice(0, fin < 0 ? r.length : fin).join(NL); };
  for (const n of CONTEXTOS) {
    comprobar(/command = "node herramientas\/previas-sin-medicion\.mjs && node herramientas\/catalogo-pdf\.mjs"/.test(bloque(n)),
      `[context.${n}] apaga la medición y luego arma el catálogo de siempre`);
  }
  const build = (toml.match(/\[build\]\n([\s\S]*?)\n\[/) || [])[1] || '';
  comprobar(/command = "node herramientas\/catalogo-pdf\.mjs"/.test(build) && !/previas-sin-medicion/.test(build) && !/\[context\.production\]/.test(toml),
    'el [build] de producción sigue siendo solo el catálogo');

  console.log('\n4 · Todas las páginas escriben el init igual');
  const paginas = fs.readdirSync(RAIZ).filter(f => f.endsWith('.html'));
  const raras = paginas.filter(f => { const h = fs.readFileSync(path.join(RAIZ, f), 'utf8'); return /fbq\(\s*['"]init/.test(h) && !h.includes(INIT); });
  comprobar(raras.length === 0, `las páginas con píxel usan exactamente ${INIT}`, raras.slice(0, 5).join(', ') || undefined);

  console.log(fallos ? `\nPrevias: ${fallos} en rojo` : '\nPrevias en verde ✓');
  if (fallos) process.exitCode = 1;
}
main().catch(e => { console.log('  ✗ FALLA la batería se cayó: ' + e.stack); process.exitCode = 1; });
