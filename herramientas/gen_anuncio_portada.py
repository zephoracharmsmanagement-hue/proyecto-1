"""Página de anuncio «como la portada» (MAQUETA, 2026-12-10).

Uso:  python herramientas/gen_anuncio_portada.py            (dice qué escribiría)
      python herramientas/gen_anuncio_portada.py --escribir

Por qué existe. Clarity, del 7 al 10 de diciembre: la página del anuncio de
Doom (con forma de kit: foto grande, precio del set, «Agregar las 6») convirtió
0,41 %, y la portada 1,7 %. 4 de cada 10 se iban sin bajar, y lo más tocado
era abrir y cerrar la ficha de una joya. La Sesión 5 propuso que el anuncio
que releve al Doom llegue a una página más parecida a la portada, y el
propietario pidió ver primero la maqueta («pasar a tienda, que me muestre
primero la maqueta», 10-dic).

Qué cambia frente a las páginas de gen_anuncios.py:
  · la foto del anuncio va baja (franja ancha), no a pantalla completa, y las
    joyas del anuncio asoman ya en el primer pantallazo;
  · cada joya es la tarjeta de la portada, con su precio y su «Agregar»: ella
    arma a su gusto, como en la portada, en vez de un solo botón «todo junto»;
  · debajo de las joyas del anuncio van las casillas de «hasta 2 GRATIS», que
    se llenan solas con lo que agrega, y luego el resto de los héroes.

Todo se extrae de index.html con las funciones de gen_colecciones.py
(bloques, tarjetas, arregla_nav): el carrito, la ficha y el visor son los de
la portada. Los precios de las tarjetas son los de la portada (calcular()).

NO está enlazada a ninguna ruta: gen_llegada.py no manda aquí. Cuando el
propietario elija el anuncio y dé su visto bueno, se le pone la clave del
nombre del anuncio en la ruta.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_colecciones as gc  # noqa: E402
import gen_anuncios as ga  # noqa: E402

RAIZ = gc.RAIZ

PAGINAS = [
    # Opción A de la Sesión 5: «Avengers v1», la publicación original.
    dict(clave='avengers',
         franja='Colección Avengers · −10 % de Navidad',
         foto='assets/llegada/avengers-v1.webp', foto_w=896, foto_h=470,
         foto_alt='Pulsera Avengers con los charms Iron Man, Capitán América, Wolverine y Deadpool',
         ceja='Marvel · Plata 925',
         h1='Llegó la colección de los <i>Avengers</i>',
         titulo='Llegó la colección de los Avengers',
         de_la_foto=['iron-man', 'capitan-america', 'wolverine', 'deadpool'],
         base='pulsera-avengers',
         mas=['hulk', 'mjolnir-martillo-de-thor', 'escudo-capitan-america',
              'guantelete-del-infinito', 'spider-man']),
]

ESTILO = '''<meta name="robots" content="noindex,follow">
<style>
/* Anuncio con forma de portada (herramientas/gen_anuncio_portada.py). */
.ap-hero{margin:0;background:#0d0b0e}
.ap-hero img{display:block;width:100%;height:auto;aspect-ratio:896/470;object-fit:cover}
.ap-txt{text-align:center;padding:14px 18px 4px}
.ap-txt .eyebrow{display:block;margin-bottom:4px}
.ap-txt h1{margin:0;font-size:30px;line-height:1.08}
.ap-txt h1 i{color:var(--plum)}
.ap-txt .hero-badges{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px 8px;margin:8px 0 0;font-size:14px;color:#4a3d4e}
.ap-txt .hero-badges .foot-ig{color:inherit}
.ap-sec{padding-top:18px;padding-bottom:8px}
.ap-sec h2{margin:0;font-size:24px;line-height:1.15}
.ap-sec .ap-pista{margin:4px 0 12px;font-size:13.5px;color:#6d6070}
.ap-esc{padding-top:6px;padding-bottom:6px}
.ap-esc .promo-esc{margin:0}
.ap-mas-marvel{display:block;margin:14px auto 0;text-align:center}
.sec,.social,.story,.pe,.trust-sec,.foot,.talla-sec{content-visibility:auto;contain-intrinsic-size:auto 900px}
</style>
'''

CUERPO = '''<main id="top">

<!-- 1 · LA FOTO DEL ANUNCIO, baja: las joyas asoman en el primer pantallazo. -->
<figure class="ap-hero"><img src="{foto}" alt="{foto_alt}" width="{foto_w}" height="{foto_h}" fetchpriority="high" decoding="async"></figure>
<div class="ap-txt wrap">
  <span class="eyebrow">{ceja}</span>
  <h1>{h1}</h1>
  {insignias}
</div>

<!-- 2 · LAS JOYAS DEL ANUNCIO: las tarjetas de la portada, con su «Agregar». -->
<section class="ap-sec wrap" id="ap-foto" aria-labelledby="ap-h-foto">
  <h2 id="ap-h-foto">Los de la foto</h2>
  <p class="ap-pista">Toca la foto para verlo de cerca y en video. Agrega los que quieras.</p>
  <div class="grid">
{tarjetas_foto}
  </div>
</section>

<!-- 3 · LA PULSERA DE LA FOTO (aquí se elige la talla). -->
<section class="ap-sec wrap" id="brazaletes" aria-labelledby="ap-h-base">
  <h2 id="ap-h-base">La pulsera de la foto</h2>
  <p class="ap-pista">Cuenta como una pieza más. Talla = tu muñeca + 2 cm. <a href="#talla">¿Cuál es la mía?</a></p>
  <div class="filters" id="b-filters" hidden></div>
  <div class="grid grid--base">
{tarjeta_base}
  </div>
</section>

<!-- 4 · HASTA 2 GRATIS: las casillas se llenan con lo que ella agrega. -->
<section class="ap-esc wrap">
{escalera}</section>

<!-- 5 · MÁS HÉROES -->
<section class="ap-sec wrap" id="mas-heroes" aria-labelledby="ap-h-mas">
  <h2 id="ap-h-mas">Súmale más héroes</h2>
  <p class="ap-pista">Con 4 piezas, 1 te sale GRATIS. Con 6, 2 GRATIS.</p>
  <div class="grid">
{tarjetas_mas}
  </div>
  <a class="btn btn--ghost ap-mas-marvel" href="coleccion-marvel.html">Ver toda la Colección Marvel</a>
</section>

{talla}

{resenas}

{pagos}

{confianza}

</main>

{footer}

<!-- Contenedores que tienda.js exige por id (ver gen_colecciones.PAGINA). -->
<div hidden>
  <button type="button" id="ver-todos"></button>
  <button type="button" id="more-btn"></button>
  <span id="count"></span>
  <div id="rail-top"></div>
  <div id="full-cat" hidden>
    <div class="filters" id="filters"></div>
    <input type="search" id="q" aria-hidden="true" tabindex="-1">
    <button type="button" id="q-x" hidden></button>
    <div class="grid" id="resto-grid"></div>
  </div>
  <div class="letras-grid" id="letras-grid" role="group" aria-label="Elegir inicial"></div>
</div>
'''


def pagina(p, index):
    b = gc.bloques(index)
    # El <head> y el andamiaje son los de la portada, tal cual.
    cabeza_ini = index[:index.index('<body')]
    cabeza_ini = cabeza_ini[:cabeza_ini.index('</head>')]
    s = cabeza_ini + '</head>\n<body>\n\n' + b['ann'] + '\n\n' + b['header'] + '\n\n'
    insignias = gc._entre(index, '<p class="hero-badges">', '</p>')
    s += CUERPO.format(
        foto=p['foto'], foto_alt=p['foto_alt'], foto_w=p['foto_w'], foto_h=p['foto_h'],
        ceja=p['ceja'], h1=p['h1'], insignias=insignias,
        tarjetas_foto='\n'.join('    ' + t for t in gc.tarjetas(index, p['de_la_foto'])),
        tarjeta_base='\n'.join('    ' + t for t in gc.tarjetas(index, [p['base']])),
        tarjetas_mas='\n'.join('    ' + t for t in gc.tarjetas(index, p['mas'])),
        escalera=gc.ESC_COMPACTA,
        talla=b['talla'], resenas=b['resenas'], pagos=b['pagos'],
        confianza=b['confianza'], footer=b['footer'])
    s += '\n' + b['chrome'] + '</body>\n</html>\n'
    # La foto y el nombre de cada joya abren su ficha aquí mismo (tienda.js).
    s = s.replace('<body>', '<body data-ficha-aqui>', 1)
    s = ga.franja(s, p['franja'])
    s = ga.cabeza(s, p['clave'], precarga=p['foto'], titulo=p['titulo'] + ' · Zephora Charms',
                  descripcion='Charms de Marvel en Plata Esterlina 925 sobre la Pulsera Avengers.')
    s = s.replace(ga.ESTILO, ESTILO)
    s = s.replace('https://zephoracharms.com/' + ga.archivo(p['clave']), 'https://zephoracharms.com/maqueta-' + ga.archivo(p['clave']))
    return gc.arregla_nav(s)


def main():
    escribir = '--escribir' in sys.argv
    index = (RAIZ / 'index.html').read_text(encoding='utf-8')
    for p in PAGINAS:
        s = pagina(p, index)
        # Mientras sea maqueta va como maqueta-anuncio-<clave>.html: las pruebas de
        # pruebas/anuncios.js dan por conectada a la ruta toda anuncio-*.html.
        destino = RAIZ / ('maqueta-' + ga.archivo(p['clave']))
        if escribir:
            destino.write_text(s, encoding='utf-8')
            print('  escrito  %s  (%d KB)' % (destino.name, len(s) // 1024))
        else:
            print('  se escribiría  %s  (%d KB)' % (destino.name, len(s) // 1024))


if __name__ == '__main__':
    main()
