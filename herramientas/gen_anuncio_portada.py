"""Páginas de anuncio «como la portada» (desde 2026-12-10).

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

Las de `produccion=True` se escriben como anuncio-<clave>.html y la ruta
(gen_llegada.ANUNCIOS + gen_anuncios.PORTADA) manda a ellas; gen_llegada.py
llama a este al final, así que se rehacen cuando cambia la portada. Las demás
son maquetas: maqueta-anuncio-<clave>.html, solo con --maquetas.

El 12-dic el propietario eligió la C («Avengers mármol») para relevar al D4.
"""
import json
import re
import subprocess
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
         h1='Llegó la colección de los <i>Avengers</i>',
         titulo='Llegó la colección de los Avengers',
         de_la_foto=['iron-man', 'capitan-america', 'wolverine', 'deadpool'],
         bases=['pulsera-avengers'], h_base='La pulsera de la foto',
         atajo=True, produccion=False, fuera_carrusel=[], estilo=''),
    # Opción C de la Sesión 5 (12-dic): «Colección A · mármol», la foto real de
    # los 8 charms. Reparte la venta entre más héroes (Iron Man va en 4).
    # Sin atajo: con 8 de la foto, «los 9 de la foto» es un pedido de otro
    # tamaño, y uno de 4 a dedo no es lo que muestra la foto.
    dict(clave='avengers-marmol',
         franja='Colección Avengers · −10 % de Navidad',
         foto='assets/llegada/avengers-marmol.webp', foto_w=1080, foto_h=655,
         foto_alt='Pulsera Avengers con los charms Guantelete del Infinito, Deadpool, Mjolnir, Iron Man, Spider-Man, Capitán América, Escudo del Capitán América y Hulk',
         h1='Llegó la colección de los <i>Avengers</i>',
         titulo='Llegó la colección de los Avengers',
         de_la_foto=['guantelete-del-infinito', 'deadpool', 'mjolnir-martillo-de-thor', 'iron-man',
                     'spider-man', 'capitan-america', 'escudo-capitan-america', 'hulk'],
         # La foto y las piezas se quedan: el anuncio se pausó el 21-dic (la
         # Avengers en 0) y vuelve con la reposición de fin de mes, con esta
         # misma imagen. Lo que sí cambia (Clarity, 3 días): reseñas y medios
         # de pago bajo la pulsera; en el celular solo el 7 % llegaba a las
         # reseñas y el 4 % a los pagos.
         # Pedido del propietario (21-dic): que se vean las agotadas de la foto
         # —con su «agotado» y su «Avísame»—, para que no parezca que la página
         # no muestra lo del anuncio, pero que haya más opciones: otras dos
         # pulseras y los héroes que sí hay. La disponibilidad la pinta
         # tienda.js en vivo: con la reposición vuelven solas.
         bases=['pulsera-avengers', 'pulsera-spider-man', 'pulsera-clasica-cierre-barril'],
         h_base='Elige tu pulsera',
         otros=['wolverine', 'miles-morales', 'black-panther', 'viuda-negra', 'casco-iron-man', 'arana'],
         h_otros='Más héroes para tu pulsera',
         confianza_arriba=True,
         atajo=False, produccion=True,
         # Pedido del propietario (12-dic): Doom y Casco Loki no salen en el
         # carrusel de esta página (quedan pocos). La foto va entera: se probó
         # una más baja para que el «Agregar» entrara en el primer pantallazo y
         # le pareció muy recortada.
         fuera_carrusel=['doctor-doom', 'casco-loki'],
         estilo=''),
    # 21-dic: la misma página con lo que sí hay, para un anuncio nuevo mientras
    # la Avengers está agotada. Foto de la Sesión 4 (recortes reales sobre el
    # mismo mármol): pulsera Spider-Man y charms con 7 o más. La Clásica va
    # de segunda pulsera para muñeca grande (tallas 20 y 21).
    dict(clave='heroes-marmol',
         franja='Colección Marvel · −10 % de Navidad',
         foto='assets/llegada/heroes-marmol.webp', foto_w=1080, foto_h=655,
         foto_alt='Pulsera Spider-Man con los charms Guantelete del Infinito, Wolverine, Escudo del Capitán América, Black Panther, Casco Iron Man, Miles Morales, Hulk y Viuda Negra',
         h1='Tus héroes, <i>en tu muñeca</i>',
         titulo='Tus héroes, en tu muñeca',
         de_la_foto=['guantelete-del-infinito', 'wolverine', 'escudo-capitan-america', 'black-panther',
                     'casco-iron-man', 'miles-morales', 'hulk', 'viuda-negra'],
         bases=['pulsera-spider-man', 'pulsera-clasica-cierre-barril'], h_base='Elige tu pulsera',
         confianza_arriba=True,
         atajo=False, produccion=False,
         fuera_carrusel=['doctor-doom', 'casco-loki'],
         estilo=''),
]

ESTILO = '''<meta name="robots" content="noindex,follow">
<style>
/* Anuncio con forma de portada (herramientas/gen_anuncio_portada.py). */
.ap-txt{text-align:center;padding:10px 14px 8px}
.ap-txt h1{margin:0;font-size:24px;line-height:1.1}
.ap-txt h1 i{color:var(--plum)}
.ap-hero{margin:0;background:#0d0b0e}
.ap-hero img{display:block;width:100%;height:auto;object-fit:cover}
/* En computador la foto (896 px de ancho) no se estira: va centrada sobre el fondo oscuro. */
@media(min-width:700px){.ap-hero img{max-width:760px;margin:0 auto}.ap-txt h1{font-size:30px}}
/* Sin precio tachado en esta página: solo el de hoy con su −10 %. */
main .pr-lista{display:none}
/* Las joyas de la foto, más bajas: que la primera fila entre entera. */
#ap-foto{padding-top:10px}
#ap-foto .pc-meta{display:none}
#ap-foto .pc-price{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pc[data-ap-video] .pc-img::after{content:'\\25B6  video';position:absolute;right:8px;bottom:8px;padding:3px 8px;
  border-radius:10px;background:var(--ink);color:#fff;font:500 11px/1.2 Jost,sans-serif;letter-spacing:.3px;pointer-events:none}
.ap-sec{padding-top:18px;padding-bottom:8px}
.ap-sec h2{margin:0;font-size:24px;line-height:1.15}
.ap-sec .ap-pista{margin:4px 0 12px;font-size:13.5px;color:#6d6070}
.ap-esc{padding-top:14px;padding-bottom:4px;display:grid;gap:10px}
.ap-esc .promo-esc{margin:0}
.ap-set{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line,#e4dce6);border-radius:8px;background:#fff}
.ap-set p{margin:0;flex:1;font-size:14px;line-height:1.35;color:#4a3d4e}
.ap-set b{color:var(--ink)}
.ap-set .ap-gratis{color:#1c7a4a;font-weight:600}
.ap-set .btn{flex:none;padding:10px 14px;font-size:12px}
.ap-esc .hero-badges{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px 8px;margin:2px 0 0;font-size:13.5px;color:#4a3d4e}
.ap-esc .hero-badges .foot-ig{color:inherit}
.sec,.social,.story,.pe,.trust-sec,.foot,.talla-sec{content-visibility:auto;contain-intrinsic-size:auto 900px}
</style>
'''

# Los héroes que no salen en la foto, justo debajo de los de la foto.
OTROS = '''
<section class="ap-sec wrap" id="ap-mas" aria-labelledby="ap-h-mas">
  <h2 id="ap-h-mas">{h}</h2>
  <div class="grid">
{tarjetas}
  </div>
</section>
'''

ATAJO = '''  <div class="ap-set">
    <p>Los {n_set} de la foto: <b>{total_set}</b><br><span class="ap-gratis">{gratis_set}</span></p>
    <button type="button" class="btn" data-an-llevar='{llevar}' data-an-nombre="{titulo}">Agregarlos</button>
  </div>
'''

CUERPO = '''<main id="top">

<!-- 1 · EL TÍTULO Y LA FOTO DEL ANUNCIO, baja: la primera fila de joyas entra
     entera en el primer pantallazo (390×664, el navegador de Instagram). -->
<div class="ap-txt wrap"><h1>{h1}</h1></div>
<figure class="ap-hero"><img src="{foto}" alt="{foto_alt}" width="{foto_w}" height="{foto_h}" style="aspect-ratio:{foto_w}/{foto_h}" fetchpriority="high" decoding="async"></figure>

<!-- 2 · LAS JOYAS DEL ANUNCIO: las tarjetas de la portada, con su «Agregar».
     La foto abre la ficha con el video aquí mismo. -->
<section class="ap-sec wrap" id="ap-foto" aria-label="Las joyas de la foto">
  <div class="grid">
{tarjetas_foto}
  </div>
</section>
{otros}
<!-- 3 · HASTA 2 GRATIS, justo después de las joyas de la foto; el atajo para
     llevarse las de la foto (precio de calcular()), y la confianza. -->
<section class="ap-esc wrap">
{escalera}{atajo}  {insignias}
</section>

<!-- 3 · LA PULSERA DE LA FOTO (aquí se elige la talla). -->
<section class="ap-sec wrap" id="brazaletes" aria-labelledby="ap-h-base">
  <h2 id="ap-h-base">{h_base}</h2>
  <p class="ap-pista">Cuenta como una pieza más. Talla = tu muñeca + 2 cm. <a href="#talla">¿Cuál es la mía?</a></p>
  <div class="filters" id="b-filters" hidden></div>
  <div class="grid grid--base">
{tarjeta_base}
  </div>
</section>
{arriba}
<!-- 4 · EL CARRUSEL «MÁS DE MARVEL», el de las páginas de anuncio de hoy
     (pedido del propietario, 10-dic): abre en Marvel y deja pasar a las demás
     colecciones. Lo pinta tienda.js. -->
<section class="wrap an-sec an-mas" id="mas">
  <h2>Más de Marvel</h2>
  <p class="an-s">Y las demás colecciones: toca una y desliza.</p>
  <div class="vit" data-vit="" data-vit-orden="Marvel"{vit_sin}>{vit_huecos}</div>
</section>

<!-- 5 · LO DE LA PÁGINA DE PRODUCTO: pagos, beneficios y acordeones, y más
     abajo los bloques con fotos y videos (pedido del propietario, 10-dic). -->
<section class="wrap an-sec an-info">
      {pp_pagos}
      {pp_bens}
      {pp_acc}
</section>

{talla}

{bloques_producto}

{abajo}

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


def videos():
    """Las piezas con video, de la lista VIDEOS de tienda.js (la misma de la ficha)."""
    js = (RAIZ / 'tienda.js').read_text(encoding='utf-8')
    i = js.index('const VIDEOS = new Set((')
    return set(''.join(re.findall(r"'([^']*)'", js[i:js.index('))', i)])).split())


def calcular(bases, charms):
    """El total de las piezas de la foto con calcular(), la cuenta con la que se cobra."""
    js = ("const {calcular}=require('./netlify/functions/_precios.js');"
          "process.stdout.write(JSON.stringify(calcular(%s)))"
          % json.dumps({'bases': [{'id': b, 'talla': '18'} for b in bases], 'charms': charms, 'pago': 'anticipado'}))
    r = subprocess.run(['node', '-e', js], cwd=RAIZ, capture_output=True, text=True, stdin=subprocess.DEVNULL, check=True)
    return json.loads(r.stdout)


def pagina(p, index):
    b = gc.bloques(index)
    # El <head> y el andamiaje son los de la portada, tal cual.
    cabeza_ini = index[:index.index('<body')]
    cabeza_ini = cabeza_ini[:cabeza_ini.index('</head>')]
    s = cabeza_ini + '</head>\n<body>\n\n' + b['ann'] + '\n\n' + b['header'] + '\n\n'
    insignias = gc._entre(index, '<p class="hero-badges">', '</p>')
    con_video = videos()

    def cartas(ids):
        out = []
        for pid, t in zip(ids, gc.tarjetas(index, ids)):
            if pid in con_video:
                t = t.replace('<article ', '<article data-ap-video ', 1)
            out.append('    ' + t)
        return '\n'.join(out)

    t = calcular(p['bases'][:1], p['de_la_foto'])
    # Pagos, beneficios, acordeones y bloques: los de la página de producto.
    prod = (RAIZ / ga.PLANTILLA_PAGOS).read_text(encoding='utf-8')
    com = ga.comunes_de(prod)
    bv = ga.trozo(prod, '<section class="sec bv"', '</section>')
    n_gratis = len(t['gratis'])
    s += CUERPO.format(
        foto=p['foto'], foto_alt=p['foto_alt'], foto_w=p['foto_w'], foto_h=p['foto_h'],
        h1=p['h1'], insignias=insignias, titulo=p['titulo'],
        tarjetas_foto=cartas(p['de_la_foto']),
        otros=(OTROS.format(h=p['h_otros'], tarjetas=cartas(p['otros'])) if p.get('otros') else ''),
        tarjeta_base=cartas(p['bases']), h_base=p['h_base'],
        atajo=ATAJO.format(
            n_set=1 + len(p['de_la_foto']), total_set=ga.cop(t['total']), titulo=p['titulo'],
            gratis_set=('%d te sale GRATIS' % n_gratis if n_gratis == 1 else '%d te salen GRATIS' % n_gratis) if n_gratis else 'Con 4 piezas, 1 te sale GRATIS',
            llevar=json.dumps({'bases': p['bases'][:1], 'charms': p['de_la_foto']})) if p['atajo'] else '',
        escalera=gc.ESC_COMPACTA,
        vit_huecos=ga.VIT_HUECOS, vit_sin=(' data-vit-sin="%s"' % ','.join(p['fuera_carrusel'])) if p['fuera_carrusel'] else '', pp_pagos=re.sub(r'price="\d+"', 'price="%d"' % t['total'], com['pagos'], count=1),
        pp_bens=com['bens'], pp_acc=com['acc'], bloques_producto=bv, historia=b['historia'],
        talla=b['talla'],
        # Con confianza_arriba, reseñas y pagos suben bajo la pulsera y la
        # historia sale (página más corta: tras la mitad quedaba el 9 %).
        arriba=('\n' + b['resenas'] + '\n\n' + b['pagos'] + '\n') if p.get('confianza_arriba') else '',
        abajo='' if p.get('confianza_arriba') else b['resenas'] + '\n\n' + b['historia'] + '\n\n' + b['pagos'],
        confianza=b['confianza'], footer=b['footer'])
    s += '\n' + b['chrome'] + ga.ADDI_CERCA + '\n' + ga.LLEVAR + '</body>\n</html>\n'
    # La foto y el nombre de cada joya abren su ficha aquí mismo (tienda.js).
    s = s.replace('<body>', '<body data-ficha-aqui>', 1)
    s = ga.franja(s, p['franja'])
    s = ga.cabeza(s, p['clave'], precarga=p['foto'], titulo=p['titulo'] + ' · Zephora Charms',
                  descripcion='Charms de Marvel en Plata Esterlina 925 para armar tu pulsera.')
    # Los estilos de las páginas de anuncio (carrusel, bloques) y, encima, los de esta.
    s = s.replace(ga.ESTILO, ga.ESTILO + ESTILO.split('\n', 1)[1].replace('</style>', p['estilo'] + '</style>', 1))
    if not p['produccion']:
        s = s.replace('https://zephoracharms.com/' + ga.archivo(p['clave']), 'https://zephoracharms.com/maqueta-' + ga.archivo(p['clave']))
    return gc.arregla_nav(s)


def main(escribir=None):
    if escribir is None:
        escribir = '--escribir' in sys.argv
    maquetas = '--maquetas' in sys.argv
    index = (RAIZ / 'index.html').read_bytes().decode('utf-8').replace('\r\n', '\n')
    prod = sorted(p['clave'] for p in PAGINAS if p['produccion'])
    if prod != sorted(ga.PORTADA):
        raise SystemExit('gen_anuncio_portada: las de producción %r no son gen_anuncios.PORTADA %r' % (prod, ga.PORTADA))
    cambios = []
    for p in PAGINAS:
        # Una maqueta va como maqueta-anuncio-<clave>.html: pruebas/anuncios.js
        # da por conectada a la ruta toda anuncio-*.html.
        if not p['produccion'] and not maquetas:
            continue
        nombre = ('' if p['produccion'] else 'maqueta-') + ga.archivo(p['clave'])
        nuevo = pagina(p, index).replace('\r\n', '\n').replace('\n', '\r\n')   # como el resto de las páginas
        ruta_f = RAIZ / nombre
        viejo = ruta_f.read_bytes().decode('utf-8') if ruta_f.exists() else None
        if nuevo != viejo:
            cambios.append(nombre)
            if escribir:
                ruta_f.write_bytes(nuevo.encode('utf-8'))
    for n in cambios:
        print('  %s  %s' % ('escrito' if escribir else 'cambiaría', n))
    if not cambios:
        print('  gen_anuncio_portada: todo al día')
    return cambios


if __name__ == '__main__':
    main()
