"""Páginas de anuncio (2026-12-07): una por anuncio, con forma de página de producto.

Uso:  python herramientas/gen_anuncios.py            (dice qué cambiaría)
      python herramientas/gen_anuncios.py --escribir

Pedido del propietario (2026-12-07): la llegada de los anuncios tiene que ser
sencilla y dejar ver las joyas ahí mismo. Cada anuncio conserva su página,
pero la página se ve como las de producto, que son las que le gustan:

  · anuncio de UNA joya (las tarjetas del carrusel «Arma tu equipo»): es la página
    de esa joya, con la franja del anuncio y, antes del carrusel de la
    colección, «Las joyas del anuncio».
  · anuncio de una COLECCIÓN (Doctor Doom, Spider-Verse, Tus héroes…): la foto
    del anuncio, el precio de todo junto con Addi y Sistecrédito, un botón que
    agrega todas las piezas, las joyas en fichas (al tocar una se abre con su
    foto y su video real) y debajo el carrusel con el resto de Marvel y las
    otras colecciones. Luego pagos, beneficios y los acordeones de siempre.

Salen de páginas que ya existen (producto-<id>.html y kit-spider-verse.html),
así que se corre DESPUÉS de gen_productos.py y gen_colecciones.py; los dos
terminan en gen_llegada.py, que llama a este. Es idempotente.

A cada página se llega por la «ruta» de gen_llegada.py: anuncio-<clave>.html,
con la misma clave que la ruta saca del nombre del anuncio. No se toca ningún
anuncio. La bolsa llega vacía: nada entra hasta que ella toca «Agregar».

Precios: ninguno está escrito aquí. Los pide a calcular() (_precios.js), la
misma cuenta con la que se cobra.

Lo que sí está escrito a mano y hay que revisar cuando cambie la promoción:
el texto de la franja de cada anuncio (FRANJA…, «−10 % de Navidad»). Solo se
pone si la página trae la franja de la oferta (ann-slide--oferta).

Velocidad (medido el 2026-12-07 en un celular lento, 4G lenta):
  · lo que está lejos de la pantalla no se dibuja hasta que se acerca
    (content-visibility): el primer pintado bajó de 4,8 s a 3,0 s;
  · la foto principal se pide con prioridad desde el <head>;
  · el widget de Addi trae unos 2 MB de sus propios rastreadores: aquí se
    carga cuando se acerca a la pantalla, no al abrir.
Poner las letras de Google sin bloquear NO ayudó (4,8 s → 5,0 s): no se hizo.
"""
import html as html_
import json
import math
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

AV = 'pulsera-avengers'
PLANTILLA_KIT = 'kit-spider-verse.html'
PLANTILLA_PAGOS = 'producto-doctor-doom.html'

# ───────────── Los anuncios ─────────────
# Anuncios de una COLECCIÓN. `clave` es la de la ruta (gen_llegada.ANUNCIOS).
# `foto` es assets/llegada/<foto>.webp: la foto real del anuncio (1080×864).
COLECCIONES = [
    # D4 «Llegó el Doctor Doom» promete el set («La pulsera Avengers con los 5
    # charms… Lleva 6, paga 4»), no el charm suelto: va como colección, con Doom
    # de primero en las fichas. (Aviso de Pauta, 2026-12-07.)
    dict(clave='doom', franja='Llegó el Doctor Doom · Lleva 6, paga 4', foto='doom-set',
         alt='Pulsera Avengers con Pantera Negra, Loki, Doctor Doom, Casco de Loki y Viuda Negra',
         ceja='Marvel', h1='Llegó el Doctor Doom', lema='Pulsera Avengers con 5 charms',
         bases=[AV], charms=['doctor-doom', 'loki', 'casco-loki', 'viuda-negra', 'black-panther'],
         h2='Las joyas de la colección', mas='Más de Marvel', orden='Marvel'),
    dict(clave='spider-verse', franja='Colección Spider-Verse · Lleva 4, paga 3', foto='spider-verse',
         alt='Pulsera Spider-Man con los charms Spider-Man, Miles Morales y Araña',
         ceja='Marvel', h1='Colección Spider-Verse', lema='Tres arañas, un mismo brazalete',
         bases=['pulsera-spider-man'], charms=['spider-man', 'miles-morales', 'arana'],
         h2='Las joyas de la colección', mas='Más de Marvel', orden='Marvel'),
    dict(clave='tus-heroes', franja='Tus héroes, en tu muñeca · Lleva 4, paga 3', foto='tus-heroes',
         alt='Pulsera Avengers con Mjolnir, Capitán América, Wolverine, Deadpool e Iron Man',
         ceja='Marvel', h1='Tus héroes, en tu muñeca', lema='Pulsera Avengers con 5 charms',
         bases=[AV], charms=['mjolnir-martillo-de-thor', 'capitan-america', 'wolverine', 'deadpool', 'iron-man'],
         h2='Las joyas de la colección', mas='Más de Marvel', orden='Marvel'),
    dict(clave='kit-cuotas', franja='4 piezas · la pulsera va gratis', foto='kit-cuotas', pulseras_gratis=True,
         alt='Pulsera Avengers con Capitán América, Iron Man y Hulk',
         ceja='Marvel', h1='Tu kit Avengers', lema='Pulsera Avengers con 3 charms',
         bases=[AV], charms=['capitan-america', 'iron-man', 'hulk'],
         h2='Las joyas de la colección', mas='Más de Marvel', orden='Marvel'),
    # La letra y el signo los pone ella: el botón baja al carrusel, que abre en
    # «Iniciales» y «Zodiaco», en vez de agregar la N y Leo de la foto.
    dict(clave='inicial-signo', franja='Tu inicial y tu signo · Lleva 4, paga 3', foto='inicial-signo',
         alt='Pulsera Corona Pavé con una letra, un signo y una esfera azul',
         ceja='Para ti', h1='Tu inicial y tu signo', lema='Pulsera Corona Pavé con tu letra, tu signo y una esfera azul',
         bases=['pulsera-corona-pave'], charms=['letra-n', 'leo', 'esfera-azul-con-cristales'],
         elegir='Elegir mi inicial y mi signo', h2='Las joyas del anuncio',
         mas='Elige tu inicial y tu signo', mas_s='Toca «Iniciales» o «Zodiaco» y agrega los tuyos.', orden='Iniciales,Zodiaco'),
    dict(clave='oferta', franja='Regala una historia · Lleva 4, paga 3', foto='oferta',
         alt='Pulsera Corona Pavé con cinco charms',
         ceja='Para regalar', h1='El regalo perfecto', lema='Pulsera Corona Pavé con 5 charms',
         bases=['pulsera-corona-pave'], charms=['atrapasuenos-azul', 'capitan-america', 'esfera-azul-con-cristales', 'spider-man', 'iron-man'],
         h2='Las joyas del anuncio', mas='Más colecciones', mas_s='Toca una colección y desliza.', orden='Marvel,Símbolos,Muranos'),
    dict(clave='dos-pulseras', franja='Con 4 charms, las 2 pulseras van gratis', foto='dos-pulseras', pulseras_gratis=True,
         alt='Dos pulseras Avengers con Spider-Man, Capitán América, Iron Man y Mjolnir',
         ceja='Marvel', h1='Una para ti, otra para regalar', lema='2 pulseras Avengers con 4 charms',
         bases=[AV, AV], charms=['spider-man', 'capitan-america', 'iron-man', 'mjolnir-martillo-de-thor'],
         h2='Las joyas del anuncio', mas='Más de Marvel', orden='Marvel'),
    dict(clave='dos-pulseras-hulk', franja='Con 4 charms, las 2 pulseras van gratis', foto='dos-pulseras-hulk', pulseras_gratis=True,
         alt='Dos pulseras Avengers con Spider-Man, Capitán América, Iron Man y Hulk',
         ceja='Marvel', h1='Una para ti, otra para regalar', lema='2 pulseras Avengers con 4 charms',
         bases=[AV, AV], charms=['spider-man', 'capitan-america', 'iron-man', 'hulk'],
         h2='Las joyas del anuncio', mas='Más de Marvel', orden='Marvel'),
    # Carrusel «Arma tu equipo», tarjetas 1 y 10 (las que abren la colección).
    dict(clave='equipo', franja='Arma tu equipo · Lleva 4, paga 3', foto=None, alt='',
         ceja='Marvel', h1='Arma tu equipo', lema='Pulsera Avengers con 4 charms',
         bases=[AV], charms=['iron-man', 'doctor-doom', 'loki', 'miles-morales'],
         h2='Las joyas del anuncio', mas='Más de Marvel', orden='Marvel'),
]

# Anuncios de UNA joya: (clave, id del producto, franja, las demás joyas del anuncio).
CARRUSEL = ['capitan-america', 'deadpool', 'doctor-doom', 'iron-man', 'loki', 'miles-morales', 'spider-man']
JOYAS_CARRUSEL = ['iron-man', 'doctor-doom', 'loki', 'miles-morales', 'capitan-america', 'deadpool', 'spider-man', AV]
FRANJA_CARRUSEL = 'Arma tu equipo · Lleva 4, paga 3'
UNA_JOYA = [('pieza-' + pid, pid, FRANJA_CARRUSEL, JOYAS_CARRUSEL) for pid in CARRUSEL]
UNA_JOYA += [('pulsera', AV, FRANJA_CARRUSEL, JOYAS_CARRUSEL)]


def archivo(clave):
    return 'anuncio-%s.html' % clave


# Anuncios con forma de PORTADA: las páginas las escribe gen_anuncio_portada.py
# (fotos y tarjetas de la portada, carrusel y bloques de producto). Aquí solo
# va la clave, para que la ruta mande a ellas.
PORTADA = ['avengers-marmol']


def claves():
    """Las claves que tienen página: la ruta (gen_llegada.py) solo manda a estas."""
    return [c['clave'] for c in COLECCIONES] + [u[0] for u in UNA_JOYA] + PORTADA


# ───────────── Piezas comunes ─────────────
VIT_HUECOS = ('<div class="vit-tabs" role="tablist" aria-label="Elige una colección"></div>'
              '<div class="vit-rail" role="list"></div>')

# Solo lo que no trae tienda.css. Va en la página y no en tienda.css para no
# cargarle a toda la tienda (tienda.css frena el primer pintado) unas reglas
# que solo usan estas páginas.
ESTILO = '''<meta name="robots" content="noindex,follow">
<style>
/* Página de anuncio (herramientas/gen_anuncios.py). */
.an-t{margin:0;font-family:'Cormorant Garamond',serif;font-size:24px;line-height:1.15;color:var(--ink)}
.an-s{margin:2px 0 0;font-size:13.5px;color:#6d6070}
.an-vit .vit-tabs{display:none}
.an-vit .vit-it::before{content:'▶ video';position:absolute;top:6px;left:6px;padding:2px 7px;border-radius:10px;
  background:var(--ink);color:#fff;font-size:10px;letter-spacing:.3px;pointer-events:none}
.an-vit .vit-it--agot::before{display:none}
.an-fichas .vit-rail{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow:visible}
.an-fichas .vit-it{flex:none;width:auto;padding-top:14px}
.an-fichas .vit-it img,.an-fichas .vit-nof{width:132px;height:132px}
.an-sec{padding-top:26px;padding-bottom:6px;display:grid;gap:10px}
.an-sec h2{margin:0;font-size:26px;line-height:1.15}
.an-nota{margin:2px 0 0;font-size:13.5px;color:#4a3d4e;text-align:center}
.an-nota b{color:#1c7a4a}
.an-talla{margin:14px 0 6px;font-size:13.5px;color:#4a3d4e}
.kp-txt .kit-tallas{justify-content:center;margin:0 0 14px}
.kp-txt .pp-cuotas{margin-top:6px}
.kp-txt .an-talla+.kp-cta,.kp-txt .pp-cuotas+.kp-cta{margin-top:14px}
.an-hero{aspect-ratio:5/4}
.an-info{padding-bottom:10px}
/* Lo que está lejos de la pantalla no se dibuja hasta que se acerca. */
.sec,.social,.story,.pe,.trust-sec,.an-mas,.an-info,.foot{content-visibility:auto;contain-intrinsic-size:auto 900px}
</style>
'''

# Clarity sabe que es una página de anuncio y de cuál (antes lo decía la ruta,
# pero la etiqueta se pierde al cambiar de página).
ETIQUETA = ('<script>(function(){var w=window;w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};'
            'w.clarity("set","llegada","anuncio");w.clarity("set","llegada_anuncio","%s")})()</script>')

ADDI_YA = ('<script>/(^|\\.)zephoracharms\\.com$|\\.netlify\\.app$/.test(location.hostname)&&document.head.appendChild('
           'Object.assign(document.createElement("script"),{src:"https://s3.amazonaws.com/widgets.addi.com/bundle.min.js",defer:true}))</script>')
# El mismo, pero cuando el widget se acerca a la pantalla (600 px antes).
ADDI_CERCA = '''<script>/* Addi: su widget trae ~2 MB; se carga cuando se acerca a la pantalla. */
(function(){if(!/(^|\\.)zephoracharms\\.com$|\\.netlify\\.app$/.test(location.hostname))return;
var w=document.querySelector("addi-widget"),ya=0;if(!w)return;
function c(){if(ya)return;ya=1;document.head.appendChild(Object.assign(document.createElement("script"),{src:"https://s3.amazonaws.com/widgets.addi.com/bundle.min.js",defer:true}))}
if(!("IntersectionObserver" in window)){c();return}
var o=new IntersectionObserver(function(e){for(var i=0;i<e.length;i++)if(e[i].isIntersecting){o.disconnect();c();return}},{rootMargin:"600px 0px"});
o.observe(w.parentNode||w)})()</script>'''

# «Agregar las N» de un anuncio con dos pulseras: suma a la bolsa lo que falte
# del anuncio (zcTienda.llevar) y la abre; ahí se elige la talla de cada una.
LLEVAR = '''<script>
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-an-llevar]'); if(!b||!window.zcTienda) return;
  var k=JSON.parse(b.dataset.anLlevar), c=zcTienda.carrito(), n={}, bases=[], charms=[], ag=zcTienda.agotado||function(){return false};
  c.bases.forEach(function(x){ n[x.id]=(n[x.id]||0)+1; });
  k.bases.forEach(function(id){ if(ag(id)) return; if(n[id]>0) n[id]--; else bases.push({id:id,talla:null}); });
  k.charms.forEach(function(id){ if(!ag(id)&&c.charms.indexOf(id)<0) charms.push(id); });
  zcTienda.llevar({bases:bases,charms:charms},{nombre:'Anuncio · '+b.dataset.anNombre,soloSumar:true,origen:'anuncio'});
});
</script>
'''

MARCAS_RUTA = ('<!-- ruta-llegada: la escribe herramientas/gen_llegada.py -->', '<!-- /ruta-llegada -->')
VIEWPORT = '<meta name="viewport" content="width=device-width,initial-scale=1">'


class Falta(SystemExit):
    pass


def una(s, viejo, nuevo, donde=''):
    if viejo not in s:
        raise Falta('gen_anuncios: no encuentro %r %s' % (viejo[:70], donde))
    return s.replace(viejo, nuevo, 1)


def sub1(patron, nuevo, s, donde=''):
    s2, n = re.subn(patron, lambda m: nuevo, s, count=1, flags=re.S)
    if n != 1:
        raise Falta('gen_anuncios: no encuentro /%s/ %s' % (patron[:70], donde))
    return s2


def trozo(s, ini, fin):
    if ini not in s:
        raise Falta('gen_anuncios: no encuentro %r' % ini[:70])
    i = s.index(ini)
    return s[i:s.index(fin, i) + len(fin)]


def cop(n):
    return '$' + f'{n:,}'.replace(',', '.')


def nbsp(t):
    return t.replace('−10 %', '−10&nbsp;%')


def cabeza(s, clave, precarga=None, titulo=None, descripcion=None):
    """El <head> de una página de anuncio."""
    # En lugar de la ruta (aquí ya llegó), la etiqueta de Clarity.
    etiqueta = ETIQUETA % clave
    if MARCAS_RUTA[0] in s:
        i = s.index(MARCAS_RUTA[0]); j = s.index(MARCAS_RUTA[1]) + len(MARCAS_RUTA[1])
        s = s[:i] + etiqueta + s[j:]
    else:
        s = una(s, VIEWPORT, VIEWPORT + '\n' + etiqueta, clave)
    # No es una página para el buscador: la que cuenta es la de la joya o el kit.
    s = re.sub(r'<link rel="canonical"[^>]*>\r?\n', '', s, count=1)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>\r?\n?', '', s, flags=re.S)
    if titulo:
        t = html_.escape(titulo, quote=True)
        s = sub1(r'<title>.*?</title>', '<title>' + t + '</title>', s, clave)
        s = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*', lambda m: m.group(1) + t, s)
    if descripcion:
        d = html_.escape(descripcion, quote=True)
        s = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*',
                   lambda m: m.group(1) + d, s)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + 'https://zephoracharms.com/' + archivo(clave), s)
    extra = ESTILO
    if precarga:
        extra = '<link rel="preload" as="image" href="%s" fetchpriority="high">\n' % precarga + extra
    return una(s, '<link rel="stylesheet" href="tienda.css">', '<link rel="stylesheet" href="tienda.css">\n' + extra, clave)


def franja(s, texto):
    # Solo si la página trae la franja de la oferta: sin promoción, no se
    # anuncia un descuento que ya no existe.
    return re.sub(r'(<a class="ann-slide ann-slide--oferta"[^>]*>)<b>.*?</b>', lambda m: m.group(1) + '<b>' + nbsp(texto) + '</b>',
                  s, count=1, flags=re.S)


# ───────────── Anuncio de UNA joya ─────────────
def una_joya(leer, clave, pid, texto_franja, joyas):
    a = leer('producto-%s.html' % pid)
    m = re.search(r'<div class="pc-img"><img src="([^"]+)"[^>]*fetchpriority="high"', a)
    a = cabeza(a, clave, precarga=m.group(1) if m else None)
    a = franja(a, texto_franja)
    otras = [j for j in joyas if j != pid]
    bloque = (
        '<div class="pq-mas an-joyas">\n'
        '        <p class="an-t">Las joyas del anuncio</p>\n'
        '        <p class="an-s">Toca una foto para verla de cerca y en video.</p>\n'
        '        <div class="vit an-vit" data-vit="' + ','.join(otras) + '" data-vit-t="Del anuncio" data-vit-solo="1" data-vit-sin="' + pid + '">'
        + VIT_HUECOS + '</div>\n'
        '      </div>\n      ')
    m = re.search(r'<div class="pq-mas[^"]*"( id="pq-mas")?>', a)
    if not m:
        raise Falta('gen_anuncios: producto-%s.html no tiene el carrusel (pq-mas)' % pid)
    a = a[:m.start()] + bloque + a[m.start():]
    a = sub1(r'<p class="pq-mas-t">.*?</p>',
             '<p class="an-t">Toda la colección Marvel</p>\n        <p class="an-s">Y las demás colecciones. Con 4 piezas, la de menor valor es <b>GRATIS</b>.</p>',
             a, pid)
    # El carrusel de siempre, pero empezando por Marvel (el anuncio es de Marvel).
    a = _carrusel_marvel(a, pid)
    a = una(a, ADDI_YA, ADDI_CERCA, pid)
    return a


def _carrusel_marvel(a, pid):
    i = a.index('<p class="an-t">Toda la colección Marvel</p>')
    cola, n = re.subn(r'<div class="vit" data-vit="[^"]*"(?: data-vit-t="[^"]*")?(?: data-vit-sin="[^"]*")?',
                      '<div class="vit" data-vit="" data-vit-orden="Marvel" data-vit-sin="' + pid + '"', a[i:], count=1)
    if n != 1:
        raise Falta('gen_anuncios: producto-%s.html no tiene la vitrina del carrusel' % pid)
    return a[:i] + cola


# ───────────── Anuncio de una COLECCIÓN ─────────────
def precios():
    """Los totales de cada colección, de calcular(): no se escribe ninguno a mano."""
    combos = {c['clave']: [c['bases'], c['charms']] for c in COLECCIONES}
    guion = '''
const {calcular} = require('./netlify/functions/_precios.js');
const C = %s, R = {};
for (const k in C) {
  const r = calcular({bases: C[k][0].map(id => ({id, talla: null})), charms: C[k][1], pago: 'anticipado'});
  R[k] = {total: r.total, lista: r.brutoCharms + r.brutoBrazalete, gratis: r.gratis, envio: r.envio};
}
console.log(JSON.stringify(R));
''' % json.dumps(combos)
    r = subprocess.run(['node', '-e', guion], cwd=RAIZ, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    if r.returncode != 0:
        raise SystemExit('calcular() falló:\n' + r.stderr)
    return json.loads(r.stdout)


def coleccion(leer, c, p, comunes):
    bases, charms = c['bases'], c['charms']
    n = len(bases) + len(charms)
    total, lista = p['total'], p['lista']
    if p['envio'] != 0 or not (0 < total < lista):
        raise Falta('gen_anuncios: la cuenta de «%s» no es la esperada: %r' % (c['clave'], p))
    if c.get('pulseras_gratis') and sorted(p['gratis']) != sorted(bases):
        raise Falta('gen_anuncios: «%s» dice que las pulseras van gratis y calcular() regala %r' % (c['clave'], p['gratis']))
    src = 'assets/llegada/%s.webp?v=20261206' % c['foto'] if c.get('foto') else None
    b = cabeza(leer(PLANTILLA_KIT), c['clave'], precarga=src, titulo=c['h1'] + ' · Zephora Charms',
               descripcion='%s: %s. Charms en Plata Esterlina 925 con sello grabado y brazalete con baño de plata. Envío gratis desde 2 piezas.' % (c['h1'], c['lema']))
    b = franja(b, c['franja'])
    if src:
        foto = ('<div class="kp-foto"><img class="kp-img an-hero" src="' + src + '" alt="' + html_.escape(c['alt'], quote=True)
                + '" width="1080" height="864" fetchpriority="high"></div>')
    else:
        foto = ('<div class="kp-foto"><span class="kp-img kp-img--piezas">'
                + ''.join('<img src="assets/%s.webp" alt="" width="120" height="120" decoding="async">' % x for x in dict.fromkeys(bases + charms))
                + '</span></div>')
    b = una(b, trozo(b, '<div class="kp-foto">', '</span></div>'), foto, c['clave'])
    b = sub1(r'(?<=<div class="kp-txt">)(\s*)<span class="eyebrow">.*?</span>', '\n    <span class="eyebrow">' + c['ceja'] + '</span>', b, c['clave'])
    b = sub1(r'<h1>.*?</h1>', '<h1>' + c['h1'] + '</h1>', b, c['clave'])
    b = sub1(r'<p class="kp-lema">.*?</p>', '<p class="kp-lema">' + c['lema'] + '</p>', b, c['clave'])
    b = sub1(r'<p class="kp-precio">.*?</p>',
             '<p class="kp-precio">Las %d piezas: <b>%s</b> <s>%s</s></p>' % (n, cop(total), cop(lista)), b, c['clave'])
    gratis = len(p['gratis'])
    extra = '\n    ' + re.sub(r'<b>\$[\d.]+</b>', '<b>' + cop(math.ceil(total / 3)) + '</b>', comunes['cuotas'], count=1)
    if len(bases) == 1:
        extra += ('\n    <p class="an-talla">Talla de tu brazalete · tu muñeca + 2 cm. <a href="#talla">¿Cuál es la mía?</a></p>'
                  '\n    <div class="kit-tallas tallas-row" data-para="' + bases[0] + '"></div>')
    else:
        extra += '\n    <p class="an-talla">La talla de cada pulsera la eliges en tu carrito. <a href="#talla">¿Cuál es la mía?</a></p>'
    b = sub1(r'<p class="kp-gratis">.*?</p>',
             '<p class="kp-gratis">%d piezas: %s GRATIS · ahorras %s</p>' % (n, '%d te salen' % gratis if gratis > 1 else 'una te sale', cop(lista - total))
             + extra, b, c['clave'])
    if c.get('elegir'):
        cta = '<a class="btn kp-cta" href="#mas">' + c['elegir'] + '</a>'
    elif len(bases) == 1:
        cta = ('<button type="button" class="btn kp-cta" data-kit-piezas="' + ','.join(bases + charms)
               + '" data-kit-ir="top">Agregar las %d al carrito</button>' % n)
    else:
        cta = ('<button type="button" class="btn kp-cta" data-an-nombre="' + c['clave'] + '" data-an-llevar=\''
               + json.dumps({'bases': bases, 'charms': charms}) + '\'>Agregar las %d al carrito</button>' % n)
    b = una(b, trozo(b, '<button type="button" class="btn kp-cta"', '</button>'), cta, c['clave'])
    b = sub1(r'[ \t]*<a class="kp-ver"[^>]*>.*?</a>\r?\n', '', b, c['clave'])
    fichas = list(dict.fromkeys(charms + bases))
    secciones = (
        '<section class="wrap an-sec" id="joyas">\n'
        '  <h2>' + c['h2'] + '</h2>\n'
        '  <p class="an-s">Toca una foto para verla de cerca y en video. Agrega las que quieras.</p>\n'
        '  <div class="vit an-vit an-fichas" data-vit="' + ','.join(fichas) + '" data-vit-t="Del anuncio" data-vit-solo="1">'
        + VIT_HUECOS + '</div>\n'
        '  <p class="an-nota">Con 4 piezas, la de menor valor te sale <b>GRATIS</b>; con 6, las 2 de menor valor. Envío gratis desde 2 piezas.</p>\n'
        '</section>\n\n'
        '<section class="wrap an-sec an-mas" id="mas">\n'
        '  <h2>' + c['mas'] + '</h2>\n'
        '  <p class="an-s">' + c.get('mas_s', 'Y las demás colecciones: toca una y desliza.') + '</p>\n'
        '  <div class="vit" data-vit="" data-vit-orden="' + c['orden'] + '">' + VIT_HUECOS + '</div>\n'
        '</section>\n\n'
        '<section class="wrap an-sec an-info">\n'
        '      ' + re.sub(r'price="\d+"', 'price="%d"' % total, comunes['pagos'], count=1) + '\n'
        '      ' + comunes['bens'] + '\n'
        '      ' + comunes['acc'] + '\n'
        '</section>\n\n')
    i = b.index('<section class="kits-esc wrap">'); j = b.index('<section class="talla-sec" id="talla">')
    b = b[:i] + secciones + b[j:]
    cola = ADDI_CERCA + ('\n' + LLEVAR if len(bases) > 1 else '')
    return una(b, '<script src="tienda.js" defer></script>', '<script src="tienda.js" defer></script>\n' + cola, c['clave'])


def comunes_de(P):
    """Pagos, beneficios, cuotas y acordeones: los de la página de producto."""
    P = P.replace('\r\n', '\n')
    return dict(
        pagos=trozo(P, '<div class="pp-pago">', '</addi-widget></div>') + '\n        </div>',
        bens=trozo(P, '<ul class="pp-bens">', '</ul>'),
        acc=''.join(trozo(P, '<details class="pp-acc"><summary>' + t + '</summary>', '</details>') + '\n      '
                    for t in ('Envíos', 'Contraentrega', 'Consejos y cuidados')).rstrip(),
        cuotas=trozo(P, '<p class="pp-cuotas">', '</p>') + trozo(P, '<p class="pp-cuotas pp-siste">', '</p>'),
    )


def paginas(leer=None):
    """{archivo: html} de todas las páginas de anuncio."""
    if leer is None:
        leer = lambda n: (RAIZ / n).read_bytes().decode('utf-8')
    limpio = lambda n: leer(n).replace('\r\n', '\n')
    P = precios()
    comunes = comunes_de(limpio(PLANTILLA_PAGOS))
    salida = {}
    for c in COLECCIONES:
        salida[archivo(c['clave'])] = coleccion(limpio, c, P[c['clave']], comunes)
    for clave, pid, texto, joyas in UNA_JOYA:
        salida[archivo(clave)] = una_joya(limpio, clave, pid, texto, joyas)
    return salida


def main(escribir=None, leer=None):
    if escribir is None:
        escribir = '--escribir' in sys.argv
    cambios = []
    for nombre, nuevo in paginas(leer).items():
        nuevo = nuevo.replace('\r\n', '\n').replace('\n', '\r\n')   # como el resto de las páginas
        ruta_f = RAIZ / nombre
        viejo = ruta_f.read_bytes().decode('utf-8') if ruta_f.exists() else None
        if nuevo != viejo:
            cambios.append(nombre)
            if escribir:
                ruta_f.write_bytes(nuevo.encode('utf-8'))
    for n in cambios:
        print('  %s  %s' % ('escrito' if escribir else 'cambiaría', n))
    if not cambios:
        print('  gen_anuncios: todo al día')
    return cambios


if __name__ == '__main__':
    main()
