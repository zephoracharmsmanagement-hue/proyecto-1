(function(){
const WA='573018990672';
/* Envío (propietario, 2026-11-25). Dos zonas:
   · Nacional: con 1 pieza se cobra ENVIO según el pago —la contraentrega
     cuesta más porque la transportadora cobra el recaudo y la protección—; con
     ENVIO_GRATIS_DESDE piezas o más es gratis en las dos modalidades. Cuenta
     piezas —brazalete, charm o anillo, cada unidad—, no pesos.
   · Destinos especiales: los departamentos apartados, donde la guía vale
     mucho más (cotizado el 2026-11-25). Ahí el envío vale ENVIO_ESPECIAL.precio
     siempre, sin gratis por piezas, y no hay contraentrega.
   El carrito no sabe a dónde va el pedido: muestra la zona nacional. El
   destino se elige en checkout.html, y quien cobra es _precios.js. */
const ENVIO={anticipado:15000, contraentrega:25000};
const ENVIO_GRATIS_DESDE=2;
const ENVIO_ESPECIAL={precio:38000, departamentos:["Amazonas","Guainía","San Andrés y Providencia","Vaupés","Vichada"]};
let pago='anticipado';
const DATA={"charms": [{"id": "mickey-mouse", "n": "Mickey Mouse", "p": 95000}, {"id": "minnie-mouse", "n": "Minnie Mouse", "p": 95000}, {"id": "dalmata", "n": "Dálmata", "p": 95000}, {"id": "ariel", "n": "Ariel", "p": 95000}, {"id": "jasmine", "n": "Jasmine", "p": 95000}, {"id": "blancanieves", "n": "Blancanieves", "p": 95000}, {"id": "princesa-bella", "n": "Princesa Bella", "p": 95000}, {"id": "olaf-de-frozen", "n": "Olaf de Frozen", "p": 95000}, {"id": "stitch-azul", "n": "Stitch Plateado", "p": 95000}, {"id": "stitch", "n": "Stitch", "p": 95000}, {"id": "angel", "n": "Angel", "p": 95000}, {"id": "lilo-stitch", "n": "Lilo & Stitch", "p": 95000}, {"id": "gato-cheshire", "n": "Gato Cheshire", "p": 95000}, {"id": "jack-sally", "n": "Jack & Sally", "p": 95000}, {"id": "buzz-lightyear", "n": "Buzz Lightyear", "p": 95000}, {"id": "casa-de-los-globos", "n": "Casa de los Globos", "p": 95000}, {"id": "mike-wazowski", "n": "Mike Wazowski", "p": 95000}, {"id": "sulley", "n": "Sulley", "p": 95000}, {"id": "walle", "n": "WALL·E", "p": 95000}, {"id": "capitan-america", "n": "Capitán América", "p": 95000}, {"id": "escudo-capitan-america", "n": "Escudo Capitán América", "p": 95000}, {"id": "spider-man", "n": "Spider-Man", "p": 95000}, {"id": "wolverine", "n": "Wolverine", "p": 95000}, {"id": "hulk", "n": "Hulk", "p": 95000}, {"id": "guantelete-del-infinito", "n": "Guantelete del Infinito", "p": 95000}, {"id": "iron-man", "n": "Iron Man", "p": 95000}, {"id": "deadpool", "n": "Deadpool", "p": 95000}, {"id": "mjolnir-martillo-de-thor", "n": "Mjolnir – Martillo de Thor", "p": 95000}, {"id": "groot-bebe", "n": "Groot Bebé", "p": 95000}, {"id": "casco-iron-man", "n": "Casco Iron Man", "p": 95000}, {"id": "mascara-un-gran-poder", "n": "Máscara Un Gran Poder", "p": 95000}, {"id": "esfera-telarana-spider-man", "n": "Esfera Telaraña Spider-Man", "p": 95000}, {"id": "spider-man-pave", "n": "Spider-Man Pavé", "p": 95000}, {"id": "mascara-spider-man-roja", "n": "Máscara Spider-Man Roja", "p": 95000}, {"id": "corazon-de-filigrana", "n": "Corazón de Filigrana", "p": 92000}, {"id": "clip-orquideas-moradas", "n": "Clip Orquídeas Moradas", "p": 88000}, {"id": "clip-mariposas-de-colores", "n": "Clip Mariposas de Colores", "p": 88000}, {"id": "clip-forever-multicolor", "n": "Clip Forever Multicolor", "p": 88000}, {"id": "clip-infinito-con-corazon", "n": "Clip Infinito con Corazón", "p": 88000}, {"id": "cadena-seguridad-love-forever", "n": "Cadena Seguridad Love Forever", "p": 88000}, {"id": "cadena-seguridad-hamsa-y-ojo", "n": "Cadena Seguridad Hamsa y Ojo", "p": 88000}, {"id": "cadena-seguridad-luna-y-sol", "n": "Cadena Seguridad Luna y Sol", "p": 88000}, {"id": "bola-rosa-con-flores", "n": "Murano Rosa con Flores", "p": 88000}, {"id": "osito-pave-con-corazon", "n": "Osito Pavé con Corazón", "p": 92000}, {"id": "angel-guardian", "n": "Ángel Guardián", "p": 88000}, {"id": "pulpo-azul-cristal", "n": "Pulpo Azul Cristal", "p": 92000}, {"id": "osito-graduacion", "n": "Osito Graduación", "p": 92000}, {"id": "caballo-herradura", "n": "Caballo Herradura", "p": 88000}, {"id": "manos-orando-con-cruz", "n": "Manos Orando con Cruz", "p": 88000}, {"id": "trebol-verde-giratorio", "n": "Trébol Verde Giratorio", "p": 92000}, {"id": "torre-eiffel-y-camara", "n": "Torre Eiffel y Cámara", "p": 88000}, {"id": "gatito-con-corazon-azul", "n": "Gatito con Corazón Azul", "p": 88000}, {"id": "huella-con-huesito", "n": "Huella con Huesito", "p": 88000}, {"id": "atrapasuenos-azul", "n": "Atrapasueños Azul", "p": 88000}, {"id": "tortuga-marina-cristal", "n": "Tortuga Marina Cristal", "p": 88000}, {"id": "osito-con-rosa-y-corazon", "n": "Osito con Rosa y Corazón", "p": 88000}, {"id": "atrapasuenos-corazon-multicolor", "n": "Atrapasueños Corazón Multicolor", "p": 88000}, {"id": "mariposas-tricolor-colgantes", "n": "Mariposas Tricolor Colgantes", "p": 88000}, {"id": "avion-globo-y-pasaporte", "n": "Avión, Globo y Pasaporte", "p": 88000}, {"id": "sol-y-luna-con-cristales", "n": "Sol y Luna con Cristales", "p": 88000}, {"id": "bola-roja-remolino", "n": "Murano Fucsia Remolino", "p": 88000}, {"id": "libelula-morada", "n": "Libélula Morada", "p": 88000}, {"id": "virgen-maria", "n": "Virgen María", "p": 92000}, {"id": "bola-azul-con-flor-rosa", "n": "Murano Azul con Flor Rosa", "p": 88000}, {"id": "elefantito-rosa", "n": "Elefantito Rosa", "p": 92000}, {"id": "conejita-con-corazon-rosa", "n": "Conejita con Corazón Rosa", "p": 88000}, {"id": "flor-azul-con-cristales", "n": "Flor Azul con Cristales", "p": 88000}, {"id": "camaleon-verde", "n": "Camaleón Verde", "p": 88000}, {"id": "esfera-azul-con-cristales", "n": "Esfera Azul con Cristales", "p": 88000}, {"id": "luciernaga-you-are-my-light", "n": "Luciérnaga Evangeline", "p": 88000}, {"id": "corazon-arbol-de-la-vida", "n": "Corazón Árbol de la Vida", "p": 92000}, {"id": "charm-psicologia", "n": "Charm Psicología", "p": 88000}, {"id": "charm-odontologia", "n": "Charm Odontología", "p": 88000}, {"id": "charm-fisioterapia", "n": "Charm Fisioterapia", "p": 88000}, {"id": "charm-medicina", "n": "Charm Medicina", "p": 88000}, {"id": "carrusel-rosado", "n": "Carrusel Rosado", "p": 92000}, {"id": "aries", "n": "Aries", "p": 88000}, {"id": "tauro", "n": "Tauro", "p": 88000}, {"id": "geminis", "n": "Géminis", "p": 88000}, {"id": "cancer", "n": "Cáncer", "p": 88000}, {"id": "leo", "n": "Leo", "p": 88000}, {"id": "virgo", "n": "Virgo", "p": 88000}, {"id": "libra", "n": "Libra", "p": 88000}, {"id": "escorpio", "n": "Escorpio", "p": 88000}, {"id": "sagitario", "n": "Sagitario", "p": 88000}, {"id": "capricornio", "n": "Capricornio", "p": 88000}, {"id": "acuario", "n": "Acuario", "p": 88000}, {"id": "piscis", "n": "Piscis", "p": 88000}, {"id": "cenicienta", "n": "Cenicienta", "p": 95000}, {"id": "corazon-mama-e-hija", "n": "Corazón Mamá e Hija", "p": 88000}, {"id": "letra-a", "n": "Letra A", "p": 88000}, {"id": "letra-b", "n": "Letra B", "p": 88000}, {"id": "letra-c", "n": "Letra C", "p": 88000}, {"id": "letra-d", "n": "Letra D", "p": 88000}, {"id": "letra-e", "n": "Letra E", "p": 88000}, {"id": "letra-f", "n": "Letra F", "p": 88000}, {"id": "letra-g", "n": "Letra G", "p": 88000}, {"id": "letra-h", "n": "Letra H", "p": 88000}, {"id": "letra-i", "n": "Letra I", "p": 88000}, {"id": "letra-j", "n": "Letra J", "p": 88000}, {"id": "letra-k", "n": "Letra K", "p": 88000}, {"id": "letra-l", "n": "Letra L", "p": 88000}, {"id": "letra-m", "n": "Letra M", "p": 88000}, {"id": "letra-n", "n": "Letra N", "p": 88000}, {"id": "letra-ñ", "n": "Letra Ñ", "p": 88000}, {"id": "letra-o", "n": "Letra O", "p": 88000}, {"id": "letra-p", "n": "Letra P", "p": 88000}, {"id": "letra-q", "n": "Letra Q", "p": 88000}, {"id": "letra-r", "n": "Letra R", "p": 88000}, {"id": "letra-s", "n": "Letra S", "p": 88000}, {"id": "letra-t", "n": "Letra T", "p": 88000}, {"id": "letra-u", "n": "Letra U", "p": 88000}, {"id": "letra-v", "n": "Letra V", "p": 88000}, {"id": "letra-w", "n": "Letra W", "p": 88000}, {"id": "letra-x", "n": "Letra X", "p": 88000}, {"id": "letra-y", "n": "Letra Y", "p": 88000}, {"id": "letra-z", "n": "Letra Z", "p": 88000}, {"id": "black-panther", "n": "Black Panther", "p": 95000}, {"id": "doctor-doom", "n": "Doctor Doom", "p": 95000}, {"id": "loki", "n": "Loki", "p": 95000}, {"id": "casco-loki", "n": "Casco Loki", "p": 95000}, {"id": "viuda-negra", "n": "Viuda Negra", "p": 95000}, {"id": "miles-morales", "n": "Miles Morales", "p": 95000}, {"id": "arana", "n": "Araña", "p": 95000}, {"id": "virgen-de-fatima", "n": "Virgen de Fátima", "p": 92000}, {"id": "virgen-aparecida", "n": "Virgen Aparecida", "p": 92000}, {"id": "simbolo-de-la-medicina", "n": "Símbolo de la Medicina", "p": 92000}, {"id": "maquina-de-coser", "n": "Máquina de Coser", "p": 92000}, {"id": "graduacion-diploma-y-flores", "n": "Graduación con Diploma y Flores", "p": 92000}, {"id": "brindis-cheers", "n": "Brindis Cheers", "p": 92000}, {"id": "mano-rock-y-guitarra", "n": "Mano Rock y Guitarra", "p": 92000}, {"id": "anillo-corazon-elevado-blanco-t5", "n": "Anillo Corazón Elevado Blanco · Talla 5", "p": 125000}, {"id": "anillo-corazon-elevado-blanco-t6", "n": "Anillo Corazón Elevado Blanco · Talla 6", "p": 125000}, {"id": "anillo-corazon-elevado-blanco-t7", "n": "Anillo Corazón Elevado Blanco · Talla 7", "p": 125000}, {"id": "anillo-corazon-elevado-blanco-t8", "n": "Anillo Corazón Elevado Blanco · Talla 8", "p": 125000}, {"id": "anillo-corazon-elevado-rojo-t5", "n": "Anillo Corazón Elevado Rojo · Talla 5", "p": 125000}, {"id": "anillo-corazon-elevado-rojo-t6", "n": "Anillo Corazón Elevado Rojo · Talla 6", "p": 125000}, {"id": "anillo-corazon-elevado-rojo-t7", "n": "Anillo Corazón Elevado Rojo · Talla 7", "p": 125000}, {"id": "anillo-corazon-elevado-rojo-t8", "n": "Anillo Corazón Elevado Rojo · Talla 8", "p": 125000}, {"id": "anillo-doble-corazon-t5", "n": "Anillo Doble Corazón · Talla 5", "p": 125000}, {"id": "anillo-doble-corazon-t6", "n": "Anillo Doble Corazón · Talla 6", "p": 125000}, {"id": "anillo-doble-corazon-t7", "n": "Anillo Doble Corazón · Talla 7", "p": 125000}, {"id": "anillo-doble-corazon-t8", "n": "Anillo Doble Corazón · Talla 8", "p": 125000}, {"id": "corazon-liso-plateado", "n": "Corazón Liso Plateado", "p": 92000}, {"id": "corazon-liso-rojo", "n": "Corazón Liso Rojo", "p": 92000}, {"id": "estetoscopio-con-corazon", "n": "Estetoscopio con Corazón", "p": 92000}, {"id": "paleta-de-pintor", "n": "Paleta de Pintor", "p": 92000}, {"id": "corazon-mom-rosa", "n": "Corazón Mom Rosa", "p": 92000}, {"id": "pesa-rosa-con-corazon", "n": "Pesa Rosa con Corazón", "p": 92000}, {"id": "avion-globo-y-maleta", "n": "Avión, Globo y Maleta", "p": 92000}, {"id": "virgen-de-guadalupe", "n": "Virgen de Guadalupe", "p": 92000}, {"id": "mundo-azul", "n": "Mundo Azul", "p": 88000}, {"id": "maleta-i-love-travel", "n": "Maleta I Love Travel", "p": 88000}, {"id": "cristo-redentor", "n": "Cristo Redentor", "p": 88000}], "pulseras": [{"id": "pulsera-corona-con-cristales", "n": "Pulsera Corona con Cristales", "p": 94000}, {"id": "pulsera-avengers", "n": "Pulsera Avengers", "p": 94000}, {"id": "pulsera-spider-man", "n": "Pulsera Spider-Man", "p": 94000}, {"id": "pulsera-corazon-con-diamante", "n": "Pulsera Corazón con Diamante", "p": 94000}, {"id": "pulsera-corazon-liso", "n": "Pulsera Corazón Liso", "p": 94000}, {"id": "pulsera-clasica-cierre-barril", "n": "Pulsera Clásica Cierre Barril", "p": 94000}, {"id": "pulsera-corazon-pave", "n": "Pulsera Corazón Pavé", "p": 94000}, {"id": "pulsera-corazon-pave-pequeno", "n": "Pulsera Corazón Pavé Pequeño", "p": 94000}, {"id": "pulsera-sol-con-cadena-seguridad", "n": "Pulsera Sol con Cadena Seguridad", "p": 94000}, {"id": "pulsera-corona-pave", "n": "Pulsera Corona Pavé", "p": 94000}, {"id": "pulsera-mano-de-hamsa", "n": "Pulsera Mano de Hamsa", "p": 94000}, {"id": "pulsera-corazon-rosado-con-cadena", "n": "Pulsera Corazón Rosado con Cadena", "p": 94000}, {"id": "pulsera-corazon-luminoso", "n": "Pulsera Corazón Luminoso", "p": 94000}, {"id": "pulsera-copo-de-nieve", "n": "Pulsera Copo de Nieve", "p": 94000}, {"id": "pulsera-mickey-mouse-pave", "n": "Pulsera Mickey Mouse Pavé", "p": 94000}, {"id": "pulsera-candado-rosa-con-cadena", "n": "Pulsera Candado Rosa con Cadena", "p": 94000}, {"id": "pulsera-trebol-verde", "n": "Pulsera Trébol Verde", "p": 94000}, {"id": "pulsera-mono-rosa-con-cadena", "n": "Pulsera Moño Rosa con Cadena", "p": 94000}, {"id": "pulsera-rosa-clasica", "n": "Pulsera Rosa Clásica", "p": 94000}, {"id": "pulsera-corazon-abierto", "n": "Pulsera Corazón Abierto", "p": 94000}, {"id": "pulsera-corazon-infinito", "n": "Pulsera Corazón Infinito", "p": 94000}, {"id": "pulsera-corazon-arbol-de-la-vida", "n": "Pulsera Corazón Árbol de la Vida", "p": 94000}, {"id": "pulsera-barril-pandora", "n": "Pulsera Barril Pandora", "p": 94000}, {"id": "pulsera-corazon-pandora", "n": "Pulsera Corazón Pandora", "p": 94000}]};
/* OFERTA — el único sitio donde vive el descuento de temporada y su fecha de
   cierre (Black Friday 2026, pedido del propietario del 2026-11-20; desde el
   2026-12-01, Navidad: −10 % hasta el 31-dic; desde el 2026-12-29 solo en
   charms: los brazaletes quedan a $94.000 fijo, sin tachado, por pedido del
   propietario).

   DATA trae el PRECIO DE LISTA de cada pieza. Mientras la oferta está vigente
   se cobra lista − % (charms, anillos, cadenas y clips por un lado; brazaletes
   por otro), y la lista se muestra tachada. `hasta` es el último día, completo,
   en hora de Colombia: al pasar, la página y el servidor vuelven solos al
   precio de lista, sin desplegar nada. Para prorrogarla se cambia la fecha;
   para quitarla, OFERTA=null. Después de tocarla: extraer_catalogo.py, que la
   copia a catalogo.json (de ahí cobra _precios.js), y los generadores.

   Tras este bloque, en toda la página `x.p` es lo que se cobra HOY y
   `x.lista` el precio de lista; `x.off` es el % (0 sin oferta). */
const OFERTA=null;
const OFERTA_FIN=OFERTA?Date.parse(OFERTA.hasta+'T23:59:59-05:00'):0;
const ofertaVigente=()=>!!OFERTA&&Date.now()<=OFERTA_FIN;
(function(){
  const v=ofertaVigente();
  const pon=(x,pct)=>{ x.lista=x.p; x.off=v?pct:0; x.p=Math.round(x.lista*(100-x.off)/100); };
  DATA.charms.forEach(x=>pon(x,OFERTA?OFERTA.charms:0));
  DATA.pulseras.forEach(x=>pon(x,OFERTA?OFERTA.brazaletes:0));
})();
/* El precio como se muestra: con oferta, la lista tachada, lo que se cobra y
   el porcentaje. Sin oferta, el número solo. Solo tachado y porcentaje: nada
   de «antes» ni «precio anterior» (decisión del 2026-11-20). */
const precioHTML=x=>x.off
  ?'<s class="pr-lista">'+cop(x.lista)+'</s> <b class="pr-hoy">'+cop(x.p)+'</b> <em class="pr-off">−'+x.off+'&nbsp;%</em>'
  :cop(x.p);
const byId=(a)=>a.reduce((o,x)=>(o[x.id]=x,o),{});
const CH=byId(DATA.charms), PU=byId(DATA.pulseras);
/* Anillos (2026-11-01): cada talla es una pieza de DATA (anillo-<modelo>-t<talla>);
   el modelo no se cobra, pero tiene tarjeta y página propias. ANI[modelo] =
   {n, p, tallas:[ids]}. */
const ANI={};
DATA.charms.forEach(c=>{ const m=c.id.match(/^(anillo-.+)-t\d+$/); if(!m) return;
  (ANI[m[1]]=ANI[m[1]]||{n:c.n.replace(/ · Talla .*$/,''),p:c.p,lista:c.lista,off:c.off,tallas:[]}).tallas.push(c.id); });
const TALLAS=['17','18','19','20','21'];
/* Medidas promedio por familia de pieza. Son dos datos distintos: lo que mide la
   pieza y lo que ocupa de cadena —de ahí sale cuántos charms caben—. */
const FAMILIAS={
  pasador:{n:'Pasador · charm fijo',mide:'0,8 – 1,2 cm',ocupa:'8 – 10 mm',
    d:'Se ensarta en la cadena y queda en su lugar, sin colgar.'},
  colgante:{n:'Dije colgante',mide:'1,5 – 2,5 cm de largo',ocupa:'4 – 6 mm en el aro',
    d:'Cuelga de la cadena y se mueve con la muñeca. Ocupa poco a lo ancho.'},
  murano:{n:'Murano de cristal',mide:'0,9 – 1,1 cm',ocupa:'9 – 11 mm',
    d:'Cristal sobre núcleo de plata. Es la pieza más gruesa: tenlo en cuenta al elegir talla.'},
  clip:{n:'Clip separador',mide:'0,5 – 0,9 cm',ocupa:'4 – 6 mm',
    d:'Se ajusta a la cadena y sujeta los charms para que no se corran.'},
  cadena:{n:'Cadena de seguridad',mide:'',ocupa:'4 – 5 mm por aro · 10 mm en total',
    d:'Va de extremo a extremo para que los charms no se salgan si el broche se abre.'}
};
/* Capacidad según el margen (talla − muñeca). Tramos, no igualdades: una muñeca
   de 16,5 cm da márgenes fraccionarios y tiene que caer en el tramo correcto. */
const CAP=[
  {min:3,  k:'ok',   v:'Holgada',              c:'15 a 20 charms',
   d:'La llenas completa y cae suelta. Es la ideal si vas a usar sobre todo <b>muranos</b>, que son más gruesos.'},
  {min:2,  k:'best', v:'La recomendada',       c:'15 a 20 charms',
   d:'La llenas completa y te queda <b>justa y cómoda</b> en tu medida real.'},
  {min:1,  k:'warn', v:'Capacidad reducida',   c:'5 a 8 charms',
   d:'Te sirve si vas a usar pocos charms. Si la llenas más, <b>te va a apretar</b>.'},
  {min:-99,k:'bad',  v:'No recomendable',      c:'—',
   d:'Te quedará apretada aun sin charms, o no te cerrará.'}
];
const capDe = m => CAP.find(x=>m>=x.min);
const LETRAS=DATA.charms.filter(c=>/^letra-/.test(c.id)).map(c=>c.id.slice(6));

/* Inventario. Vive en assets/stock.json y no dentro de este archivo, para poder
   actualizarlo sin tocar el código. Si no carga, STOCK queda null y la página
   funciona como antes: todo agregable, sin etiquetas ni talla obligatoria. */
let STOCK=null;
/* Disponibilidad real: el conteo de stock.json menos lo vendido y lo apartado,
   leída de disponibilidad.mjs. Es la misma que valida el servidor al cobrar.
   stock.json solo es el conteo físico: no descuenta nada vendido después, así
   que la etiqueta decía «Última unidad» de piezas ya agotadas, la vitrina las
   seguía ofreciendo y el checkout las rechazaba con la clienta decidida. */
let DISP=null;
const inv = id => STOCK ? STOCK[id] : null;
/* Solo cuenta como dato real si trae números. Si Netlify Blobs falla, la
   función responde igual pero con disponible/tallas en null: tomar esa pieza
   como «real» haría caer la etiqueta al conteo viejo sin que se note. */
const real = id => { const r=DISP?DISP[id]:null;
  return r&&(typeof r.disponible==='number'||(r.tallas&&typeof r.tallas==='object'))?r:null; };
/* Cada lectura prefiere la disponibilidad real y cae al conteo solo mientras
   aquella no llega. Ojo: el conteo (stock.json) ya NO es un tope del dato
   real. Lo que llega después del conteo entra por ajustar-inventario, que no
   toca stock.json (2026-12-05: Doom, Loki o la Pulsera Spider-Man valen 0 ahí
   y hay decenas en bodega). Sirve para pintar mientras tanto; nada que quite
   o bloquee de verdad puede decidirse solo con él. */
const unidades = id => { const r=real(id); if(r&&typeof r.disponible==='number') return r.disponible;
  const s=inv(id); return s&&typeof s.stock==='number' ? s.stock : null; };
const tallasDe = id => { const r=real(id); if(r&&r.tallas) return r.tallas;
  const s=inv(id); return s&&s.tallas ? s.tallas : null; };
const tallasLibres = id => { const t=tallasDe(id); return t ? Object.keys(t).filter(k=>t[k]>0) : null; };
/* Un brazalete que no se puede pagar todavía: le falta la talla y el modelo
   se vende por tallas (el servidor lo rechaza: «falta elegir la talla»).
   Antes de que llegue el inventario se da por hecho que sí la necesita. */
const sinTalla = b => !b.talla && (!STOCK&&!DISP || !!tallasDe(b.id));
/* Piezas anunciadas que todavía no llegan (pedido del propietario,
   2026-11-15: «fichas Marvel, ponerlas como próximamente»). No se venden, como
   una agotada, pero dicen «Próximamente» y van al final de todo. Cuando lleguen
   y se carguen sus unidades, se quita el id de aquí. */
/* 2026-11-30: llegaron las seis piezas Marvel y salen a la venta; la lista queda
   vacía (el mecanismo se conserva para el próximo pedido). */
const PRONTO=new Set([]);
const pronto = id => PRONTO.has(id);
/* La palabra para lo que no se puede comprar hoy. */
const fueraTxt = id => pronto(id)?'Próximamente':'Agotado';
/* Sin inventario nada está agotado: ante la duda, no bloqueamos la venta.
   Lo que viene en camino sí: sin inventario se vendería algo que no existe. */
const agotado = id => {
  if(pronto(id)) return true;
  if(!STOCK&&!DISP) return false;
  if(ANI[id]) return ANI[id].tallas.every(agotado);
  const t=tallasLibres(id); if(t) return t.length===0;
  const u=unidades(id); return u!==null && u<=0;
};
/* Tope de unidades por charm, para no vender 5 de algo que tiene 1. */
const tope = id => { const u=unidades(id); return u===null?Infinity:u; };
const cop=n=>'$'+Math.round(n).toLocaleString('es-CO').replace(/,/g,'.');
/* «Paga 3, lleva 1 gratis · paga 4, lleva 2 gratis» (pedido del propietario,
   2026-10-04; el segundo tramo bajó de 7 a 6 piezas el 2026-10-29, porque en
   un mes ningún pedido llegó a 7 y 10 de 21 se quedaron justo en 4): brazalete
   y charms cuentan igual; con 4 piezas sale gratis la de menor valor y con 6,
   las dos de menor valor. Y ahí para: con 7 o más siguen siendo 2. Cada tramo es [piezas, gratis].
   extraer_catalogo.py copia PROMO a catalogo.json, de donde cobra
   _precios.js: este objeto es la fuente. */
const PROMO={tramos:[[4,1],[6,2]]};
/* Kit de empaque (2026-11-30, pedido del propietario): bolsa, caja y sobre; uno
   para brazalete y otro para charm, al mismo precio. No es una pieza: no cuenta
   para la promo ni para el envío. Cuando las joyas —ya con la promo— llegan a
   `desde`, cada kit baja `pct` %. A lo sumo un kit por joya. Va escrito como
   JSON a propósito: herramientas/extraer_catalogo.py lo lee tal cual y lo deja
   en catalogo.json (`reglas.kitEmpaque`), que es con lo que cobra _precios.js. */
const EMPAQUE={"precio":30000,"desde":300000,"pct":50,"items":[{"id":"empaque-brazalete","n":"Kit de empaque para brazalete"},{"id":"empaque-charm","n":"Kit de empaque para charm"}]};
const cuantasGratis=n=>PROMO.tramos.reduce((g,t)=>n>=t[0]?t[1]:g,0);
/* El tramo de la barra en el que va: de qué pieza a qué pieza (1…4, después
   5…7), si ya lo completó y si llegó al máximo de la promo. */
function tramoPromo(n){
  const T=PROMO.tramos, sig=T.find(t=>t[0]>n), hechos=T.filter(t=>t[0]<=n);
  const ult=hechos[hechos.length-1], prev=hechos[hechos.length-2];
  if(!sig) return {ini:prev?prev[0]:0, fin:ult[0], completo:true, max:true};
  if(ult&&ult[0]===n) return {ini:prev?prev[0]:0, fin:n, completo:true, max:false, sig:sig};
  return {ini:ult?ult[0]:0, fin:sig[0], completo:false, max:false, sig:sig};
}
/* Cuáles salen gratis. Mismo orden que piezasGratis() de _precios.js: por
   precio y, a igual precio, los charms (en el orden en que se eligieron) antes
   que el brazalete. El total no depende del desempate, pero la línea que se ve
   tachada tiene que ser la misma que dice el correo. */
function gratisDe(ids,bs,precioDe){
  const piezas=ids.map(id=>({id,p:precioDe(id)}));
  /* Los brazaletes (`bs`, lista de {id,talla}) van después de todos los charms
     y en el orden en que se eligieron, igual que en _precios.js: entre dos
     iguales sale gratis el primero. `b` y `talla` dicen a qué renglón toca. */
  (bs||[]).forEach(b=>piezas.push({id:b.id,p:precioDe(b.id),talla:b.talla||null,b:true}));
  return piezas.map((x,i)=>[x,i]).sort((a,b)=>a[0].p-b[0].p||a[1]-b[1])
    .slice(0,cuantasGratis(piezas.length)).map(([x])=>x);
}
const $=s=>document.querySelector(s);
/* La barra de arriba durante la oferta: el HTML ya trae el aviso con la fecha
   escrita (así no salta al cargar); aquí se le pone la cuenta regresiva, y la
   fecha se vuelve a escribir desde OFERTA para que no dependa de que alguien
   la haya cambiado a mano en index.html. Cuando vence, vuelve el aviso de
   siempre. La cuenta es contra el cierre real (fin del día en Colombia), no
   un reloj que se reinicia. */
/* …y un segundo aviso, el del envío (2026-11-25), que se turna con ese. Se
   agrega aquí y no en el HTML para que valga en todas las páginas; la cinta
   no cambia de alto porque los dos avisos ocupan la misma celda. */
(function(){
  const tr=$('.ann-track'); if(!tr||tr.querySelector('.ann-slide--envio')) return;
  const e=document.createElement('a'); e.className='ann-slide ann-slide--envio'; e.href='envios-y-devoluciones.html';
  e.innerHTML='<b>ENVÍO GRATIS desde '+ENVIO_GRATIS_DESDE+' piezas</b> · pagando en línea o contraentrega';
  tr.appendChild(e); tr.classList.add('ann-track--dos');
})();
(function(){
  const a=$('.ann-slide--oferta'); if(!a) return;
  const normal=()=>{ a.classList.remove('ann-slide--oferta');
    a.innerHTML='🎁 <b>ARMA TU SET:</b> Mezcla charms y brazaletes. <b>¡LLEVA 4, PAGA 3!</b> · Lleva 6, paga 4 ✨'; };
  if(!ofertaVigente()){ normal(); return; }
  const h=a.querySelector('.ann-hasta'), c=a.querySelector('.ann-cuenta');
  if(h) try{ h.textContent=new Intl.DateTimeFormat('es-CO',{weekday:'long',day:'numeric',month:'long',timeZone:'America/Bogota'})
    .format(new Date(OFERTA_FIN)).replace(',',''); }catch(e){}
  if(!c) return;
  const dos=n=>String(n).padStart(2,'0');
  let reloj=0;
  const tic=()=>{
    const f=OFERTA_FIN-Date.now();
    if(f<=0){ clearInterval(reloj); normal(); return; }
    const s=Math.floor(f/1000), d=Math.floor(s/86400);
    if(d>=3){ c.textContent=''; return; }
    c.textContent='· termina en '+(d?d+' d ':'')+dos(Math.floor(s%86400/3600))+':'+dos(Math.floor(s%3600/60))+':'+dos(s%60);
  };
  tic(); reloj=setInterval(tic,1000);
})();
const precioPieza=id=>(CH[id]||PU[id]).p;
/* El carrusel del hero solo existe en la portada. Las páginas de colección
   traen su propia portada, así que esto se salta si no está: este archivo lo
   comparten varias páginas y no puede dar por hecho el diseño de una sola. Sin
   la guarda, la página entera se queda sin carrito —las tarjetas se ven, se
   tocan, y no pasa nada—, que es la peor forma de fallar. */
const hbTrack=$('.hbanner-track');
const hbPause=$('.hbanner-pause');
if(hbPause && hbTrack){
  hbPause.addEventListener('click',()=>{
    const paused=hbTrack.classList.toggle('paused');
    hbPause.setAttribute('aria-pressed', paused ? 'true' : 'false');
  });
}

/* Videos de clientas: no se descargan hasta que la seccion entra en pantalla.
 *
 * Los tres suman 4,5 MB contra los 300 KB del resto de la pagina, asi que
 * arrancarlos al cargar castigaria a quien entra con datos moviles. Con
 * preload="none" solo viaja la portada; el observer pide el video cuando la
 * pieza se ve, y lo pausa al salir para no gastar bateria ni datos de fondo.
 *
 * A quien pidio "reducir movimiento" no se le reproduce nada: se le dejan los
 * controles para que decida. Es la misma regla que ya respetan el banner y el
 * ticker de avisos. */
/* Fotos y videos: sin clic derecho, sin arrastrarlos y sin «guardar
   imagen» al mantener presionado en el celular (pedido del propietario,
   2026-09-26; lo del celular lo hace tienda.css con -webkit-touch-callout).
   No es una protección absoluta —una captura de pantalla o las herramientas
   del navegador siempre pueden—: quita el camino fácil, que es el que usa
   casi todo el mundo. Los videos, además, van sin botón de descarga ni
   ventana flotante (controlslist / disablepictureinpicture). */
document.addEventListener('contextmenu',e=>{ if(e.target.closest('img,video,picture,.pc-img,.fx-ph')) e.preventDefault(); });
document.addEventListener('dragstart',e=>{ if(e.target.closest('img,video')) e.preventDefault(); });
/* Foto de una reseña → el visor #lb que ya traen todas las páginas (lo
   cierra el script de la página: tocar fuera o Escape). */
document.addEventListener('click',e=>{
  const b=e.target.closest('.rp-foto'); if(!b) return;
  const lb=document.getElementById('lb'), im=document.getElementById('lb-img'), f=b.querySelector('img');
  if(!lb||!im||!f) return;
  im.src=f.currentSrc||f.src; im.alt=f.alt;
  lb.classList.add('is-on'); lb.setAttribute('aria-hidden','false');
});

const quietoPorPreferencia = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* También los videos de los bloques de la ficha (.bv-v), con la misma regla. */
const ugcVideos = document.querySelectorAll('.ugc-v, .bv-v');
/* Que nunca se vea en blanco (pedido del propietario, 2026-09-28): la portada
   va también de FONDO del video. Al darle play, algunos navegadores retiran el
   póster antes de tener el primer cuadro; con el fondo, en ese instante se
   sigue viendo la foto. */
ugcVideos.forEach(v => { if (v.poster) v.style.backgroundImage = 'url("' + v.poster + '")'; });
if (quietoPorPreferencia) {
  ugcVideos.forEach(v => { v.controls = true; v.preload = 'metadata'; });
} else if (ugcVideos.length) {
  /* Precarga: el video empieza a bajar 600 px antes de entrar en pantalla, no
     cuando ya se ve —ahí la clienta esperaba mirando la portada quieta—. Solo
     si nadie le dio play todavía: load() cortaría una reproducción en curso. */
  const cerca = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      const v = e.target; cerca.unobserve(v);
      if (!v.dataset.pedido && v.paused && v.readyState === 0) { v.dataset.pedido = '1'; v.preload = 'auto'; v.load(); }
    });
  /* 1.500 px y no 600 (2026-10-31): con 600 la clienta llegaba al video
     mientras todavía bajaba y veía la portada quieta unos segundos. */
  }, { rootMargin: '1500px 0px' });
  const ojo = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { v.dataset.pedido = '1'; v.play().catch(()=>{ v.controls = true; }); }
      else { v.pause(); }
    });
  }, { threshold: 0.4 });
  ugcVideos.forEach(v => { cerca.observe(v); ojo.observe(v); });
}

/* Guía de tallas como ventana (pedido del propietario, 2026-11-02: fuera de
   la vista de la portada para que todo se vea más limpio). La sección #talla
   sigue en cada página —los generadores la copian— pero tienda.css la
   esconde; cualquier enlace a #talla («¿Qué talla es la mía?», «Tallas», las
   preguntas frecuentes que llegan con index.html#talla) la abre encima de lo
   que haya, también encima de la ficha o del panel de tallas. */
const tallaSec=$('#talla'), tallaDes=$('#talla-des');
let tallaVolver=null;
function abrirTalla(v){
  if(!tallaSec) return;
  tallaSec.classList.toggle('is-open',v);
  document.documentElement.classList.toggle('talla-on',v);
  if(v){
    tallaVolver=document.activeElement;
    if(tallaDes) tallaDes.open=true;
    const x=tallaSec.querySelector('.talla-x'); if(x) x.focus({preventScroll:true});
  }else{
    if(location.hash==='#talla') history.replaceState(null,'',location.pathname+location.search);
    if(tallaVolver&&tallaVolver.focus) tallaVolver.focus({preventScroll:true});
  }
}
if(tallaSec){
  tallaSec.setAttribute('role','dialog');
  tallaSec.setAttribute('aria-modal','true');
  tallaSec.setAttribute('aria-label','Guía de tallas');
  const caja=tallaSec.querySelector('.wrap');
  if(caja){
    const x=document.createElement('button');
    x.type='button'; x.className='talla-x'; x.setAttribute('aria-label','Cerrar guía de tallas');
    x.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    caja.prepend(x);
  }
  tallaSec.addEventListener('click',e=>{ if(e.target===tallaSec||e.target.closest('.talla-x')) abrirTalla(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&tallaSec.classList.contains('is-open')) abrirTalla(false); });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]'); if(!a) return;
    const u=new URL(a.getAttribute('href'),location.href);
    const ruta=s=>s.replace(/\/index\.html$/,'/');
    if(u.hash!=='#talla'||ruta(u.pathname)!==ruta(location.pathname)) return;
    e.preventDefault();
    abrirTalla(true);
  },true);
  if(location.hash==='#talla') abrirTalla(true);
  addEventListener('hashchange',()=>{ if(location.hash==='#talla') abrirTalla(true); });
}

/* Vistas adicionales por pieza, en orden: la principal es la de la tarjeta y
 * estas van detrás. Se declara a mano y no por convención de nombres porque el
 * navegador no puede preguntar si un archivo existe sin pedirlo: una convención
 * «prueba -2, -3, -4» dispara 404 en cada ficha que se abre.
 *
 * `pruebas/regresion.js` comprueba que cada archivo listado aquí exista de
 * verdad. Sin eso, un nombre mal escrito da un hueco en la galería y no un
 * error: la ficha abre, la foto no carga, y nadie se entera. */
const FOTOS = {
  'black-panther': ['black-panther-2.webp'],
  'guantelete-del-infinito': ['guantelete-del-infinito-2.webp'],
  'hulk': ['hulk-2.webp'],
  'mjolnir-martillo-de-thor': ['mjolnir-martillo-de-thor-2.webp', 'mjolnir-martillo-de-thor-3.webp'],
  'spider-man': ['spider-man-2.webp'],
  'dalmata': ['dalmata-2.webp'],
  'maleta-i-love-travel': ['maleta-i-love-travel-2.webp'],
};

/* Las joyas con video propio (grabados por el propietario, 2026-10-01). El
 * video entra en la galería de la ficha justo después de la foto principal, y
 * en la página de la pieza un botón «▶ Video» lleva directo a él.
 *
 * El archivo es /media/joya-<id>-v1.mp4 (Netlify Blobs, no git) y su portada
 * assets/vid-<id>.webp. Los arma herramientas/videos_joyas.py desde
 * herramientas/videos_joyas.json; pruebas/regresion.js comprueba que esta
 * lista y ese archivo digan lo mismo y que cada portada exista. */
/* 2026-12-01: la primera línea son las siete piezas del pedido Marvel de diciembre. El
   comentario va fuera de la lista: pruebas/regresion.js la lee tal cual. */
const VIDEOS = new Set((
  'doctor-doom loki casco-loki viuda-negra miles-morales arana pulsera-spider-man '
  +'iron-man capitan-america wolverine buzz-lightyear atrapasuenos-azul sol-y-luna-con-cristales '
  +'mjolnir-martillo-de-thor ariel angel-guardian flor-azul-con-cristales dalmata spider-man '
  +'osito-con-rosa-y-corazon mickey-mouse charm-psicologia blancanieves cenicienta jasmine princesa-bella '
  +'letra-a letra-b letra-c letra-d letra-e letra-f letra-g letra-h letra-i letra-j letra-k letra-l letra-m '
  +'letra-n letra-o letra-p letra-r letra-s letra-t letra-u letra-v letra-w letra-x letra-y letra-z '
  +'corazon-de-filigrana casa-de-los-globos groot-bebe casco-iron-man '
  +'mascara-spider-man-roja esfera-telarana-spider-man spider-man-pave mascara-un-gran-poder '
  +'esfera-azul-con-cristales pulpo-azul-cristal libra sagitario leo tauro aries virgo capricornio geminis '
  +'escorpio cadena-seguridad-love-forever osito-graduacion mariposas-tricolor-colgantes '
  +'atrapasuenos-corazon-multicolor camaleon-verde corazon-arbol-de-la-vida trebol-verde-giratorio '
  +'caballo-herradura osito-pave-con-corazon manos-orando-con-cruz elefantito-rosa escudo-capitan-america '
  +'deadpool hulk guantelete-del-infinito sulley gato-cheshire stitch-azul jack-sally mike-wazowski '
  +'minnie-mouse stitch olaf-de-frozen lilo-stitch huella-con-huesito clip-infinito-con-corazon '
  +'clip-forever-multicolor virgen-maria conejita-con-corazon-rosa carrusel-rosado cadena-seguridad-luna-y-sol '
  +'gatito-con-corazon-azul corazon-mama-e-hija bola-azul-con-flor-rosa bola-roja-remolino charm-odontologia '
  +'charm-medicina charm-fisioterapia pulsera-corazon-liso pulsera-corona-pave pulsera-trebol-verde '
  +'pulsera-corazon-luminoso pulsera-sol-con-cadena-seguridad pulsera-avengers pulsera-corazon-pave-pequeno '
  +'pulsera-corona-con-cristales pulsera-corazon-rosado-con-cadena pulsera-rosa-clasica pulsera-mano-de-hamsa '
  +'pulsera-corazon-pave pulsera-corazon-con-diamante pulsera-clasica-cierre-barril pulsera-candado-rosa-con-cadena '
  +'anillo-corazon-elevado-blanco anillo-corazon-elevado-rojo anillo-doble-corazon black-panther virgen-de-fatima virgen-aparecida simbolo-de-la-medicina maquina-de-coser graduacion-diploma-y-flores brindis-cheers mano-rock-y-guitarra pulsera-corazon-abierto pulsera-corazon-infinito pulsera-corazon-arbol-de-la-vida corazon-liso-plateado corazon-liso-rojo estetoscopio-con-corazon paleta-de-pintor corazon-mom-rosa pesa-rosa-con-corazon avion-globo-y-maleta pulsera-barril-pandora walle tortuga-marina-cristal angel piscis acuario cancer avion-globo-y-pasaporte torre-eiffel-y-camara'
).split(' '));
/* v2 (2026-10-01): vertical 4:5 y estabilizado. v3 (2026-10-02): los 13 que
   se grabaron con el celular de lado, enderezados (en v2 la joya quedaba
   acostada aunque el cuadro fuera vertical). Las versiones viejas siguen en
   Blobs para quien tenga la página en caché. */
const vidSrc=id=>'media/joya-'+id+'-v3.mp4';
/* Videos de más en la galería: ninguno por ahora. Los de los anillos en la mano
   y de regalo van en los bloques de abajo de su página (gen_productos.py,
   pedido del propietario 2026-11-01), no aquí. */
const VIDEOS_EXTRA = {};
const vidPortada=id=>'assets/vid-'+id+'.webp?v=20261003';

/* Versión nítida de cada foto de producto (1200 px, assets/hd/, herramientas/
   fotos_hd.py, 2026-10-09). La rejilla usa la de 600 px —es lo que baja cada
   tarjeta—; las galerías de la página y de la ficha, que la enseñan a todo el
   ancho, usan esta. Por nombre de archivo de la foto, no por id: así está en
   catalogo.json. Antes eran solo las 41 de Flow, a 880 px. */
const FOTOS_HD = new Set((
  'pulsera-corazon-pandora cristo-redentor virgen-de-guadalupe mundo-azul maleta-i-love-travel pulsera-spider-man doctor-doom loki casco-loki viuda-negra miles-morales arana corazon-liso-plateado corazon-liso-rojo estetoscopio-con-corazon paleta-de-pintor corazon-mom-rosa pesa-rosa-con-corazon avion-globo-y-maleta pulsera-barril-pandora black-panther virgen-de-fatima virgen-aparecida simbolo-de-la-medicina maquina-de-coser graduacion-diploma-y-flores brindis-cheers mano-rock-y-guitarra pulsera-corazon-abierto pulsera-corazon-infinito pulsera-corazon-arbol-de-la-vida black-panther-2 '
  +  'acuario angel angel-guardian ariel aries atrapasuenos-azul atrapasuenos-corazon-multicolor '
  +'avion-globo-y-pasaporte blancanieves bola-azul-con-flor-rosa bola-roja-remolino bola-rosa-con-flores '
  +'buzz-lightyear caballo-herradura cadena-seguridad-hamsa-y-ojo cadena-seguridad-love-forever '
  +'cadena-seguridad-luna-y-sol camaleon-verde cancer capitan-america capricornio carrusel-rosado '
  +'casa-de-los-globos casco-iron-man cenicienta charm-fisioterapia charm-medicina charm-odontologia '
  +'charm-psicologia charms-de-letras-pave clip-forever-multicolor clip-infinito-con-corazon '
  +'clip-mariposas-de-colores clip-orquideas-moradas conejita-con-corazon-rosa corazon-arbol-de-la-vida '
  +'corazon-de-filigrana corazon-mama-e-hija dalmata deadpool elefantito-rosa escorpio '
  +'escudo-capitan-america esfera-azul-con-cristales esfera-telarana-spider-man flor-azul-con-cristales '
  +'gatito-con-corazon-azul gato-cheshire geminis groot-bebe guantelete-del-infinito huella-con-huesito '
  +'hulk iron-man jack-y-sally jasmine leo letra-a letra-b letra-c letra-d letra-e letra-f letra-g '
  +'letra-h letra-i letra-j letra-k letra-l letra-m letra-n letra-o letra-p letra-r letra-s letra-t '
  +'letra-u letra-v letra-w letra-x letra-y letra-z libelula-morada libra lilo-y-stitch '
  +'luciernaga-you-are-my-light manos-orando-con-cruz mariposas-tricolor-colgantes '
  +'mascara-spider-man-roja mascara-un-gran-poder mickey-mouse mike-wazowski minnie-mouse '
  +'mjolnir-martillo-de-thor olaf-de-frozen osito-con-rosa-y-corazon osito-graduacion '
  +'osito-pave-con-corazon piscis princesa-bella pulpo-azul-cristal pulsera-avengers '
  +'pulsera-candado-rosa-con-cadena pulsera-clasica-cierre-barril pulsera-copo-de-nieve '
  +'pulsera-corazon-con-diamante pulsera-corazon-liso pulsera-corazon-luminoso pulsera-corazon-pave '
  +'pulsera-corazon-pave-pequeno pulsera-corazon-rosado-con-cadena pulsera-corona-con-cristales '
  +'pulsera-corona-pave pulsera-mano-de-hamsa pulsera-mickey-mouse-pave pulsera-mono-rosa-con-cadena '
  +'pulsera-rosa-clasica pulsera-sol-con-cadena-seguridad pulsera-trebol-verde sagitario '
  +'sol-y-luna-con-cristales spider-man spider-man-pave stitch stitch-azul sulley tauro '
  +'torre-eiffel-y-camara tortuga-marina-cristal trebol-verde-giratorio virgen-maria virgo wall-e '
  +'wolverine'
).split(' '));
/* Fotos HD reemplazadas después del 9-oct: llevan su propia versión para que
   el celular no siga mostrando la vieja (las .webp van con una semana de caché). */
const HD_V = { 'luciernaga-you-are-my-light': '20261228' };
const hdDe=src=>{ const m=/assets\/([^/?]+)\.webp/.exec(src||''); return m&&FOTOS_HD.has(m[1])?'assets/hd/'+m[1]+'.webp?v='+(HD_V[m[1]]||'20261009'):src; };

/* Varios brazaletes por pedido (2026-11-23, pedido del propietario: una clienta
   quiso dos Mano de Hamsa y hubo que cerrarle la venta por WhatsApp). `bases`
   es la lista, en el orden en que se eligieron: cada uno es {id, talla} y dos
   iguales van dos veces. Antes era un solo `base`, que cada talla nueva
   reemplazaba. El tope es el mismo cortafuegos de _precios.js. */
let bases=[], sel=[];
/* Los kits de empaque elegidos: ids de EMPAQUE.items, uno por unidad. */
let emp=[];
/* Cuántos kits hay de verdad (de /disponibilidad → `empaques`). Sin ese dato el
   kit no se ofrece: en stock.json van en 0, las unidades viven en los ajustes. */
let EMP_DISP=null;
const EMP_N={}; EMPAQUE.items.forEach(x=>{ EMP_N[x.id]=x.n; });
const EMP_QUE={'empaque-brazalete':'Bolsa, caja, tarjeta y papel de seda','empaque-charm':'Bolsa, cajita, tarjeta y papel de seda'};
const empCorto=id=>EMP_N[id].replace('Kit de empaque ','Kit ');
const empFoto=id=>'assets/kit-'+id+'.webp?v=20261130b';
/* La foto grande del kit (1200 px), para verla bien al tocar la miniatura
   (pedido del propietario, 2026-12-01). */
const empFotoHD=id=>'assets/hd/kit-'+id+'.webp?v=20261201';
const empMini=(id,lado)=>'<button type="button" class="emp-ver" data-emp-foto="'+id+'" aria-label="Ver la foto del '+escHTML(EMP_N[id])+'">'
  +'<img src="'+empFoto(id)+'" alt="" width="'+lado+'" height="'+lado+'" loading="lazy" decoding="async"></button>';
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-emp-foto]'); if(!b) return;
  const lb=document.getElementById('lb'), im=document.getElementById('lb-img'); if(!lb||!im) return;
  e.preventDefault();
  im.src=empFotoHD(b.dataset.empFoto); im.alt=EMP_N[b.dataset.empFoto];
  lb.classList.add('is-on'); lb.setAttribute('aria-hidden','false');
});
const EMP_REBAJADO=Math.round(EMPAQUE.precio*(100-EMPAQUE.pct)/100);
/* Lo que cuesta cada kit según lo que sumen las joyas (ya con la promo). */
const empPrecio=subtotal=>subtotal>=EMPAQUE.desde?EMP_REBAJADO:EMPAQUE.precio;
const empHay=id=>(EMP_DISP&&typeof EMP_DISP[id]==='number')?EMP_DISP[id]:0;
const empPuestos=id=>emp.filter(x=>x===id).length;
/* El bloque «Llévalo en su empaque» de la hoja. Se crea aquí —no está en el
   HTML— para que ninguna de las ~180 páginas generadas tenga que cambiar. */
let empUlt={piezas:0,subtotal:0};
/* Kit pedido desde la ficha de un brazalete sin talla elegida: entra al
   carrito en cuanto entre la pieza (ver render). */
let empPend=null;
/* La franja «¿Es para regalo?» de la ficha de un producto, debajo de los
   botones de compra. Ofrece el kit que le sirve a esa pieza —el de brazalete
   o el de charm— y solo si hay unidades. También se crea aquí, no en el HTML. */
function pintarKitFicha(){
  const pp=document.body.dataset.producto; if(!pp) return;
  const cta=document.querySelector('#pp-compra .pp-cta'); if(!cta) return;
  const id=PU[pp]?'empaque-brazalete':(CH[pp]&&!/^anillo-/.test(pp)?'empaque-charm':null);
  let caja=document.getElementById('pp-kit');
  if(!id||!(empHay(id)>0||empPuestos(id)>0)||agotado(pp)){ if(caja) caja.hidden=true; return; }
  if(!caja){
    caja=document.createElement('div'); caja.id='pp-kit'; caja.className='pp-kit';
    cta.parentNode.insertBefore(caja,cta.nextSibling);
    caja.addEventListener('click',e=>{
      if(!e.target.closest('[data-kit-ficha]')) return;
      if(emp.length<bases.length+sel.length){ emp.push(id); tocado=true; render(); abrir(true); return; }
      /* Sin joyas a las que acompañar: primero entra esta pieza. Un charm se
         agrega de una vez; un brazalete necesita su talla. */
      empPend=id;
      if(CH[pp]){ const b=cta.querySelector('[data-add]'); if(b) b.click(); empPend=null; }
      else pedirTalla(pp);
    });
  }
  caja.hidden=false;
  const u=empPrecio(empUlt.subtotal), reb=u<EMPAQUE.precio;
  caja.innerHTML=empMini(id,54)
    +'<div class="pp-kit-t"><b>¿Es para regalo? Agrégale el kit de empaque</b>'
    +'<span>'+EMP_QUE[id]+' · '+(reb?'<s>'+cop(EMPAQUE.precio)+'</s> ':'')+'<strong>'+cop(u)+'</strong></span>'
    +(reb?'':'<small>A mitad de precio en compras desde '+cop(EMPAQUE.desde)+'</small>')+'</div>'
    +(empPuestos(id)>0?'<span class="emp-chip emp-chip--ok">✓ En tu pedido</span>'
      :'<button type="button" class="pp-kit-add" data-kit-ficha aria-label="Agregar '+escHTML(EMP_N[id])+'">Agregar</button>');
}
function pintarEmpaque(piezas,subtotal){
  empUlt={piezas:piezas,subtotal:subtotal};
  pintarKitFicha();
  const extras=document.querySelector('#sheet .sheet-extras'); if(!extras) return;
  let caja=document.getElementById('emp-of');
  const hayAlguno=EMPAQUE.items.some(x=>empHay(x.id)>0||empPuestos(x.id)>0);
  if(!piezas||!hayAlguno){ if(caja) caja.hidden=true; return; }
  if(!caja){
    caja=document.createElement('section'); caja.id='emp-of'; caja.className='emp-of';
    caja.setAttribute('aria-label','Kit de empaque');
    extras.parentNode.insertBefore(caja,extras);
    caja.addEventListener('click',e=>{
      const b=e.target.closest('[data-emp-add]'); if(!b||b.disabled) return;
      emp.push(b.dataset.empAdd); tocado=true; render();
    });
  }
  caja.hidden=false;
  const reb=subtotal>=EMPAQUE.desde, lleno=emp.length>=piezas;
  let h='<div class="emp-h"><b>¿Es para regalo? Llévalo en su empaque</b></div>'
    +(reb?'<p class="emp-nota emp-nota--ok">Tu compra pasa de '+cop(EMPAQUE.desde)+': cada kit te queda en '+cop(EMP_REBAJADO)+'.</p>'
         :'<p class="emp-nota">Te faltan <b>'+cop(EMPAQUE.desde-subtotal)+'</b> en joyas para llevarlo en <b>'+cop(EMP_REBAJADO)+'</b>.</p>');
  EMPAQUE.items.forEach(x=>{
    const puestos=empPuestos(x.id), quedan=empHay(x.id)-puestos;
    const precio=reb?'<s>'+cop(EMPAQUE.precio)+'</s> <b>'+cop(EMP_REBAJADO)+'</b> <em>−'+EMPAQUE.pct+'&nbsp;%</em>':'<b>'+cop(EMPAQUE.precio)+'</b>';
    const boton=quedan<=0&&!puestos?'<span class="emp-chip">Agotado</span>'
      :(lleno||quedan<=0)?(puestos?'<span class="emp-chip emp-chip--ok">✓ En tu pedido</span>':'')
      :'<button type="button" class="emp-add" data-emp-add="'+x.id+'" aria-label="Agregar '+escHTML(x.n)+'">'+(puestos?'Agregar otro':'Agregar')+'</button>';
    h+='<div class="emp-it">'+empMini(x.id,58)
      +'<div class="emp-t"><span class="emp-n">'+escHTML(empCorto(x.id))+'</span><small>'+EMP_QUE[x.id]+'</small>'
      +'<span class="emp-p">'+precio+'</span></div>'+boton+'</div>';
  });
  if(lleno) h+='<p class="emp-tope">Va un kit por cada joya de tu pedido.</p>';
  caja.innerHTML=h;
}
const MAX_BRAZALETES=10;
const basesDe=id=>bases.filter(b=>b.id===id);
const nBase=(id,talla)=>bases.filter(b=>b.id===id&&b.talla===talla).length;
/* Cuántos de esa talla se pueden llevar: los que haya. Sin inventario, sin tope. */
const topeTalla=(id,talla)=>{ const m=tallasDe(id); return m&&talla?(+m[talla]>0?+m[talla]:0):Infinity; };
/* «18», «18 y 20», «18 ×2»: las tallas elegidas de un modelo, para su botón. */
function tallasTexto(mios){
  const c={}; mios.forEach(b=>{ if(b.talla) c[b.talla]=(c[b.talla]||0)+1; });
  return Object.keys(c).map(x=>x+(c[x]>1?' ×'+c[x]:'')).join(' y ');
}
/* Quita uno solo (el último de esa talla que se agregó). */
function quitarBase(id,talla){
  for(let i=bases.length-1;i>=0;i--){ if(bases[i].id===id&&bases[i].talla===talla){ bases.splice(i,1); return; } }
}
const firmaB=()=>bases.map(b=>b.id+'@'+(b.talla||'')).join();
function sumarBase(id,talla){
  if(!PU[id]||bases.length>=MAX_BRAZALETES||nBase(id,talla||null)>=topeTalla(id,talla)) return;
  bases.push({id:id,talla:talla||null});
  render();
  avisoAgregado(bases.length>1?'llevas '+bases.length+' brazaletes':'');
  track('AddToCart',{content_type:'product',content_ids:[id],
    content_name:PU[id].n+(talla?' · talla '+talla:''),value:PU[id].p,origen:origenAdd});
}
/* Dijes que un kit sugiere (ver `sug=` en delEnlace) — NUNCA se agregan
   solos al carrito, solo resaltan la tarjeta para que la clienta decida. */
let kitSug=[], kitNombre='';

/* Vitrina: el carrusel con pestañas de las páginas de producto y de kits.html
   (pedido del propietario, 2026-09-26: «la clienta no debe salir de la
   página» para elegir sus charms). El generador deja el hueco (.vit) con las
   piezas de la primera pestaña en data-vit; las demás pestañas —cada
   colección, las iniciales y los brazaletes— salen de assets/catalogo.json, el
   mismo que lee el checkout. Nombres y precios, de DATA: ninguna cifra se
   escribe dos veces. Lo agotado no se ofrece. Los brazaletes piden la talla
   en la misma tarjeta, con los botones [data-talla] de siempre. */
const VIT=[...document.querySelectorAll('.vit')];
const ORDEN_GRUPOS=['Disney','Marvel','Pixar','Símbolos','Muranos','Zodiaco','Profesiones','Clips','Cadenas'];
let CAT=null, vitConStock=false;
/* Versión de caché de las fotos que salen de catalogo.json (vitrina, carrito,
   Más vendidos). Las fotos se sirven con una semana de caché y conservan el
   nombre al cambiar: al reemplazar fotos hay que subir esta fecha, igual que
   el ?v= de las tarjetas de index.html. */
const VFOTO='?v=20261009';
function pestanasDe(v){
  /* data-vit-sin: una o varias piezas que no salen (separadas por coma). */
  const sinL=(v.dataset.vitSin||'').split(',').filter(Boolean), tabs=[];
  const fuera=id=>sinL.indexOf(id)>=0;
  const rel=(v.dataset.vit||'').split(',').filter(id=>id&&!fuera(id)&&(CH[id]||PU[id]||ANI[id]));
  if(rel.length) tabs.push([v.dataset.vitT||'Relacionados',rel]);
  const grupos={};
  /* Los anillos se eligen en su tarjeta, con talla: no van sueltos en la vitrina. */
  DATA.charms.forEach(c=>{ const g=CAT.grupos[c.id]; if(g&&g!=='Anillos'&&!fuera(c.id)) (grupos[g]=grupos[g]||[]).push(c.id); });
  const pos=g=>{ const i=ORDEN_GRUPOS.indexOf(g); return i<0?99:i; };
  Object.keys(grupos).sort((a,b)=>pos(a)-pos(b)).forEach(g=>tabs.push([g,grupos[g]]));
  tabs.push(['Iniciales',DATA.charms.map(c=>c.id).filter(id=>/^letra-/.test(id)&&!fuera(id))]);
  if(v.dataset.vitB!=='0') tabs.push(['Brazaletes',DATA.pulseras.map(c=>c.id).filter(id=>!fuera(id))]);
  /* Las agotadas también se ven, al final de cada colección y marcadas
     (pedido del propietario, 2026-10-31: «para causar urgencia»). Antes se
     quitaban, y la Colección Avengers salía sin Deadpool. */
  const listas=tabs.map(([t,ids])=>[t,ids.filter(id=>!agotado(id)).concat(ids.filter(agotado))]).filter(([,ids])=>ids.length);
  /* data-vit-solo: solo la primera pestaña. Lo usan las páginas de campaña
     (2026-11-20): quien llegó por un kit de Marvel no ve pestañas de Disney,
     Zodiaco… que la sacan del tema. */
  /* data-vit-orden="Iniciales,Zodiaco": esas pestañas van primero, en ese
     orden, y la primera sale abierta. Lo usa el kit de inicial y signo
     (2026-12-01): lo que la clienta viene a hacer ahí es cambiar la letra y el
     signo por los suyos. */
  const orden=(v.dataset.vitOrden||'').split(',').filter(Boolean);
  if(orden.length){ const pos=n=>{ const i=orden.indexOf(n); return i<0?99:i; };
    listas.sort((a,b)=>pos(a[0])-pos(b[0])); }
  return v.dataset.vitSolo==='1'?listas.slice(0,1):listas;
}
function itemVit(id){
  /* Un anillo en la vitrina (2026-11-01): se elige la talla en su página. */
  if(ANI[id]){
    const a=ANI[id], fa=CAT.fotos[a.tallas[0]], fu=agotado(id);
    return '<div class="vit-it'+(fu?' vit-it--agot':'')+'" data-vid="'+id+'" role="listitem">'
      +(fu?'<span class="vit-marca">Agotado</span>':'')
      +(fa?'<img src="assets/'+fa+VFOTO+'" alt="" width="96" height="96" loading="lazy" decoding="async">':'<span class="vit-nof"></span>')
      +'<span class="vit-n">'+escHTML(a.n)+'</span><small>'+cop(a.p)+'</small>'
      +'<a class="vit-add" href="'+paginaDe(id)+'">Elegir talla</a></div>';
  }
  const esB=!!PU[id], d=esB?PU[id]:CH[id], f=CAT.fotos[id], fuera=agotado(id);
  /* Urgencia con el dato real, el mismo texto de la ficha (estadoDe): «Agotado»,
     «Queda 1 unidad», «Quedan 2 unidades». Sin dato real no se pone nada. */
  const e=estadoDe(id), marca=fuera?fueraTxt(id):(e.k==='few'?(unidades(id)===1?'Última unidad':'Quedan '+unidades(id)):'');
  return '<div class="vit-it'+(fuera?' vit-it--agot':'')+'" data-vid="'+id+'" role="listitem">'
    +(marca?'<span class="vit-marca'+(fuera?'':' vit-marca--pocas')+'">'+marca+'</span>':'')
    +(f?'<img src="assets/'+f+VFOTO+'" alt="" width="96" height="96" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">':'<span class="vit-nof"></span>')
    +'<span class="vit-n">'+escHTML(d.n)+'</span><small>'+cop(d.p)+'</small>'
    +(fuera?'<button type="button" class="vit-add vit-avisa" data-avisame="'+id+'">Avísame</button>'
     :esB?'<button type="button" class="vit-add" data-vit-talla="'+id+'">Elegir talla</button>'
         +'<div class="vit-tallas tallas-row" data-para="'+id+'" hidden></div>'
         :'<button type="button" class="vit-add" data-add="'+id+'">Agregar</button>')
    +'</div>';
}
function dibujarVit(v,nombre){
  const tabs=pestanasDe(v);
  if(!tabs.length){ v.hidden=true; return; }
  const i=Math.max(0,tabs.findIndex(([t])=>t===(nombre||v.dataset.vitTab)));
  v.dataset.vitTab=tabs[i][0];
  v.querySelector('.vit-tabs').innerHTML=tabs.map(([t],k)=>'<button type="button" role="tab" class="vit-tab'
    +(k===i?' is-on':'')+'" aria-selected="'+(k===i)+'" data-vit-tab="'+escHTML(t)+'">'+escHTML(t)+'</button>').join('');
  const rail=v.querySelector('.vit-rail');
  rail.innerHTML=tabs[i][1].map(itemVit).join('');
  rail.scrollLeft=0;
  estadoVit();
}
function tallasVit(caja,id){
  const libres=tallasLibres(id)||TALLAS;
  caja.innerHTML=TALLAS.map(t=>{ const hay=libres.indexOf(t)>=0, nb=nBase(id,t), on=nb>0;
    return '<button type="button" class="tbtn'+(on?' is-on':'')+'" data-talla="'+t+'" data-para="'+id+'"'+(nb>1?' data-n="×'+nb+'"':'')
      +(hay?'':' aria-disabled="true"')+' aria-label="Talla '+t+' centímetros'+(hay?'':', sin unidades')+'">'+t+'</button>'; }).join('');
}
/* Estado de cada tarjeta de la vitrina: lo que ya va en el carrito, el tope
   de unidades y la talla elegida. Lo llama render(). */
function estadoVit(){
  document.querySelectorAll('.kit-tallas[data-para]').forEach(c=>tallasVit(c,c.dataset.para));
  if(!CAT) return;
  if((STOCK||DISP)&&!vitConStock){ vitConStock=true; VIT.forEach(v=>dibujarVit(v)); return; }
  document.querySelectorAll('.vit-it').forEach(it=>{
    const id=it.dataset.vid, b=it.querySelector('.vit-add');
    if(it.classList.contains('vit-it--agot')) return;   // su botón es «Avísame»
    if(ANI[id]){   // anillo: lleva a su página a elegir la talla
      const n=ANI[id].tallas.filter(t=>sel.includes(t)).length;
      it.classList.toggle('is-sel',n>0);
      b.textContent=n?'En tu carrito ✓':'Elegir talla';
      return;
    }
    if(PU[id]){
      const mios=basesDe(id), on=mios.length>0, tx=tallasTexto(mios);
      it.classList.toggle('is-sel',on);
      b.textContent=on?(tx?'Talla '+tx+' ✓':'Elegido ✓'):'Elegir talla';
      const c=it.querySelector('.vit-tallas'); if(c&&!c.hidden) tallasVit(c,id);
      return;
    }
    const n=sel.filter(x=>x===id).length, lleno=n>=tope(id);
    it.classList.toggle('is-sel',n>0);
    it.dataset.n=n?'×'+n:'';
    b.textContent=lleno&&n?'En tu carrito ✓':n?'Agregar otro':'Agregar';
    if(lleno) b.setAttribute('aria-disabled','true'); else b.removeAttribute('aria-disabled');
  });
}
/* El catálogo se carga en TODAS las páginas: además de la vitrina, da la
   foto de cada pieza al carrito (imgDe). Al llegar se repinta el carrito,
   por si ya tenía filas pintadas sin foto. */
const sinVit=()=>{ VIT.forEach(v=>{ v.hidden=true; }); return null; };
const catalogoListo=fetch('assets/catalogo.json').then(r=>r.ok?r.json():null)
  .then(c=>{ if(!c||!c.grupos||!c.fotos) return sinVit(); CAT=c; VIT.forEach(v=>dibujarVit(v)); render(); return c; })
  .catch(sinVit);
document.addEventListener('click',e=>{
  const tab=e.target.closest('.vit-tab');
  if(tab){ const v=tab.closest('.vit'); dibujarVit(v,tab.dataset.vitTab);
    const fila=v.querySelector('.vit-tabs'), on=fila.querySelector('.is-on');
    if(on) fila.scrollTo({left:on.offsetLeft-(fila.clientWidth-on.offsetWidth)/2,behavior:'smooth'});
    return; }
  /* Tocar la foto o el nombre de una joya de la vitrina abre su ficha —con
     «Ver la página completa» para ir a la suya— sin salir de la página
     (pedido del propietario, 2026-09-27: como antes, pero solo en estos
     carruseles, de las fichas y de los kits). Los botones siguen agregando.
     En Más vendidos la tarjeta es un enlace a la página: ahí no se toca. */
  const verVit=e.target.closest('.vit-it img, .vit-it .vit-n, .vit-it .vit-nof');
  if(verVit && !e.target.closest('.mv-ir')){
    const it=verVit.closest('.vit-it');
    if(it&&it.dataset.vid&&ANI[it.dataset.vid]){ location.href=paginaDe(it.dataset.vid); return; }
    if(it&&it.dataset.vid&&(CH[it.dataset.vid]||PU[it.dataset.vid])){ abrirFicha(it.dataset.vid); return; }
  }
  const bt=e.target.closest('[data-vit-talla]');
  if(bt){ const c=bt.parentNode.querySelector('.vit-tallas');
    if(c){ c.hidden=!c.hidden; if(!c.hidden) tallasVit(c,bt.dataset.vitTalla); } return; }
  /* kits.html: cada paso del kit pone sus charms en el carrito sin salir de
     la página, y pide la talla del brazalete si aún no la tiene. */
  const kp=e.target.closest('[data-kit-piezas]');
  if(kp){
    if(kp.dataset.wa){ location.href=kp.dataset.wa; return; }
    const [b,...cs]=kp.dataset.kitPiezas.split(',');
    /* La pulsera entra con sus charms, aunque sea sin talla (2026-12-07). Antes
       solo entraban los charms y la pulsera esperaba a que se tocara una talla:
       quien iba directo a «Ir a pagar» pagaba el precio del kit (la pulsera es
       la que sale gratis) y le llegaban los charms solos. Sin talla, comprar()
       no sale de la página: abre la bolsa en la talla, y la que se toque aquí
       completa esta misma pulsera (ver el manejador de [data-talla]). Entra
       callada, como los charms: con sumarBase() salía «con 1 más el envío es
       GRATIS», contado cuando solo estaba la pulsera y no las 4 piezas. */
    if(PU[b]&&!bases.some(x=>x.id===b)&&bases.length<MAX_BRAZALETES){
      bases.push({id:b,talla:null}); render();
      track('AddToCart',{content_type:'product',content_ids:[b],content_name:PU[b].n,value:PU[b].p,origen:origenAdd});
    }
    cs.forEach(id=>{ if(CH[id]&&!sel.includes(id)) sumarCharm(id,true); });
    /* El botón grande de kit-<id>.html está fuera de la tarjeta: data-kit-ir
       dice cuál es, para pedir la talla de su brazalete. */
    const kit=kp.closest('.kit')||document.getElementById(kp.dataset.kitIr||''), caja=kit&&kit.querySelector('.kit-tallas');
    if(kit) kit.querySelectorAll('[data-kit-piezas]').forEach(x=>x.classList.toggle('is-on',x===kp));
    if(caja&&!bases.some(x=>x.id===b&&x.talla)){
      caja.scrollIntoView({behavior:'smooth',block:'center'});
      caja.classList.remove('is-pide'); void caja.offsetWidth; caja.classList.add('is-pide');
    }
  }
});
/* Si la clienta cierra el aviso de charms, no vuelve a salir en esa visita.
   En sessionStorage y no en localStorage: cerrarlo hoy no es decir que no
   quiere verlo nunca más. */
let xsFuera=(()=>{ try{ return sessionStorage.getItem('zephora.xs')==='1'; }catch(e){ return false; } })();
const evId=()=>(window.zcEvId?window.zcEvId():'zc-'+Math.random().toString(36).slice(2,10));
const track=(ev,d)=>{ if(typeof fbq==='function')
  fbq('track',ev,Object.assign({currency:'COP'},d||{}),{eventID:evId()}); };
/* ViewContent de UNA pieza. El id es el de catalogo.json —el mismo slug de la
   página de producto y el que usará el catálogo de Meta—, así que el
   retargeting dinámico empata sin mapeos. */
const verPieza=id=>{ const p=PU[id]||CH[id]||ANI[id]; if(!p) return;
  track('ViewContent',{content_type:'product',content_ids:ANI[id]?ANI[id].tallas:[id],content_name:p.n,value:p.p}); };

/* ——— Suscripción por correo con $15.000 de descuento en la primera compra ———
 * (desde el 2026-10-29; antes, el charm de la inicial de regalo).
 * automatizaciones/suscripcion/BRIEF.md.
 *
 * Desde el 2026-11-20 la ventana NO se abre sola (antes, a los 15 s o tras ver
 * 2 productos). Decisión del propietario tras ver Clarity, donde la X de esa
 * ventana era lo más tocado de la portada (15 % de los clics) y de Marvel
 * (26 %): «prefiero que no salga la ventana sino que solo se active cuando el
 * cliente haga click en el icono del regalo». El botón del regalo se ve desde
 * la entrada, en todas las páginas, mientras la clienta no esté suscrita.
 * checkout.html no carga este archivo, así que ahí no sale.
 *
 * La casilla de autorización va MARCADA por defecto: decisión del propietario
 * del 2026-11-20 («que la casilla de autorizacion ya venga marcada»), tomada
 * después de que se le explicó que la SIC no considera válida una casilla
 * premarcada bajo la Ley 1581. La clienta puede desmarcarla, y el servidor
 * sigue aceptando solo el booleano true. */
const lsLeer=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const lsPoner=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
/* Suscrita (o con la confirmación pendiente): ni ventana ni botón. */
const suscrita=()=>!!(lsLeer('zephora.suscrita')||lsLeer('zephora.susc.enviada'));
let suscAbierta=false;
/* Botón de regalo (pedido del propietario, 2026-09-26): abajo a la izquierda,
   al lado contrario del de WhatsApp. Desde el 2026-11-20 es la ÚNICA puerta a
   la suscripción y se ve desde la entrada. Desaparece en cuanto se suscribe. */
function botonRegalo(ver){
  let b=document.querySelector('.susc-fab');
  if(!ver){ if(b) b.hidden=true; return; }
  if(suscrita()) return;
  if(!b){
    b=document.createElement('button'); b.type='button'; b.className='susc-fab';
    b.setAttribute('aria-label','$15.000 de descuento en tu primera compra: suscríbete');
    b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M12 9v11M3.5 13h17M12 9C10 5 6.5 5.5 7.5 8c.6 1.4 4.5 1 4.5 1s3.9.4 4.5-1C17.5 5.5 14 5 12 9"/></svg>';
    b.addEventListener('click',()=>abrirSusc());
    document.body.appendChild(b);
  }
  b.hidden=false;
}
/* Solo se abre a pedido: el botón del regalo o un enlace [data-susc]. */
function abrirSusc(){
  if(suscAbierta) return;
  suscAbierta=true;
  botonRegalo(false);
  const capa=document.createElement('div');
  capa.className='susc'; capa.setAttribute('role','dialog'); capa.setAttribute('aria-modal','true');
  capa.setAttribute('aria-labelledby','susc-t');
  /* El cupón (pedido del propietario, 2026-10-29: «que salga como una imagen
     chévere que diga los 15.000, no solo texto»). Es HTML y no una imagen con
     el texto quemado: se lee nítido en cualquier pantalla, lo lee un lector de
     pantalla y el monto sale de una sola cifra. La foto es real de la tienda. */
  capa.innerHTML='<div class="susc-box"><button type="button" class="susc-x" aria-label="Cerrar">✕</button>'
    +'<div class="susc-cupon">'
    +'<img class="susc-cupon-foto" src="assets/susc-pulsera.webp?v=20261029" alt="" width="600" height="400" decoding="async">'
    +'<div class="susc-cupon-tx"><span class="susc-cupon-k">Tu regalo de bienvenida</span>'
    +'<b class="susc-cupon-m">$15.000</b>'
    +'<span class="susc-cupon-d">de descuento en tu primera compra</span></div>'
    +'<p class="susc-cupon-pie">Desde 2 piezas · se suma a «Lleva 4, paga 3»</p></div>'
    +'<h2 id="susc-t">Suscríbete y es tuyo</h2>'
    +'<p class="susc-sub">Se aplica solo en la pantalla de pago, con el correo con que te suscribas. Y te enteras primero cuando lleguen piezas nuevas.</p>'
    +'<form class="susc-f" novalidate data-clarity-mask="true">'
    +'<input type="email" name="correo" required autocomplete="email" placeholder="Tu correo" aria-label="Tu correo">'
    +'<input type="text" name="web" class="susc-trampa" tabindex="-1" autocomplete="off" aria-hidden="true">'
    +'<label class="susc-ok"><input type="checkbox" name="acepta" checked> <span>Acepto recibir correos de Zephora Charms con novedades y ofertas. Puedo darme de baja cuando quiera. <a href="politica-de-privacidad.html" target="_blank" rel="noopener">Política de datos</a></span></label>'
    +'<button class="btn" type="submit">Quiero mis $15.000</button>'
    +'<p class="susc-msg" aria-live="polite"></p></form></div>';
  document.body.appendChild(capa);
  /* Recién cerrada, el botón se ve aunque esté el precio a la vista: la
     clienta tiene que ver adónde fue a parar el regalo (pedido del
     propietario, 2026-09-26). En las páginas siguientes sí se aparta. */
  const cerrar=()=>{ capa.remove(); suscAbierta=false; lsPoner('zephora.susc.cerrado',String(Date.now()));
    document.removeEventListener('keydown',esc); botonRegalo(true);
    document.body.classList.add('susc-recien-cerrada'); };
  const esc=e=>{ if(e.key==='Escape') cerrar(); };
  document.addEventListener('keydown',esc);
  capa.addEventListener('click',e=>{ if(e.target===capa||e.target.closest('.susc-x')) cerrar(); });
  const f=capa.querySelector('form'), msg=capa.querySelector('.susc-msg');
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    const correo=f.correo.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)){ msg.textContent='Revisa tu correo.'; return; }
    if(!f.acepta.checked){ msg.textContent='Marca la casilla para que podamos escribirte.'; return; }
    const b=f.querySelector('button[type=submit]'); b.disabled=true; msg.textContent='Enviando…';
    try{
      const r=await fetch('suscribir',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({correo,acepta:true,web:f.web.value})});
      const d=await r.json().catch(()=>({}));
      if(!r.ok){ msg.textContent=d.error||'No se pudo. Intenta de nuevo.'; b.disabled=false; return; }
      track('Lead',{content_name:'suscripcion'});
      lsPoner('zephora.susc.cerrado',String(Date.now()));
      lsPoner('zephora.susc.enviada','1');
      f.innerHTML='<p class="susc-listo"><b>¡Casi listo!</b> '+'Revisa tu correo y toca «Confirmar». Tus $15.000 de descuento quedan guardados para tu primera compra de 2 piezas o más.</p>';
    }catch(err){ msg.textContent='Sin conexión. Intenta de nuevo.'; b.disabled=false; }
  });
  f.correo.focus();
}
/* El botón del regalo, desde la entrada, a quien no está suscrita.
   navigator.webdriver: en un navegador automatizado (las baterías con
   Playwright) no se pinta, porque un botón fijo abajo a la izquierda puede
   tapar lo que otra batería quiere tocar. pruebas/suscripcion.js lo apaga
   para probarlo. */
if(!navigator.webdriver) botonRegalo(true);
/* Cualquier enlace o botón con data-susc abre la suscripción a pedido. */
document.addEventListener('click',e=>{ const a=e.target.closest('[data-susc]'); if(a){ e.preventDefault(); abrirSusc(); } });

/* Desde el 2026-09-25 cada inicial tiene su foto (assets/letra-x.webp), salvo
   las que no llegaron (hoy Ñ y Q): esas caen a la foto del grupo con onerror,
   sin una lista escrita aquí que se desincronice de assets/. */
const fotoLetra=id=>'assets/'+encodeURIComponent(id)+'.webp?v=20261009';
const fotoGrupoLetras=()=>{ const el=document.querySelector('.pc[data-id="letras"] img');
  return el?(el.dataset.grupo||el.getAttribute('src')):''; };
/* La foto de una pieza. Primero la de su tarjeta, si está en la página (es la
   que ya se ve, con su versión de caché); si no, la de assets/catalogo.json,
   que tiene la de las 135 piezas. Antes solo se buscaba en la página, y en
   kits, colecciones y páginas de producto —donde casi ninguna pieza tiene
   tarjeta— el carrito salía sin fotos (ENCARGO-FICHA-2 § 2). */
function imgDe(id){
  const propia=document.querySelector('.pc[data-id="'+CSS.escape(id)+'"] img');
  if(propia) return propia.src;
  if(id==='letras') return fotoGrupoLetras()||imgDe('letra-a');
  const f=CAT&&CAT.fotos&&CAT.fotos[id];
  if(f) return 'assets/'+f+VFOTO;
  if(/^letra-/.test(id)) return fotoLetra(id);
  const t=tarjetaDe(id), el=t&&t.querySelector('img');
  return el?el.src:'';
}
/* Miniatura para la tira de sugeridos y la lupa: la foto o, si no hay, el
   monograma. Nunca un <img src="">, que se ve roto. */
function miniatura(id,nombre){
  const src=imgDe(id);
  if(src){ const im=document.createElement('img');
    im.src=src; im.alt=''; im.loading='lazy'; im.decoding='async'; return im; }
  const s=document.createElement('span'); s.className='mono'; s.setAttribute('aria-hidden','true');
  s.textContent=String(nombre||'').trim().charAt(0).toUpperCase();
  return s;
}
const respaldo=id=>!/^letra-/.test(id) ? ''
  : fotoGrupoLetras() ? ' onerror="this.onerror=null;this.src=\''+fotoGrupoLetras()+'\'"'
  : ' onerror="this.style.visibility=\'hidden\'"';

function fila(id,nombre,meta,precio,quitar,gratis){
  const r=document.createElement('div'); r.className='srow'+(gratis?' srow--gratis':'');
  const src=imgDe(id);
  /* Sin foto va un monograma, no un <img src=""> — eso pedía el HTML otra vez. */
  const mini = src ? '<img src="'+src+'" alt=""'+respaldo(id)+'>'
    : '<span class="srow-nof" aria-hidden="true">'+nombre.trim().charAt(0).toUpperCase()+'</span>';
  r.innerHTML=mini+
    '<div class="srow-n">'+nombre+'<small>'+meta+'</small></div>'+
    (gratis
      ? '<span class="srow-p"><s>'+cop(precio)+'</s><b>GRATIS</b></span>'
      : '<span class="srow-p">'+cop(precio)+'</span>')+
    '<button class="srow-x" type="button" aria-label="Quitar '+nombre+'">✕</button>';
  r.querySelector('.srow-x').onclick=quitar;
  return r;
}
/* Debajo de un brazalete sin talla, en la bolsa: sus tallas para tocar
   (2026-12-05). Llega así en los enlaces de los anuncios, que no saben la
   muñeca de nadie. Una talla sin unidades —o ya tomada por otro brazalete
   igual— va en gris. */
function filaTalla(id,varios){
  const lt=tallasLibres(id);
  const usadas=x=>bases.filter(b=>b.id===id&&b.talla===x).length;
  const sin=x=>!!lt&&(lt.indexOf(x)<0||usadas(x)>=topeTalla(id,x));
  const t=document.createElement('div'); t.className='srow-t';
  t.innerHTML='<p>Elige la talla'+(varios?' de este brazalete':'')+' <small>Tu muñeca + 2 cm</small></p><div class="srow-tr">'
    +TALLAS.map(x=>'<button type="button" class="tbtn" data-bolsa-talla="'+x+'" data-bolsa-id="'+id+'"'
      +(sin(x)?' aria-disabled="true" aria-label="Talla '+x+' centímetros, sin unidades"':' aria-label="Talla '+x+' centímetros"')+'>'+x+'</button>').join('')
    +'</div>';
  return t;
}

/* ¿Alguna pulsera tiene unidades en esta talla? Sirve para no recomendar una
   talla que nadie tiene. Sin inventario cargado no opinamos: devuelve true. */
function tallaEnCatalogo(t){
  if(!STOCK) return true;
  return Object.keys(STOCK).some(id=>{
    const l=tallasLibres(id); return l && l.indexOf(t)>=0;
  });
}

function pintarCalculadora(){
  const caja=document.getElementById('calc-out');
  const v=parseFloat(String(document.getElementById('muneca').value).replace(',','.'));
  if(!isFinite(v)||v<=0){
    caja.innerHTML='<p class="calc-vacia">Escribe tu medida y te mostramos las cinco tallas con lo que cabe en cada una.</p>';
    return;
  }
  caja.innerHTML='';
  TALLAS.forEach(t=>{
    const margen=+(Number(t)-v).toFixed(1);
    const c=capDe(margen);
    const hay=tallaEnCatalogo(t);
    const f=document.createElement('div');
    f.className='tfila tfila--'+c.k;
    f.innerHTML='<span class="tfila-t">'+t+'<small style="font-size:12px"> cm</small></span>'+
      '<span class="tfila-v">'+c.v+' · '+c.c+
        (hay?'':' <span class="tfila-ago">· sin unidades hoy</span>')+'</span>'+
      '<p class="tfila-d">'+c.d+' <b>Margen '+
        (margen>0?'+':'')+String(margen).replace('.',',')+' cm</b>.</p>';
    caja.appendChild(f);
  });
}

/* Enlace a WhatsApp para pedir por encargo algo agotado. Con el id de una
   pieza que viene en camino, pide el aviso de llegada. */
function waEncargo(nombre,id){
  return 'https://wa.me/'+WA+'?text='+encodeURIComponent(id&&pronto(id)
    ? 'Hola, Zephora Charms. Vi en la página que «'+nombre+'» llega pronto. ¿Me avisan cuando llegue?'
    : 'Hola, Zephora Charms. Vi en la página que «'+nombre+'» está agotado. '+
      '¿Me pueden avisar cuándo vuelve o pedirlo por encargo?');
}

/* ── «Avísame cuando llegue» (2026-11-28) ─────────────────────────────────
   Al tocar una pieza agotada se abre una ventana corta: el celular, una
   casilla de permiso SIN marcar (Ley 1581: es un permiso para avisar de esa
   pieza, nada más) y, debajo, algo parecido que sí hay. Se guarda en
   avisame.mjs; el mensaje de WhatsApp lo manda después otra automatización.
   Antes lo agotado mandaba a WhatsApp («Pedir por encargo»): en Marvel hubo
   ~130 toques sobre piezas agotadas en una semana y casi ninguno escribió.
   El encargo por WhatsApp sigue, como enlace dentro de la ventana.

   LLEGADA: cuándo vuelve lo agotado, si el propietario lo confirma. Con null
   no se promete ninguna fecha. `ids`: a qué piezas aplica (sin ids, a todas). */
const LLEGADA=null;
const llegadaDe=id=>LLEGADA&&(!LLEGADA.ids||LLEGADA.ids.indexOf(id)>=0)?LLEGADA.texto:'';
const fotoPieza=id=>'assets/'+((CAT&&CAT.fotos&&CAT.fotos[id])||id+'.webp');
/* Algo del mismo grupo que sí se puede llevar hoy: primero lo que más se
   parece por nombre («Iron Man» → «Casco Iron Man»), luego lo que más hay. */
function parecidaA(id){
  const g=CAT&&CAT.grupos?CAT.grupos[id]:null, d=CH[id];
  if(!g||!d) return null;
  const pal=d.n.toLowerCase().split(/[^a-záéíóúñ]+/).filter(w=>w.length>3);
  const cand=DATA.charms.filter(x=>x.id!==id&&CAT.grupos[x.id]===g&&!agotado(x.id)&&real(x.id));
  if(!cand.length) return null;
  const pts=x=>pal.filter(w=>x.n.toLowerCase().indexOf(w)>=0).length;
  return cand.sort((a,b)=>(pts(b)-pts(a))||((unidades(b.id)||0)-(unidades(a.id)||0)))[0];
}
function cerrarAvisame(){
  const v=document.getElementById('avs'); if(!v) return;
  v.classList.remove('is-on'); document.documentElement.classList.remove('avs-abierta');
  setTimeout(()=>{ v.hidden=true; },220);
  if(cerrarAvisame.vuelve&&cerrarAvisame.vuelve.focus) cerrarAvisame.vuelve.focus();
}
function abrirAvisame(id,desde){
  const d=CH[id]||PU[id]; if(!d) return;
  let v=document.getElementById('avs');
  if(!v){
    v=document.createElement('div'); v.id='avs'; v.className='avs'; v.hidden=true;
    v.innerHTML='<div class="avs-velo" data-avs-x></div><div class="avs-hoja" role="dialog" aria-modal="true" aria-labelledby="avs-n"></div>';
    document.body.appendChild(v);
    v.addEventListener('click',e=>{
      if(e.target.closest('[data-avs-x]')){ cerrarAvisame(); return; }
      const ag=e.target.closest('[data-avs-add]');
      if(ag){ sumarCharm(ag.dataset.avsAdd); cerrarAvisame(); }
    });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!v.hidden) cerrarAvisame(); });
  }
  const llega=llegadaDe(id), par=parecidaA(id), u=par?unidades(par.id):null;
  v.querySelector('.avs-hoja').innerHTML=
    '<button class="avs-x" type="button" data-avs-x aria-label="Cerrar">✕</button>'
    +'<div class="avs-pieza"><img src="'+escHTML(fotoPieza(id))+'" alt="" width="84" height="84" onerror="this.style.visibility=\'hidden\'">'
    +'<div><span class="avs-estado">Agotado por ahora</span><b class="avs-n" id="avs-n">'+escHTML(d.n)+'</b>'
    +(llega?'<span class="avs-llega">'+escHTML(llega)+'</span>':'')+'</div></div>'
    +'<form class="avs-form" novalidate>'
    +'<p class="avs-t">Te avisamos por WhatsApp apenas llegue</p>'
    +'<label class="avs-campo" for="avs-cel">Tu celular'
    +'<input id="avs-cel" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="17" placeholder="300 000 0000" required></label>'
    +'<input class="avs-web" type="text" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">'
    +'<label class="avs-permiso"><input id="avs-ok" type="checkbox">'
    +'<span>Acepto que Zephora me escriba por WhatsApp solo para avisarme de esta pieza.</span></label>'
    +'<p class="avs-error" role="alert" hidden></p>'
    +'<button class="avs-btn" type="submit">Avísame</button>'
    +'<a class="avs-encargo" data-wa="encargo" target="_blank" rel="noopener" href="'+escHTML(waEncargo(d.n))+'">o pídela por encargo por WhatsApp</a>'
    +'</form>'
    +'<div class="avs-listo" hidden><b>Listo.</b> Te avisamos por WhatsApp apenas llegue «'+escHTML(d.n)+'».</div>'
    +(par?'<div class="avs-hay"><span class="avs-hay-t">Mientras tanto, sí hay</span><div class="avs-hay-f">'
      +'<img src="'+escHTML(fotoPieza(par.id))+'" alt="" width="56" height="56" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
      +'<span><b>'+escHTML(par.n)+'</b><small>'+cop(par.p)+(u===1?' · <i>última</i>':u===2?' · <i>últimas 2</i>':'')+'</small></span>'
      +'<button type="button" class="avs-add" data-avs-add="'+escHTML(par.id)+'">Agregar</button></div></div>':'');
  const f=v.querySelector('.avs-form'), err=v.querySelector('.avs-error'), cel=v.querySelector('#avs-cel'), okc=v.querySelector('#avs-ok');
  const falla=m=>{ err.textContent=m; err.hidden=false; };
  f.addEventListener('submit',e=>{
    e.preventDefault(); err.hidden=true;
    let c=cel.value.replace(/\D/g,''); if(c.length===12&&c.indexOf('57')===0) c=c.slice(2);
    if(!/^3\d{9}$/.test(c)){ falla('Escribe tu celular: 10 dígitos que empiezan por 3.'); cel.focus(); return; }
    if(!okc.checked){ falla('Marca la casilla para que podamos escribirte.'); okc.focus(); return; }
    const b=f.querySelector('.avs-btn'); b.disabled=true; b.textContent='Guardando…';
    fetch('/.netlify/functions/avisame',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id:id,celular:c,acepta:true,web:f.querySelector('.avs-web').value,pagina:location.pathname.split('/').pop()||'index.html'})})
      .then(r=>r.json().catch(()=>({})).then(j=>({ok:r.ok,j:j})))
      .then(r=>{
        if(!r.ok) throw new Error((r.j&&r.j.error)||'');
        f.hidden=true; v.querySelector('.avs-listo').hidden=false;
      })
      .catch(x=>{ b.disabled=false; b.textContent='Avísame';
        falla(x&&x.message?x.message:'No pudimos guardarlo. Intenta de nuevo o escríbenos por WhatsApp.'); });
  });
  cerrarAvisame.vuelve=desde||null;
  v.hidden=false; void v.offsetWidth; v.classList.add('is-on');
  document.documentElement.classList.add('avs-abierta');
  setTimeout(()=>{ try{ cel.focus({preventScroll:true}); }catch(_){ } },260);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-avisame]'); if(!a) return;
  e.preventDefault(); e.stopPropagation();
  abrirAvisame(a.dataset.avisame,a);
},true);

/* Etiqueta de disponibilidad. Solo dice "últimas unidades" cuando de verdad
   quedan 1 o 2: no se inventa urgencia donde no la hay. */
function etiquetaStock(p,id){
  let vieja=p.querySelector('.pc-stock'); if(vieja) vieja.remove();
  const pie0=p.querySelector('.pc-foot');
  if(pronto(id)&&pie0){
    const e=document.createElement('p');
    e.className='pc-stock pc-stock--0'; e.textContent='Próximamente';
    pie0.parentNode.insertBefore(e,pie0);
    return;
  }
  /* Solo con la disponibilidad real de esta pieza. Mientras no llega —o si
     vino sin números— no se dice nada: mejor ninguna etiqueta que una
     «Última unidad» sobre algo agotado. El botón sí puede caer al conteo,
     porque para bloquear el conteo nunca se equivoca hacia el lado malo. */
  if(!real(id)) return;
  /* Justo encima del pie: queda pegada al precio y al botón, que es la
     información con la que se decide la compra. */
  const pie=p.querySelector('.pc-foot'); if(!pie) return;
  const libres=tallasLibres(id), u=unidades(id);
  let txt='', cero=false;
  if(libres){
    if(libres.length===0){ txt='Agotado'; cero=true; }
    else if(libres.length===1) txt='Última talla';
  }else if(u!==null){
    if(u<=0){ txt='Agotado'; cero=true; }
    else if(u<=2) txt=u===1?'Última unidad':'Últimas 2';
  }
  if(!txt) return;
  const e=document.createElement('p');
  e.className='pc-stock'+(cero?' pc-stock--0':'');
  e.textContent=txt;
  pie.parentNode.insertBefore(e,pie);
}

/* Kits (kits.html): cada paso de la escalera trae en `data-piezas` los ids
   que necesita (ver gen_colecciones.py). Si alguna se agotó, el paso no puede
   seguir prometiendo un carrito que el checkout va a rechazar: se convierte
   en un enlace a WhatsApp, igual que ya hace `waEncargo` con el resto del
   catálogo. No toca páginas sin `.kit-paso`: el selector devuelve vacío. */
function marcarKits(){
  /* Solo con la disponibilidad real (2026-12-02). Con el conteo de stock.json
     el kit Spider-Verse quedó en «Agotado» con 12 pulseras en bodega: llegaron
     por ajustar-inventario, que no toca stock.json, así que el conteo decía 0.
     Y lo marcado no se desmarca al llegar el dato real. Si la disponibilidad
     falla, no se marca nada: ante la duda no se bloquea la venta (el pago
     revisa el inventario vivo y rechaza lo que de verdad no hay). */
  if(!DISP) return;
  /* Los pasos son <button data-kit-piezas> desde el 2026-09-27; este selector
     buscaba solo `data-piezas` (de cuando eran enlaces) y no marcaba nada
     (2026-10-30, con Deadpool agotado en la Colección Avengers). El botón
     agotado guarda el enlace de WhatsApp en data-wa: lo abre el clic. */
  document.querySelectorAll('.kit-paso[data-kit-piezas], .kit-paso[data-piezas]').forEach(a=>{
    if(a.dataset.marcado) return;
    const ids=(a.dataset.kitPiezas||a.dataset.piezas).split(',');
    if(!ids.some(agotado)) return;
    a.dataset.marcado='1';
    a.classList.add('kit-paso--agotado');
    const nombre=a.closest('.kit')?.querySelector('h3')?.textContent || 'este kit';
    if(a.tagName==='A') a.href=waEncargo(nombre); else a.dataset.wa=waEncargo(nombre);
    const p=a.querySelector('.kit-paso-p'); if(p) p.innerHTML='<b>Agotado</b>';
    const d=a.querySelector('.kit-paso-d'); if(d) d.textContent='Escríbenos y te avisamos';
  });
  /* El botón grande de kit-<id>.html: si una pieza se agotó, no se apaga —
     pone las disponibles y dice cuál falta, en vez de perder la venta entera.
     Si se agotó el brazalete, sí: sin brazalete no hay colección que armar. */
  document.querySelectorAll('.kp-cta[data-kit-piezas]').forEach(bt=>{
    if(bt.dataset.marcado) return;
    const [b,...cs]=bt.dataset.kitPiezas.split(',');
    const fuera=cs.filter(agotado);
    if(!fuera.length&&!agotado(b)) return;
    bt.dataset.marcado='1';
    const aviso=bt.parentNode.querySelector('.kp-agotadas');
    if(agotado(b)){
      bt.dataset.wa=waEncargo(bt.closest('.kp-hero')?.querySelector('h1')?.textContent||'esta colección');
      bt.textContent='Agotado · escríbenos';
      return;
    }
    bt.dataset.kitPiezas=[b].concat(cs.filter(id=>!agotado(id))).join(',');
    bt.textContent='Agregar las disponibles';
    if(aviso){ aviso.hidden=false;
      aviso.textContent=fuera.map(id=>(CH[id]&&CH[id].n)||id).join(', ')+(fuera.length>1?' están agotados':' está agotado')
        +' por ahora; el resto va con el descuento de la promo.'; }
  });
}

/* Aviso de "estos son los dijes de tu kit" al aterrizar desde kits.html con
   `sug=`. Va arriba del catálogo completo, que es donde tienda.js resalta
   las tarjetas (ver `pintarTarjetas`) — sin este aviso, resaltar unas
   tarjetas entre 117 no se entiende solo. No existe en páginas sin
   `#full-cat` (los generadores lo dejan aunque esté vacío, ver
   gen_colecciones.py), así que esto nunca corre ahí. */
function mostrarBannerKit(){
  if(!full||!kitSug.length) return;
  const n=kitSug.length;
  const banner=document.createElement('p');
  banner.className='sug-banner';
  /* Con nodos, no con innerHTML: `kitNombre` viene de la URL (`k=`) y no se
     confía en su contenido. */
  const b=document.createElement('b');
  b.textContent=(kitNombre?'Para tu '+kitNombre+': ':'')
    +'te sugerimos '+n+(n===1?' dije':' dijes');
  banner.appendChild(b);
  banner.appendChild(document.createTextNode(
    ', resaltados abajo. Agrega los que quieras, cámbialos por otros, o ninguno — tú decides.'));
  full.insertBefore(banner, full.firstChild);
}

/* Panel de tallas dentro de la tarjeta del brazalete. */
function pintarTallas(p,id){
  let caja=p.querySelector('.tallas');
  const disp=tallasLibres(id);
  if(!disp){ if(caja) caja.remove(); return; }   // sin inventario, sin panel
  if(!caja){
    caja=document.createElement('div');
    caja.className='tallas'; caja.hidden=true;
    caja.innerHTML='<p class="tallas-t">Elige tu talla</p><div class="tallas-row"></div>'+
      '<p class="tallas-ayuda">Mide tu muñeca y súmale 2 cm. '+
      '<a href="#talla">¿Qué talla es la mía?</a></p>';
    p.querySelector('.pc-body').appendChild(caja);
  }
  const fila=caja.querySelector('.tallas-row');
  fila.innerHTML='';
  TALLAS.forEach(t=>{
    const hay=disp.indexOf(t)>=0;
    const b=document.createElement('button');
    b.type='button'; b.className='tbtn';
    b.textContent=t;
    b.dataset.talla=t; b.dataset.para=id;
    if(!hay){ b.setAttribute('aria-disabled','true'); b.title='Talla '+t+' cm sin unidades'; }
    const nb=nBase(id,t);
    if(nb) b.classList.add('is-on');
    if(nb>1) b.dataset.n='×'+nb;
    b.setAttribute('aria-label','Talla '+t+' centímetros'+(hay?'':', sin unidades'));
    fila.appendChild(b);
  });
}

/* Venta cruzada de la página de un anillo (#charms-sugeridos): llegan 16
   candidatas y se ven las 8 primeras con unidades reales; sin inventario, las 8
   primeras. */
function pintarSugeridos(){
  const g=document.querySelector('#charms-sugeridos .grid'); if(!g) return;
  let n=0;
  [...g.children].forEach(t=>{ const ve=!agotado(t.dataset.id)&&n<8; t.hidden=!ve; if(ve) n++; });
}

/* El precio de cada tarjeta, desde DATA. El HTML ya lo trae escrito
   (herramientas/precios_tarjetas.py), así que normalmente esto no cambia nada:
   existe para el día en que vence la oferta, cuando las páginas siguen
   diciendo el precio rebajado hasta que alguien las regenere. */
function pintarPrecios(){
  document.querySelectorAll('.pc[data-id]').forEach(p=>{
    const id=p.dataset.id, x=CH[id]||PU[id]||ANI[id], el=p.querySelector('.pc-price');
    if(!x||!el) return;
    const h=precioHTML(x);
    if(el.dataset.pr!==h){ el.dataset.pr=h; if(el.innerHTML!==h) el.innerHTML=h; }
  });
  /* El rótulo de cada nivel de brazaletes es el precio de su primera tarjeta. */
  document.querySelectorAll('.tier').forEach(t=>{
    const el=t.querySelector('.tier-price'), c=t.querySelector('.pc[data-id]'), x=c&&PU[c.dataset.id];
    if(!el||!x) return;
    const h=precioHTML(x);
    if(el.dataset.pr!==h){ el.dataset.pr=h; if(el.innerHTML!==h) el.innerHTML=h; }
  });
}
function pintarTarjetas(){
  pintarSugeridos();
  pintarPrecios();
  document.querySelectorAll('.pc').forEach(p=>{
    const id=p.dataset.id;
    if(!id||id==='letras') return;
    if(p.classList.contains('pc--anillo')){ pintarAnillo(p); return; }
    const esBrazalete=p.classList.contains('pc--b');
    const veces=sel.filter(x=>x===id).length;
    const on=bases.some(x=>x.id===id)||veces>0;
    const sinStock=agotado(id);
    p.classList.toggle('is-sel',on);
    p.classList.toggle('is-out',sinStock);
    p.classList.toggle('is-sug',!on&&!sinStock&&kitSug.indexOf(id)>=0);
    etiquetaStock(p,id);
    if(esBrazalete) pintarTallas(p,id);

    const b=p.querySelector('.pc-add'); if(!b) return;
    const pie=b.parentNode;
    let enc=pie.querySelector('.pc-encargo');
    if(sinStock){
      b.setAttribute('aria-disabled','true');
      b.textContent=fueraTxt(id);
      /* Antes: enlace «Pedir por encargo» a WhatsApp. Ahora abre la ventana
         de «Avísame», que guarda el celular con permiso (el encargo por
         WhatsApp sigue dentro de la ventana). */
      if(!enc){
        enc=document.createElement('button');
        enc.type='button'; enc.className='pc-encargo';
        enc.textContent='Avísame cuando llegue';
        pie.appendChild(enc);
      }
      enc.dataset.avisame=id;
    }else{
      b.removeAttribute('aria-disabled');
      if(enc) enc.remove();
      if(esBrazalete){
        const tx=tallasTexto(basesDe(id));
        b.textContent=on?('Elegido ✓'+(tx?' · '+tx:'')):'Elegir';
      }else{
        const lleno=veces>=tope(id);
        b.textContent=on?('Agregado'+(veces>1?' ×'+veces:'')):'Agregar';
        if(lleno&&veces>0){ b.setAttribute('aria-disabled','true'); b.title='No hay más unidades'; }
        else b.removeAttribute('title');
      }
    }
  });
}

/* Anillos (2026-11-01): una tarjeta por modelo y cada talla es una pieza propia
   (anillo-<modelo>-t<talla>), así el carrito, el cobro y la reserva de
   inventario los tratan como cualquier charm. Aquí solo se pinta el selector:
   talla agotada bloqueada, la elegida marcada. */
function pintarAnillo(p){
  let alguna=false, todas=true;
  p.querySelectorAll('.abtn').forEach(b=>{
    const id=b.dataset.add;
    if(!b.dataset.t) b.dataset.t=b.textContent.trim();
    const t=b.dataset.t;
    if(!CH[id]){ b.hidden=true; return; }
    const veces=sel.filter(x=>x===id).length, sinStock=agotado(id);
    if(veces) alguna=true;
    if(!sinStock) todas=false;
    b.innerHTML=t+(sinStock?'<small>agotada</small>':(veces?'<small>✓</small>':''));
    b.classList.toggle('is-on',veces>0);
    if(sinStock||veces>=tope(id)) b.setAttribute('aria-disabled','true');
    else b.removeAttribute('aria-disabled');
    b.setAttribute('aria-label','Talla '+t+(sinStock?', agotada':veces?', en tu pedido':''));
  });
  p.classList.toggle('is-sel',alguna);
  p.classList.toggle('is-out',todas);
}

function pintarLetras(){
  const g=document.getElementById('letras-grid'); if(!g) return;
  if(!g.dataset.listo){
    LETRAS.forEach(L=>{
      const b=document.createElement('button');
      b.type='button'; b.className='lbtn'; b.dataset.letra=L;
      g.appendChild(b);
    });
    g.dataset.listo='1';
  }
  g.querySelectorAll('.lbtn').forEach(b=>{
    const id='letra-'+b.dataset.letra;
    const veces=sel.filter(x=>x===id).length;
    const sinStock=agotado(id);
    b.innerHTML=b.dataset.letra.toUpperCase()+
      (sinStock?'<small>agotada</small>':(veces?'<small>×'+veces+'</small>':''));
    b.classList.toggle('is-on',veces>0);
    if(sinStock||veces>=tope(id)) b.setAttribute('aria-disabled','true');
    else b.removeAttribute('aria-disabled');
    b.setAttribute('aria-label','Inicial '+b.dataset.letra.toUpperCase()+
      (sinStock?', agotada':', '+cop(CH[id].p)));
  });
  /* El precio de la tarjeta sale de DATA, no del HTML: estuvo escrito a mano
     en $76.000 mientras se cobraban $86.000 (alza del 2026-09-13). */
  const meta=document.querySelector('.pc[data-id="letras"] .pc-meta');
  if(meta&&LETRAS.length){
    const h=LETRAS.length+' iniciales · '+precioHTML(CH['letra-'+LETRAS[0]])+' cada una';
    if(meta.dataset.pr!==h){ meta.dataset.pr=h; meta.innerHTML=h; }
  }
}

/* ——— ficha de producto ——— */
let fichaId=null, fichaGal=null, ppGal=null;
/* La galería de la ficha. Recibe la <img> de la tarjeta —que es la foto
   principal, la misma que ya se está viendo— y le añade las vistas extra. */
function pintarGaleria(id, img, nombre){
  const ph=$('#fx-ph'), mini=$('#fx-mini');
  const alt=nombre.replace(/"/g,'&quot;');
  if(!img){
    ph.innerHTML='<span class="nofoto-m" aria-hidden="true">'+nombre.trim().charAt(0).toUpperCase()+'</span>';
    mini.innerHTML=''; mini.hidden=true;
    return;
  }
  const g=armarGaleria(ph, mini, id, img.getAttribute('src'), nombre,
      { ids:true, precargar:true, visible:()=>!$('#ficha').hidden });
  if(!g) ph.innerHTML='<img src="'+hdDe(img.getAttribute('src'))+'" alt="'+alt+'">';
  return g;
}

/* Una galería deslizable —fotos y video— dentro de `ph`, con sus miniaturas
 * en `mini`. La usan la ficha y, desde el 2026-10-01, la propia página de la
 * pieza (pedido del propietario: «que salga para deslizar» sin abrir nada).
 * Devuelve null si la pieza solo tiene una foto: entonces no hay galería que
 * pintar, y una tira de un elemento promete algo que no hay.
 *
 * El video solo corre mientras su lámina se ve y `op.visible()` dice que la
 * galería está a la vista; si no, queda en pausa. `op.precargar` lo baja de una
 * vez (la ficha: quien la abrió ya pidió ver esta pieza); sin él se baja al
 * primer toque sobre la galería, de modo que la página no gasta datos en un
 * video que nadie va a deslizar. */
function armarGaleria(ph, mini, id, src0, nombre, op){
  const alt=nombre.replace(/"/g,'&quot;');
  const extra=FOTOS[id]||[], conVideo=VIDEOS.has(id), masVid=VIDEOS_EXTRA[id]||[];
  if(!extra.length&&!conVideo&&!masVid.length){ mini.innerHTML=''; mini.hidden=true; return null; }
  /* La version va en la URL a proposito: las fotos se sirven con max-age
     de una semana y conservan el nombre al cambiar, asi que sin esto una
     clienta que ya visito la tienda seguiria viendo la foto vieja hasta
     siete dias. Al cambiar una foto hay que subir V. */
  const fuentes=[{src:hdDe(src0)}].concat(extra.map(f=>({src:'assets/'+f+'?v=20260822'})));
  /* El video va segundo: la galería abre en la foto de siempre, y lo
     siguiente que se ve al deslizar es la pieza en movimiento. */
  if(conVideo) fuentes.splice(1,0,{src:vidPortada(id),video:vidSrc(id)});
  if(masVid.length) fuentes.splice(1,0,...masVid.map(v=>({src:'assets/vid-'+v+'.webp?v=20261101',video:'media/joya-'+v+'.mp4'})));
  const n=fuentes.length;
  ph.innerHTML='<div class="fx-gal"'+(op.ids?' id="fx-gal"':'')+'>'
    + fuentes.map((f,i)=>f.video
        ? '<figure class="fx-vid"><video muted loop playsinline preload="none" poster="'+f.src+'"'
          +' aria-label="Video de '+alt+'"'+(quietoPorPreferencia?' controls':'')+'>'
          +'<source src="'+f.video+'" type="video/mp4"></video></figure>'
        : '<figure><img src="'+f.src+'" alt="'+alt
          +(i?' — vista '+(i+1):'')+'" loading="'+(i?'lazy':'eager')+'" decoding="async"></figure>').join('')
    + '</div><div class="fx-pts"'+(op.ids?' id="fx-pts"':'')+' aria-hidden="true">'
    + fuentes.map((_,i)=>'<i'+(i?'':' class="is-on"')+'></i>').join('')+'</div>';
  mini.innerHTML=fuentes.map((f,i)=>
    '<button type="button" data-i="'+i+'"'+(i?'':' class="is-on"')
    +(f.video?' data-video':'')
    +' aria-label="'+(f.video?'Ver el video':'Ver foto '+(i+1)+' de '+n)+'">'
    +'<img src="'+f.src+'" alt="" loading="lazy"></button>').join('');
  mini.hidden=false;

  const gal=ph.querySelector('.fx-gal'), pts=[...ph.querySelector('.fx-pts').children], btns=[...mini.children];
  /* Puede haber varios videos: corre solo el de la lámina que se ve. */
  const vids=[...gal.querySelectorAll('figure')].map(f=>f.querySelector('video'));
  const vid=vids.find(v=>v)||null;
  const bajar=v=>{ v=v||vid; if(v&&!quietoPorPreferencia&&v.preload!=='auto') v.preload='auto'; };
  if(op.precargar) bajar();
  let activa=0;
  const ajustar=()=>{
    if(!vid||quietoPorPreferencia) return;
    vids.forEach((v,j)=>{ if(!v) return;
      if(j===activa&&op.visible()){ bajar(v); v.play().catch(()=>{ v.controls=true; }); }
      else v.pause(); });
  };
  const marcar=i=>{
    activa=Math.max(0,Math.min(n-1,i));
    pts.forEach((x,j)=>x.classList.toggle('is-on',j===activa));
    btns.forEach((x,j)=>x.classList.toggle('is-on',j===activa));
    ajustar();
  };
  /* La posición se lee del scroll y no de un contador propio: el dedo puede
     dejar la tira a medio camino, y un contador se desincroniza en cuanto eso
     pasa. El ancho de la caja es el paso. */
  gal.addEventListener('scroll',()=>marcar(Math.round(gal.scrollLeft/gal.clientWidth)),{passive:true});
  gal.addEventListener('pointerdown',bajar,{passive:true});
  mini.onclick=e=>{
    const b=e.target.closest('[data-i]'); if(!b) return;
    bajar();
    gal.scrollTo({left:gal.clientWidth*(+b.dataset.i), behavior:'smooth'});
  };
  return { gal, ajustar, activa:()=>activa,
    ir:i=>{ gal.scrollTo({left:gal.clientWidth*i,behavior:'instant'}); marcar(i); } };
}

/* La tarjeta de una pieza. Las iniciales comparten la tarjeta «letras» en la
   portada, pero en su propia página de producto tienen una tarjeta suya. */
function tarjetaDe(id){
  return document.querySelector('.pc[data-id="'+CSS.escape(id)+'"]')
    || (/^letra-/.test(id)?document.querySelector('.pc[data-id="letras"]'):null);
}
function familiaDe(id){ const s=STOCK?STOCK[id]:null; return s&&s.familia?FAMILIAS[s.familia]:null; }

/* Disponibilidad y ficha técnica de una pieza. Las usan la ficha emergente y
   la página de producto: el material se escribe en UN solo sitio, porque dos
   copias ya dejaron una vez afirmaciones de 925 en brazaletes. */
function estadoDe(id){
  /* Es el texto de disponibilidad de la ficha y de la página de producto: la
     misma regla que la etiqueta de las tarjetas, solo con dato real. Ocultar
     el botón de compra no depende de esto sino de agotado(). */
  if(ANI[id]){
    if(!ANI[id].tallas.some(real)) return {t:'',k:''};
    if(agotado(id)) return {t:'Agotado — puedes pedirlo por encargo',k:'out'};
    return {t:'Disponible en talla '+ANI[id].tallas.filter(t=>!agotado(t)).map(t=>t.replace(/^.*-t/,'')).join(', '),k:'ok'};
  }
  if(pronto(id)) return {t:'Próximamente — escríbenos y te avisamos cuando llegue',k:'out'};
  if(!real(id)) return {t:'',k:''};
  if(agotado(id)) return {t:'Agotado — puedes pedirlo por encargo',k:'out'};
  if(PU[id]) return {t:'Disponible en talla '+(tallasLibres(id)||[]).join(', ')+' cm',k:'ok'};
  const u=unidades(id);
  return u!==null&&u<=2 ? {t:u===1?'Queda 1 unidad':'Quedan '+u+' unidades',k:'few'} : {t:'Disponible',k:'ok'};
}
function specsDe(id){
  const filas=[], fam=familiaDe(id);
  const fila=(k,v)=>filas.push('<div><dt>'+k+'</dt><dd>'+v+'</dd></div>');
  if(ANI[id]){
    fila('Material','Plata Esterlina 925 verificada, con sello grabado');
    fila('Tallas','5, 6, 7 y 8. Elige la tuya en los botones de arriba');
    fila('Ajuste','Talla fija: no es ajustable. La plata 925 no se debe abrir ni forzar');
    fila('Sello','S925 grabado por dentro del aro');
    fila('Piedras','Circones (zirconia cúbica) engastados');
    fila('Sin níquel','Libre de níquel y plomo — apta para pieles sensibles');
    return filas.join('');
  }
  if(PU[id]){
    fila('Material','Base de latón de calidad joyería con baño de plata certificado y capa protectora e-coating');
    fila('Tallas','17 a 21 cm. <a href="#talla" class="talla-link" style="margin:0">¿Cuál es la mía?</a>');
  }else{
    fila('Material','Plata Esterlina 925 verificada, con sello grabado');
    if(fam){
      fila('Tipo de pieza',fam.n+' — '+fam.d);
      if(fam.mide) fila('Mide la pieza',fam.mide);
      fila('Ocupa en la pulsera',fam.ocupa);
    }
  }
  fila('Compatible','Con brazaletes Zephora y con pulseras de sistema modular, incluidas las de Pandora');
  fila('Sin níquel','Libre de níquel y plomo — apta para pieles sensibles');
  return filas.join('');
}
/* En una página de producto, su bloque de disponibilidad y ficha técnica.
   Se repinta al llegar el inventario (la familia de la pieza sale de ahí).
   Antes había aquí un estadoPagina() propio, con su propia copia de la
   disponibilidad real solo para esta pieza: era un segundo camino al mismo
   dato, y por eso la página decía «Agotado» mientras la tarjeta de la misma
   joya decía «Última unidad». Ahora todo pasa por estadoDe() y agotado(). */
function pintarPagina(){
  const id=document.body.dataset.producto, specs=$('#pp-specs'), est=$('#pp-est');
  if(!id||!specs||!est) return;
  specs.innerHTML=specsDe(id);
  const fam=familiaDe(id), desc=$('#pp-desc');
  if(desc) desc.textContent=fam?fam.n+' — '+fam.d:'';
  const e2=estadoDe(id), fuera=agotado(id);
  const compra=$('#pp-compra'), sin=$('#pp-agotado'), enc=$('#pp-encargo');
  if(compra) compra.hidden=fuera;
  if(sin) sin.hidden=!fuera;
  if(enc) enc.href=waEncargo((PU[id]||CH[id]||ANI[id]).n,id);
  /* El texto de la página lo escribe gen_productos.py para una agotada; si
     viene en camino, se dice eso. */
  if(sin&&enc&&pronto(id)){
    if(sin.firstChild&&sin.firstChild.nodeType===3) sin.firstChild.textContent='Esta pieza llega pronto. ';
    enc.textContent='Escríbenos y te avisamos cuando llegue';
  }
  /* En la página de un brazalete, la talla es lo primero que hay que elegir:
     el panel sale abierto en vez de esconderse tras «Elegir». */
  const t=tarjetaDe(id), tallas=t&&t.querySelector('.tallas');
  if(tallas&&!t.dataset.abierta){ tallas.hidden=false; t.dataset.abierta='1'; }
  est.textContent=e2.t; est.className='fx-est'+(e2.k?' fx-est--'+e2.k:'');
}

/* ——— Página de producto: datos reales, paquetes y reseñas ——— */
const PP=document.body.dataset.producto;
const estrellasHTML=n=>{ let s=''; for(let i=1;i<=5;i++) s+='<svg viewBox="0 0 24 24" width="15" height="15"'
  +(i<=Math.round(n)?'':' class="est-off"')+' aria-hidden="true"><path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7L12 17.5 5.8 21.2l1.6-7L2 9.2l7.1-.6z"/></svg>';
  return s; };
const escHTML=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ——— Reseñas de la tienda ——— */
const pintarResenas=d=>{
  if(!d||!d.total) return;
  const prom=d.promedio.toFixed(1).replace('.',','), txt=' '+prom+' · '+d.total+(d.total===1?' reseña':' reseñas');
  const top=$('#pp-estrellas');
  if(top){ top.innerHTML=estrellasHTML(d.promedio)+'<span>'+txt+'</span>'; top.hidden=false; }
  const res=$('#rp-resumen'); if(res) res.innerHTML=estrellasHTML(d.promedio)+'<span>'+txt+'</span>';
  const lista=$('#rp-lista');
  if(lista) lista.innerHTML=d.resenas.map(r=>'<figure class="rp-it"><div class="estrellas">'+estrellasHTML(r.estrellas)+'</div>'
    +'<blockquote>'+escHTML(r.texto)+'</blockquote>'+mediosResena(r)+'<figcaption><b>'+escHTML(r.nombre)+'</b>'
    +(r.ciudad?' · '+escHTML(r.ciudad):'')+(r.verificada?' · <span class="rp-ok">✓ Compra verificada</span>':'')
    +'</figcaption></figure>').join('');
};
/* Fotos y video de una reseña (ENCARGO-FICHA-2 § 3). Solo rutas de la propia
   función: nada que venga en el JSON se pinta como URL ajena. */
const propia=u=>typeof u==='string'&&/^\/resenas\?medio=[^"'<>\s]+$/.test(u);
const mediosResena=r=>{
  const fotos=(r.fotos||[]).filter(propia);
  /* Botón y no enlace (pedido del propietario, 2026-09-27): abrir la foto
     en otra pestaña hacía que algunos celulares la descargaran. Ahora se
     amplía en el visor de la página (#lb), el mismo de los testimonios. */
  return (fotos.length?'<div class="rp-fotos">'+fotos.map(u=>'<button type="button" class="rp-foto" aria-label="Ampliar foto"><img src="'+u
      +'" alt="Foto de '+escHTML(r.nombre)+'" loading="lazy" decoding="async"></button>').join('')+'</div>':'')
    +(propia(r.video)?'<video class="rp-video" src="'+r.video+'" controls playsinline preload="none" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback></video>':'');
};
/* Todas las reseñas de la tienda, en cualquier ficha (decisión del
   propietario, 2026-09-26): el promedio de arriba es el de la tienda. Y en
   cualquier página que traiga la lista —desde el 2026-09-27 también
   kits.html—, no solo en las fichas. */
if($('#rp-lista')||$('#pp-estrellas')||$('#tst-rail')) fetch('.netlify/functions/resenas').then(r=>r.ok?r.json():null)
  .then(d=>{ contarFijas(d); pintarResenas(d); sumarAlCarrusel(d); }).catch(()=>{});
/* Lo que se cuenta es lo que se ve (propietario, 2026-10-06): las tarjetas
   fijas del carrusel también son reseñas de clientas, así que entran en el
   total y en el promedio; si no, la página mostraría más de las que dice. */
function contarFijas(d){
  const fijas=[...document.querySelectorAll('#tst-rail > .tst')];
  if(!d||!fijas.length) return;
  const suma=fijas.reduce((n,t)=>{ const e=t.querySelector('.estrellas'); return n+(parseInt(e&&e.getAttribute('aria-label'),10)||5); },0);
  d.promedio=Math.round((d.promedio*d.total+suma)/(d.total+fijas.length)*10)/10;
  d.total+=fijas.length;
}

/* Carrusel de reseñas de la portada (#tst-rail, pedido del propietario,
   2026-10-02). Detrás de las tres fijas van las reseñas aprobadas que traen
   foto, con la primera foto arriba: todas las tarjetas iguales. Las que son
   solo texto siguen en la lista de cada ficha; aquí, sin foto, la tarjeta
   quedaría coja al lado de las demás. Los puntos de abajo dicen en cuál va. */
/* Con todas las reseñas a la vista son más de cien tarjetas: un punto por
   tarjeta llenaría filas enteras, así que pasado un puñado van «12 / 178». */
const MAX_PUNTOS=12;
function puntosCarrusel(){
  const rail=$('#tst-rail'), pts=$('#tst-pts'); if(!rail||!pts) return;
  const n=rail.children.length;
  pts.classList.toggle('tst-pts--n',n>MAX_PUNTOS);
  pts.innerHTML=n>1&&n<=MAX_PUNTOS?'<i></i>'.repeat(n):'';
  marcarPunto();
}
function marcarPunto(){
  const rail=$('#tst-rail'), pts=$('#tst-pts'); if(!rail||!pts||!rail.children.length) return;
  const n=rail.children.length;
  const ancho=rail.firstElementChild.getBoundingClientRect().width+12;
  const fin=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-4;
  const i=fin?n-1:Math.min(n-1,Math.round(rail.scrollLeft/ancho));
  if(n>MAX_PUNTOS){ pts.textContent=(i+1)+' / '+n; return; }
  [...pts.children].forEach((p,k)=>p.classList.toggle('is-on',k===i));
}
function sumarAlCarrusel(d){
  const rail=$('#tst-rail');
  if(!rail||!d||!d.total) return;
  const prom=$('#tst-prom');
  if(prom){ prom.innerHTML=estrellasHTML(d.promedio)+'<span>'+d.promedio.toFixed(1).replace('.',',')+' de 5 · '
    +d.total+(d.total===1?' reseña':' reseñas')+' en la página</span>'; prom.hidden=false; }
  /* Todas las reseñas de la tienda (pedido del propietario, 2026-10-02: en la
     ficha esta sección reemplazó a la lista «Todas las reseñas de la tienda»),
     en el orden en que llegan: el servidor ya pone primero las de mejor foto
     con joyas de la tienda actual (2026-10-06). Las de solo texto llevan en
     el lugar de la foto un recuadro con comillas del mismo tamaño, para que
     todas las tarjetas sigan siendo iguales; las de solo foto, sin cita. */
  const conFoto=r=>(r.fotos||[]).some(propia);
  d.resenas.filter(r=>r.texto||conFoto(r)).forEach(r=>{
    const f=document.createElement('figure'); f.className='tst'+(conFoto(r)?'':' tst--txt');
    f.innerHTML=(conFoto(r)
      ? '<button type="button" class="rp-foto tst-ph" aria-label="Ampliar foto"><img src="'+r.fotos.filter(propia)[0]
        +'" alt="Foto de '+escHTML(r.nombre)+'" loading="lazy" decoding="async"></button>'
      : '<div class="tst-ph tst-ph--txt" aria-hidden="true"><span>“</span></div>')
      +'<div class="tst-tx"><div class="estrellas" aria-label="'+(+r.estrellas||5)+' de 5 estrellas">'+estrellasHTML(r.estrellas)+'</div>'
      +(r.texto?'<blockquote>'+escHTML(r.texto)+'</blockquote>':'')+'<figcaption><span class="rev-name">'+escHTML(r.nombre)+'</span>'
      +'<span class="rev-city">'+(r.ciudad?escHTML(r.ciudad)+' · ':'')+(r.verificada?'Compra verificada':'Reseña en la página')+'</span></figcaption></div>';
    rail.appendChild(f);
  });
  puntosCarrusel();
  /* Las flechas calculan si hay más a la derecha al cargar y al cambiar el
     tamaño; con tarjetas nuevas, hay que pedírselo. */
  dispatchEvent(new Event('resize'));
}
if($('#tst-rail')){ puntosCarrusel(); $('#tst-rail').addEventListener('scroll',marcarPunto,{passive:true}); }

if(PP&&(CH[PP]||PU[PP])){
  /* «N personas compraron esta pieza este mes»: de pedidos reales, y solo con
     N ≥ 3 (lo filtra el servidor). Sin dato, no se dice nada. */
  fetch('.netlify/functions/vendidas').then(r=>r.ok?r.json():null).then(d=>{
    const n=d&&d.ventas&&d.ventas[PP], el=$('#pp-vendidas');
    if(el&&n>=3){ el.textContent=n+' personas compraron esta pieza este mes'; el.hidden=false; }
  }).catch(()=>{});

  /* Paquetes: al elegir 2, 3 o 4, se abren los charms para completarlo. */

  /* Reseña: se manda a moderación. El enlace del correo de entrega trae
     ?resena=<referencia>.<firma> y eso la marca como compra verificada. */
  const aDataURL=file=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(file); });
  const reducirFoto=file=>new Promise((ok,no)=>{
    const u=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas');
      c.width=Math.round(img.naturalWidth*k); c.height=Math.round(img.naturalHeight*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg',0.82)); };
    img.onerror=()=>{ URL.revokeObjectURL(u); no(new Error('foto')); };
    img.src=u; });
  const duracion=file=>new Promise(ok=>{ const u=URL.createObjectURL(file), v=document.createElement('video');
    v.preload='metadata'; v.onloadedmetadata=()=>{ URL.revokeObjectURL(u); ok(v.duration||0); };
    v.onerror=()=>{ URL.revokeObjectURL(u); ok(0); }; v.src=u; });
  const f=$('#rp-form');
  if(f){
    const q=new URL(location.href).searchParams.get('resena');
    if(q){ const d=$('#rp-escribir'); if(d){ d.open=true; setTimeout(()=>d.scrollIntoView({block:'start'}),300); } }
    f.addEventListener('submit',async e=>{
      e.preventDefault();
      const msg=f.querySelector('.rp-msg'), est=+((f.querySelector('input[name=estrellas]:checked')||{}).value||0);
      if(!est){ msg.textContent='Elige de 1 a 5 estrellas.'; return; }
      if(f.texto.value.trim().length<10){ msg.textContent='Cuéntanos un poco más (10 letras o más).'; return; }
      if(f.nombre.value.trim().length<2){ msg.textContent='Falta tu nombre.'; return; }
      /* Adjuntos: hasta 3 fotos, reducidas aquí a 1600 px (una función de
         Netlify recibe ~6 MB por envío), y un video de hasta 20 s y 3,5 MB. */
      const archivosFoto=[...(f.fotos&&f.fotos.files||[])], archivoVideo=f.video&&f.video.files[0];
      if(archivosFoto.length>3){ msg.textContent='Puedes adjuntar hasta 3 fotos.'; return; }
      if(archivoVideo&&archivoVideo.size>3.5*1024*1024){
        msg.textContent='Tu video pesa '+(archivoVideo.size/1048576).toFixed(1).replace('.',',')+' MB y el máximo es 3,5 MB. Prueba con uno más corto, o envía tu reseña con fotos.'; return; }
      if(archivoVideo&&(await duracion(archivoVideo))>20.5){ msg.textContent='El video puede durar hasta 20 segundos.'; return; }
      const b=f.querySelector('button[type=submit]'); b.disabled=true; msg.textContent='Enviando…';
      let fotos, video=null;
      try{ fotos=await Promise.all(archivosFoto.map(reducirFoto)); if(archivoVideo) video=await aDataURL(archivoVideo); }
      catch(err){ msg.textContent='No pudimos leer una de las fotos. Prueba con una foto JPG o PNG.'; b.disabled=false; return; }
      try{
        const r=await fetch('resenas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
          producto:PP,estrellas:est,texto:f.texto.value,nombre:f.nombre.value,ciudad:f.ciudad.value,web:f.web.value,resena:q||'',
          fotos:fotos,video:video})});
        const d=await r.json().catch(()=>({}));
        if(!r.ok){ msg.textContent=d.error||'No se pudo enviar. Intenta de nuevo.'; b.disabled=false; return; }
        f.innerHTML='<p class="rp-gracias"><b>¡Gracias!</b> Tu reseña queda en revisión y la publicamos en cuanto la aprobemos.</p>';
      }catch(err){ msg.textContent='Sin conexión. Intenta de nuevo.'; b.disabled=false; }
    });
  }
}

function abrirFicha(id, lamina){
  const esB=!!PU[id], p=esB?PU[id]:CH[id];
  if(!p) return;
  /* Se repinta abierta tras agregar y al llegar el inventario: eso no es
     otra vista. Y en su propia página de producto ya se contó al cargar. */
  const yaAbierta=!$('#ficha').hidden;
  if((!yaAbierta||fichaId!==id) && id!==document.body.dataset.producto) verPieza(id);
  fichaId=id;
  const tarjeta=tarjetaDe(id);
  /* Sin tarjeta en la página (la vitrina de una ficha o de los kits), la foto
     sale del catálogo: si no, la ficha abría con un monograma. */
  let img=tarjeta&&tarjeta.querySelector('.pc-img img');
  if(!img){ const src=imgDe(id); if(src){ img=new Image(); img.src=src; } }
  const fam=familiaDe(id);

  fichaGal=pintarGaleria(id, img, p.n);
  $('#fx-tipo').textContent = esB ? 'Brazalete' : (fam?fam.n:'Charm');
  $('#fx-n').textContent = p.n.replace(/^Pulsera /,'');
  $('#fx-p').innerHTML = precioHTML(p);

  const e=estadoDe(id), est=$('#fx-est');
  est.textContent=e.t; est.className='fx-est'+(e.k?' fx-est--'+e.k:'');

  $('#fx-specs').innerHTML=specsDe(id);
  $('#fx-nota').textContent = esB ? '' : 'Medidas aproximadas por tipo de pieza, no medición individual.';

  const add=$('#fx-add'), sinStock=agotado(id);
  add.hidden=esB;
  if(!esB){
    const lleno=sel.filter(x=>x===id).length>=tope(id);
    add.textContent = sinStock ? fueraTxt(id) : (lleno?'Sin más unidades':'Agregar a mi pulsera');
    if(sinStock||lleno) add.setAttribute('aria-disabled','true'); else add.removeAttribute('aria-disabled');
  }
  const pag=$('#fx-pag');
  pag.href='producto-'+encodeURIComponent(id)+'.html';
  pag.hidden = id===document.body.dataset.producto;
  const fw=$('#fx-wa');
  fw.hidden=!sinStock;
  if(sinStock) fw.href=waEncargo(p.n,id);

  $('#ficha').hidden=false;
  if(ppGal) ppGal.ajustar();   /* el video de la página se pausa bajo la ficha */
  /* Solo al abrirse: repintada (tras agregar o al llegar el inventario) ya
     tiene su bloqueo, y sumar otro dejaba el fondo trabado —sin scroll y con
     la suscripción esperando para siempre— al cerrarla. */
  if(!yaAbierta){ bloquearFondo(true); $('#fx-x').focus(); }
  /* Desde la galería de la página de la pieza, la ficha abre en la misma
     lámina que se estaba viendo (las dos tienen el mismo orden). Con la capa
     ya visible, para que la tira tenga ancho que medir. */
  if(lamina&&fichaGal) fichaGal.ir(lamina);
}
/* Bloqueo del fondo mientras hay una capa abierta (ficha o carrito).
 *
 * `body{overflow:hidden}` NO bloquea en Safari de iOS: el fondo sigue
 * arrastrándose por debajo, y como la capa es `position:fixed`, lo que el
 * cliente percibe es que la ficha "se traba" —el dedo mueve algo, pero no lo
 * que está mirando—. Reportado sobre iOS el 2026-09-22 con la ficha abierta.
 *
 * Lo único que lo bloquea de verdad en iOS es fijar el propio body. Al fijarlo
 * pierde su posición de scroll, así que hay que guardarla y devolverla al
 * cerrar; si no, cada vez que se cierra una ficha la página salta arriba y se
 * pierde el sitio de la rejilla donde estaba mirando.
 *
 * El contador existe porque las dos capas comparten el bloqueo y pueden
 * solaparse: abrir la ficha desde el carrito y cerrarla no debe soltar el
 * fondo mientras el carrito siga abierto. */
let fondoY = 0, fondoN = 0;
function bloquearFondo(v){
  if(v){
    if(fondoN++ === 0){
      fondoY = window.scrollY || document.documentElement.scrollTop || 0;
      document.body.style.top = '-' + fondoY + 'px';
      document.body.classList.add('sheet-open');
    }
    return;
  }
  if(fondoN === 0) return;
  if(--fondoN === 0){
    document.body.classList.remove('sheet-open');
    document.body.style.top = '';
    /* La lectura fuerza el recálculo de la maquetación ANTES de devolver el
       scroll. Sin ella, el body todavía no ha vuelto al flujo, la página mide
       una pantalla, y el navegador recorta la posición pedida a ese alto: se
       guardaban 3.339 px y se volvía a 1.942. Comprobado el 2026-09-22. */
    void document.body.offsetHeight;
    /* `behavior:'instant'` es obligatorio: `html{scroll-behavior:smooth}` hace
       que devolver la posición se convierta en un barrido de más de un
       segundo desde arriba. Es exactamente lo que el cliente ve como que la
       página "se queda corrida" al cerrar la ficha: no está trabada, está
       animándose. Se mide: al cerrar iba por 94 px y solo llegaba a los 3.339
       guardados pasado 1,2 s. */
    window.scrollTo({ top: fondoY, left: 0, behavior: 'instant' });
  }
}

function cerrarFicha(){
  $('#ficha').hidden=true; fichaId=null;
  document.querySelectorAll('#fx-ph video').forEach(v=>v.pause());
  if(ppGal) ppGal.ajustar();
  /* El bloqueo lo comparten la hoja del carrito y la ficha; lo lleva un
     contador, así que cerrar la ficha no suelta el fondo si la hoja sigue
     abierta detrás. */
  bloquearFondo(false);
}
$('#fx-x').onclick=cerrarFicha;
$('#ficha').addEventListener('click',e=>{ if(e.target.id==='ficha') cerrarFicha(); });
$('#fx-add').addEventListener('click',()=>{
  if(fichaId&&!bloqueado($('#fx-add'))) { sumarCharm(fichaId); abrirFicha(fichaId); }
});

function render(){
  const body=$('#sheet-body');
  body.innerHTML='';
  if(!bases.length&&!sel.length){
    body.innerHTML='<p class="s-empty">Aún no has elegido nada.<br>Toca "Elegir" en un brazalete o "Agregar" en un charm.</p>';
  }else{
    /* Las unidades que salen gratis van en su propia línea, con el precio
       tachado y «GRATIS»: si de tres Stitch uno es gratis, se ven «Stitch ×2»
       a precio normal y «Stitch» gratis, no un ×3 con un descuento sin dueño. */
    const libres={};
    const kB=b=>b.id+'|'+(b.talla||'');
    gratisDe(sel,bases,precioPieza).forEach(x=>{ const k=x.b?kB(x):x.id; libres[k]=(libres[k]||0)+1; });
    /* Los brazaletes: un renglón por cada uno, agrupados por modelo y talla en
       el orden en que se eligieron; los que salen gratis, al final de su
       grupo. La ✕ quita uno solo. En el último renglón del grupo, un enlace
       para llevar otro igual mientras queden unidades de esa talla. */
    const grupos=[];
    bases.forEach(b=>{ let g=grupos.find(x=>x.k===kB(b));
      if(!g){ g={k:kB(b),id:b.id,talla:b.talla,n:0}; grupos.push(g); } g.n++; });
    grupos.forEach(g=>{
      const gr=libres[g.k]||0;
      for(let i=0;i<g.n;i++){
        const r=fila(g.id,PU[g.id].n.replace(/^Pulsera /,''),
          'Brazalete · Baño de plata'+(g.talla?' · Talla '+g.talla+' cm':''),
          PU[g.id].p,()=>{quitarBase(g.id,g.talla);render()},i>=g.n-gr);
        if(i===g.n-1&&g.talla&&g.n<topeTalla(g.id,g.talla)&&bases.length<MAX_BRAZALETES){
          const m=document.createElement('button'); m.type='button'; m.className='srow-mas';
          m.textContent='+ Llevar otro igual';
          m.onclick=()=>sumarBase(g.id,g.talla);
          r.querySelector('.srow-n').appendChild(m);
        }
        body.appendChild(r);
        if(sinTalla({id:g.id,talla:g.talla})) body.appendChild(filaTalla(g.id,g.n>1));
      }
    });
    const cont={};
    sel.forEach(id=>cont[id]=(cont[id]||0)+1);
    Object.entries(cont).forEach(([id,n])=>{
      const g=libres[id]||0, pagas=n-g;
      const quitar=()=>{sel.splice(sel.lastIndexOf(id),1);render()};
      if(pagas) body.appendChild(fila(id,CH[id].n+(pagas>1?' ×'+pagas:''),(/^anillo-/.test(id)?'Anillo · Plata 925':'Charm · Plata 925'),CH[id].p*pagas,quitar));
      if(g) body.appendChild(fila(id,CH[id].n+(g>1?' ×'+g:''),(/^anillo-/.test(id)?'Anillo · Plata 925':'Charm · Plata 925'),CH[id].p*g,quitar,true));
    });
  }
  /* El kit que se pidió desde la ficha antes de tener la pieza en el carrito. */
  if(empPend&&emp.length<bases.length+sel.length&&empHay(empPend)>empPuestos(empPend)){ emp.push(empPend); empPend=null; }
  /* A lo sumo un kit de empaque por joya: al quitar piezas, sobran kits. */
  if(emp.length>bases.length+sel.length) emp.length=bases.length+sel.length;

  const nC=sel.length;
  const brutoC=sel.reduce((s,id)=>s+CH[id].p,0);
  const brutoB=bases.reduce((s,b)=>s+PU[b.id].p,0);
  const piezas=nC+bases.length;
  const gratisLista=gratisDe(sel,bases,precioPieza);
  const nGratis=gratisLista.length;
  const desc=gratisLista.reduce((s,x)=>s+x.p,0);
  /* El umbral de envío gratis se mide sobre la mercancía, no sobre el total:
     de lo contrario el propio envío ayudaría a alcanzarlo. */
  const subtotal=brutoC+brutoB-desc;
  const ahorro=desc;
  /* libre: con ENVIO_GRATIS_DESDE piezas o más no se paga envío, sea cual sea
     el pago. */
  const libre=piezas>=ENVIO_GRATIS_DESDE;
  const envio=(subtotal<=0||libre)?0:ENVIO[pago];
  /* Los kits de empaque no son mercancía para la promo ni para el envío: se
     suman aparte, al precio que les toque según lo que sumen las joyas. */
  const empU=empPrecio(subtotal), empTot=emp.length*empU;
  const total=subtotal+envio+empTot;
  { const cE={}; emp.forEach(id=>{ cE[id]=(cE[id]||0)+1; });
    Object.keys(cE).forEach(id=>{
      const n=cE[id], r=document.createElement('div'); r.className='srow srow--emp';
      r.innerHTML=empMini(id,46)
        +'<div class="srow-n">'+escHTML(empCorto(id))+(n>1?' ×'+n:'')+'<small>'+EMP_QUE[id]+'</small></div>'
        +'<span class="srow-p">'+(empU<EMPAQUE.precio?'<s>'+cop(EMPAQUE.precio*n)+'</s> ':'')+cop(empU*n)+'</span>'
        +'<button class="srow-x" type="button" aria-label="Quitar '+escHTML(EMP_N[id])+'">✕</button>';
      r.querySelector('.srow-x').onclick=()=>{ emp.splice(emp.lastIndexOf(id),1); render(); };
      body.appendChild(r);
    });
    let fe=document.getElementById('row-emp');
    if(!fe){ const env=$('#v-ship').parentNode; fe=document.createElement('div'); fe.className='tot-row'; fe.id='row-emp';
      fe.innerHTML='<span id="l-emp"></span><span id="v-emp"></span>'; env.parentNode.insertBefore(fe,env); }
    fe.hidden=!emp.length;
    if(emp.length){ $('#l-emp').textContent=emp.length>1?emp.length+' kits de empaque':'Kit de empaque'; $('#v-emp').textContent=cop(empTot); }
  }
  pintarEmpaque(piezas,subtotal);

  $('#l-b').textContent=!bases.length ? 'Brazalete'
    : bases.length>1 ? bases.length+' brazaletes'
    : PU[bases[0].id].n.replace(/^Pulsera /,'Brazalete ')+(bases[0].talla?' · '+bases[0].talla+' cm':'');
  $('#v-b').textContent=bases.length?cop(brutoB):'—';
  $('#l-c').textContent=nC?(nC+(nC===1?' charm':' charms')):'Charms';
  $('#v-c').textContent=nC?cop(brutoC):'—';
  $('#row-save').hidden=ahorro<=0;
  $('#l-save').textContent=nGratis>1?nGratis+' piezas gratis':'Pieza gratis';
  $('#v-save').textContent='− '+cop(ahorro);
  $('#v-tot').textContent=cop(total);
  pintarCuotasAddi(total);
  /* Lo que se ahorra por la promo, pegado al total: el total solo asustaba
     (2026-11-22). Solo la pieza gratis; el descuento de temporada ya se ve
     tachado en cada pieza. */
  retoquesDePago();
  const ta=document.getElementById('tot-ahorro');
  if(ta){ ta.hidden=ahorro<=0;
    if(ahorro>0) ta.innerHTML='Te ahorras <b>'+cop(ahorro)+'</b> · '+nGratis+(nGratis===1?' pieza gratis':' piezas gratis'); }

  const ship=$('#v-ship'), nota=$('#ship-note'), barra=$('#ship-bar');
  /* La barra de progreso era del umbral en pesos, que ya no existe: el envío
     gratis se gana por piezas y se dice con palabras. */
  barra.hidden=true;
  const relleno=barra.firstElementChild;
  const faltanEnvio=ENVIO_GRATIS_DESDE-piezas;
  if(subtotal<=0){
    ship.textContent='—'; ship.className='';
    nota.textContent=''; nota.className='ship-note'; relleno.style.width='0';
  }else if(libre){
    ship.textContent='Gratis'; ship.className='ship-ok';
    nota.textContent='✓ Tu pedido tiene envío gratis';
    nota.className='ship-note ship-ok'; relleno.style.width='100%';
  }else{
    ship.textContent=cop(envio); ship.className='';
    nota.textContent='Agrega '+(faltanEnvio===1?'1 pieza':faltanEnvio+' piezas')+' más y el envío te sale gratis';
    nota.className='ship-note ship-casi'; relleno.style.width='0';
  }

  pintarEnvioEnTotal(subtotal,envio,libre,faltanEnvio);

  /* Barra de progreso de la promo (pedido del propietario).
   *
   * Una casilla por pieza del tramo en curso —1, 2, 3, GRATIS hasta la
   * primera gratis; después 5, 6, GRATIS; desde 7, llena: es el máximo—. El aviso dice cuántas faltan para la próxima
   * gratis y, si ya tiene alguna, la celebra. Cuenta piezas —brazalete o
   * charm, da igual—: ni porcentajes ni montos. */
  const dn=$('#desc-nota'), dto=$('#hoja-dto');
  dto.hidden=!piezas;
  $('#hoja-dto-caja').hidden=!piezas;
  if(piezas){
    const t=tramoPromo(piezas), faltan=t.fin-piezas;
    /* Desde el 2026-11-22 son las seis casillas de la escalera (antes, una
       barrita por pieza del tramo): se ve de una vez hasta dónde llega la promo. */
    dto.innerHTML=escCasillas({gratis:gratisLista},'li');
    dto.classList.add('hoja-dto--esc');
    dto.style.setProperty('--n',6);
    const dt=document.querySelector('#hoja-dto-caja .hoja-dto-t'); if(dt) dt.textContent='Arma tu set · hasta 2 piezas GRATIS';
    dto.classList.toggle('is-max',t.completo);
    dn.classList.toggle('is-max',t.completo);
    dn.hidden=false;
    const pz=n=>n+(n===1?' pieza':' piezas');
    if(t.max){
      dn.innerHTML='¡Felicidades, tienes <b>'+pz(nGratis)+' GRATIS</b>, lo máximo de la promo!';
    }else if(t.completo){
      dn.innerHTML='¡Felicidades, tienes <b>'+pz(nGratis)+' GRATIS</b>! Con '+pz(t.sig[0]-piezas)+' más te salen '+t.sig[1]+' gratis.';
    }else{
      dn.innerHTML=(nGratis?'Ya tienes <b>'+pz(nGratis)+' GRATIS</b>. ':'')
        +(faltan===1?(nGratis?'¡Agrega <b>1 pieza más</b> y otra te sale GRATIS!':'¡Agrega <b>1 pieza más</b> para que te salga GRATIS!')
          :'¡Agrega <b>'+pz(faltan)+' más</b> y una te sale GRATIS!');
    }
  }else{
    dn.hidden=true;
  }

  /* Cada opción muestra lo que le costaría el envío a ESTE carrito, para que
     la diferencia se vea antes de elegir y no después. */
  const ant=$('#pb-ant'), con=$('#pb-con');
  if(subtotal<=0){
    ant.textContent=con.textContent='Envío gratis desde '+ENVIO_GRATIS_DESDE+' piezas';
    ant.className=''; con.className='';
  }else{
    ant.textContent=libre?'Envío GRATIS':'Envío '+cop(ENVIO.anticipado);
    con.textContent=libre?'Envío GRATIS':'Envío '+cop(ENVIO.contraentrega);
    ant.className=con.className=libre?'pb-gratis':'';
  }

  pintarTarjetas();
  pintarLetras();
  estadoVit();
  /* Las escaleras de la promo hablan de las joyas: «Vas en $X» va sin el kit. */
  const estPromo={piezas:piezas,nGratis:nGratis,total:subtotal+envio,ahorro:desc,gratis:gratisLista};
  pintarKitCampana(estPromo);
  pintarEscaleraPortada(estPromo);
  pintarEscaleraProducto(estPromo);
  pintarEscalerasSimples(estPromo);

  /* Lo que falta para el envío gratis, en la barra fija. Dentro de la hoja ya
     estaba, pero solo lo veía quien abría el detalle. */
  const unaEnvio=subtotal>0&&faltanEnvio===1;
  /* La promo manda sobre el envío en la barra fija: el envío gratis ya se dice
     en el banner y en la hoja, y «1 más y es GRATIS» es lo que hace sumar una. */
  const unaMas=piezas&&tramoPromo(piezas).fin-piezas===1&&!tramoPromo(piezas).completo;
  /* «Tienes N piezas» + «Ir a pagar» (2026-11-22): con «N piezas» y «Comprar»
     se agregaba ~150 veces y se tocaba «Comprar» 2. */
  $('#dock-n').textContent = piezas
    /* Con «1 más» va sin «Tienes»: a 375 px se cortaba en «…es GR…». */
    /* …y también con «1 más: envío gratis» (2026-11-25), por lo mismo. */
    ? (unaMas||unaEnvio?'':'Tienes ')+piezas+(piezas===1?' pieza':' piezas')
      +(unaMas?' · ¡1 más GRATIS!'
        :nGratis?' · '+nGratis+' GRATIS'
        :libre?' · envío gratis'
        :(unaEnvio?' · 1 más: envío gratis':''))
    /* Corto a propósito: al lado de «Elige tu primera pieza», «Tu selección
       está vacía» se cortaba a 375 px. */
    : 'Sin piezas aún';
  $('#dock-p').textContent=cop(total);
  /* En la página de una pieza, con el carrito vacío, la barra fija es el
     llamado a la acción constante (encargo de la ficha): nombre, precio y
     «Agregar». Con algo en el carrito vuelve a ser la barra de siempre. */
  const pp=document.body.dataset.producto, ppP=pp&&(CH[pp]||PU[pp]||ANI[pp]);
  const ppVacio=!piezas&&ppP&&!agotado(pp);
  if(ppVacio){ $('#dock-n').textContent=ppP.n; $('#dock-p').textContent=cop(ppP.p); }
  /* Con la selección vacía el botón no puede decir «Comprar»: en Clarity las
     clientas lo tocaban con $0 y en kits.html no hacía nada (2026-11-20). Dice
     qué hacer y lleva ahí (ver destinoVacio). */
  $('#dock-send').textContent=ppVacio?(PU[pp]||ANI[pp]?'Elegir talla':'Agregar'):(piezas?'Ir a pagar':'Elige tu primera pieza');
  /* El rótulo de «Ver detalle» pasa a «Ver pedido» y queda como enlace junto
     al total (tienda.css, «Barra: el paso al pago»). */
  const dv=$('#dock-open'); if(dv&&dv.firstChild&&dv.firstChild.nodeType===3) dv.firstChild.textContent='Ver pedido ';
  document.body.classList.toggle('sel-vacia',!piezas);
  /* La bolsa de la cabecera lleva la cuenta (2026-12-02). */
  const bn=$('#carrito-n'); if(bn){ bn.textContent=piezas; bn.hidden=!piezas; }

  const dbar=$('#dock-bar');
  dbar.classList.toggle('is-ok',libre);
  dbar.firstElementChild.style.width=subtotal>0?Math.min(100,piezas/ENVIO_GRATIS_DESDE*100)+'%':'0';

  pintarSug();
  pintarCross(piezas);
  guardar();
}

/* «Te puede interesar», dentro de la hoja.
 *
 * Hasta ahora, sumar una pieza desde la hoja obligaba a cerrarla, buscar en el
 * catálogo y volver. El catálogo está en la misma página, pero la hoja lo tapa
 * entero: en la práctica, quien abría el resumen ya no añadía nada más.
 *
 * Tres reglas la hacen útil en vez de molesta, las mismas que gobiernan la
 * tira del checkout: nunca ofrece lo agotado, nunca repite lo que ya lleva y
 * se calla por debajo de tres piezas, porque una tira a medias ocupa sitio y
 * no vende. Las iniciales quedan fuera: se eligen, no se sugieren.
 *
 * Y no repite el aviso del descuento. Eso ya lo dice #desc-nota unas líneas
 * más abajo, en el desglose, con la cifra calculada; decirlo dos veces en la
 * misma hoja es ruido. */
const SUG_MAX=6;
/* Categoría y destacados viven en los atributos de las tarjetas del catálogo,
   que es de donde los saca también extraer_catalogo.py para el checkout. Se
   leen una vez: el catálogo no cambia mientras la página está abierta. */
const GRUPO=(()=>{const m={};
  document.querySelectorAll('.pc[data-g]').forEach(a=>{ m[a.dataset.id]=a.dataset.g; });
  return m;})();
const DEST=[...document.querySelectorAll('.pc--top[data-id]')].map(a=>a.dataset.id);

function sugeridos(){
  const puestos=new Set(sel);
  const mios=new Set(sel.map(id=>GRUPO[id]).filter(Boolean));
  const vale=id=>CH[id] && !puestos.has(id) && !/^letra-/.test(id) && !agotado(id);
  const orden=Object.keys(GRUPO);
  const out=[];
  const meter=id=>{ if(out.length<SUG_MAX && !out.includes(id) && vale(id)) out.push(id); };
  /* Primero lo de las mismas categorías que ya lleva —quien puso uno de Marvel
     probablemente quiera otro—, luego los destacados y, de último recurso,
     cualquiera con categoría, para que no salga a medias en una hoja que solo
     tiene brazalete. */
  /* Alternando entre sus categorías: con Mickey, Ariel y Hulk, la tira trae
     de Disney y de Marvel, no seis de Disney por ir primero en la página. */
  const porCat=[...mios].map(c=>orden.filter(id=>GRUPO[id]===c));
  for(let i=0;porCat.some(l=>i<l.length);i++) porCat.forEach(l=>{ if(i<l.length) meter(l[i]); });
  DEST.forEach(meter);
  orden.forEach(meter);
  return { ids: out, categorias: [...mios] };
}

/* Mientras una tarjeta está confirmando «Añadido ✓» no se repinta: añadir la
   saca de la lista, y repintar de golpe la haría desaparecer sin dejar señal
   de que entró al pedido. */
let sugPausa=false;

function pintarSug(){
  if(sugPausa) return;
  const caja=$('#sug'), tira=$('#sug-tira');
  const { ids, categorias } = sugeridos();
  if(ids.length<3){ caja.hidden=true; return; }
  caja.hidden=false;
  /* El «por qué» se escribe siempre, antes de la salida de abajo: puede
     cambiar (sumó un charm de otra categoría) sin que cambien las piezas. */
  /* Con una sola pieza, el título dice lo que se gana con la segunda. */
  const sugT=caja.querySelector('.sug-h b');
  if(sugT) sugT.textContent=(sel.length+bases.length===ENVIO_GRATIS_DESDE-1)
    ? 'Suma una más y el envío es gratis' : 'Te puede interesar';
  $('#sug-por').textContent = categorias.length
    ? '· parecidos a '+categorias.slice(0,2).join(' y ')
    : '· los favoritos de las clientas';
  /* render() corre en cada cambio —también al elegir forma de pago—. Si la
     lista no cambió, no se toca: repintar reiniciaría el
     desplazamiento de la tira justo mientras la clienta la recorre. */
  if(tira.dataset.ids===ids.join(',')) return;

  /* Se arma con nodos y no con innerHTML: hay nombres con comillas dentro
     —«Luciérnaga "You Are My Light"»— y concatenarlos rompería el atributo. */
  tira.textContent='';
  ids.forEach(id=>{
    const b=document.createElement('button');
    b.type='button'; b.className='sug-c'; b.dataset.sug=id;
    b.setAttribute('aria-label','Agregar '+CH[id].n);
    const ph=document.createElement('span'); ph.className='sug-ph';
    const im=miniatura(id,CH[id].n);
    const mas=document.createElement('span'); mas.className='sug-mas';
    mas.setAttribute('aria-hidden','true'); mas.textContent='+';
    ph.append(im,mas);
    const n=document.createElement('span'); n.className='sug-n'; n.textContent=CH[id].n;
    const pr=document.createElement('span'); pr.className='sug-p'; pr.textContent=cop(CH[id].p);
    b.append(ph,n,pr);
    tira.appendChild(b);
  });
  tira.dataset.ids=ids.join(',');
  tira.scrollLeft=0;
}

$('#sug-tira').addEventListener('click',e=>{
  const b=e.target.closest('.sug-c');
  if(!b || b.classList.contains('is-puesto')) return;
  const id=b.dataset.sug;
  /* El tope por unidades es el mismo que bloquea el botón del catálogo: la
     tira no puede ser la puerta de atrás para pedir tres de algo que tiene uno. */
  if(agotado(id) || sel.filter(x=>x===id).length>=tope(id)) return;
  b.classList.add('is-puesto');
  b.querySelector('.sug-mas').textContent='✓';
  b.querySelector('.sug-p').textContent='Añadido';
  sugPausa=true;
  sumarCharm(id);
  setTimeout(()=>{ sugPausa=false; pintarSug(); },900);
});

/* Venta cruzada, al fijar el brazalete: le recuerda en ese momento que con
   4 piezas una sale gratis, y cuántas le faltan. Se apaga al llegar a 4, que
   es donde la promo ya está activa; seguir empujando sería pedir por pedir. */
function pintarCross(piezas){
  const xs=$('#xs'), primera=PROMO.tramos[0][0];
  if(xsFuera||!bases.length||piezas>=primera){ xs.hidden=true; return; }
  const faltan=primera-piezas;
  $('#xs-tx').innerHTML=(bases.length>1?'Tus brazaletes ya están':'Tu brazalete ya está')+'. Suma <b>'+faltan+(faltan===1?' pieza más':' piezas más')
    +'</b> y la de menor valor te sale <b>GRATIS</b>.';
  xs.hidden=false;
}

/* Abrir el detalle ya no dispara InitiateCheckout: ese evento ahora marca
   el salto a WhatsApp, que es donde de verdad empieza la compra. */
let hojaAbierta = false;
const abrir=v=>{
  v = !!v;
  if(v !== hojaAbierta){ hojaAbierta = v; bloquearFondo(v); }
  $('#sheet').setAttribute('aria-hidden',v?'false':'true');
  $('#dock-open').setAttribute('aria-expanded',v?'true':'false');
  $('#dock-open svg').style.transform=v?'rotate(180deg)':'';
};
$('#dock').addEventListener('click',e=>{
  if(e.target.closest('#dock-send')) return;
  abrir(!hojaAbierta);
});
$('#dock').addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir(true)}
});
$('#sheet-x').onclick=()=>abrir(false);
/* La bolsa de la cabecera abre el pedido, como el carrito de cualquier tienda
   (2026-12-02). Con la selección vacía la barra de abajo ya no se ve. */
if($('#carrito')) $('#carrito').addEventListener('click',()=>abrir(true));
$('#veil').onclick=()=>abrir(false);
$('#xs-x').onclick=()=>{
  xsFuera=true;
  try{ sessionStorage.setItem('zephora.xs','1'); }catch(e){}
  $('#xs').hidden=true;
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(!$('#ficha').hidden){ cerrarFicha(); return; }   /* la ficha va encima */
  abrir(false);
});

/* La etiqueta «Ver detalle» sobre la foto se retiró (pedido del propietario,
   2026-09-28): tapaba la joya, y la foto y el nombre ya llevan a la página. */

/* El carrito se arma aquí y se paga en checkout.html, que es otra página. Se
   guarda en localStorage para que sobreviva al salto —y para que quien se vaya
   a mirar otra cosa vuelva y encuentre su pulsera como la dejó—.
   Si el navegador no deja escribir (modo privado en algunos iOS, cuota llena),
   no pasa nada: el checkout recibe el mismo pedido por la URL. */
const LLAVE='zephora.carrito.v1';
/* El mismo tope que _precios.js: un enlace no puede meter más de lo que el
   servidor va a aceptar. */
const MAX_CHARMS=60;
/* Se pone en true en cuanto la clienta toca algo. Hasta entonces, un render()
   con el carrito vacío no puede pisar lo que hubiera guardado: si recuperar()
   falla por lo que sea —JSON corrupto, localStorage que no deja leer— el
   primer render borraría la selección de forma definitiva, y el síntoma sería
   justo «se me borraron las joyas». */
let tocado=false;
function guardar(){
  if(bases.length||sel.length) tocado=true;   /* desde que hay algo, se persiste todo */
  if(!tocado) return;                 /* incluido el vaciado deliberado */
  try{
    localStorage.setItem(LLAVE,JSON.stringify({
      /* `bases` es la lista; `base` —el primero— se sigue escribiendo para un
         checkout.html que el navegador tenga guardado de antes del 2026-11-23:
         lee solo ese campo y vería el carrito sin brazalete. */
      v:1, base:bases[0]||null, bases:bases, charms:sel, empaques:emp,
      /* Siempre false. El Empaque Premium se retiró el 2026-09-13 y este
         campo se mantiene para pisar lo que quedó guardado de antes: un
         carrito de ayer trae empaque:true y, sin interfaz que lo muestre,
         cobraría $40.000 que nadie puede ver ni quitar. */
      empaque:false,
      pago:pago, cuando:Date.now()
    }));
  }catch(_){}
}
/* ——— el carrito puede llegar en el enlace ———
 *
 * Un enlace que ya trae la selección puesta. Lo usa el correo de recuperación
 * de un checkout abandonado, y más adelante el asesor de WhatsApp: en vez de
 * describir por chat lo que la clienta eligió, se le manda armado.
 *
 * La forma es  ?p=letra-e*2,virgen-maria,pulsera-corazon-liso@19&e=1&pago=…
 * donde `*N` son unidades de un charm y `@T` la talla de un brazalete.
 *
 * Manda sobre lo guardado a propósito: quien llega por un enlace quiere ver
 * eso, no lo que dejó en este navegador hace tres días.
 *
 * Un id que no existe se ignora en vez de romper la página — un enlace viejo
 * puede nombrar una pieza que ya se retiró del catálogo. Y esto no decide
 * ningún precio: como todo lo del navegador, lo que se cobra lo vuelve a
 * calcular el servidor.
 */
function delEnlace(){
  var q;
  try{ q=new URLSearchParams(location.search); }catch(_){ return false; }
  var p=q.get('p');
  if(!p) return false;
  var bs=[], s=[];
  p.split(',').forEach(function(trozo){
    var t=trozo.trim(); if(!t) return;
    var m=t.match(/^([a-z0-9-]+)(?:([*@])([0-9]{1,2}))?$/);
    if(!m) return;
    var id=m[1], op=m[2], valor=m[3];
    if(PU[id]){
      /* Varios brazaletes: cada trozo es uno; dos iguales, dos trozos
         (2026-11-23; antes ganaba el primero y los demás se perdían). */
      if(bs.length<MAX_BRAZALETES) bs.push({id:id,talla:(op==='@'&&/^(17|18|19|20|21)$/.test(valor))?valor:null});
      return;
    }
    /* Una talla en un charm es un enlace mal armado: no se adivina. */
    if(!CH[id]||op==='@') return;
    var n=op==='*'?(parseInt(valor,10)||1):1;
    for(var i=0;i<n&&s.length<MAX_CHARMS;i++) s.push(id);
  });
  if(!bs.length&&!s.length) return false;
  bases=bs; sel=s; emp=[]; tocado=true;
  /* El parámetro «e» (empaque) se ignora desde que se retiró el Premium.
     Los correos de recuperación enviados antes siguen trayéndolo. */
  if(q.get('pago')==='contraentrega'){
    var btn=document.querySelector('.pbtn[data-pago="contraentrega"]');
    if(btn) btn.click();
  }
  guardar();
  /* Se quitan de la URL los parámetros ya aplicados: si no, recargar la página
     vuelve a imponer el enlace encima de lo que la clienta acabe de cambiar
     aquí, y parecería que la tienda le deshace los cambios. Se dejan intactos
     los demás parámetros —una utm, por ejemplo— porque no son nuestros. */
  try{
    var u=new URL(location.href);
    ['p','e','pago'].forEach(function(k){ u.searchParams.delete(k); });
    history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);
  }catch(_){}
  return true;
}

/* ── Dijes sugeridos de un kit ───────────────────────────────────────────
 *
 * `sug=id1,id2,…` viene de kits.html (ver gen_colecciones.py). A propósito
 * NO entra al carrito como `p=` sí hace con el brazalete: antes un kit ponía
 * el brazalete Y los dijes de una vez, y la clienta se encontraba el carrito
 * armado con piezas que nunca tocó. Aquí solo se guardan para resaltar esas
 * tarjetas en el catálogo — agregarlas, cambiarlas o no sigue siendo
 * decisión suya, y el descuento que se gana se ve solo, en el resumen del
 * carrito de siempre (`#row-save`, `#desc-nota`).
 *
 * `k=` es el nombre del kit, solo para el aviso; no afecta nada del cobro.
 */
function delSugerido(){
  var q;
  try{ q=new URLSearchParams(location.search); }catch(_){ return; }
  var s=q.get('sug'), k=q.get('k');
  if(!s && !k) return;
  if(s) kitSug=s.split(',').map(function(x){ return x.trim(); }).filter(function(id){ return CH[id]; });
  kitNombre=k||'';
  try{
    var u=new URL(location.href);
    ['sug','k'].forEach(function(x){ u.searchParams.delete(x); });
    history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);
  }catch(_){}
}

function recuperar(){
  delSugerido();
  /* El enlace primero: si trae selección, no se mira lo guardado. */
  if(delEnlace()) return;
  let d=null;
  try{ d=JSON.parse(localStorage.getItem(LLAVE)||'null'); }catch(_){ return; }
  if(!d||d.v!==1) return;
  /* `bases` si el carrito es de ahora; `base` (uno solo) si es de antes del 2026-11-23. */
  const guardadas=Array.isArray(d.bases)?d.bases:(d.base?[d.base]:[]);
  if(guardadas.length||(Array.isArray(d.charms)&&d.charms.length)) tocado=true;
  /* Una semana. Más allá, los precios y el inventario ya no son los mismos y
     devolver un carrito viejo promete algo que puede no existir. */
  if(!d.cuando||Date.now()-d.cuando>7*24*3600*1000) return;
  bases=guardadas.filter(b=>b&&b.id&&PU[b.id]).slice(0,MAX_BRAZALETES).map(b=>({id:b.id,talla:b.talla||null}));
  if(Array.isArray(d.charms)) sel=d.charms.filter(id=>CH[id]);
  if(Array.isArray(d.empaques)) emp=d.empaques.filter(id=>EMP_N[id]).slice(0,bases.length+sel.length);
  if(d.pago==='contraentrega'){
    const b=document.querySelector('.pbtn[data-pago="contraentrega"]');
    if(b) b.click();          // click para que el grupo de radio quede coherente
  }
}

/* Al checkout con lo que haya en el carrito. */
/* En la página de un brazalete, la talla se elige en su tarjeta: se abre el
   panel y se lleva la vista ahí. */
function pedirTalla(id){
  const t=tarjetaDe(id), panel=t&&t.querySelector('.tallas');
  /* Si el brazalete está en un nivel plegado tras «Ver más», se despliega:
     pedir la talla en una tarjeta escondida no lleva a ningún sitio. */
  const sb=$('#brazaletes');
  if(t&&sb&&sb.contains(t)&&$('#b-mas')){ sb.classList.add('ver-todos'); bAbierto=true; }
  if(panel){ panel.hidden=false; panel.scrollIntoView({behavior:'smooth',block:'center'});
    panel.classList.remove('is-pide'); void panel.offsetWidth; panel.classList.add('is-pide'); }
}
/* Adónde lleva «Elige tu primera pieza»: lo lógico de cada página. Una
   página puede decirlo con <body data-vacio="#selector">; si no, lo primero
   que exista de esta lista. Antes iba siempre a #brazaletes, que en kits.html
   no existe: el botón no hacía nada (Clarity, 2026-11-20). La última opción,
   la portada, garantiza que el botón nunca quede muerto. */
function destinoVacio(){
  const lista=[document.body.dataset.vacio,'#destacadas','#piezas','.kp-kit .kit','#kits',
    '#brazaletes','.mv','#charms'];
  for(const s of lista){ if(!s) continue; const el=document.querySelector(s); if(el) return el; }
  return null;
}
function comprar(){
  if(!bases.length&&!sel.length){
    /* En una página de producto la barra dice «Agregar»: agrega la pieza (o
       pide la talla del brazalete) en vez de mandar a otra sección. */
    const pp=document.body.dataset.producto;
    if(pp&&CH[pp]){ sumarCharm(pp); return; }
    if(pp&&PU[pp]){ pedirTalla(pp); return; }
    if(pp&&ANI[pp]){ tallaAnillo(pp); return; }
    /* El carrito abierto se cierra primero (la ficha también usa sheet-open,
       así que se mira la hoja misma). */
    if($('#sheet').getAttribute('aria-hidden')==='false') abrir(false);
    const d=destinoVacio();
    if(!d){ location.href='index.html#brazaletes'; return; }
    d.scrollIntoView({behavior:'smooth',block:'start'});
    d.classList.remove('is-pide'); void d.offsetWidth; d.classList.add('is-pide');
    return;
  }
  /* Sin talla no se va a pagar (2026-12-05). El enlace del anuncio «Dos
     pulseras» trae los brazaletes sin talla; la caja decía «Ir a pagar» y el
     pago los rechazaba recién al tocar Pagar, con el formulario ya lleno. */
  if(bases.some(sinTalla)){ pedirTallasBolsa(); return; }
  tocado=true;
  guardar();
  /* Sin InitiateCheckout aquí: lo manda checkout.html al cargar, con los ids
     del carrito. Con los dos, cada checkout contaba doble —cada uno con su
     eventID, así que Meta no los deduplicaba—. Decisión del propietario,
     2026-09-24. */
  location.href='checkout.html';
}

/* Abre la bolsa en la fila de tallas del primer brazalete que la necesita y
   la hace parpadear (un aviso flotante quedaría detrás de la bolsa). */
function pedirTallasBolsa(){
  render(); abrir(true);
  requestAnimationFrame(()=>{
    const t=document.querySelector('#sheet .srow-t'); if(!t) return;
    t.scrollIntoView({behavior:'smooth',block:'center'});
    t.classList.remove('is-pide'); void t.offsetWidth; t.classList.add('is-pide');
  });
}
/* Una talla tocada en la bolsa va al primer brazalete de ese modelo que no la
   tenga; si queda otro sin talla, se señala su fila. */
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-bolsa-talla]'); if(!t) return;
  if(t.getAttribute('aria-disabled')==='true') return;
  const b=bases.find(x=>x.id===t.dataset.bolsaId&&!x.talla); if(!b) return;
  b.talla=t.dataset.bolsaTalla;
  tocado=true;
  render();
  const sig=document.querySelector('#sheet .srow-t');
  if(sig){ sig.classList.remove('is-pide'); void sig.offsetWidth; sig.classList.add('is-pide'); }
});

/* Los dos botones llevan al checkout. El pedido por WhatsApp desde el carrito
   se retiró: los enlaces de asesoría del resto de la página siguen ahí. */
$('#send').onclick=comprar;
$('#dock-send').onclick=comprar;

/* La cuota de Addi bajo el total del carrito. Topes de la config pública de
   Addi para la tienda: compras de $50.000 a $3.000.000, y «sin interés» (plan
   Addi Pago) hasta $600.000; por encima es financiación, así que ahí no se
   promete «sin interés». La cuota es el total entre 3, redondeada hacia arriba
   al peso: nunca menos de lo que va a pagar. */
const ADDI_LOGO='<img class="addi-logo" src="assets/pagos/addi.webp?v=20260913" alt="Addi" width="183" height="70" decoding="async">';
function pintarCuotasAddi(total){
  const el=$('#tot-addi'); if(!el) return;
  if(total>=50000&&total<=600000){
    el.innerHTML='o hasta 3 cuotas de <b>'+cop(Math.ceil(total/3))+'</b> sin interés con '+ADDI_LOGO;
    el.hidden=false;
  }else if(total>600000&&total<=3000000){
    el.innerHTML='o págalo a cuotas con '+ADDI_LOGO;
    el.hidden=false;
  }else el.hidden=true;
}

/* «Pagar con Addi» desde el carrito o la portada: al checkout con Addi ya
   elegido (desde 2026-10-07 Addi se paga ahí, integrado; antes era un enlace a
   WhatsApp). La forma de pago se guarda solo para el checkout: aquí `pago` sigue
   siendo la del carrito, que es la que decide el envío que se muestra. */
/* Lo mismo con Sistecrédito (data-siste-checkout, 2026-10-16). */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('[data-addi-checkout],[data-siste-checkout]');
  if(!a) return;
  e.preventDefault();
  if(!bases.length&&!sel.length){ comprar(); return; }
  const antes=pago;
  tocado=true; pago=a.hasAttribute('data-siste-checkout')?'sistecredito':'addi'; guardar(); pago=antes;
  location.href='checkout.html';
});
/* El atajo del aviso de envío: aplica el pago anticipado sin que la clienta
   tenga que buscar el botón. Delegado porque el aviso se repinta en cada render. */
document.getElementById('ship-note').addEventListener('click',e=>{
  if(!e.target.closest('#ship-cta')) return;
  const b=document.querySelector('.pbtn[data-pago="anticipado"]');
  if(b) b.click();
});
document.getElementById('pago').addEventListener('click',e=>{
  const b=e.target.closest('.pbtn'); if(!b) return;
  pago=b.dataset.pago;
  document.querySelectorAll('#pago .pbtn').forEach(x=>{
    const on=x===b;
    x.classList.toggle('is-on',on);
    x.setAttribute('aria-checked',on?'true':'false');
  });
  render();
});

const bloqueado = el => el.getAttribute('aria-disabled')==='true';
/* Sin talla no hay anillo: lleva a los botones de talla de su tarjeta y los
   resalta un momento. */
/* El enlace «¿Cuál es mi talla?» abre la guía de la página del anillo. */
function abrirGuiaTalla(){
  if(location.hash!=='#guia-talla') return;
  const d=document.getElementById('guia-talla'); if(!d) return;
  d.open=true; setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),60);
}
addEventListener('hashchange',abrirGuiaTalla);
if(document.readyState==='loading') addEventListener('DOMContentLoaded',abrirGuiaTalla); else abrirGuiaTalla();

function tallaAnillo(id){
  const t=document.querySelector('.pc[data-id="'+CSS.escape(id)+'"] .anillo-tallas'); if(!t) return;
  t.scrollIntoView({behavior:'smooth',block:'center'});
  t.classList.remove('is-pide'); void t.offsetWidth; t.classList.add('is-pide');
  const b=t.querySelector('.abtn:not([aria-disabled="true"])'); if(b) b.focus({preventScroll:true});
}

/* De dónde salió el último «Agregar», para poder distinguirlo en Meta
   (estudio de conversión, 2026-11-20): el botón rápido de una grilla no es lo
   mismo que agregar desde la página de la pieza. Se anota en la fase de
   captura, antes de que ningún otro manejador agregue nada, y viaja como
   parámetro propio `origen` del AddToCart. */
let origenAdd='otro';
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target; if(!t||!t.closest) return;
  origenAdd=t.closest('#aviso-corto')?origenAdd
    :t.closest('#ficha')?'ficha-emergente'
    :t.closest('.vit, .vit-it, .sug, .sug-c')?'vitrina'
    :t.closest('#dock')?'barra'
    :t.closest('.pc--pp, .pp-compra')?'pagina-pieza'
    :t.closest('.kp, [data-kit], #cp-kit')?'kit'
    :t.closest('.pc')?'grilla'
    :'otro';
},true);

/* «Agregado · Ir a pagar»: hasta el 2026-11-20 tocar «Agregar» no daba más
   señal que un número en la barra de abajo. El botón lleva al pago por el
   mismo camino que «Comprar» (comprar()). */
/* El envío, pegado al total del carrito (propietario, 2026-11-25). El renglón
   «Envío» y su nota viven más abajo, en la parte que rueda: con una sola pieza
   el total subía $15.000 y no se veía por qué. Aquí van las dos cuentas —piezas
   y envío— y, si falta una pieza para el envío gratis, se dice. El bloque se
   crea al vuelo, sin id, para que valga en todas las páginas sin regenerarlas. */
let cajaEnvioTotal=null;
function pintarEnvioEnTotal(subtotal,envio,libre,faltan){
  const tb=document.querySelector('.sheet-tot .tot-big'); if(!tb) return;
  if(!cajaEnvioTotal||!cajaEnvioTotal.isConnected){
    cajaEnvioTotal=document.createElement('div'); cajaEnvioTotal.className='tot-env';
    cajaEnvioTotal.innerHTML='<p class="tot-env-aviso"></p>'
      +'<div class="tot-env-fila"><span>Piezas</span><span data-te="piezas"></span></div>'
      +'<div class="tot-env-fila"><span>Envío</span><span data-te="envio"></span></div>';
    tb.parentNode.insertBefore(cajaEnvioTotal,tb);
  }
  cajaEnvioTotal.hidden=subtotal<=0;
  if(subtotal<=0) return;
  const av=cajaEnvioTotal.querySelector('.tot-env-aviso');
  av.hidden=libre;
  if(!libre) av.innerHTML='Agrega <b>'+(faltan===1?'1 pieza':faltan+' piezas')+' más</b> y el envío te sale <b>GRATIS</b>';
  cajaEnvioTotal.querySelector('[data-te="piezas"]').textContent=cop(subtotal);
  const e=cajaEnvioTotal.querySelector('[data-te="envio"]');
  e.textContent=libre?'Gratis':cop(envio); e.className=libre?'tot-env-ok':'';
}

function avisoAgregado(nota){
  /* Sin «Ir a pagar» (propietario, 2026-11-25: «¿no se siente el cliente
     acosado?»). El botón grande de la barra ya lo dice, y en Clarity el del
     aviso se tocó 2 veces en ~550 «Agregar». El aviso queda para cuando trae
     una noticia: con la primera pieza, lo que gana con la segunda; y cuando
     completa un tramo de la promo, que ya tiene una pieza gratis. */
  const n=sel.length+bases.length, tramo=PROMO.tramos.find(x=>x[0]===n);
  if(!nota&&n===ENVIO_GRATIS_DESDE-1) nota='con 1 más el envío es GRATIS';
  else if(!nota&&tramo) nota='ya tienes '+(tramo[1]===1?'1 pieza':tramo[1]+' piezas')+' GRATIS';
  /* En una grilla, sin noticia no hace falta: el botón pasa a «Agregado», la
     tarjeta se marca y la barra sube la cuenta. En la ficha, las sugerencias
     y los kits no hay otra señal tan clara, y ahí se conserva. */
  if(!nota&&origenAdd==='grilla'){
    const a=document.getElementById('aviso-corto');
    if(a){ a.textContent=''; a.classList.remove('is-on'); clearTimeout(avisoCorto.t); }
    return;
  }
  avisoCorto('✓ Agregado'+(nota?' · '+nota:''),2600);
}
document.addEventListener('click',e=>{
  if(!e.target.closest||!e.target.closest('[data-ir-pagar]')) return;
  e.preventDefault(); comprar();
});

/* ── El kit de la campaña, en el primer pantallazo (2026-11-22) ──
 *
 * Clarity, 291 visitas a campana-marvel.html: el 37 % se iba después de los
 * destacados y solo el 42 % llegaba al combo (#combo), que es donde está la
 * promo. La tarjeta #cp-kit sube la oferta arriba: brazalete + 3 charms, una
 * gratis, el total y un botón que lo arma. La escribe gen_colecciones.py con
 * los precios del último despliegue y aquí se repinta con los de hoy y con las
 * existencias en vivo: los tres primeros charms de data-charms que haya. Sin
 * brazalete o sin tres charms disponibles, no se muestra.
 *
 * `var` y no `let`: render() corre antes de que esta línea se ejecute. */
/* ── «Más ›» en las filas de filtros (propietario, 2026-11-22) ──
 * Las filas de filtros se deslizan de lado, pero sin barra a la vista nada lo
 * decía: quien no arrastraba se quedaba con los cuatro primeros. Mientras
 * queden filtros a la derecha, un botón «Más ›» pegado al borde lo avisa y, al
 * tocarlo, corre la fila. Al llegar al final se esconde. No lleva la clase
 * .fbtn: los manejadores de los filtros lo ignoran. */
document.querySelectorAll('.filters').forEach(f=>{
  const b=document.createElement('button');
  b.type='button'; b.className='filters-mas'; b.setAttribute('aria-label','Ver más filtros');
  b.innerHTML='Más <span aria-hidden="true">›</span>';
  f.appendChild(b);
  const ver=()=>{ b.hidden=f.scrollWidth-b.offsetWidth<=f.clientWidth+4||f.scrollLeft+f.clientWidth>=f.scrollWidth-b.offsetWidth-12; };
  b.addEventListener('click',e=>{ e.stopPropagation(); f.scrollBy({left:Math.round(f.clientWidth*.7),behavior:'smooth'}); });
  f.addEventListener('scroll',ver,{passive:true});
  window.addEventListener('resize',ver);
  ver(); setTimeout(ver,600);
});

/* Las casillas vacías de la escalera también llevan a elegir (propietario,
   2026-11-22): quien toca una por curiosidad llega a los charms. En la
   portada, a #charms; en una página de campaña, a sus destacados. */
document.addEventListener('click',e=>{
  const c=e.target.closest&&e.target.closest('.cpk-s .cpk-c:not(.on)'); if(!c) return;
  const d=c.closest('#promo-esc')?document.getElementById('charms'):c.closest('#cp-kit')?document.getElementById('destacadas')
    :c.closest('[data-esc-simple]')?(document.getElementById('destacadas')||document.getElementById('piezas')||document.querySelector('.mv')):null;
  if(d) d.scrollIntoView({behavior:'smooth',block:'start'});
});

/* ── La escalera general (portada y carrito, 2026-11-22) ──
 * La misma idea del kit de campaña, sin brazalete fijo: seis casillas, la
 * cuarta y la sexta son las gratis. Las piezas que la promo regala de verdad
 * (las de menor valor, `est.gratis`) van en esas dos casillas; las demás, en
 * el orden en que se agregaron. `tag` es 'span' o 'li' (el carrito usa <ol>). */
function escCasillas(est,tag,fantasma){
  const todas=sel.slice(); bases.forEach(b=>todas.push(b.id));
  const gl=est.gratis.map(x=>x.id), pagas=[], libres=[];
  todas.forEach(id=>{ const j=gl.indexOf(id); if(j>=0){ gl.splice(j,1); libres.push(id); } else pagas.push(id); });
  const orden=[pagas[0],pagas[1],pagas[2],libres[0],pagas[3],libres[1]];
  /* `fantasma` (página de producto): la pieza que se está viendo, a medio
     tono en la primera casilla libre, para que se vea a dónde llega con ella. */
  const iF=fantasma?orden.findIndex(x=>!x):-1;
  return orden.map((id,i)=>{
    const regalo=i===3||i===5;
    if(i===iF) return '<'+tag+' class="cpk-c on cpk-c--esta"><img src="'+fantasma+'" alt="" width="440" height="440" decoding="async"><i>ESTA</i></'+tag+'>';
    if(id) return '<'+tag+' class="cpk-c on'+(regalo?' free':'')+'"><img src="'+imgDe(id)+'" alt="" width="440" height="440" decoding="async">'+(regalo?'<i>GRATIS</i>':'')+'</'+tag+'>';
    return regalo?'<'+tag+' class="cpk-c free"><b>GRATIS</b>'+(i===3?'la 4.ª':'la 6.ª')+'</'+tag+'>':'<'+tag+' class="cpk-c"><b>+</b>Pieza</'+tag+'>';
  }).join('');
}
function escMensaje(est){
  const n=est.piezas, pz=x=>x+(x===1?' pieza':' piezas');
  if(!n) return 'Con 4 piezas, <b>1 te sale GRATIS</b>.<br>Con 6, <b>2 GRATIS</b>.';
  if(n<3) return 'Llevas '+pz(n)+'. Te faltan <b>'+pz(4-n)+'</b><br>y <b>una te sale GRATIS</b>';
  if(n===3) return 'Llevas 3 piezas. Agrega 1 más<br>y <b>te sale GRATIS</b>';
  if(n===4) return '¡1 pieza GRATIS! Vas en <strong>'+cop(est.total)+'</strong>.<br>Agrega 2 piezas más: <b>pagas 1 y la otra es GRATIS</b>';
  if(n===5) return 'Vas en <strong>'+cop(est.total)+'</strong>, con 1 pieza GRATIS.<br>Agrega 1 más y <b>también te sale GRATIS</b>';
  return '¡Completo! '+n+' piezas por <strong>'+cop(est.total)+'</strong><br><b>'+est.nGratis+' GRATIS · ahorras '+cop(est.ahorro)+'</b>';
}
/* En la página de una pieza (propietario, 2026-11-22): la caja de texto de la
   promo junto al precio pasa a ser la escalera compacta, con ESTA pieza ya
   puesta a medio tono. Se arma aquí, sobre la caja que trae el HTML, para no
   regenerar las páginas de producto; sin JavaScript queda el texto de siempre.
   No dice cuál pieza sale gratis: eso depende del precio de las demás. */
var escPpFirma='';
function pintarEscaleraProducto(est){
  const pp=document.body.dataset.producto, c=pp&&document.querySelector('#pp-compra .promo-caja'); if(!c) return;
  const enCarrito=sel.indexOf(pp)>=0||sel.some(id=>id.indexOf(pp+'-t')===0)||bases.some(b=>b.id===pp);
  const ver=!enCarrito&&est.piezas<6&&!agotado(pp);
  /* !!CAT: las fotos de piezas sin tarjeta en la página salen del catálogo, que
     llega después; sin esto la caja se quedaba con <img src=""> rotas. */
  const firma=[sel.join(),firmaB(),ver,!!CAT].join('|');
  if(firma===escPpFirma) return; escPpFirma=firma;
  const og=document.querySelector('meta[property="og:image"]');
  const foto=ver?(imgDe(pp)||(og&&og.content)||''):'';
  const con=est.piezas+1;
  const m=!(ver&&foto)?escMensaje(est).replace('<br>',' ')
    :con===1?'Con esta empiezas tu set: con 4 piezas, <b>1 te sale GRATIS</b>'
    :con===2?'Con esta llevas 2. Te faltan <b>2</b> y <b>una te sale GRATIS</b>'
    :con===3?'Con esta llevas 3. <b>¡1 más y te sale GRATIS!</b>'
    :con===4?'Con esta llevas 4: <b>una te sale GRATIS</b>'
    :con===5?'Con esta llevas 5. <b>¡1 más y otra te sale GRATIS!</b>'
    :'Con esta llevas 6: <b>2 te salen GRATIS</b>';
  c.classList.add('promo-esc','promo-esc--pp');
  c.innerHTML='<p class="promo-caja-t">✨ Hasta <b>2 piezas GRATIS</b> · la de menor valor</p>'
    +'<div class="cpk-s" aria-hidden="true">'+escCasillas(est,'span',foto)+'</div>'
    +'<p class="cpk-m" aria-live="polite">'+m+'</p>';
}
/* La compacta de colecciones y campañas sin brazalete fijo ([data-esc-simple],
   la escribe gen_colecciones.py): casillas y una línea, sin botón. */
var escSimpleFirma='';
function pintarEscalerasSimples(est){
  const cajas=document.querySelectorAll('[data-esc-simple]'); if(!cajas.length) return;
  const firma=[sel.join(),firmaB(),est.total,!!CAT].join('|');
  if(firma===escSimpleFirma) return; escSimpleFirma=firma;
  cajas.forEach(c=>{
    c.querySelector('.cpk-s').innerHTML=escCasillas(est,'span');
    c.querySelector('.cpk-m').innerHTML=escMensaje(est).replace('<br>',' ');
  });
}
/* En la portada reemplaza el párrafo de «Promoción activa» (#promo-esc). */
var escFirma='';
function pintarEscaleraPortada(est){
  const k=document.getElementById('promo-esc'); if(!k) return;
  const firma=[sel.join(),firmaB(),est.total,est.ahorro,!!CAT].join('|');
  if(firma===escFirma) return; escFirma=firma;
  k.querySelector('.cpk-s').innerHTML=escCasillas(est,'span');
  k.querySelector('.cpk-m').innerHTML=escMensaje(est);
  const b=k.querySelector('.cpk-b'), listo=est.piezas>=4;
  b.textContent=listo?'Ir a pagar':(est.piezas?'Seguir eligiendo':'Elegir mis piezas');
  b.classList.toggle('cpk-b--sec',!listo);
  if(listo) b.setAttribute('data-ir-pagar',''); else b.removeAttribute('data-ir-pagar');
}

var kitcTalla=false, kitcFirma='', kitcEst=null;
function kitcCharms(k){
  const l=(k.dataset.charms||'').split(',').filter(id=>CH[id]&&!agotado(id));
  return l.length>=3?l.slice(0,3):null;
}
/* «Escalera de regalos» (propietario, 2026-11-22): la tarjeta deja de ser un
   kit ya armado y pasa a ser seis casillas que se llenan con lo que ella
   agrega. La cuarta es el brazalete y la sexta un charm: las dos piezas gratis
   de la promo (4 piezas, 1 gratis; 6 piezas, 2 gratis), que antes solo se
   decía en un párrafo más abajo. El mensaje dice cuánto falta para el
   siguiente regalo con los números del carrito (render() se los pasa en
   `est`), no con cuentas propias. «Gratis» va en la casilla del brazalete solo
   si de verdad es la pieza que la promo regala (la de menor valor). */
function pintarKitCampana(est){
  const k=document.getElementById('cp-kit'); if(!k) return;
  if(est) kitcEst=est;
  est=kitcEst||{piezas:0,nGratis:0,total:0,ahorro:0,gratis:[]};
  const b=k.dataset.base, cs=PU[b]&&!agotado(b)?kitcCharms(k):null;
  const B=bases.length>0, b0=bases[0]||null, c=sel.length, n=est.piezas;
  /* Sin brazalete que regalar, o sin charms con qué completar, no promete nada. */
  if(!PU[b]||(!B&&agotado(b))||(!cs&&c<3)){ k.hidden=true; kitcFirma=''; return; }
  const libres=tallasLibres(b)||TALLAS;
  const firma=[sel.join(),firmaB(),n,est.nGratis,est.total,est.ahorro,kitcTalla,libres.join(),(cs||[]).join(),!!CAT].join('|');
  if(firma===kitcFirma&&!k.hidden) return;
  kitcFirma=firma;
  const cuenta=(ids,bb)=>ids.reduce((s,id)=>s+precioPieza(id),0)+(bb?precioPieza(bb):0)
    -gratisDe(ids,bb?[{id:bb,talla:null}]:[],precioPieza).reduce((s,x)=>s+x.p,0);
  /* ¿Agregar el brazalete ahora no sube el total? Entonces ya se lo ganó. */
  const baseGratis=!B&&c>=3&&cuenta(sel,b)===cuenta(sel,null);
  const bzGratis=B&&est.gratis.some(x=>x.b&&x.id===b0.id);
  const foto=id=>'<img src="'+imgDe(id)+'" alt="" width="440" height="440" decoding="async">';
  /* Lo que va en las casillas 1–3, 5 y 6 (la 4.ª es la del primer brazalete).
     Con un brazalete son los charms en orden, como siempre. Con dos o más (el
     anuncio «Dos pulseras», 2026-12-05) los otros brazaletes también tienen
     casilla: antes solo se pintaba el primero y la 6.ª quedaba vacía aunque la
     promo ya regalara los dos. Un brazalete extra que la promo regala
     (est.gratis) va en la 6.ª, la de regalo; uno que se paga, después de los
     charms. */
  const extra=bases.slice(1).map(x=>({id:x.id,b:true}));
  const glB=est.gratis.filter(x=>x.b).map(x=>x.id);
  if(bzGratis) glB.splice(glB.indexOf(b0.id),1);
  const jB=extra.findIndex(x=>glB.indexOf(x.id)>=0);
  const sextaB=jB>=0?extra.splice(jB,1)[0]:null;
  const piezas=sel.map(id=>({id:id})).concat(extra);
  const caja=sextaB?piezas.slice(0,4).concat([sextaB]):piezas.slice(0,5);
  const casilla=i=>{
    const regalo=i===4, x=caja[i];
    const gratis=regalo&&!!x&&(x===sextaB||(!x.b&&est.nGratis>=2));
    if(x) return '<span class="cpk-c on'+(gratis?' free':'')+'">'+foto(x.id)+(gratis?'<i>GRATIS</i>':'')+'</span>';
    return regalo?'<span class="cpk-c free"><b>GRATIS</b>Charm</span>':'<span class="cpk-c"><b>+</b>Charm</span>';
  };
  const casB=B?'<span class="cpk-c on'+(bzGratis?' free':'')+'">'+foto(b0.id)+(bzGratis?'<i>GRATIS</i>':'')+'</span>'
    :'<span class="cpk-c free"><b>GRATIS</b>Brazalete</span>';
  const pl=(x,s,pp)=>x+' '+(x===1?s:pp), faltan=x=>'Te falta'+(x===1?'':'n')+' <b>'+pl(x,'charm','charms')+'</b>';
  let m;
  if(!n) m='Con 3 charms, el <b>brazalete te sale GRATIS</b>.<br>Con 5, <b>otro charm GRATIS</b>.';
  else if(!B&&c<3) m='Llevas '+c+'. '+faltan(3-c)+'<br>y el <b>brazalete te sale GRATIS</b>';
  else if(baseGratis) m='¡Ya lo ganaste! Elige la talla de tu brazalete:<br><b>te sale GRATIS</b>';
  else if(n<4) m='Llevas '+pl(n,'pieza','piezas')+'. '+faltan(4-n)+'<br>y <b>'+(B?'el brazalete':'una')+' te sale GRATIS</b>';
  else if(n===4) m=(bzGratis?'¡Brazalete GRATIS!':'¡1 pieza GRATIS!')+' Vas en <strong>'+cop(est.total)+'</strong>.<br>Agrega 2 piezas más: <b>pagas 1 y la otra es GRATIS</b>';
  else if(n===5) m='Vas en <strong>'+cop(est.total)+'</strong>, con 1 pieza GRATIS.<br>Agrega 1 más y <b>también te sale GRATIS</b>';
  else m='¡Completo! '+n+' piezas por <strong>'+cop(est.total)+'</strong><br><b>'+est.nGratis+' GRATIS · ahorras '+cop(est.ahorro)+'</b>';
  const listo=B&&c>=3, pideTalla=!B&&c>=3, nST=bases.filter(sinTalla).length;
  k.innerHTML='<div class="cpk-tx"><span class="cpk-e">Arma tu kit · hasta 2 piezas GRATIS</span>'
    +'<b class="cpk-n">Tú eliges los charms, nosotros regalamos</b></div>'
    +'<div class="cpk-s" aria-hidden="true">'+casilla(0)+casilla(1)+casilla(2)+casB+casilla(3)+casilla(4)+'</div>'
    +'<p class="cpk-m" aria-live="polite">'+m+'</p>'
    +(kitcTalla&&!B
      ?'<div class="cpk-t"><p>¿Qué talla es tu brazalete? <small>Tu muñeca + 2 cm</small></p><div class="cpk-tr">'
        +TALLAS.map(x=>'<button type="button" class="tbtn" data-kitc-talla="'+x+'"'
          +(libres.indexOf(x)<0?' aria-disabled="true" aria-label="Talla '+x+' centímetros, sin unidades"':' aria-label="Talla '+x+' centímetros"')+'>'+x+'</button>').join('')
        +'</div><p class="cpk-nota">'+(c>=3?'Va con los charms que elegiste.':'Lo completamos con '+pl(3-c,'charm','charms')+'; los cambias cuando quieras.')+'</p></div>'
      :'<button type="button" class="btn btn--pagar cpk-b'+(listo||pideTalla?'':' cpk-b--sec')+'" data-kitc-armar>'
        +(listo?(nST>1?'Elegir tallas e ir a pagar':nST?'Elegir talla e ir a pagar':'Ir a pagar'):pideTalla?'Elegir talla e ir a pagar':'Elegir por mí')+'</button>');
  k.hidden=false;
}
document.addEventListener('click',e=>{
  const k=e.target.closest&&e.target.closest('#cp-kit'); if(!k) return;
  const b=k.dataset.base;
  /* Si ya traía charms elegidos, se respetan: solo se completa hasta tres. */
  const completar=()=>(kitcCharms(k)||[]).forEach(id=>{ if(sel.length<3&&!sel.includes(id)) sumarCharm(id,true); });
  if(e.target.closest('[data-kitc-armar]')){
    if(bases.length&&sel.length>=3){ comprar(); return; }
    if(bases.length){ completar(); render(); abrir(true); return; }
    kitcTalla=true; pintarKitCampana(); return;
  }
  const t=e.target.closest('[data-kitc-talla]');
  if(!t){
    /* Un toque en el resto de la caja (título, texto, casillas ya llenas)
       lleva a elegir los charms. Las casillas vacías ya lo hacen arriba. */
    if(!e.target.closest('.cpk-s .cpk-c:not(.on), a, button')){
      const d=document.getElementById('destacadas')||document.getElementById('piezas');
      if(d) d.scrollIntoView({behavior:'smooth',block:'start'});
    }
    return;
  }
  if(t.getAttribute('aria-disabled')==='true') return;
  const talla=t.dataset.kitcTalla;
  bases.push({id:b,talla:talla});
  track('AddToCart',{content_type:'product',content_ids:[b],
    content_name:PU[b].n+' · talla '+talla,value:PU[b].p,origen:'kit'});
  completar();
  kitcTalla=false;
  render();
  abrir(true);
});

/* Retoques del pago que no viven en el HTML (2026-11-22, mismos datos de
   Clarity: ~150 «Agregar» y 2 «Comprar»; 26 fichas cerradas y casi ningún
   «Agregar a mi pulsera»). Se hacen aquí, una vez, para no regenerar las ~190
   páginas que copian el andamiaje de la portada:
   - en la ficha, el botón de agregar sube bajo el precio (antes quedaba
     debajo de la tabla de medidas, fuera de la pantalla del celular);
   - sobre el total del carrito, una línea con lo que se ahorra por la promo. */
var retocado=false;
function retoquesDePago(){
  if(retocado) return; retocado=true;
  const tx=document.querySelector('#ficha .fx-tx'), cta=tx&&tx.querySelector('.fx-cta'), est=document.getElementById('fx-est');
  if(cta&&est){ tx.insertBefore(cta,est.nextSibling); tx.classList.add('fx-tx--cta-arriba'); }
  const tb=document.querySelector('.sheet-tot .tot-big');
  if(tb&&!document.getElementById('tot-ahorro')){
    const p=document.createElement('p'); p.className='tot-ahorro'; p.id='tot-ahorro'; p.hidden=true;
    tb.parentNode.insertBefore(p,tb);
  }
}

function sumarCharm(id,callado){
  if(agotado(id)||sel.filter(x=>x===id).length>=tope(id)) return;
  sel.push(id); render();
  if(!callado) avisoAgregado();
  track('AddToCart',{content_type:'product',content_ids:[id],
    content_name:CH[id].n,value:CH[id].p,origen:origenAdd});
}

/* La página de cada pieza: producto-<id>.html, la misma regla de
   gen_productos.py (archivo_de/href_de). La tarjeta de letras lleva a la
   inicial que enseña, que es la última que se tocó. */
const paginaDe=id=>'producto-'+encodeURIComponent(id)+'.html';
let letraVista='letra-a';

document.addEventListener('click',e=>{
  /* La foto y el nombre llevan a la página de la pieza (decisión del
     propietario, 2026-09-26: con la vitrina, la página ya permite elegir y
     agregar todo sin salir; antes abrían la ficha emergente). En la página
     de la propia pieza, su foto sigue abriendo la ficha, que ahí hace de
     galería ampliada. Los botones de la tarjeta —agregar, tallas, letras,
     encargo— siguen agregando sin salir. */
  const ver=e.target.closest('.pc-img, .pc-name');
  if(ver && !e.target.closest('.pc-add, .tbtn, .lbtn, .pc-encargo')){
    const t=ver.closest('.pc'), id=t&&t.dataset.id;
    /* En una página de campaña la foto y el nombre abren la ficha ahí mismo:
       ir a la página de la pieza la sacaría del tema, a un sitio con todo el
       menú de la tienda (pedido del propietario, 2026-11-20). Igual en las
       páginas de anuncio con <body data-ficha-aqui> (gen_anuncio_portada.py). */
    if(id && (document.body.classList.contains('pag-campana')||'fichaAqui' in document.body.dataset) && (CH[id]||PU[id]||ANI[id])){
      e.preventDefault(); abrirFicha(id); return;
    }
    if(id && t.classList.contains('pc--pp')){
      /* Tocar el video de la galería de la página no abre nada: se está
         viendo ahí mismo. Una foto abre la ficha en esa misma lámina. */
      if(e.target.closest('.fx-vid')) return;
      e.preventDefault(); abrirFicha(id, ppGal?ppGal.activa():0); return;
    }
    const destino=id==='letras'?letraVista:id;
    if(destino && (CH[destino]||PU[destino]||ANI[destino])){
      /* El nombre ya es un enlace: el navegador hace lo suyo, también con
         Ctrl/Cmd/Mayús o rueda. La foto se lleva a mano. */
      if(e.target.closest('a[href]')) return;
      e.preventDefault();
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1) window.open(paginaDe(destino),'_blank');
      else location.href=paginaDe(destino);
      return;
    }
  }

  const add=e.target.closest('[data-add]');
  if(add){ if(!bloqueado(add)) sumarCharm(add.dataset.add); return; }

  /* «Comprar ahora» de la página de producto: agrega la pieza si no está y va
     al checkout. El brazalete necesita talla: si no hay, se la pide. */
  const ya=e.target.closest('[data-comprar]');
  if(ya){
    const id=ya.dataset.comprar;
    if(ANI[id]){ if(ANI[id].tallas.some(t=>sel.includes(t))) comprar(); else tallaAnillo(id); return; }
    if(PU[id]){ if(bases.some(b=>b.id===id)) comprar(); else pedirTalla(id); return; }
    if(!sel.includes(id)) sumarCharm(id);
    if(sel.includes(id)) comprar();
    return;
  }

  const L=e.target.closest('[data-letra]');
  if(L){
    const id='letra-'+L.dataset.letra;
    letraVista=id;
    /* La tarjeta de letras enseña la inicial que se acaba de tocar, con su
       foto propia; si esa letra no tiene, vuelve a la del grupo. */
    const img=document.querySelector('.pc[data-id="letras"] .pc-img img');
    if(img){ if(!img.dataset.grupo) img.dataset.grupo=img.getAttribute('src');
      img.onerror=()=>{ img.onerror=null; img.src=img.dataset.grupo; };
      img.src=fotoLetra(id); img.alt='Charm '+CH[id].n; }
    if(!bloqueado(L)) sumarCharm(id);
    return;
  }

  /* Cada talla es un interruptor: tocarla pone ese brazalete en el pedido y
     volver a tocarla lo quita. Desde el 2026-11-23 ya no reemplaza al que
     hubiera —se pueden llevar varios, del mismo modelo o de otro—: para
     cambiar de talla se toca la nueva y se desmarca la anterior. Dos iguales
     se piden en el carrito («+ Llevar otro igual»). */
  const t=e.target.closest('[data-talla]');
  if(t){
    const id=t.dataset.para, talla=t.dataset.talla;
    /* Desmarcar va antes de mirar si el botón está bloqueado: una talla que se
       agotó con el brazalete ya en el carrito tiene que poder quitarse. */
    if(nBase(id,talla)){ bases=bases.filter(b=>!(b.id===id&&b.talla===talla)); render(); return; }
    if(bloqueado(t)) return;
    /* Un brazalete de este modelo que no se puede comprar como está —sin
       talla, o con una que ya no tiene unidades— no se duplica: toma la talla
       que se acaba de tocar. Era lo que hacía el reemplazo de antes, y sin
       esto quedaban dos en el carrito y el pago rechazaba uno. */
    const roto=bases.find(b=>b.id===id&&(!b.talla||topeTalla(id,b.talla)<=0));
    if(roto){ roto.talla=talla; render(); avisoAgregado(); return; }
    sumarBase(id,talla);
    return;
  }

  /* Solo el botón de una tarjeta: la caja #cp-kit también lleva `data-base`
     (el brazalete del kit) y no está dentro de ninguna `.pc`; sin esta
     comprobación, cualquier toque en ella reventaba aquí (2026-11-23). */
  const b=e.target.closest('[data-base]');
  if(b&&b.closest('.pc')){
    if(bloqueado(b)) return;
    const id=b.dataset.base;
    const panel=b.closest('.pc').querySelector('.tallas');
    if(panel){
      /* Con inventario cargado, el brazalete no entra al carrito sin talla:
         "Elegir" abre el selector y la talla es la que confirma. */
      /* Ya no quita el brazalete al tocar «Elegido ✓»: abre las tallas, que
         es donde se desmarca la que no va o se suma otra (2026-11-23). */
      document.querySelectorAll('.tallas').forEach(x=>{ if(x!==panel) x.hidden=true; });
      panel.hidden=!panel.hidden;
      return;
    }
    /* Sin inventario: comportamiento de siempre, un toque y listo. */
    const tenia=bases.some(x=>x.id===id), cabe=bases.length<MAX_BRAZALETES;
    if(tenia) bases=bases.filter(x=>x.id!==id); else if(cabe) bases.push({id:id,talla:null});
    render();
    if(!tenia&&cabe) track('AddToCart',{content_type:'product',content_ids:[id],
      content_name:PU[id].n,value:PU[id].p,origen:origenAdd});
  }
});

/* subfiltro de brazaletes */
document.getElementById('b-filters').addEventListener('click',e=>{
  const b=e.target.closest('.fbtn'); if(!b) return;
  document.querySelectorAll('#b-filters .fbtn').forEach(x=>x.classList.remove('is-on'));
  b.classList.add('is-on');
  const f=b.dataset.cf;
  document.querySelectorAll('#brazaletes .tier').forEach(t=>{
    let v=0;
    t.querySelectorAll('.pc').forEach(p=>{
      const ok=f==='todos'||p.dataset.cg===f;
      p.hidden=!ok; if(ok) v++;
    });
    t.hidden=v===0;
  });
  /* Con un subfiltro se ven todos los niveles que lo cumplen —si no, el
     filtro escondería resultados detrás de «Ver más»—; con «Todos» vuelve a
     lo que la clienta había elegido. */
  const sec=$('#brazaletes');
  if(sec&&$('#b-mas')) sec.classList.toggle('ver-todos', f!=='todos'||bAbierto);
});

/* Brazaletes: solo el primer nivel a la vista (pedido del propietario,
   2026-10-02); los otros, tras «Ver más brazaletes», que dice cuántos son. */
let bAbierto=false;
(()=>{
  const btn=$('#b-mas'), sec=$('#brazaletes'); if(!btn||!sec) return;
  const resto=sec.querySelectorAll('.tier~.tier .pc').length;
  if(!resto){ $('#b-mas-wrap').hidden=true; return; }
  btn.textContent='Ver más brazaletes · '+resto+' modelos';
  btn.addEventListener('click',()=>{
    bAbierto=true; sec.classList.add('ver-todos'); btn.setAttribute('aria-expanded','true');
  });
})();

/* catalogo completo */
/* El catálogo completo nace abierto.
 *
 * Estaba detrás de un botón, y eso deja 86 charms —el grueso de lo que se
 * vende— a un clic que mucha gente no da: quien llega de un anuncio no sabe que
 * hay más que el carrusel de destacados. Abrirlo no cuesta carga porque cada
 * tarjeta lleva loading="lazy" y el navegador solo pide las que se acercan a la
 * pantalla.
 *
 * El botón se queda, ahora para cerrarlo: quien ya sabe lo que quiere agradece
 * poder plegar 86 tarjetas y volver a la parte de arriba. */
const full=$('#full-cat'), moreBtn=$('#more-btn');
const grid=document.getElementById('resto-grid');
const destacados=document.getElementById('rail-top');

/* Los favoritos también están en el catálogo completo (pedido del propietario,
 * 2026-10-18).
 *
 * Hasta aquí cada pieza existía una sola vez: las de «Los charms favoritos» se
 * sacaban del catálogo, y quien abría «Ver todos» y buscaba una de ellas leía
 * «1 charm encontrado» sin ver ninguna tarjeta —el conteo las sumaba, la
 * cuadrícula no las tenía—. Ahora el catálogo tiene todas y los favoritos son
 * una copia aparte. No hay estado que se desincronice: pintarTarjetas recorre
 * todas las .pc, el carrito escucha por delegación en document y tarjetaDe solo
 * lee de la tarjeta (foto, tallas). Las copias del catálogo van sin pc--top,
 * que es lo que marca a un favorito. */
if(grid&&destacados){
  [...destacados.querySelectorAll(':scope > .pc')].reverse().forEach(el=>{
    const c=el.cloneNode(true); c.classList.remove('pc--top'); grid.insertBefore(c,grid.firstChild);
  });
}
/* Lo que de verdad hay en el catálogo, con cada inicial como un charm: el
   «86» que llevaba escrito el botón llevaba semanas sin coincidir. */
const nCatalogo=grid?[...grid.querySelectorAll(':scope > .pc')]
  .reduce((n,p)=>n+(p.dataset.id==='letras'?LETRAS.length:1),0):0;
/* Desde el 2026-11-02 la portada ya no tiene botón para abrir el catálogo:
   está abierto y arranca en «Favoritos». Las páginas generadas traen un
   #more-btn y un #ver-todos vacíos y ocultos; si existen, siguen igual. */
const CERRADO=moreBtn?(nCatalogo?'Ver el catálogo completo · '+nCatalogo+' charms':moreBtn.textContent):'';
if(moreBtn&&full.hidden) moreBtn.textContent=CERRADO;
function abrirCat(v){
  full.hidden=!v;
  if(!moreBtn) return;
  moreBtn.textContent=v?'Ocultar catálogo completo':CERRADO;
  moreBtn.setAttribute('aria-expanded',v?'true':'false');
}
if(moreBtn) moreBtn.addEventListener('click',()=>abrirCat(full.hidden));
if($('#ver-todos')) $('#ver-todos').addEventListener('click',()=>{
  abrirCat(true);
  full.scrollIntoView({behavior:'smooth',block:'start'});
});

/* filtros del catálogo
   El catálogo ya tiene todas las piezas, también las de «Los charms
   favoritos» (ver arriba): el conteo es lo que se ve en la cuadrícula. Antes
   sumaba aparte los destacados del carrusel, que no estaban en ella. */
const cuenta=document.getElementById('count');
/* «Favoritos» = las piezas de la lista oculta #rail-top, que
   ordenarPorVentas rehace con el inventario (las de más unidades libres). */
const HAY_FAV=!!document.querySelector('#filters [data-f="Favoritos"]');
let filtroActual=HAY_FAV?'Favoritos':'todos', soloDisp=false, busqueda='';
const favIds=()=>new Set([...document.querySelectorAll('#rail-top > .pc')].map(e=>e.dataset.id));
/* Sin tildes y en minúscula: quien busca "angel" debe encontrar "Ángel Guardián". */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* El bloque de letras cuenta por las iniciales que ofrece, no como una tarjeta. */
const cuentaLetras = () => LETRAS.filter(L=>!soloDisp||!agotado('letra-'+L)).length;

function aplicarFiltro(f){
  filtroActual=f;
  /* acotado a #filters: sin esto también apagaba el botón activo de #b-filters */
  document.querySelectorAll('#filters .fbtn:not(.fbtn--disp)').forEach(x=>{
    x.classList.toggle('is-on',x.dataset.f===f);
  });
  /* La fila de filtros se desliza de lado: el elegido —sobre todo si llegó
     desde un círculo de la portada— tiene que quedar a la vista. */
  const fila=document.getElementById('filters'), on=fila&&fila.querySelector('.fbtn.is-on');
  if(on&&fila.scrollWidth>fila.clientWidth){
    const r=on.getBoundingClientRect(), fr=fila.getBoundingClientRect();
    fila.scrollTo({left:fila.scrollLeft+(r.left-fr.left)-(fr.width-r.width)/2,behavior:'smooth'});
  }
  const q=norm(busqueda.trim());
  const favs=f==='Favoritos'?favIds():null;
  /* Con «Favoritos» se ven en su propio orden (las de más unidades libres
     primero), no en el del catálogo, que va por ventas. */
  const favOrden=favs?[...favs]:null;
  let v=0;
  grid.querySelectorAll('.pc').forEach(p=>{
    const id=p.dataset.id;
    p.style.order=favOrden&&favOrden.includes(id)?String(favOrden.indexOf(id)):'';
    const esLetras=id==='letras';
    const nombre=norm(p.querySelector('.pc-name').textContent);
    const casa = !q || nombre.indexOf(q)>=0 ||
      (esLetras && LETRAS.some(L=>norm('letra '+L).indexOf(q)>=0));
    /* «Religiosos» (pedido del propietario, 2026-11-02) es un tema y no una
       categoría: las Vírgenes, las manos orando y el Ángel Guardián siguen en
       Símbolos (data-g), que es lo que leen el checkout, el inventario y la
       página de la colección; data-tema solo los junta en este filtro. */
    const enTema=(p.dataset.tema||'').split(' ').includes(f);
    const ok = casa && (f==='todos'||(favs?favs.has(id):(p.dataset.g===f||enTema))) &&
               (esLetras ? (!soloDisp||cuentaLetras()>0) : (!soloDisp||!agotado(id)));
    p.hidden=!ok;
    if(ok) v+= esLetras ? cuentaLetras() : 1;
  });

  /* Un catálogo en blanco sin explicación parece roto. */
  let vacio=document.getElementById('sin-res');
  if(v===0){
    if(!vacio){
      vacio=document.createElement('p');
      vacio.className='sin-res'; vacio.id='sin-res';
      grid.parentNode.insertBefore(vacio,grid);
    }
    /* Sin salida a WhatsApp: quien no encuentra algo casi siempre buscó con
       otra palabra —«corazon» por «corazón», «mickey» por «Disney»— y eso lo
       arregla el propio buscador, no una conversación. */
    vacio.innerHTML='<b>Sin resultados</b>No encontramos charms con esos criterios. '+
      'Prueba con otra palabra o quita algún filtro.';
  }else if(vacio) vacio.remove();

  cuenta.textContent = (f==='todos'||f==='Favoritos') && !soloDisp && !q ? ''
    : v+(v===1?' charm':' charms')+(q?(v===1?' encontrado':' encontrados'):(soloDisp?(v===1?' disponible':' disponibles'):' en esta colección'));
}
if(HAY_FAV) aplicarFiltro('Favoritos');
document.getElementById('filters').addEventListener('click',e=>{
  const d=e.target.closest('.fbtn--disp');
  if(d){
    soloDisp=!soloDisp;
    d.setAttribute('aria-pressed',soloDisp?'true':'false');
    aplicarFiltro(filtroActual);
    return;
  }
  const b=e.target.closest('.fbtn'); if(!b) return;
  aplicarFiltro(b.dataset.f);
});

/* buscador */
(function(){
  const q=document.getElementById('q'), x=document.getElementById('q-x');
  let t=null;
  q.addEventListener('input',()=>{
    x.hidden=!q.value;
    clearTimeout(t);
    t=setTimeout(()=>{
      busqueda=q.value;
      if(filtroActual==='Favoritos'&&busqueda.trim()) filtroActual='todos';
      aplicarFiltro(filtroActual);
    },140);
  });
  x.addEventListener('click',()=>{
    q.value=''; x.hidden=true; busqueda=''; aplicarFiltro(filtroActual); q.focus();
  });
  q.addEventListener('keydown',e=>{ if(e.key==='Escape'&&q.value) x.click(); });
})();

/* calculadora de talla */
(function(){
  const i=document.getElementById('muneca');
  let t=null;
  i.addEventListener('input',()=>{ clearTimeout(t); t=setTimeout(pintarCalculadora,180); });
  i.addEventListener('change',pintarCalculadora);
})();

/* Tarjetas de categoría y enlaces del menú «Categorías» → el catálogo ya
   filtrado. En la portada se filtra ahí mismo; desde cualquier otra página
   el enlace lleva a index.html?cat=<grupo>#charms y la portada lo aplica al
   cargar (ENCARGO-FICHA-2 § 5). */
const EN_PORTADA=!!document.getElementById('charms');
function verCategoria(cat){
  abrirCat(true);
  aplicarFiltro(cat);
  full.scrollIntoView({behavior:'smooth',block:'start'});
  track('ViewContent',{content_type:'product_group',content_name:'Categoría '+cat});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-cat]');
  if(!a||!EN_PORTADA) return;
  e.preventDefault();
  cerrarCatMenu();
  verCategoria(a.dataset.cat);
});
if(EN_PORTADA){
  const c=new URL(location.href).searchParams.get('cat');
  if(c&&document.querySelector('#filters [data-f="'+CSS.escape(c)+'"]')) requestAnimationFrame(()=>verCategoria(c));
}

/* Desplegable «Categorías» del menú de escritorio: se abre con clic o toque
   —no solo al pasar el ratón, que en una tableta no existe— y se cierra al
   elegir, al tocar fuera o con Escape. */
const catBtn=$('#cat-btn'), catMenu=$('#cat-menu');
function cerrarCatMenu(){ if(catMenu&&!catMenu.hidden){ catMenu.hidden=true; catBtn.setAttribute('aria-expanded','false'); } }
if(catBtn&&catMenu){
  catBtn.addEventListener('click',()=>{ const v=catMenu.hidden; catMenu.hidden=!v; catBtn.setAttribute('aria-expanded',v?'true':'false'); });
  document.addEventListener('click',e=>{ if(!e.target.closest('.tnav-cat')) cerrarCatMenu(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') cerrarCatMenu(); });
}

/* Portada: el orden de cada sección, con los datos de
 * netlify/functions/mas-vendidos —las mismas ventas de la página «Más
 * vendidos» y las mismas unidades libres que disponibilidad.mjs—.
 *
 *  · Brazaletes: ya no se ordenan aquí sino en ordenarBrazaletes(), con la
 *    disponibilidad real (2027-01-01). mas-vendidos cuenta las tallas que
 *    trae stock.json y se queda corto con lo que llegó después del conteo.
 *  · «Los charms favoritos»: los charms con MÁS UNIDADES LIBRES (pedido del
 *    propietario, 2026-10-18; antes eran los más vendidos). Solo con 3 o más,
 *    que es lo que el servidor manda en `disponibles`: así nunca se destaca
 *    algo a punto de agotarse. Empate de unidades → el que más vendió → el
 *    orden del catálogo. Sin iniciales —se eligen, no se sugieren— y sin
 *    clips ni cadenas, que acompañan a un charm pero no lo son. Hasta 12.
 *    Son copias: la pieza sigue también en el catálogo completo.
 *  · Catálogo completo: abre con lo más vendido.
 *
 * Si la función no responde, la página queda como venía: los favoritos que
 * eligió el propietario, que también están en el catálogo. */
/* Brazaletes de la portada: la Pulsera Avengers primero y después los de MÁS
   UNIDADES LIBRES, sumando sus tallas (pedido del propietario, 2027-01-01;
   antes, lo más vendido dentro de cada nivel de precio). Sale de la
   disponibilidad real, la misma con la que se cobra; sin ella la página queda
   en el orden en que viene escrita, que ya es por unidades. Empate → ese
   mismo orden. */
function ordenarBrazaletes(){
  if(!DISP) return;
  const libresB=id=>{ const r=real(id); if(!r) return 0;
    return r.tallas?Object.values(r.tallas).reduce((n,v)=>n+(+v>0?+v:0),0):(+r.disponible||0); };
  const peso=el=>el.dataset.id==='pulsera-avengers'?1e6:libresB(el.dataset.id);
  document.querySelectorAll('#brazaletes .rail').forEach(cont=>{
    /* Al meter tarjetas por delante, Chrome «ancla» el carrusel a la que ya
       se veía y lo corre a la derecha (visto en la vista previa, 1.171 px).
       Si la clienta no lo había movido, vuelve a donde estaba; si ya lo
       había deslizado, se respeta. */
    const antes=cont.scrollLeft;
    const cs=[...cont.children].filter(el=>el.matches('.pc'));
    cs.map((el,i)=>[el,i]).sort((a,b)=>peso(b[0])-peso(a[0])||a[1]-b[1]).forEach(([el])=>cont.appendChild(el));
    if(antes<40) cont.scrollLeft=antes;
  });
}
const FAV_TOPE=12, FAV_SIN=new Set(['Clips','Cadenas']);
function ordenarPorVentas(d){
  const u={}; (d&&d.vendidas||[]).forEach(v=>{ u[v.id]=v.unidades; });
  const libres=(d&&d.disponibles)||{};
  const peso=el=>(u[el.dataset.id]||0);
  const reordenar=cont=>{
    const cs=[...cont.children].filter(el=>el.matches('.pc'));
    cs.map((el,i)=>[el,i]).sort((a,b)=>peso(b[0])-peso(a[0])||a[1]-b[1]).forEach(([el])=>cont.appendChild(el));
  };

  const top=$('#rail-top'), resto=$('#resto-grid');
  if(top&&resto){
    const cat=[...resto.querySelectorAll(':scope > .pc')];
    const fav=cat.map((el,i)=>({el,i,id:el.dataset.id,n:libres[el.dataset.id]||0}))
      .filter(x=>x.n>=(d&&d.minimoLibres||3) && CH[x.id] && !/^letra-/.test(x.id) && !FAV_SIN.has(x.el.dataset.g))
      .sort((a,b)=>b.n-a.n||(u[b.id]||0)-(u[a.id]||0)||a.i-b.i)
      .slice(0,FAV_TOPE);
    /* Con menos de 4 la sección quedaría casi vacía: mejor los de siempre. */
    if(fav.length>=4){
      top.replaceChildren(...fav.map(x=>{ const c=x.el.cloneNode(true); c.classList.add('pc--top'); c.hidden=false; return c; }));
    }
    if(Object.keys(u).length) reordenar(resto);
    if(filtroActual==='Favoritos') aplicarFiltro('Favoritos');
  }
  dispatchEvent(new Event('resize'));
}
if($('#rail-top')||$('#brazaletes .rail')){
  fetch('.netlify/functions/mas-vendidos').then(r=>r.ok?r.json():null).then(ordenarPorVentas).catch(()=>{});
}


/* «Más vendidos» (coleccion-mas-vendidos.html): ventas reales de
   netlify/functions/mas-vendidos. Solo lleva el sello «Más vendido» una pieza
   que vendió. Mientras haya menos de 30 ventas registradas, se completa en
   una sección aparte con las de más unidades de las colecciones que más se
   venden —sin iniciales: se eligen, no se sugieren—. */
const mvVendidas=$('#mv-vendidas');
if(mvVendidas){
  const tarjetaMV=(id,vendio)=>{
    const esB=!!PU[id], d=esB?PU[id]:CH[id], f=CAT.fotos[id];
    if(!d) return '';
    return '<div class="vit-it mv-it" data-vid="'+id+'" role="listitem">'
      +(vendio?'<span class="mv-sello">Más vendido</span>':'')
      +'<a class="mv-ir" href="'+paginaDe(id)+'">'
      +(f?'<img src="assets/'+f+VFOTO+'" alt="" width="160" height="160" loading="lazy" decoding="async">':'<span class="vit-nof"></span>')
      +'<span class="vit-n">'+escHTML(d.n)+'</span></a><small>'+cop(d.p)+'</small>'
      +(esB?'<button type="button" class="vit-add" data-vit-talla="'+id+'">Elegir talla</button>'
           +'<div class="vit-tallas tallas-row" data-para="'+id+'" hidden></div>'
           :'<button type="button" class="vit-add" data-add="'+id+'">Agregar</button>')
      +'</div>';
  };
  const grupoDe=id=>PU[id]?'Brazaletes':(CAT.grupos[id]||'');
  Promise.all([fetch('.netlify/functions/mas-vendidos').then(r=>r.ok?r.json():null).catch(()=>null),catalogoListo])
    .then(([d,c])=>{
      const aviso=$('#mv-aviso'), sec2=$('#mv-relleno-sec'), relleno=$('#mv-relleno');
      if(!d||!c){ mvVendidas.innerHTML=''; aviso.textContent='No pudimos cargar las ventas en este momento. Mira el catálogo completo mientras tanto.'; aviso.hidden=false; return; }
      const vendidas=(d.vendidas||[]).filter(v=>CH[v.id]||PU[v.id]);
      mvVendidas.innerHTML=vendidas.map(v=>tarjetaMV(v.id,true)).join('');
      if(!vendidas.length){ aviso.textContent='Todavía estamos juntando ventas: pronto verás aquí las piezas que más se llevan.'; aviso.hidden=false; }
      if(d.ventasRegistradas<30){
        const peso={}; vendidas.forEach(v=>{ const g=grupoDe(v.id); peso[g]=(peso[g]||0)+v.unidades; });
        const ya=new Set(vendidas.map(v=>v.id));
        const cand=Object.keys(d.disponibles||{}).filter(id=>!ya.has(id)&&(CH[id]||PU[id])&&!/^letra-/.test(id));
        cand.sort((a,b)=>(peso[grupoDe(b)]||0)-(peso[grupoDe(a)]||0)||d.disponibles[b]-d.disponibles[a]);
        const ids=cand.slice(0,Math.max(0,(d.tope||12)-vendidas.length));
        relleno.innerHTML=ids.map(id=>tarjetaMV(id,false)).join('');
        sec2.hidden=!ids.length;
      }
      estadoVit();
    });
}

/* Flechas de los carruseles.
 *
 * Antes esto estaba atado por id a un solo carrusel, el de charms destacados.
 * Ahora recorre cada .rail-wrap y engancha los botones que viven dentro de ese
 * mismo bloque: los tres niveles de brazaletes y el carrusel de charms con
 * segunda foto son carruseles también, y con la versión por id se habrían
 * quedado con flechas muertas en escritorio. */
document.querySelectorAll('.rail-wrap').forEach(caja=>{
  const rail=caja.querySelector('.rail');
  const prev=caja.querySelector('.rail-btn--prev'), next=caja.querySelector('.rail-btn--next');
  if(!rail||!prev||!next) return;
  const paso=()=>Math.max(200,rail.clientWidth*.8);
  const estado=()=>{
    prev.disabled = rail.scrollLeft<8;
    next.disabled = rail.scrollLeft >= rail.scrollWidth-rail.clientWidth-8;
  };
  prev.addEventListener('click',()=>rail.scrollBy({left:-paso(),behavior:'smooth'}));
  next.addEventListener('click',()=>rail.scrollBy({left:paso(),behavior:'smooth'}));
  rail.addEventListener('scroll',estado,{passive:true});
  addEventListener('resize',estado);
  estado();
});

/* «Desliza para ver más →» también desliza (2026-12-01). En Clarity lo tocaron
   unas 100 veces en una semana y no hacía nada: es un texto, pero se lee como
   botón. Mueve el carrusel de su bloque; al llegar al final, vuelve al inicio. */
document.querySelectorAll('.rail-hint').forEach(h=>{
  const caja=h.closest('.rail-wrap')||h.parentNode;
  const rodable=()=>[...caja.querySelectorAll('*')].find(e=>e.scrollWidth>e.clientWidth+8&&/auto|scroll/.test(getComputedStyle(e).overflowX));
  h.setAttribute('role','button'); h.tabIndex=0;
  const ir=()=>{ const r=rodable(); if(!r) return;
    const fin=r.scrollLeft>=r.scrollWidth-r.clientWidth-8;
    r.scrollTo({left:fin?0:r.scrollLeft+Math.max(200,r.clientWidth*.8),behavior:'smooth'}); };
  h.addEventListener('click',ir);
  h.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); ir(); } });
});

/* Búsqueda de la cabecera.
 *
 * El buscador del catálogo solo recorre charms, y vive dentro de su sección:
 * quien buscaba un brazalete por nombre no encontraba nada, y quien llegaba de
 * un anuncio a media página tenía que volver arriba para buscar. Este recorre
 * los dos catálogos y está siempre a un toque.
 *
 * No filtra la página: lleva a la pieza. Filtrar dos parrillas que viven en
 * secciones distintas dejaría media búsqueda fuera de pantalla, y el resultado
 * de buscar algo concreto no es una parrilla, es esa pieza.
 *
 * Las 27 iniciales entran como una sola fila. Como piezas sueltas inundaban
 * cualquier búsqueda con una letra dentro —«leo» traía Letra L, Letra E, Letra
 * O— y ninguna tiene ficha propia: se eligen en su bloque. */
const BUSQ_MAX = 8;
const IDX = (() => {
  const e = [];
  DATA.pulseras.forEach(x => e.push({ id: x.id, n: x.n.replace(/^Pulsera /, ''), p: x.p, t: 'Brazalete' }));
  DATA.charms.filter(x => !/^letra-/.test(x.id) && !/^anillo-.+-t\d+$/.test(x.id))
    .forEach(x => e.push({ id: x.id, n: x.n, p: x.p, t: 'Charm · Plata 925' }));
  /* Un resultado por anillo, no uno por talla: lleva a la sección, donde se
     elige la talla (2026-11-01). */
  const anillos = {};
  DATA.charms.forEach(x => { const m = x.id.match(/^(anillo-.+)-t\d+$/);
    if (m && !anillos[m[1]]) anillos[m[1]] = { id: m[1], n: x.n.replace(/ · Talla .*$/, ''), p: x.p, t: 'Anillo · Tallas 5 a 8', anillo: true }; });
  Object.values(anillos).forEach(x => e.push(x));
  e.push({ id: 'letras', n: 'Iniciales A – Z', p: CH['letra-a'].p, t: 'Charm · Plata 925', letras: true });
  return e.map(x => Object.assign(x, { k: norm(x.n) }));
})();

function buscarPiezas(q) {
  const t = norm(q.trim());
  if (t.length < 2) return [];
  /* Las que empiezan por lo escrito van primero: quien teclea «cor» busca
     «Corazón…», no «Escudo Capitán…» aunque las dos contengan las tres letras. */
  const empieza = [], dentro = [];
  IDX.forEach(x => {
    const i = x.k.indexOf(t);
    if (i === 0) empieza.push(x);
    else if (i > 0) dentro.push(x);
    else if (x.letras && ('inicial letra abecedario').indexOf(t) >= 0) dentro.push(x);
  });
  /* Brazaletes y charms intercalados: con «corazón» los brazaletes solos ya
     llenaban los 8 puestos y ningún charm se veía (2026-11-01). */
  const todo = empieza.concat(dentro);
  const b = todo.filter(x => x.t === 'Brazalete'), o = todo.filter(x => x.t !== 'Brazalete'), r = [];
  while (r.length < BUSQ_MAX && (b.length || o.length)) {
    if (o.length) r.push(o.shift());
    if (b.length && r.length < BUSQ_MAX) r.push(b.shift());
  }
  return r;
}

/* Menú de secciones (☰): antes era una franja fija en la portada (Kits ·
   Marvel · Brazaletes · Charms), ahora vive en la cabecera compartida y
   alcanza también a kits.html y las colecciones. Mismo patrón abrir/cerrar
   que la lupa, sin buscador porque son 5 enlaces fijos. */
/* Desde el 2026-11-02 es un panel lateral, a la derecha y sin ocupar todo el
   ancho, con la página desenfocada detrás (pedido del propietario, «como
   Pandora»: el panel a todo lo ancho se confundía con el fondo). El velo y la
   X se crean aquí para que valgan también en las páginas ya generadas. */
const menuBtn = $('#menu-btn'), menuPanel = $('#menu-panel');
let menuVelo = null;
function abrirMenu(v) {
  menuPanel.hidden = !v;
  menuBtn.setAttribute('aria-expanded', v ? 'true' : 'false');
  document.documentElement.classList.toggle('menu-on', v);
  if (menuVelo) menuVelo.hidden = !v;
  if (v && busq && !busq.hidden) abrirBusqueda(false);
}
if (menuBtn && menuPanel) {
  menuVelo = document.createElement('div');
  menuVelo.className = 'menu-velo'; menuVelo.hidden = true;
  menuPanel.before(menuVelo);
  const mx = document.createElement('button');
  mx.type = 'button'; mx.className = 'menu-x'; mx.setAttribute('aria-label', 'Cerrar menú');
  mx.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  mx.addEventListener('click', () => abrirMenu(false));
  menuPanel.prepend(mx);
  menuBtn.addEventListener('click', () => abrirMenu(menuPanel.hidden));
  menuPanel.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
  document.addEventListener('click', e => {
    if (!menuPanel.hidden && !e.target.closest('#menu-panel') && !e.target.closest('#menu-btn')) abrirMenu(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menuPanel.hidden) abrirMenu(false); });
  /* Contacto es lo último del panel, que rueda (tope de 70% de la pantalla):
     al abrirlo, el panel baja hasta mostrar el WhatsApp y el correo. */
  const contacto = menuPanel.querySelector('.menu-contacto');
  if (contacto) contacto.addEventListener('toggle', () => {
    if (contacto.open) menuPanel.scrollTo({ top: menuPanel.scrollHeight, behavior: 'smooth' });
  });
}

const busq = $('#busq'), busqQ = $('#busq-q'), busqRes = $('#busq-res'),
      busqNota = $('#busq-nota'), lupa = $('#lupa');
let busqMarca = -1;

function pintarBusqueda() {
  const q = busqQ.value;
  $('#busq-x').hidden = !q;
  busqMarca = -1;
  const r = buscarPiezas(q);
  busqRes.textContent = '';

  if (norm(q.trim()).length < 2) {
    busqNota.textContent = 'Escribe un nombre: «Stitch», «corazón», «Leo», «cadena de seguridad».';
    return;
  }
  if (!r.length) {
    /* Sin salida al chat: quien no encuentra algo casi siempre escribió otra
       palabra, y eso lo arregla escribir de nuevo. */
    busqNota.textContent = 'No encontramos ninguna pieza con ese nombre. Prueba con otra palabra.';
    return;
  }
  busqNota.textContent = r.length + (r.length === 1 ? ' pieza' : ' piezas') + ' · toca para ver el detalle';

  r.forEach(x => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'busq-r'; b.dataset.ir = x.id; b.setAttribute('role', 'option');
    const im = miniatura(x.letras ? 'letras' : x.id, x.n);
    const n = document.createElement('span'); n.className = 'busq-n';
    n.textContent = x.n;
    const meta = document.createElement('small');
    meta.textContent = x.t;
    /* El estado se dice aquí y no al abrir la ficha: enterarse de que está
       agotado después de haber tocado es un clic perdido. */
    if (!x.letras && agotado(x.id)) {
      const o = document.createElement('span'); o.className = 'out'; o.textContent = ' · ' + fueraTxt(x.id);
      meta.appendChild(o);
    }
    n.appendChild(meta);
    const pr = document.createElement('span'); pr.className = 'busq-p';
    pr.textContent = (x.letras ? 'desde ' : '') + cop(x.p);
    b.append(im, n, pr);
    li.appendChild(b); busqRes.appendChild(li);
  });
}

function abrirBusqueda(v) {
  busq.hidden = !v;
  lupa.setAttribute('aria-expanded', v ? 'true' : 'false');
  if (v) { pintarBusqueda(); busqQ.focus(); busqQ.select(); if (menuPanel && !menuPanel.hidden) abrirMenu(false); }
}

function irAPieza(id) {
  abrirBusqueda(false);
  /* Como las tarjetas: el resultado lleva a la página de la pieza. «Letras»
     lleva a la de la A, que trae la tira con todas las iniciales. */
  if (/^anillo-/.test(id)) { location.href = 'index.html#anillos'; return; }
  location.href = paginaDe(id === 'letras' ? 'letra-a' : id);
}

lupa.addEventListener('click', () => abrirBusqueda(busq.hidden));
$('#busq-x').addEventListener('click', () => { busqQ.value = ''; pintarBusqueda(); busqQ.focus(); });
busqQ.addEventListener('input', pintarBusqueda);
busqRes.addEventListener('click', e => {
  const b = e.target.closest('.busq-r'); if (b) irAPieza(b.dataset.ir);
});

/* Teclado: se puede recorrer y abrir sin soltar el teclado, que es como se
   usa un buscador en escritorio. */
busqQ.addEventListener('keydown', e => {
  const filas = [...busqRes.querySelectorAll('.busq-r')];
  if (e.key === 'Escape') { if (busqQ.value) { busqQ.value = ''; pintarBusqueda(); } else abrirBusqueda(false); return; }
  if (e.key === 'Enter') { e.preventDefault(); if (filas[busqMarca < 0 ? 0 : busqMarca]) irAPieza(filas[busqMarca < 0 ? 0 : busqMarca].dataset.ir); return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  if (!filas.length) return;
  busqMarca = (busqMarca + (e.key === 'ArrowDown' ? 1 : filas.length - 1) + (busqMarca < 0 && e.key === 'ArrowUp' ? 1 : 0)) % filas.length;
  filas.forEach((f, i) => f.classList.toggle('is-marcado', i === busqMarca));
  filas[busqMarca].scrollIntoView({ block: 'nearest' });
});

/* Tocar fuera cierra. El propio panel y la lupa quedan excluidos: si no, el
   clic que lo abre lo cerraría en el mismo gesto. */
document.addEventListener('click', e => {
  if (!busq.hidden && !e.target.closest('#busq') && !e.target.closest('#lupa')) abrirBusqueda(false);
});

/* Los clics a WhatsApp no valen todos lo mismo, y mezclarlos sale caro.
 *
 * Quien escribe desde el carrito o desde un encargo va a comprar, y ahi el
 * checkout ocurre en el chat: eso es InitiateCheckout, que es el evento con el
 * que optimiza la pauta. Pero el boton flotante y el banner del agente son
 * consultas —tallas, materiales, envios—, y se tocan de forma casual. Contarlos
 * como inicio de compra le ensena a Meta a buscar gente que pregunta en vez de
 * gente que compra.
 *
 * Por eso el evento se declara en el enlace con data-wa-evento. Sin ese
 * atributo se mantiene el comportamiento de siempre, que es el correcto para
 * los enlaces de compra. */
/* Ícono flotante de WhatsApp en toda la tienda (propietario, 2026-11-20: «era
   para que fuera en todas»). Se había retirado el 2026-10-02 y el 20 de
   noviembre volvió solo en las páginas de campaña, que lo traen en su HTML con
   su propio mensaje; en las demás lo pone esto, sin regenerar 170 páginas.
   Es una consulta, no un inicio de compra: evento Contact. Va antes del
   bucle de abajo, que es el que le engancha el evento. */
(function(){
  if(document.querySelector('.cp-wa-float')) return;
  const pieza=document.body.dataset.producto&&(document.querySelector('h1')?.textContent||'').trim();
  const a=document.createElement('a');
  a.className='cp-wa-float'; a.dataset.wa='flotante'; a.dataset.waEvento='Contact';
  a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(pieza
    ?'Hola, Zephora Charms. Estoy viendo «'+pieza+'» en la página y tengo una duda.'
    :'Hola, Zephora Charms. Estoy en la página y tengo una duda.');
  a.target='_blank'; a.rel='noopener'; a.setAttribute('aria-label','Escríbenos por WhatsApp');
  a.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.17c-.25.69-1.44 1.32-1.99 1.4-.53.08-1.2.11-1.94-.12-.45-.14-1.02-.33-1.76-.65-3.1-1.34-5.12-4.46-5.28-4.67-.15-.21-1.26-1.67-1.26-3.19s.8-2.27 1.08-2.58c.28-.31.61-.39.82-.39.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.86 2.12.94 2.27.08.15.13.33.03.54-.1.21-.15.33-.29.51-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.35 1.46.29.15.46.13.63-.08.17-.21.73-.85.92-1.15.19-.29.39-.24.65-.15.26.1 1.66.78 1.94.93.29.15.48.22.55.34.07.13.07.72-.18 1.41z"/></svg>';
  document.body.appendChild(a);
})();

document.querySelectorAll('a[href*="wa.me"]').forEach(a=>{
  const evento=a.dataset.waEvento||'InitiateCheckout';
  a.addEventListener('click',()=>track(evento,{
    content_name:'WhatsApp · '+(a.dataset.wa||a.closest('section')?.id||'general')
  }));
});

document.getElementById('year').textContent=new Date().getFullYear();

/* Antes del primer render: si quedó una pulsera a medio armar de una visita
   anterior, se pinta ya armada en vez de aparecer y cambiar un instante después.
   El fetch de inventario que viene abajo la depura contra lo que hay hoy. */
recuperar();
render();
/* `?pedido=1`: llegar con el pedido abierto. Lo usa el resumen del pago, donde
   tocar una pieza lleva aquí a cambiarla o quitarla (2026-12-01). */
try{ if(new URLSearchParams(location.search).get('pedido')==='1'){
  if(bases.length||sel.length) abrir(true);
  const u=new URL(location.href); u.searchParams.delete('pedido');
  history.replaceState(null,'',u.pathname+(u.search||'')+u.hash); } }catch(_){}

/* Llegó con dijes sugeridos por un kit: se abre el catálogo completo —donde
   viven, no en los destacados—. Si todos comparten categoría (el caso normal:
   un kit de Marvel sugiere charms de Marvel), se filtra a esa categoría con
   el mismo `aplicarFiltro` que ya usan las tarjetas de categoría de la
   portada — si no, el aviso queda lejos de lo que señala, en medio de un
   catálogo de 117 piezas sin filtrar. `pintarTarjetas()` (dentro de
   `render()`) ya puso `.is-sug` en las que tocan. */
if(kitSug.length && full){
  abrirCat(true);
  const catsSug=[...new Set(kitSug.map(id=>GRUPO[id]).filter(Boolean))];
  aplicarFiltro(catsSug.length===1?catsSug[0]:'todos');
  mostrarBannerKit();
  requestAnimationFrame(()=>full.scrollIntoView({behavior:'smooth',block:'start'}));
}

/* Lo mismo para las dos fuentes de inventario, llegue la que llegue primero:
   depurar el carrito y repintar todo lo que muestra disponibilidad. */
function alLlegarInventario(){
    /* Lo que ya estuviera elegido se depura contra el inventario real: se cae
       lo agotado y se recorta lo que pida más unidades de las que hay.
       El recorte importa desde que el carrito puede llegar en un enlace —nadie
       teclea 5 unidades a mano, pero un enlace sí las puede traer—, y también
       arregla el caso de siempre: un carrito guardado hace días contra un
       inventario que bajó. Sin esto la página promete unidades que el servidor
       va a rechazar después con un 409, ya con la clienta decidida.
       Solo con la disponibilidad real (2026-12-05), como marcarKits(): el
       conteo de stock.json llega casi siempre primero y da 0 a lo que llegó
       por ajustar-inventario, así que el carrito guardado perdía en silencio
       Doom, Loki, Viuda Negra o la Pulsera Spider-Man a quien volvía del pago
       o regresaba otro día. Si /disponibilidad falla no se quita nada: el
       pago revisa el inventario vivo y rechaza lo que de verdad no hay. */
    if(DISP){
      const puestos={};
      sel=sel.filter(id=>{
        if(agotado(id)) return false;
        puestos[id]=(puestos[id]||0)+1;
        return puestos[id]<=tope(id);
      });
      /* Un modelo agotado sale; de una talla, no quedan más de las que hay
         (una talla sin unidades se deja, como antes: el aviso lo da el pago). */
      const dados={};
      bases=bases.filter(b=>{
        if(agotado(b.id)) return false;
        if(!b.talla) return true;
        const k=b.id+'|'+b.talla; dados[k]=(dados[k]||0)+1;
        return dados[k]<=Math.max(1,topeTalla(b.id,b.talla));
      });
    }
    render();
    aplicarFiltro(filtroActual);
    pintarCalculadora();   /* ahora sí puede marcar las tallas sin unidades */
    marcarKits();
    pintarPagina();
    agotadasAlFinal();
    if(fichaId) abrirFicha(fichaId);
}

/* Rejillas con [data-agotadas-final]: lo agotado baja al final, en el mismo
   orden de antes, y lo disponible sube. Lo usan las páginas de campaña: la
   pieza del anuncio que se agotó no ocupa el primer pantallazo (2026-11-20). */
function agotadasAlFinal(){
  /* [data-agotadas-a="#sel"]: las agotadas no se quedan aquí, se mudan al
     final de esa otra rejilla. Lo usan las destacadas de una campaña: una
     pieza agotada no puede ocupar el primer pantallazo, aunque esté en la
     lista del anuncio (2026-11-20). Si vuelve a haber unidades, regresa. */
  document.querySelectorAll('[data-agotadas-a]').forEach(g=>{
    const otra=document.querySelector(g.dataset.agotadasA); if(!otra) return;
    [...otra.querySelectorAll(':scope > .pc[data-de]')].forEach(el=>{ if(!agotado(el.dataset.id)) g.appendChild(el); });
    [...g.children].filter(el=>el.matches('.pc')&&agotado(el.dataset.id)).forEach(el=>{ el.dataset.de='1'; otra.appendChild(el); });
  });
  document.querySelectorAll('[data-agotadas-final]').forEach(g=>{
    const cs=[...g.children].filter(el=>el.matches('.pc'));
    cs.forEach((el,i)=>{ if(el.dataset.orden==null) el.dataset.orden=i; });
    cs.sort((a,b)=>(agotado(a.dataset.id)-agotado(b.dataset.id))||(a.dataset.orden-b.dataset.orden))
      .forEach(el=>g.appendChild(el));
  });
  /* Lo agotado queda junto y con su rótulo (2026-11-28): quien baja ve
     primero lo que se puede llevar hoy, y lo que no hay se presenta como lo
     que es —«te avisamos cuando llegue»—, no como tarjetas grises sueltas. */
  document.querySelectorAll('.agot-rotulo').forEach(r=>r.remove());
  const vistas=new Set();
  document.querySelectorAll('[data-agotadas-final],[data-agotadas-a]').forEach(g0=>{
    const g=g0.dataset.agotadasA?document.querySelector(g0.dataset.agotadasA):g0;
    if(!g||vistas.has(g)) return; vistas.add(g);
    const fuera=[...g.children].filter(el=>el.matches('.pc')&&agotado(el.dataset.id));
    if(!fuera.length) return;
    /* Las que llegaron de otra rejilla se juntan con las agotadas de esta. */
    fuera.forEach(el=>g.appendChild(el));
    const r=document.createElement('div'); r.className='agot-rotulo';
    const cuando=fuera.map(el=>llegadaDe(el.dataset.id)).filter(Boolean)[0];
    r.innerHTML='<b>'+escHTML(cuando||'Agotadas por ahora')+'</b><span>Toca «Avísame cuando llegue» y te escribimos por WhatsApp.</span>';
    g.insertBefore(r,fuera[0]);
  });
}

/* Escalones y atajos que llevan a algo (2026-11-20, de los clics de Clarity:
   en Marvel tocaban «Brazalete solo $78.000» y no pasaba nada).
     [data-elegir-base="id"]  pide la talla de ese brazalete, en su tarjeta.
     [data-ir="#sel"]         lleva a esa sección.
     [data-aviso="…"]         y deja un aviso corto de qué hacer ahí. */
function avisoCorto(txt,ms){
  let a=document.getElementById('aviso-corto');
  if(!a){ a=document.createElement('div'); a.id='aviso-corto'; a.className='aviso-corto';
    a.setAttribute('role','status'); a.setAttribute('aria-live','polite'); document.body.appendChild(a); }
  a.textContent=txt; a.hidden=false; a.classList.remove('is-on'); void a.offsetWidth; a.classList.add('is-on');
  clearTimeout(avisoCorto.t); avisoCorto.t=setTimeout(()=>{ a.classList.remove('is-on'); },ms||4200);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-elegir-base],[data-ir]'); if(!el) return;
  e.preventDefault();
  if(el.dataset.elegirBase){
    const id=el.dataset.elegirBase;
    if(tarjetaDe(id)) pedirTalla(id); else location.href='producto-'+id+'.html';
  }else{
    const d=document.querySelector(el.dataset.ir);
    if(d){ d.scrollIntoView({behavior:'smooth',block:'start'}); d.classList.remove('is-pide'); void d.offsetWidth; d.classList.add('is-pide'); }
  }
  if(el.dataset.aviso) avisoCorto(el.dataset.aviso);
});

/* El inventario llega después de pintar: la página ya es usable sin él, y si
   falla el fetch se queda como está, sin errores visibles ni venta bloqueada. */
const inventarioListo=fetch('assets/stock.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null)
  .then(d=>{
    if(!d||!d.items) return;
    STOCK=d.items;
    document.body.classList.add('con-stock');
    alLlegarInventario();
    const n=document.getElementById('stock-fecha');
    if(n&&d.conteo_inventario) n.textContent='Último conteo: '+d.conteo_inventario;
  })
  .catch(()=>{});

/* Colección Marvel: abre con lo más vendido (pedido del propietario,
 * 2026-10-18). Con `ranking` de mas-vendidos, que trae TODAS las piezas con
 * ventas ordenadas de más a menos, sin cifras: `vendidas` solo trae las 12
 * primeras de toda la tienda y con 3 o más libres, y casi ninguna de Marvel
 * entraría. Las agotadas van al final aunque hayan vendido —abrir la colección
 * con un «Agotado» no vende— y, detrás de ellas, las que vienen en camino.
 * Las que no han vendido quedan en el orden de siempre.
 *
 * 2026-11-15 (la Sesión 5 la vio en vivo abriendo con Iron Man, Escudo y
 * Guantelete agotados, y el propietario aprobó el nuevo orden): se ordenaba una
 * sola vez, con el conteo de stock.json, que no descuenta lo vendido —ahí Iron
 * Man tenía 4—; y sin ranking no se movía nada. Ahora se vuelve a ordenar
 * cuando llega la disponibilidad real, y sin ranking igual se mandan al final
 * las que no hay. */
const marvelGrid=(()=>{
  const g=$('#piezas .grid'); if(!g) return null;
  const cs=[...g.querySelectorAll(':scope > .pc')];
  return cs.length&&cs.every(el=>el.dataset.g==='Marvel')?g:null;
})();
let marvelRank=null;
function ordenarMarvel(){
  if(!marvelGrid||!marvelRank) return;
  const pos={}; marvelRank.forEach((id,i)=>{ pos[id]=i; });
  const clave=el=>{ const id=el.dataset.id;
    return pronto(id) ? 3e6 : agotado(id) ? 2e6 : (id in pos ? pos[id] : 1e6); };
  [...marvelGrid.querySelectorAll(':scope > .pc')].map((el,i)=>[el,i])
    .sort((a,b)=>clave(a[0])-clave(b[0])||a[1]-b[1])
    .forEach(([el])=>marvelGrid.appendChild(el));
  /* El rótulo «Agotadas por ahora» (agotadasAlFinal) se queda donde empiezan
     las agotadas: al reordenar las tarjetas quedaba arriba de todo. */
  const rot=marvelGrid.querySelector(':scope > .agot-rotulo');
  if(rot){
    const primera=[...marvelGrid.querySelectorAll(':scope > .pc')].find(el=>agotado(el.dataset.id));
    if(primera) marvelGrid.insertBefore(rot,primera); else rot.remove();
  }
}
if(marvelGrid){
  Promise.all([
    fetch('.netlify/functions/mas-vendidos').then(r=>r.ok?r.json():null).catch(()=>null),
    inventarioListo,
  ]).then(([d])=>{
    marvelRank=(d&&d.ranking)||[];
    ordenarMarvel();
  });
}

/* Disponibilidad real, en todas las páginas. Antes se pedía solo en la página
   de un producto y solo para esa pieza, así que en la portada, la vitrina y
   los kits mandaba el conteo viejo. */
fetch('.netlify/functions/disponibilidad',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null)
  .then(d=>{
    if(!d||d.fuente!=='conteo-menos-apartado') return;
    const m={};
    (d.piezas||[]).concat(d.brazaletes||[]).forEach(x=>{ if(x&&x.id) m[x.id]=x; });
    DISP=m;
    EMP_DISP={}; (d.empaques||[]).forEach(x=>{ if(x&&x.id) EMP_DISP[x.id]=x.disponible; });
    /* La vitrina se dibuja una sola vez con inventario; con el dato real hay
       que volver a dibujarla, porque esconde las piezas agotadas. */
    vitConStock=false;
    alLlegarInventario();
    pintarEmpaque(empUlt.piezas,empUlt.subtotal);
    ordenarMarvel();
    ordenarBrazaletes();
    /* Señal de que ya manda el dato real, como `con-stock` lo es del conteo.
       Las pruebas esperan por esta y no por aquella: desde que las etiquetas
       solo salen con dato real, esperar `con-stock` pasaba por suerte de
       tiempos, y en frío la primera página daba disponibilidad vacía. */
    document.body.classList.add('con-disponibilidad');
  })
  .catch(()=>{});

/* En una página de producto (`<body data-producto="id">`, la escribe
   gen_productos.py) la vista es de esa pieza. En el resto, ViewContent de
   grupo con los ids de los charms destacados. */
pintarPagina();
/* La galería en la propia página de la pieza (pedido del propietario,
   2026-10-01): la foto principal, el video y las vistas extra se deslizan
   ahí mismo, con miniaturas debajo, igual que en la ficha. El sello (Plata
   925 / Baño de plata) se conserva encima. El video corre solo mientras su
   lámina y la galería se ven, y no con la ficha abierta encima. */
{
  const pid=document.body.dataset.producto, ph=pid&&$('.pc--pp .pc-img'), img=ph&&ph.querySelector('img');
  const p=pid&&(CH[pid]||PU[pid]||ANI[pid]);
  if(ph&&img&&p){
    const sello=ph.querySelector('.pc-mark');
    const mini=document.createElement('div'); mini.className='fx-mini pp-mini';
    let enVista=true;
    ppGal=armarGaleria(ph, mini, pid, img.getAttribute('src'), p.n,
      { visible:()=>enVista&&$('#ficha').hidden });
    if(ppGal){
      ph.classList.add('pp-gal');
      if(sello) ph.appendChild(sello);
      ph.after(mini);
      new IntersectionObserver(es=>{ enVista=es[0].isIntersecting; ppGal.ajustar(); },{threshold:.5}).observe(ph);
      /* El video de la joya se baja solo cuando la página ya cargó (pedido del
         propietario, 2026-10-31: «fotos y videos demorando en cargar»). Antes
         esperaba al primer toque sobre la galería y la clienta deslizaba a una
         portada quieta 1–3 s. Después de `load` y un respiro, para no competir
         con la foto principal. En la página de la pieza quien llegó ya eligió
         verla; quien pidió reducir movimiento no lo baja. */
      const vj=ph.querySelector('.fx-vid video');
      const precargar=()=>setTimeout(()=>{ if(vj&&!quietoPorPreferencia&&vj.preload!=='auto') vj.preload='auto'; },1200);
      if(document.readyState==='complete') precargar(); else addEventListener('load',precargar,{once:true});
    }else{
      /* Sin galería (una sola foto), la foto principal igual va nítida. */
      mini.remove();
      const hd=hdDe(img.getAttribute('src'));
      if(hd!==img.getAttribute('src')) img.src=hd;
    }
  }
  /* Con la galería en 4:5, el nombre y el precio caen al pie de la primera
     pantalla, justo donde flota el botón de regalo: lo tapaba (2026-10-02).
     Mientras ese bloque se ve, el botón se aparta; al bajar, vuelve. */
  /* Solo la línea del precio: el bloque entero lleva también las opciones de
     compra y dejaba el botón escondido media página de más. */
  const cuerpo=pid&&($('.pc--pp .pc-price')||$('.pc--pp .pc-body'));
  if(cuerpo) new IntersectionObserver(es=>{
    document.body.classList.toggle('pp-precio-a-la-vista',es[0].isIntersecting);
  }).observe(cuerpo);
}
if(document.body.dataset.producto) verPieza(document.body.dataset.producto);
else track('ViewContent',{content_type:'product_group',content_name:'Catalogo Zephora',
  content_ids:[...document.querySelectorAll('.pc--top')].map(p=>p.dataset.id)});
/* ── Carruseles que avanzan solos (propietario, 2026-12-02, tras revisar
 * bijou.com.mx) ──
 *
 * Reseñas de la portada y círculos de categorías: avanzan despacio, de
 * continuo. Se detienen apenas la clienta los toca, desliza, pasa el mouse o
 * entra con el teclado, y retoman unos segundos después. Solo se mueven
 * cuando están en pantalla, con la pestaña a la vista y la hoja del pedido
 * cerrada; nunca si el sistema pide reducir las animaciones.
 *
 * `bucle`: los círculos son pocos y se duplican (copias sin foco ni lector de
 * pantalla) para dar la vuelta sin salto. Las reseñas son 178: no se duplican;
 * si alguien llegara al final, vuelven al inicio con una pausa.
 * Si la fila cabe entera en pantalla (círculos en computador), no se mueve. */
function avanzarSolo(rail,{vel=40,bucle=false}={}){
  if(!rail||quietoPorPreferencia) return;
  /* Las reseñas llegan después (fetch): la fila se mide en cada paso, no solo al empezar. */
  const sobra=()=>rail.scrollWidth>rail.clientWidth+8;
  if(bucle&&!sobra()) return;
  let mitad=0;
  if(bucle){
    const orig=[...rail.children];
    orig.forEach(n=>{
      const c=n.cloneNode(true);
      c.setAttribute('aria-hidden','true'); c.dataset.copia='1';
      [c,...c.querySelectorAll('a,button')].forEach(e=>{ if(e.matches('a,button')) e.tabIndex=-1; });
      c.addEventListener('click',e=>{ e.preventDefault(); n.click(); });
      rail.appendChild(c);
    });
    mitad=rail.children[orig.length].offsetLeft-orig[0].offsetLeft;
    /* Copias de video (videos de clientas): se reproducen al verse, como los
       originales, para que la vuelta no muestre una portada quieta. */
    const copias=[...rail.querySelectorAll('video[data-copia]')];
    if(copias.length&&'IntersectionObserver' in window){
      const vo=new IntersectionObserver(es=>es.forEach(e=>{ const v=e.target;
        if(e.isIntersecting){ v.preload='auto'; v.play().catch(()=>{}); } else v.pause(); }),{threshold:.4});
      copias.forEach(v=>{ v.muted=true; vo.observe(v); });
    }
  }
  let x=rail.scrollLeft, visible=false, hasta=0, t0=0, mano=false;
  const soltar=ms=>{ hasta=performance.now()+ms; rail.style.scrollSnapType=''; };
  ['pointerdown','touchstart','wheel','focusin'].forEach(ev=>rail.addEventListener(ev,()=>soltar(4000),{passive:true}));
  rail.addEventListener('mouseenter',()=>{ mano=true; soltar(0); });
  rail.addEventListener('mouseleave',()=>{ mano=false; soltar(1500); });
  new IntersectionObserver(es=>{ visible=es[0].isIntersecting; },{threshold:.35}).observe(rail);
  const paso=t=>{
    const dt=t0?Math.min(64,t-t0):0; t0=t;
    if(visible&&!mano&&!document.hidden&&t>hasta&&!hojaAbierta&&sobra()){
      if(Math.abs(rail.scrollLeft-x)>3) x=rail.scrollLeft;
      x+=vel*dt/1000;
      if(bucle){ if(x>=mitad) x-=mitad; }
      else if(x>=rail.scrollWidth-rail.clientWidth-2){
        soltar(2500); rail.scrollTo({left:0,behavior:'smooth'}); x=0;
        requestAnimationFrame(paso); return;
      }
      rail.style.scrollSnapType='none'; rail.style.scrollBehavior='auto';
      rail.scrollLeft=x;
    }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* Filtros de charms: no avanzan de continuo, son botones y en movimiento se
   toca el que no era. Al aparecer en pantalla deslizan un poco y vuelven,
   una sola vez, para mostrar que hay más (consejo dado al propietario el
   2026-12-02; él pidió que se movieran solos). */
function pistaFiltros(el){
  if(!el||quietoPorPreferencia||!('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(es=>{
    if(!es[0].isIntersecting) return;
    io.disconnect();
    if(el.scrollWidth<=el.clientWidth+8||el.scrollLeft>4) return;
    setTimeout(()=>{
      el.scrollTo({left:Math.min(110,el.scrollWidth-el.clientWidth),behavior:'smooth'});
      setTimeout(()=>{ if(el.scrollLeft>4) el.scrollTo({left:0,behavior:'smooth'}); },1100);
    },500);
  },{threshold:.9});
  io.observe(el);
}

/* ── Fecha de llegada en la ficha (2026-12-02) ──
 *
 * Despachamos el día hábil siguiente a la compra; desde el despacho cuentan
 * los días hábiles de envios-y-devoluciones.html (Bogotá 1; cercanos 1–2;
 * ciudades principales 2–4; resto del país 3–6). Son fechas estimadas y así
 * lo dice el bloque. Días hábiles: lunes a viernes sin festivos de Colombia.
 * La lista de festivos llega a julio de 2027: hay que extenderla antes. */
const FESTIVOS_CO=new Set(['2026-12-08','2026-12-25','2027-01-01','2027-01-11','2027-03-22','2027-03-25','2027-03-26',
  '2027-05-10','2027-05-31','2027-06-07','2027-07-05','2027-07-20']);
/* Últimos días para pedir y recibir antes de Navidad: decisión del
   propietario del 2026-12-01 («15, 17, 21 y 22»), las mismas de los anuncios. */
const NAVIDAD_CORTES=[['Resto del país','2026-12-15'],['Ciudades principales','2026-12-17'],
  ['Cerca de Bogotá','2026-12-21'],['Bogotá','2026-12-22']];
function pintarLlegada(){
  const caja=$('#pp-llega'); if(!caja) return;
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const hoy=new Date(p+'T12:00:00');
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const habil=d=>d.getDay()>0&&d.getDay()<6&&!FESTIVOS_CO.has(iso(d));
  const mas=(d,n)=>{ const r=new Date(d); while(n>0){ r.setDate(r.getDate()+1); if(habil(r)) n--; } return r; };
  const DIA=['dom','lun','mar','mié','jue','vie','sáb'], DIAL=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const corta=d=>DIA[d.getDay()]+' '+d.getDate()+' '+MES[d.getMonth()];
  const rango=(a,b)=>+a===+b?corta(a):(a.getMonth()===b.getMonth()?DIA[a.getDay()]+' '+a.getDate():corta(a))+' – '+corta(b);
  const desp=mas(hoy,1);
  const filas=[['Bogotá',1,1],['Cerca de Bogotá',1,2],['Ciudades principales',2,4],['Resto del país',3,6]];
  const primera=mas(desp,1);
  $('#ll-t').innerHTML='Pide hoy y llega desde el <b>'+DIAL[primera.getDay()]+' '+primera.getDate()+' de '+MESL[primera.getMonth()]+'</b>';
  const manana=Math.round((desp-hoy)/864e5)===1;
  $('#ll-s').textContent=(manana?'Despachamos mañana':'Despachamos el '+DIAL[desp.getDay()]+' '+desp.getDate())
    +'. Fechas estimadas, según tu ciudad.';
  $('#ll-tabla').innerHTML=filas.map(([n,a,b])=>'<dt>'+n+'</dt><dd>'+rango(mas(desp,a),mas(desp,b))+'</dd>').join('');
  /* Navidad: solo los cortes que no han pasado; pasado el último, nada. */
  const vivos=NAVIDAD_CORTES.filter(([,f])=>f>=p);
  const nav=$('#ll-nav');
  if(vivos.length){
    const dia=f=>+f.slice(8,10);
    const bog=vivos.find(([n])=>n==='Bogotá'), otro=vivos.find(([n])=>n!=='Bogotá');
    $('#ll-nav-t').innerHTML='<b>¿Es para Navidad?</b> '+(otro
      ?'Pídelo a más tardar el <b>'+dia(otro[1])+' de diciembre</b>'+(otro[0]==='Resto del país'?'':' ('+otro[0].toLowerCase()+')')
        +(bog?'; en Bogotá, el '+dia(bog[1])+'.':'.')
      :'En Bogotá, pídelo a más tardar el <b>'+dia(bog[1])+' de diciembre</b>.');
    $('#ll-chips').innerHTML=vivos.slice().reverse().map(([n,f])=>'<span class="ll-chip">'+n+' <b>'+dia(f)+' dic</b></span>').join('');
    nav.hidden=false;
  }
  const det=$('#ll-det');
  /* En computador la tabla va abierta; en el celular, plegada. */
  if(matchMedia('(min-width:900px)').matches) det.open=true;
  const marcar=()=>caja.classList.toggle('is-abierto',det.open);
  det.addEventListener('toggle',marcar); marcar();
  caja.hidden=false;
}
pintarLlegada();
avanzarSolo($('#tst-rail'),{vel:38});
avanzarSolo($('.cats-in'),{vel:32,bucle:true});
pistaFiltros($('#filters'));

/* Videos de clientas (.ugc-rail): se deslizan solos de continuo, en bucle, como
   las reseñas (propietario, 2026-12-02: «que deslicen solos, tipo carrusel»).
   Si caben todos (computador), no se mueven. */
document.querySelectorAll('.ugc-rail .rail').forEach(r=>avanzarSolo(r,{vel:30,bucle:true}));

/* ── Regalo y WhatsApp nunca encima de un precio o un botón (2026-12-06) ──
 *
 * Decisión 3 del propietario: en kit-spider-verse las pestañas tapaban el
 * precio y «Lo quiero completo». No se quitan ni se mueven de lado: si al
 * desplazarse quedarían encima de un precio, un botón o la barra de pago,
 * suben lo justo para no taparlo, y vuelven a su sitio cuando ya no estorban.
 * El grupo «hoy» de la prueba de llegada ve la tienda como estaba. */
(function(){
  if(document.documentElement.dataset.llegada==='hoy') return;
  const NO_TAPAR='.ll-btn,.ll-talla,.ll-precio,.ll-enlaces a,.ll-chip,.ll-barra.is-on,.ll-pz-c,.ll-pz-talla,.btn,.pc-add,.pc-price,.pr-hoy,.col-paso,.cpk-b,.tbtn,.dock,[data-no-tapar]';
  let pend=false;
  const dentro=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom+6&&a.bottom>b.top-6;
  function acomodar(){
    pend=false;
    const fl=[...document.querySelectorAll('.cp-wa-float,.susc-fab')].filter(f=>!f.hidden&&f.offsetParent!==null);
    if(!fl.length) return;
    fl.forEach(f=>{ f.style.transform=''; });
    const vh=innerHeight, prot=[...document.querySelectorAll(NO_TAPAR)]
      .map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<vh);
    /* De abajo hacia arriba: la que sube pasa a ser obstáculo de la de arriba. */
    fl.sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top).forEach(f=>{
      const r0=f.getBoundingClientRect(); let dy=0;
      for(let i=0;i<6;i++){
        const r={left:r0.left,right:r0.right,top:r0.top-dy,bottom:r0.bottom-dy};
        const o=prot.find(p=>dentro(r,p)); if(!o) break;
        dy=r0.bottom-(o.top-8);
      }
      if(r0.top-dy<70) dy=0;          /* no se mete bajo la cabecera */
      if(dy>0) f.style.transform='translateY('+(-Math.round(dy))+'px)';
      const r=f.getBoundingClientRect(); prot.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
    });
  }
  const pedir=()=>{ if(!pend){ pend=true; requestAnimationFrame(acomodar); } };
  addEventListener('scroll',pedir,{passive:true}); addEventListener('resize',pedir);
  new MutationObserver(pedir).observe(document.body,{childList:true,attributes:true,attributeFilter:['class','hidden']});
  setTimeout(pedir,300);
})();

/* ── Puente para las páginas de llegada (2026-12-06) ──
 *
 * llegada.js (la pulsera del anuncio, lista) y armador.js (el carrusel) arman
 * su pulsera con las MISMAS reglas de este carrito: precios de hoy, piezas
 * gratis, inventario real y tallas. No guardan nada por su cuenta: el carrito
 * solo cambia cuando la clienta toca el botón (llevar). Un kit es
 * {bases:[{id,talla}], charms:[id,…]}. */
const cuentaDe=k=>{
  const bs=(k.bases||[]).filter(b=>PU[b.id]), cs=(k.charms||[]).filter(id=>CH[id]);
  const n=bs.length+cs.length, sub=bs.reduce((s,b)=>s+PU[b.id].p,0)+cs.reduce((s,id)=>s+CH[id].p,0);
  const gr=gratisDe(cs,bs,precioPieza), ah=gr.reduce((s,x)=>s+x.p,0);
  return {piezas:n, subtotal:sub, gratis:gr, ahorras:ah, total:sub-ah,
    envio:n>=ENVIO_GRATIS_DESDE?0:ENVIO.anticipado};
};
let alDisp=[];
new MutationObserver(()=>{ if(DISP&&alDisp.length){ const f=alDisp; alDisp=[]; f.forEach(fn=>{ try{ fn(); }catch(e){} }); } })
  .observe(document.body,{attributes:true,attributeFilter:['class']});
window.zcTienda={
  TALLAS:TALLAS.slice(), cop:cop,
  pieza:id=>{ const x=CH[id]||PU[id]; return x?{id:id,n:x.n,p:x.p,lista:x.lista,off:x.off,brazalete:!!PU[id]}:null; },
  foto:id=>imgDe(id)||('assets/'+id+'.webp'),
  cuenta:cuentaDe,
  hayDato:()=>!!DISP,
  /* Solo con la disponibilidad real (ver alLlegarInventario): antes, nada
     se da por agotado. */
  agotado:id=>!!DISP&&agotado(id), unidades:id=>DISP?unidades(id):null,
  tallasLibres:id=>DISP?tallasLibres(id):null, tallas:id=>DISP?tallasDe(id):null,
  /* Llama fn cuando ya manda la disponibilidad real (o de una vez si ya llegó). */
  alInventario:fn=>{ if(DISP) fn(); else alDisp.push(fn); },
  carrito:()=>({bases:bases.map(b=>({id:b.id,talla:b.talla})),charms:sel.slice()}),
  /* «La quiero»: con la bolsa vacía, el kit pasa a ser la bolsa y se va a
     pagar (o a pedir las tallas que falten). Con piezas ya elegidas, el kit
     se SUMA a lo que había —nunca lo pisa— y se abre la bolsa para que vea
     todo junto antes de pagar. */
  llevar:(k,o)=>{
    o=o||{};
    /* Agotado solo con la disponibilidad real: el conteo viejo da 0 a lo que
       llegó después (Doom, Loki…). Sin el dato, el pago revisa el inventario. */
    const fuera=id=>!!DISP&&agotado(id);
    const bs=(k.bases||[]).filter(b=>PU[b.id]&&!fuera(b.id)).map(b=>({id:b.id,talla:b.talla||null}));
    const cs=(k.charms||[]).filter(id=>CH[id]&&!fuera(id));
    const habia=bases.length+sel.length;
    origenAdd=o.origen||'llegada';
    bs.forEach(b=>{ if(bases.length<MAX_BRAZALETES&&(!DISP||nBase(b.id,b.talla)<topeTalla(b.id,b.talla))) bases.push(b); });
    cs.forEach(id=>{ if(sel.length<MAX_CHARMS&&(!DISP||sel.filter(x=>x===id).length<tope(id))) sel.push(id); });
    tocado=true;
    const ids=bs.map(b=>b.id).concat(cs);
    track('AddToCart',{content_type:'product',content_ids:ids,content_name:o.nombre||'Llegada',
      value:cuentaDe({bases:bs,charms:cs}).total,origen:origenAdd});
    render();
    if(habia||o.soloSumar){ abrir(true); avisoCorto(habia?'Lo sumamos a lo que ya tenías en tu bolsa':'Listo, está en tu bolsa'); return; }
    comprar();
  },
  abrirBolsa:()=>abrir(true),
  pagar:()=>comprar()
};
document.dispatchEvent(new Event('zc-tienda'));
})();
