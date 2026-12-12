"""Llegada desde los anuncios (2026-12-06): arma llegada.html y pone la «ruta».

Uso:  python herramientas/gen_llegada.py            (dice qué cambiaría)
      python herramientas/gen_llegada.py --escribir

Tres cosas, todas idempotentes (correrlo dos veces no cambia nada):

1. llegada.html sale de campana-marvel.html: la misma cabecera sin menú, la
   bolsa, las tallas, las reseñas, los pagos y el pie; en lugar del título, las
   casillas y la lista, un <main id="ll"> que pinta llegada.js con la pulsera
   del anuncio (?a=<clave>).
2. campana-marvel.html abre con la foto del anuncio «Tus héroes» y la pulsera
   lista (decisión 2 del propietario, 2026-12-06): mismo llegada.js, con
   data-portada. Como gen_colecciones.py reescribe esa página, este script se
   corre DESPUÉS de él (gen_colecciones.py ya lo llama al final).
3. La «ruta»: un script corto al principio del <head> de cada página que abre
   un anuncio. Lee el utm_content (el nombre del anuncio, que Meta pone solo
   con url_tags) y manda a llegada.html?a=<clave> conservando utm y fbclid.
   Así no se toca ningún anuncio: cambiar su enlace reinicia el aprendizaje y
   pierde reacciones y comentarios.

   Prueba mitad y mitad: la primera visita desde un anuncio cae al azar en
   «nueva» (va a llegada.html) o en «hoy» (se queda en la página de siempre),
   y se queda en ese grupo en las visitas siguientes. Clarity recibe el grupo
   como etiqueta «llegada». ?llegada=nueva|hoy fuerza el grupo (para revisar).

   Desde el 2026-12-07 la prueba mitad y mitad solo queda para «Así la
   preparamos» (la bolsa que espera). Los demás anuncios van TODOS a su página
   de anuncio, anuncio-<clave>.html (gen_anuncios.py; pedido del propietario:
   una llegada sencilla, con forma de página de producto). La bolsa llega
   vacía. Para revisar lo de antes: ?llegada=hoy deja la página de siempre y
   ?llegada=nueva abre llegada.html.
4. Al final llama a gen_anuncios.py: las páginas de anuncio salen de las de
   producto y de kit, así que se rehacen después de ellas.
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Fragmento del nombre del anuncio (sin tildes, en minúsculas) → clave de
# llegada.js. El orden importa: «las 2 pulseras» antes que «dos pulseras».
ANUNCIOS = [
    ('las 2 pulseras', 'dos-pulseras-hulk'),
    ('dos pulseras', 'dos-pulseras'),
    ('spider-verse', 'spider-verse'),
    ('doctor doom', 'doom'),
    ('tus heroes', 'tus-heroes'),
    ('inicial y signo', 'inicial-signo'),
    ('3 cuotas', 'kit-cuotas'),
    ('d1 · oferta', 'oferta'),
    ('arma tu equipo', 'carrusel'),
    ('asi la preparamos', 'vuelve'),
    # Relevo del D4 (12-dic): «NAV · Avengers marmol · Coleccion · 2026-12-12».
    ('avengers marmol', 'avengers-marmol'),
]
# Las páginas que abren los anuncios que hoy corren (link_url leído el
# 2026-12-06). Las 8 de producto son las tarjetas 2 a 9 del carrusel.
PAGINAS = ['index.html', 'coleccion-marvel.html', 'campana-marvel.html', 'kit-spider-verse.html',
           'kit-inicial-y-signo.html'] + ['producto-%s.html' % x for x in (
               'doctor-doom', 'loki', 'iron-man', 'capitan-america', 'spider-man', 'miles-morales',
               'deadpool', 'pulsera-avengers')]

MARCAS = ('<!-- ruta-llegada: la escribe herramientas/gen_llegada.py -->', '<!-- /ruta-llegada -->')


def ruta():
    import gen_anuncios
    tabla = ','.join('["%s","%s"]' % par for par in ANUNCIOS)
    con_pagina = ','.join('"%s"' % c for c in gen_anuncios.claves())
    js = (
        '(function(){try{'
        'var q=new URLSearchParams(location.search),h=document.documentElement,w=window,g=null,f=q.get("llegada"),a="";'
        'try{g=localStorage.getItem("zc.llegada")}catch(e){}'
        'if(f==="nueva"||f==="hoy"){g=f;try{localStorage.setItem("zc.llegada",g)}catch(e){}}'
        'if(g)h.setAttribute("data-llegada",g);'
        'var c=(q.get("utm_content")||"").toLowerCase();'
        'if(c.normalize)c=c.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");'
        'var M=[' + tabla + '];'
        'for(var i=0;i<M.length;i++)if(c.indexOf(M[i][0])>=0){a=M[i][1];break}'
        'if(!a&&f==="nueva")a=q.get("a")||"";'
        'if(!a)return;'
        'var p=location.pathname.replace(/^.*\\//,"");'
        'if(a==="carrusel"){var m=p.match(/^producto-(.+)\\.html$/);a=!m?"equipo":m[1]==="pulsera-avengers"?"pulsera":"pieza-"+m[1]}'
        'w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};'
        'var L=["llegada","p","e","sug","k","pago","pedido"];'
        # La página de anuncio (2026-12-07): todas las visitas, sin sorteo. Lo
        # que arma el carrito (p=, sug=…) no se pasa: la bolsa llega vacía y
        # solo cambia cuando ella toca «Agregar». La etiqueta de Clarity la
        # pone la propia página. Una clave sin página (no debería haberla) se
        # queda donde está.
        'if(a!=="vuelve"&&f!=="nueva"){'
        'if(f==="hoy"||[' + con_pagina + '].indexOf(a)<0){w.clarity("set","llegada","hoy");w.clarity("set","llegada_anuncio",a);return}'
        'w.zcLlega=1;L.concat("a").forEach(function(k){q.delete(k)});var s=q.toString();'
        'location.replace("anuncio-"+a+".html"+(s?"?"+s:"")+location.hash);return}'
        # «Así la preparamos» solo cambia algo si hay una bolsa guardada de la
        # última semana: entonces abre «Tu pulsera te está esperando».
        'if(a==="vuelve"){var b=null;try{b=JSON.parse(localStorage.getItem("zephora.carrito.v1")||"null")}catch(e){}'
        'if(!b||!b.cuando||Date.now()-b.cuando>6048e5||!((b.bases||[]).length||(b.charms||[]).length))return}'
        'if(!g){g=Math.random()<.5?"nueva":"hoy";try{localStorage.setItem("zc.llegada",g)}catch(e){}h.setAttribute("data-llegada",g)}'
        'w.clarity("set","llegada",g);w.clarity("set","llegada_anuncio",a);'
        'if(g!=="nueva")return;'
        # Lo que arma el carrito (p=, sug=…) no se pasa: en llegada.html la
        # bolsa cambia solo cuando ella toca «La quiero».
        'w.zcLlega=1;q.set("a",a);L.forEach(function(k){q.delete(k)});'
        'location.replace("llegada.html?"+q.toString()+location.hash)'
        '}catch(e){}})()')
    return MARCAS[0] + '\n<script>' + js + '</script>\n' + MARCAS[1]


VIEWPORT = '<meta name="viewport" content="width=device-width,initial-scale=1">'


def poner_ruta(html, nombre):
    nl = '\r\n' if '\r\n' in html else '\n'
    bloque = ruta().replace('\n', nl)
    if MARCAS[0] in html:
        a = html.index(MARCAS[0]); b = html.index(MARCAS[1]) + len(MARCAS[1])
        return html[:a] + bloque + html[b:]
    if VIEWPORT not in html:
        raise SystemExit('%s no tiene el <meta viewport> de siempre: no sé dónde poner la ruta.' % nombre)
    return html.replace(VIEWPORT, VIEWPORT + nl + bloque, 1)


# La redirección vieja de las colecciones y de la portada (gen_colecciones.py)
# no debe correr si la ruta ya mandó a llegada.html: dos location.replace
# seguidos y gana el último.
VIEJA = 'if(d)location.replace(d+location.search)'
VIEJA_OK = 'if(d&&!window.zcLlega)location.replace(d+location.search)'


EXTRA_FIN = '''<!-- Llegada desde un anuncio: barra de abajo y hojas de talla y cambio (llegada.js). -->
<div class="ll-barra" id="ll-barra" aria-hidden="true"><img src="data:," alt=""><div class="ll-barra-t"><small></small><b></b></div><button type="button" class="ll-btn">La quiero</button></div>
<div class="ll-hoja" id="ll-hoja" hidden><div class="ll-hoja-caja" role="dialog" aria-modal="true" aria-label="Elegir"><button type="button" class="ll-hoja-x" aria-label="Cerrar">&#10005;</button><div class="ll-hoja-in"></div></div></div>
<script src="llegada.js?v=20261206" defer></script>
'''


def con_llegada(html, portada):
    """Agrega llegada.css, llegada.js, la barra y las hojas (una sola vez)."""
    nl = '\r\n' if '\r\n' in html else '\n'
    if 'llegada.css' not in html:
        html = html.replace('<link rel="stylesheet" href="tienda.css">',
                            '<link rel="stylesheet" href="tienda.css">' + nl + '<link rel="stylesheet" href="llegada.css?v=20261206">', 1)
    if 'id="ll-barra"' not in html:
        tienda = '<script src="tienda.js" defer></script>'
        if tienda not in html:
            raise SystemExit('Falta <script src="tienda.js" defer> en la plantilla.')
        extra = EXTRA_FIN
        if not portada:
            extra = extra.replace('<script src="llegada.js', '<script src="armador.js?v=20261206" defer></script>\n<script src="llegada.js')
        html = html.replace(tienda, tienda + nl + extra.replace('\n', nl), 1)
    return html


def armar_llegada(campana):
    h = campana
    # Lo que portada_campana() le puso a campana-marvel.html no se hereda:
    # la llegada lleva su propio <main id="ll"> y, además, armador.js.
    if 'id="ll-barra"' in h:
        i = h.index('<!-- Llegada desde un anuncio')
        j = h.index('<script src="llegada.js', i)
        j = h.index('</script>', j) + len('</script>')
        h = h[:i] + h[j:].lstrip('\r\n')
    a = h.index('<main class="ll"') if '<main class="ll"' in h else h.index('<section class="cp-hero')
    b = h.index('<section class="talla-sec"')
    h = h[:a] + '<main class="ll" id="ll" aria-label="La pulsera del anuncio"></main>\n<div class="filters" id="b-filters" hidden></div>\n' + h[b:]
    h = re.sub(r'<body class="pag-campana"[^>]*>', '<body class="pag-campana pag-llegada" data-vacio="#ll">', h, count=1)
    h = re.sub(r'<title>[^<]*</title>', '<title>Tu pulsera, lista · Zephora Charms</title>', h, count=1)
    h = h.replace('https://zephoracharms.com/campana-marvel.html', 'https://zephoracharms.com/llegada.html')
    h = h.replace('Vengo%20de%20la%20p%C3%A1gina%20de%20Colecci%C3%B3n%20Marvel', 'Vengo%20de%20un%20anuncio')
    # La ruta no va en la propia llegada (ya llegó).
    if MARCAS[0] in h:
        i = h.index(MARCAS[0]); j = h.index(MARCAS[1]) + len(MARCAS[1])
        h = h[:i] + h[j:].lstrip('\r\n')
    return con_llegada(h, portada=False)


def portada_campana(h):
    if 'id="ll"' not in h:
        h = h.replace('<section class="cp-hero', '<main class="ll" id="ll" data-a="tus-heroes" data-portada hidden aria-label="Tus héroes, en tu muñeca"></main>\n<section class="cp-hero', 1)
    return con_llegada(h, portada=True)


def main(escribir=None):
    if escribir is None:
        escribir = '--escribir' in sys.argv
    cambios = []

    def guardar(nombre, nuevo):
        # Un solo fin de línea por archivo: el que traía la plantilla.
        if '\r\n' in nuevo:
            nuevo = nuevo.replace('\r\n', '\n').replace('\n', '\r\n')
        ruta_f = RAIZ / nombre
        viejo = ruta_f.read_bytes().decode('utf-8') if ruta_f.exists() else None
        if nuevo != viejo:
            cambios.append(nombre)
            if escribir:
                ruta_f.write_bytes(nuevo.encode('utf-8'))

    leer = lambda n: (RAIZ / n).read_bytes().decode('utf-8')
    for nombre in PAGINAS:
        h = poner_ruta(leer(nombre), nombre).replace(VIEJA, VIEJA_OK)
        if nombre == 'campana-marvel.html':
            h = portada_campana(h)
        guardar(nombre, h)
    # llegada.html se arma de campana-marvel.html ya con la ruta puesta.
    campana = poner_ruta(leer('campana-marvel.html'), 'campana-marvel.html')
    guardar('llegada.html', armar_llegada(campana))
    for n in cambios:
        print('  %s  %s' % ('escrito' if escribir else 'cambiaría', n))
    if not cambios:
        print('  gen_llegada: todo al día')
    # Las páginas de anuncio salen de las de producto y de kit: van al final.
    import gen_anuncios
    cambios += gen_anuncios.main(escribir)
    # Y las de forma de portada, que salen de index.html.
    import gen_anuncio_portada
    cambios += gen_anuncio_portada.main(escribir)
    return cambios


if __name__ == '__main__':
    main()
