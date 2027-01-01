/* Llegada desde un anuncio: «la pulsera del anuncio, lista» (2026-12-06).
 *
 * Quien toca un anuncio llega a llegada.html?a=<clave> (lo manda ahí el script
 * «ruta-llegada» del <head> de la página que el anuncio abre; ver
 * herramientas/gen_llegada.py). Arriba ve la foto del anuncio sin texto, el
 * nombre y el precio de ESA pulsera, la talla y un solo botón. Debajo, pieza
 * por pieza, con «Cambiar». Decisiones del propietario del 2026-12-06
 * («Apruebo todo»): sin casillas del kit aquí, sin menú, foto del anuncio a
 * media pantalla y los botones flotantes nunca encima del precio ni del botón.
 *
 * No guarda nada por su cuenta: el carrito cambia solo al tocar «La quiero»,
 * con window.zcTienda.llevar (tienda.js), que usa las mismas reglas del
 * carrito y del cobro: precios de hoy, piezas gratis, inventario y tallas.
 * Los precios que se ven salen de zcTienda.cuenta(), nunca escritos a mano.
 */
(function(){
'use strict';
const MARVEL=['capitan-america','iron-man','spider-man','hulk','wolverine','deadpool','mjolnir-martillo-de-thor','doctor-doom','loki',
  'casco-loki','viuda-negra','black-panther','miles-morales','arana','groot-bebe','escudo-capitan-america','casco-iron-man',
  'spider-man-pave','mascara-spider-man-roja','mascara-un-gran-poder','esfera-telarana-spider-man','guantelete-del-infinito'];
const SPIDER=['spider-man','miles-morales','arana','spider-man-pave','mascara-spider-man-roja','mascara-un-gran-poder','esfera-telarana-spider-man'];
const AZULES=['atrapasuenos-azul','esfera-azul-con-cristales','pulpo-azul-cristal','flor-azul-con-cristales','gatito-con-corazon-azul',
  'tortuga-marina-cristal','atrapasuenos-corazon-multicolor','trebol-verde-giratorio','corazon-arbol-de-la-vida'];
const LETRAS='abcdefghijklmnñopqrstuvwxyz'.split('');
const SIGNOS=['aries','tauro','geminis','cancer','leo','virgo','libra','escorpio','sagitario','capricornio','acuario','piscis'];

/* Cada anuncio y su pulsera. «foto» es assets/llegada/<foto>.webp (la imagen
   del anuncio sin texto, 5:4). «franja» repite la píldora del anuncio. */
const KITS={
  'doom':{foto:'doom-set',franja:'Llegó el Doctor Doom · Lleva 6, paga 4',pieza:'doctor-doom',piezaFoto:'doom',
    titulo:'La pulsera del anuncio',sub:'Pulsera Avengers',base:'pulsera-avengers',
    charms:['black-panther','loki','doctor-doom','casco-loki','viuda-negra'],cambio:MARVEL,boton:'La quiero completa'},
  'spider-verse':{foto:'spider-verse',franja:'Lleva 4, paga 3 · Lleva 6, paga 4',titulo:'Kit Spider-Verse',sub:'Pulsera Spider-Man',
    base:'pulsera-spider-man',charms:['spider-man','miles-morales','arana'],cambio:SPIDER.concat(MARVEL)},
  'oferta':{foto:'oferta',franja:'Regala una historia · Lleva 4, paga 3',titulo:'El regalo perfecto',sub:'Pulsera Corona Pavé',
    base:'pulsera-corona-pave',charms:['atrapasuenos-azul','capitan-america','esfera-azul-con-cristales','spider-man','iron-man'],
    cambio:AZULES.concat(MARVEL)},
  'tus-heroes':{foto:'tus-heroes',franja:'Lleva 4, paga 3 · Lleva 6, paga 4',titulo:'Tus héroes, en tu muñeca',sub:'Kit Avengers',
    base:'pulsera-avengers',charms:['mjolnir-martillo-de-thor','capitan-america','wolverine','deadpool','iron-man'],cambio:MARVEL,
    atajo:{a:'kit-cuotas',txt:'Con 4 piezas'}},
  'kit-cuotas':{foto:'kit-cuotas',franja:'4 piezas · la pulsera va gratis',titulo:'Tu kit Avengers',sub:'Kit Avengers',
    base:'pulsera-avengers',charms:['capitan-america','iron-man','hulk'],cambio:MARVEL,cuotas:true,
    atajo:{ir:'#ll-lista',txt:'Elige tus 3 charms'}},
  'inicial-signo':{foto:'inicial-signo',franja:'Lleva 4, paga 3 · Lleva 6, paga 4',titulo:'Tu inicial y tu signo',sub:'Pulsera Corona Pavé',
    base:'pulsera-corona-pave',letra:'letra-n',signo:'leo',charms:['esfera-azul-con-cristales'],cambio:AZULES},
  'dos-pulseras':{foto:'dos-pulseras',franja:'Con 4 charms, las 2 pulseras van gratis',titulo:'Una para ti, otra para regalar',
    sub:'2 pulseras Avengers',base:'pulsera-avengers',dos:[['spider-man','capitan-america'],['iron-man','mjolnir-martillo-de-thor']],
    cambio:MARVEL,atajo:{una:true,txt:'Solo una pulsera'}},
  'dos-pulseras-hulk':{foto:'dos-pulseras-hulk',franja:'Con 4 charms, las 2 pulseras van gratis',titulo:'Una para ti, otra para regalar',
    sub:'2 pulseras Avengers',base:'pulsera-avengers',dos:[['spider-man','capitan-america'],['iron-man','hulk']],
    cambio:MARVEL,atajo:{una:true,txt:'Solo una pulsera'}}
};

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let T=null, K=null, clave='', est=null, raiz=null;

/* Etiqueta de Clarity. Usa la cola de la etiqueta oficial, así que sirve
   aunque Clarity cargue después (assets/clarity.js lo pide cuando la página
   ya terminó). Con «if(window.clarity)», como estaba, casi nunca llegaba. */
function marcar(k,v){
  try{ const w=window; w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);}; w.clarity('set',k,String(v)); }catch(_){}
}
window.zcMarcar=marcar;

/* El estado: la pulsera como la va dejando ella. «grupos» es una lista de
   pulseras (una sola, salvo «Dos pulseras»), cada una con su brazalete, su
   talla y sus charms. */
function estadoInicial(k){
  if(k.dos) return {grupos:k.dos.map((cs,i)=>({nombre:i?'Otra para regalar':'Una para ti',base:k.base,talla:null,charms:cs.slice()}))};
  const cs=(k.letra?[k.letra,k.signo]:[]).concat(k.charms);
  return {grupos:[{nombre:'',base:k.base,talla:null,charms:cs}]};
}
const kitDe=()=>({bases:est.grupos.map(g=>({id:g.base,talla:g.talla})),
  charms:[].concat.apply([],est.grupos.map(g=>g.charms.filter(id=>!T.agotado(id))))});
const faltan=()=>est.grupos.filter(g=>!g.talla).length;
const nPiezas=()=>est.grupos.reduce((n,g)=>n+1+g.charms.length,0);

function precioSuelto(id){ const p=T.pieza(id); return p?T.cop(p.p):''; }
function foto(id){ return T.foto(id); }

/* ── Primer pantallazo ── */
function htmlHero(){
  const c=T.cuenta(kitDe()), n=c.piezas;
  const sub=esc(K.sub)+' · '+n+' piezas · charms en plata 925';
  const g=est.grupos;
  let elige='';
  if(K.letra){
    const L=g[0].charms[0], S=g[0].charms[1];
    elige='<div class="ll-elige"><p class="ll-elige-h"><b>Elige tu inicial</b> <span>· '+esc(T.pieza(L).n.replace('Letra ',''))+'</span></p>'
      +'<div class="ll-tira" data-tira="0">'+LETRAS.map(l=>{ const id='letra-'+l, no=!T.pieza(id)||T.agotado(id);
        return '<button type="button" class="ll-chip'+(id===L?' is-on':'')+'" data-letra="'+id+'"'+(no?' aria-disabled="true" aria-label="Letra '+l.toUpperCase()+', agotada"':'')+'>'+l.toUpperCase()+'</button>'; }).join('')+'</div>'
      +'<p class="ll-elige-h"><b>Elige tu signo</b> <span>· '+esc(T.pieza(S).n)+'</span></p>'
      +'<div class="ll-tira" data-tira="1">'+SIGNOS.map(id=>{ const no=T.agotado(id);
        return '<button type="button" class="ll-chip ll-chip--s'+(id===S?' is-on':'')+'" data-signo="'+id+'"'+(no?' aria-disabled="true" aria-label="'+esc(T.pieza(id).n)+', agotado"':'')+'>'+esc(T.pieza(id).n)+'</button>'; }).join('')+'</div></div>';
  }
  let compra;
  if(K.dos){
    compra='<div class="ll-dos">'+g.map((x,i)=>'<div class="ll-dos-b"><h3>'+esc(x.nombre)+'</h3><p>'+x.charms.map(id=>esc(T.pieza(id).n)).join(' · ')+'</p>'
      +botonTalla(i)+'</div>').join('')+'</div>'
      +'<button type="button" class="ll-btn ll-btn--ancho" data-quiero>Las quiero · '+T.cop(c.total)+'</button>';
  }else{
    compra='<div class="ll-compra">'+botonTalla(0)+'<button type="button" class="ll-btn" data-quiero>'+esc(K.boton||'La quiero')+' · '+T.cop(c.total)+'</button></div>';
  }
  let atajo='';
  if(K.atajo){
    const a=K.atajo; let pr='';
    if(a.a) pr=T.cop(T.cuenta({bases:[{id:KITS[a.a].base}],charms:KITS[a.a].charms}).total);
    if(a.una) pr=T.cop(T.cuenta({bases:[{id:K.base}],charms:[K.dos[0][0],K.dos[0][1],K.dos[1][0]]}).total);
    atajo='<a href="#" class="ll-der" data-atajo>'+esc(a.txt)+(pr?' · <span>'+pr+'</span>':' ›')+'</a>';
  }
  if(K.letra){ atajo='<a href="#" class="ll-der" data-solo-letra>Solo la inicial · <span>'+precioSuelto(g[0].charms[0])+'</span></a>'; }
  return '<div class="ll-foto"><img src="assets/llegada/'+K.foto+'.webp?v=20261206" alt="'+esc(altFoto())+'" width="1080" height="864" fetchpriority="high"></div>'
    +'<div class="ll-info">'
    +'<h1 class="ll-t">'+esc(K.titulo)+'</h1><p class="ll-sub">'+sub+'</p>'
    +'<p class="ll-precio"><b>'+T.cop(c.total)+'</b>'+(c.ahorras?'<span class="ll-ahorro">ahorras '+T.cop(c.ahorras)+'</span>':'')+'</p>'
    +(K.cuotas?'<p class="ll-cuotas"><b>Hasta 3 cuotas sin interés con Addi</b><small>Solo con tu cédula, al pagar</small></p>':'')
    +elige+compra
    +'<div class="ll-enlaces"><a href="#talla" data-ayuda-talla>¿No sabes '+(K.dos?'su':'la')+' talla?</a>'+atajo+'</div>'
    +'</div>';
}
function altFoto(){
  const g=est.grupos, n=id=>T.pieza(id).n;
  if(K.dos) return '2 brazaletes Avengers con '+g.map(x=>x.charms.map(n).join(' y ')).join(', y ');
  return T.pieza(g[0].base).n.replace('Pulsera','Brazalete')+' con '+g[0].charms.map(n).join(', ');
}
function botonTalla(i){
  const t=est.grupos[i].talla;
  return '<button type="button" class="ll-talla'+(t?' is-ok':'')+'" data-talla-de="'+i+'" aria-haspopup="dialog">'
    +(t?'Talla '+t+' <span class="ll-ok" aria-hidden="true">✓</span>':'Talla <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>')+'</button>';
}

/* ── Debajo: pieza por pieza ── */
function htmlLista(){
  const g=est.grupos;
  let h='<div class="ll-lista-h" id="ll-lista"><h2>Lo que trae '+(K.dos?'cada pulsera':'tu pulsera')+'</h2><span>'+nPiezas()+' piezas</span></div><div class="ll-lista">';
  g.forEach((x,i)=>{
    if(K.dos) h+='<div class="ll-grupo">'+esc(x.nombre)+' <span>'+(1+x.charms.length)+' piezas</span></div>';
    x.charms.forEach((id,j)=>{
      const p=T.pieza(id), ag=T.agotado(id);
      const meta=/^letra-/.test(id)?'Tu inicial · cualquier letra, mismo precio':SIGNOS.indexOf(id)>=0?'Tu signo · cualquiera, mismo precio':'';
      h+='<div class="ll-pz'+(ag?' ll-pz--agotada':'')+'"><img class="ll-pz-f" src="'+esc(foto(id))+'" alt="" loading="lazy" decoding="async">'
        +'<div class="ll-pz-t"><p class="ll-pz-n">'+esc(p.n)+'</p>'+(meta?'<p class="ll-pz-m">'+meta+'</p>':'')
        +'<p class="ll-pz-p">'+(ag?'Agotada hoy · cámbiala por otra':precioSuelto(id)+' suelto')+'</p></div>'
        +(meta?'':'<button type="button" class="ll-pz-c" data-cambiar="'+i+':'+j+'">Cambiar</button>')+'</div>';
    });
    h+='<div class="ll-pz ll-pz--base"><img class="ll-pz-f" src="'+esc(foto(x.base))+'" alt="" loading="lazy" decoding="async">'
      +'<div class="ll-pz-t"><p class="ll-pz-n">'+esc(T.pieza(x.base).n.replace('Pulsera','Brazalete'))+'</p>'
      +'<p class="ll-pz-m">La base de tu pulsera · baño de plata</p>'
      +'<div class="ll-pz-fila"><p class="ll-pz-p">'+precioSuelto(x.base)+' suelto</p>'
      +'<button type="button" class="ll-pz-talla'+(x.talla?'':' is-falta')+'" data-talla-de="'+i+'">'+(x.talla?'Talla '+x.talla+' <span class="ll-ok">✓</span>':'Talla: elegir ›')+'</button></div></div></div>';
  });
  h+='</div>'
    +'<div class="ll-conf"><div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>Envío gratis</div>'
    +'<div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M12 9v11M3.5 13h17"/></svg>Caja de regalo con dedicatoria</div>'
    +'<div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>Plata 925 con sello</div></div>';
  return h;
}

function htmlPieza(){
  const id=K.pieza, p=T.pieza(id), c=T.cuenta({charms:[id]});
  return '<div class="ll-foto"><img src="assets/llegada/'+K.piezaFoto+'.webp?v=20261206" alt="'+esc(p.n)+', charm en plata 925" width="1080" height="864" fetchpriority="high"></div>'
    +'<div class="ll-info"><div class="ll-nf"><h1 class="ll-t">'+esc(p.n)+'</h1><p class="ll-precio ll-precio--d"><b>'+T.cop(p.p)+'</b></p></div>'
    +'<p class="ll-sub">Charm en plata 925'+(p.off?' · con el −'+p.off+' % de Navidad':'')+'</p>'
    +(T.agotado(id)?'<p class="ll-agot">Agotado hoy. La pulsera de abajo se arma con lo que hay.</p>'
      :'<button type="button" class="ll-btn ll-btn--ancho ll-btn--sec" data-sola="'+id+'">Agregar a mi bolsa</button>')
    +'<p class="ll-nota-env">Sola paga el envío ('+T.cop(c.envio)+'). Desde 2 piezas, envío gratis.</p>'
    +'<a class="ll-baja" href="#ll-set">La pulsera del anuncio, completa ↓</a></div>';
}

/* «Así la preparamos» (retargeting): si tiene bolsa guardada, su pulsera
   primero, con un solo botón. La ruta solo manda aquí si la bolsa existe. */
function pintarVuelve(){
  const k=T.carrito(), c=T.cuenta(k), ids=k.bases.map(b=>b.id).concat(k.charms);
  if(!ids.length){ location.replace('index.html'); return; }
  const tallas=k.bases.map(b=>b.talla).filter(Boolean);
  const nombre=id=>T.pieza(id).n;
  const desc=(k.bases.length?k.bases.map(b=>nombre(b.id).replace('Pulsera','Brazalete')+(b.talla?' talla '+b.talla:'')).join(' + ')+(k.charms.length?' + ':''):'')
    +k.charms.map(nombre).join(', ');
  raiz.innerHTML='<section class="ll-sec"><div class="ll-vuelve">'+ids.slice(0,8).map(id=>'<img src="'+esc(foto(id))+'" alt="'+esc(nombre(id))+'">').join('')+'</div>'
    +'<div class="ll-info"><h1 class="ll-t">Tu pulsera te está esperando</h1><p class="ll-sub">'+esc(desc)+' · '+c.piezas+(c.piezas>1?' piezas':' pieza')+'</p>'
    +'<p class="ll-precio"><b>'+T.cop(c.total)+'</b>'+(c.ahorras?'<span class="ll-ahorro">ahorras '+T.cop(c.ahorras)+'</span>':'')+'</p>'
    +(c.envio?'<p class="ll-nota-env" style="text-align:left">+ envío '+T.cop(c.envio)+'. Desde 2 piezas, envío gratis.</p>':'')
    +'<button type="button" class="ll-btn ll-btn--ancho" data-ar-terminar>Terminar mi pedido · '+T.cop(c.total)+'</button>'
    +'<div class="ll-enlaces"><a href="#" data-ar-bolsa>Cambiar algo</a><a class="ll-der" href="index.html">Ver toda la tienda ›</a></div></div></section>';
  const lb=$('#ll-barra'); if(lb) lb.remove();
}
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-ar-terminar],[data-ar-bolsa]'); if(!t||clave!=='vuelve') return;
  e.preventDefault();
  if(t.hasAttribute('data-ar-terminar')) T.pagar(); else T.abrirBolsa();
});

function pintar(){
  if(clave==='vuelve'){ pintarVuelve(); return; }
  const c=T.cuenta(kitDe());
  let h='';
  if(K.pieza) h+='<section class="ll-sec ll-sec--pieza">'+htmlPieza()+'</section><section class="ll-sec ll-sec--set" id="ll-set"><h2 class="ll-set-h">Arma la pulsera del anuncio</h2>';
  else h+='<section class="ll-sec">';
  h+=htmlHero()+'</section><section class="ll-sec ll-sec--lista">'+htmlLista()
    +'<a class="ll-mas" href="'+(K.cambio===AZULES?'index.html#charms':'coleccion-marvel.html')+'">Ver toda la colección ›</a></section>';
  raiz.innerHTML=h;
  /* La barra de abajo: miniatura, talla y total, cuando el botón ya no se ve. */
  const b=$('#ll-barra');
  const f=faltan();
  b.querySelector('img').src='assets/llegada/'+K.foto+'.webp?v=20261206';
  b.querySelector('small').textContent=f?(f>1?'Faltan '+f+' tallas':'Falta la talla'):(K.dos?'Tallas '+est.grupos.map(g=>g.talla).join(' y '):'Talla '+est.grupos[0].talla);
  b.querySelector('b').textContent=T.cop(c.total);
  b.querySelector('button').textContent=K.dos?'Las quiero':'La quiero';
  observarBoton();
}

/* ── Hojas que suben desde abajo: talla y cambiar ── */
function hoja(html){
  let v=$('#ll-hoja');
  v.querySelector('.ll-hoja-in').innerHTML=html;
  v.hidden=false; document.documentElement.classList.add('ll-con-hoja');
  requestAnimationFrame(()=>v.classList.add('is-on'));
  const f=v.querySelector('button:not([aria-disabled="true"]),a'); if(f) f.focus({preventScroll:true});
}
function cerrarHoja(){ const v=$('#ll-hoja'); v.classList.remove('is-on'); v.hidden=true; document.documentElement.classList.remove('ll-con-hoja'); }
let trasTalla=false;
function hojaTalla(i){
  const g=est.grupos[i], libres=T.tallasLibres(g.base);
  const usadas=x=>est.grupos.filter((o,k)=>k!==i&&o.base===g.base&&o.talla===x).length;
  hoja('<h3>Elige la talla'+(K.dos?' · '+esc(g.nombre.toLowerCase()):'')+'</h3>'
    +'<p class="ll-hoja-sub">Es la medida de la muñeca <b>más 2 cm</b>. '+esc(T.pieza(g.base).n.replace('Pulsera','Brazalete'))+'.</p>'
    +'<div class="ll-tallas">'+T.TALLAS.map(t=>{
      const no=!!libres&&(libres.indexOf(t)<0||usadas(t)>=cuantasTalla(g.base,t));
      return '<button type="button" data-elige-talla="'+i+':'+t+'" class="'+(no?'no':'')+(t===g.talla?' is-on':'')+'"'+(no?' aria-disabled="true"':'')+'>'+t+'<small>'+(no?'agotada':'muñeca '+(t-2)+' cm')+'</small></button>';
    }).join('')+'</div>'
    +'<div class="ll-hoja-ayuda"><a href="#talla" data-ayuda-talla>Medir mi muñeca ›</a></div>');
}
function cuantasTalla(id,t){ const m=T.tallas(id); return m&&typeof m[t]==='number'?m[t]:99; }
function hojaCambiar(i,j){
  const g=est.grupos[i], actual=g.charms[j], puestos=[].concat.apply([],est.grupos.map(x=>x.charms));
  const ops=K.cambio.filter((id,k,a)=>a.indexOf(id)===k&&id!==actual&&T.pieza(id)&&!T.agotado(id)&&puestos.indexOf(id)<0).slice(0,15);
  hoja('<h3>Cambiar '+esc(T.pieza(actual).n)+'</h3><p class="ll-hoja-sub">Elige otra: el total se recalcula solo.</p>'
    +'<div class="ll-ops">'+ops.map(id=>'<button type="button" data-por="'+i+':'+j+':'+id+'"><img src="'+esc(foto(id))+'" alt="" loading="lazy"><span>'+esc(T.pieza(id).n)+'</span><small>'+precioSuelto(id)+'</small></button>').join('')+'</div>');
}

/* ── Comprar ── */
function quiero(){
  const f=est.grupos.findIndex(g=>!g.talla);
  if(f>=0){ trasTalla=true; hojaTalla(f); return; }
  const k=kitDe();
  T.llevar(k,{nombre:'Llegada · '+clave});
}

document.addEventListener('click',e=>{
  const t=e.target.closest('button,a'); if(!t) return;
  if(t.matches('.ll-hoja-x')){ cerrarHoja(); return; }
  if(!est) return;
  const d=t.dataset;
  if(t.getAttribute('aria-disabled')==='true'){ e.preventDefault(); return; }
  if(d.quiero!==undefined||t.closest('#ll-barra')){ e.preventDefault(); quiero(); return; }
  if(d.tallaDe!==undefined){ e.preventDefault(); trasTalla=false; hojaTalla(+d.tallaDe); return; }
  if(d.eligeTalla){ e.preventDefault(); const [i,tt]=d.eligeTalla.split(':'); est.grupos[+i].talla=tt; cerrarHoja(); pintar();
    if(trasTalla){ const sig=est.grupos.findIndex(g=>!g.talla); if(sig>=0) hojaTalla(sig); else { trasTalla=false; quiero(); } }
    return; }
  if(d.cambiar){ e.preventDefault(); const [i,j]=d.cambiar.split(':'); hojaCambiar(+i,+j); return; }
  if(d.por){ e.preventDefault(); const [i,j,id]=d.por.split(':'); est.grupos[+i].charms[+j]=id; cerrarHoja(); pintar(); return; }
  if(d.letra){ e.preventDefault(); est.grupos[0].charms[0]=d.letra; pintar(); return; }
  if(d.signo){ e.preventDefault(); est.grupos[0].charms[1]=d.signo; pintar(); return; }
  if(d.sola){ e.preventDefault(); T.llevar({charms:[d.sola]},{nombre:'Llegada · '+clave+' · sola',soloSumar:true}); return; }
  if(d.soloLetra!==undefined){ e.preventDefault(); T.llevar({charms:[est.grupos[0].charms[0]]},{nombre:'Llegada · inicial sola',soloSumar:true}); return; }
  if(d.ayudaTalla!==undefined){ e.preventDefault(); cerrarHoja();
    const des=$('#talla-des'), s=$('#talla'); if(des) des.open=true; if(s) s.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  if(d.atajo!==undefined){ e.preventDefault(); const a=K.atajo;
    if(a.a) cambiarA(a.a);
    else if(a.una){ est={grupos:[{nombre:'',base:K.base,talla:est.grupos[0].talla,charms:[K.dos[0][0],K.dos[0][1],K.dos[1][0]]}]};
      K=Object.assign({},K,{dos:null,atajo:null,titulo:'Tu pulsera Avengers',sub:'Pulsera Avengers'}); pintar(); scrollTo({top:0,behavior:'smooth'}); }
    else if(a.ir){ const el=$(a.ir); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }
    return; }
});
document.addEventListener('click',e=>{ if(e.target.matches&&e.target.matches('#ll-hoja')) cerrarHoja(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#ll-hoja').hidden) cerrarHoja(); });

function cambiarA(a){
  clave=a; K=KITS[a]; est=estadoInicial(K);
  try{ const u=new URL(location.href); u.searchParams.set('a',a); history.replaceState(null,'',u.pathname+u.search+u.hash); }catch(_){}
  pintar(); scrollTo({top:0,behavior:'smooth'});
}

/* La barra aparece cuando el botón principal sale de la pantalla. */
let io=null;
function observarBoton(){
  if(io) io.disconnect();
  const btn=raiz.querySelector('#ll-set [data-quiero]')||raiz.querySelector('[data-quiero]'), b=$('#ll-barra');
  if(!btn||!('IntersectionObserver' in window)) return;
  io=new IntersectionObserver(es=>{ const r=es[0].boundingClientRect; b.classList.toggle('is-on',!es[0].isIntersecting&&r.top<0); });
  io.observe(btn);
}

/* Con varios anuncios que traen su propia franja, la cinta de arriba repite
   la píldora del anuncio (la del sitio sigue en las demás páginas). */
function franja(){
  const a=$('.ann-track'); if(!a||!K.franja||raiz.dataset.portada!==undefined) return;
  a.innerHTML='<span class="ann-slide ll-franja"><span class="ll-pild">'+esc(K.franja)+'</span></span>';
  a.classList.remove('ann-track--dos');
}

function arrancar(){
  T=window.zcTienda; raiz=$('#ll');
  if(!T||!raiz) return;
  let q; try{ q=new URLSearchParams(location.search); }catch(_){ q=new URLSearchParams(); }
  clave=q.get('a')||raiz.dataset.a||'';
  /* La ruta pone «llegada» y «llegada_anuncio» justo antes de mandar aquí, y
     esa cola se pierde con la página: se vuelven a poner (aviso de la
     Sesión 5, 2026-12-06). */
  if(document.body.classList.contains('pag-llegada')){
    let g=null; try{ g=localStorage.getItem('zc.llegada'); }catch(_){}
    if(g) marcar('llegada',g);
    if(clave) marcar('llegada_anuncio',clave);
  }
  /* La portada de la campaña Marvel (decisión 2) no se cambia para el grupo
     «hoy» de la prueba mitad y mitad: ese grupo ve la página de siempre. */
  if(raiz.dataset.portada!==undefined){
    if(document.documentElement.dataset.llegada==='hoy') return;
    document.body.classList.add('ll-portada'); raiz.hidden=false;
  }
  /* El carrusel «Arma tu equipo» (camino 3) lo arma armador.js. */
  if(/^(equipo|pulsera|pieza-)/.test(clave)&&window.zcArmador){ window.zcArmador.arrancar(raiz,clave,T); return; }
  if(clave==='vuelve'){ K={}; pintar(); T.alInventario(pintar); return; }
  if(!KITS[clave]) clave='tus-heroes';
  K=KITS[clave]; est=estadoInicial(K);
  franja();
  pintar();
  marcar('llegada_pagina',clave);
  /* Con la disponibilidad real: tallas agotadas en gris y piezas agotadas
     marcadas. Se repinta sin tocar lo que ella ya eligió. */
  T.alInventario(pintar);
}
if(window.zcTienda) arrancar(); else document.addEventListener('zc-tienda',arrancar,{once:true});
})();
