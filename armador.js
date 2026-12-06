/* Armador del carrusel «NAV · Carrusel · Arma tu equipo» (camino 3, 2026-12-06).
 *
 * Quien toca una tarjeta del carrusel llega a llegada.html?a=<clave>:
 *   equipo         tarjetas 1 y 10: Pulsera Avengers + Iron Man, Doctor Doom, Loki y Miles Morales
 *   pieza-<id>     tarjetas 2 a 8: la Pulsera Avengers con ESE charm ya puesto (y dos huecos «+»)
 *   pulsera        tarjeta 9: la Pulsera Avengers con 3 charms (la pulsera sale gratis)
 * llegada.js llama window.zcArmador.arrancar(raiz, clave, T) y no pinta nada más.
 *
 * La foto se arma EN VIVO con recortes reales (assets/llegada/carrusel/*.webp,
 * fotos de producto recortadas, sin IA) sobre el mármol negro con vetas doradas
 * del carrusel: al sumar, quitar o cambiar un charm, la foto y el precio cambian.
 * La geometría (coordenadas a 1080 px) viene de capas_nav.py del boceto.
 *
 * No guarda nada por su cuenta: el carrito cambia solo con T.llevar (tienda.js)
 * y todos los precios salen de T.cuenta(), nunca escritos a mano.
 */
(function(){
'use strict';
const V='20261206', DIR='assets/llegada/carrusel/';
const BASE_ID='pulsera-avengers';

/* Recortes: [dx, dy, w, h, prop] a 1080 px con el charm de 290 de alto
   (dx/dy desde el centro de la base del charm; el recorte trae luz, sombra y reflejo). */
const ALTO0=290;
const RECORTE={
  'doctor-doom':[-143,-290,371,435,.98706],'loki':[-93,-290,252,435,.64589],'miles-morales':[-44,-290,122,429,.26465],
  'iron-man':[-83,-290,224,435,.575],'capitan-america':[-86,-290,232,435,.59188],'spider-man':[-45,-290,125,429,.28205],
  'deadpool':[-81,-290,218,435,.55812],'hulk':[-99,-290,265,435,.68607],'wolverine':[-85,-290,228,435,.58852],
  'black-panther':[-59,-290,165,435,.40037],'viuda-negra':[-48,-290,126,429,.2619],'casco-loki':[-116,-290,307,435,.80021],
  'guantelete-del-infinito':[-50,-290,142,429,.32755],'casco-iron-man':[-146,-290,380,435,1.00783],
  'escudo-capitan-america':[-67,-290,189,430,.4622],'mjolnir-martillo-de-thor':[-58,-290,166,429,.39744],'arana':[-83,-290,223,430,.57507]
};
const PUL={x:168,y:869,w:777,h:345};      // la Pulsera Avengers acostada arriba
const ESC={w:1080,h:864,y0:826};           // ventana 5:4 que se muestra (y desde y0 del lienzo de 1080 × 1920)
const ALTO=318, BASE=1544, HUECO=24;       // alto de cada charm, línea de apoyo y separación mínima
const SLOT=.78, FICHA=.8;                  // proporción del hueco «+» y de la ficha redonda (charm sin recorte)

/* Las tres fichas de «Cambia o suma». */
const CATS={
  h:{n:'Héroes',rep:'iron-man',ids:['capitan-america','iron-man','hulk','wolverine','black-panther','viuda-negra','deadpool',
    'mjolnir-martillo-de-thor','escudo-capitan-america','casco-iron-man','groot-bebe']},
  v:{n:'Villanos',rep:'loki',ids:['doctor-doom','loki','casco-loki','guantelete-del-infinito']},
  s:{n:'Spider-Man',rep:'spider-man',ids:['spider-man','miles-morales','arana','spider-man-pave','mascara-spider-man-roja',
    'mascara-un-gran-poder','esfera-telarana-spider-man']}
};
/* Los que llegaron con el pedido Marvel de diciembre: solo a estos se les dice «nuevo». */
const RECIEN=['doctor-doom','loki','miles-morales'];
const EQUIPO=['iron-man','doctor-doom','loki','miles-morales'];
const PULSERA3=['iron-man','loki','spider-man'];
const MAX=8;   // charms que se arman aquí; para más, desde la bolsa
const FOCO={'doctor-doom':'150,255,190','loki':'150,255,190'};

const SVG={
  flecha:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  mas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  mas12:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  check:'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x:'<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  cambio:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>'
};

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let T=null, raiz=null, st=null, clave='';

const nom=id=>{ const p=T.pieza(id); return p?p.n:id; };
const existe=id=>!!T.pieza(id);
const vivos=()=>st.charms.filter(id=>!T.agotado(id));
const kit=()=>({bases:[{id:BASE_ID,talla:st.talla}],charms:vivos()});
const cuenta=()=>T.cuenta(kit());
const y=n=>n===1?'':'s';

/* ── La fila de charms: misma regla que bocetos.fila() de los anuncios ── */
function prop(id){ return id==='_'?SLOT:(RECORTE[id]?RECORTE[id][4]:FICHA); }
function fila(ids){
  const n=ids.length; if(!n) return [];
  let izq=n>3?44:170, der=n>3?1036:910, alto=ALTO;
  const pr=ids.map(prop), sp=pr.reduce((a,b)=>a+b,0);
  if(alto*sp+HUECO*(n-1)>der-izq){ izq=28; der=1080-28; }
  alto=Math.min(alto,(der-izq-HUECO*(n-1))/sp);
  const an=pr.map(r=>alto*r), suma=an.reduce((a,b)=>a+b,0), hueco=n>1?(der-izq-suma)/(n-1):0;
  let x=n>1?izq:(izq+der)/2-an[0]/2; const out=[];
  ids.forEach((id,j)=>{ out.push({id,cx:x+an[j]/2,w:an[j],alto}); x+=an[j]+hueco; });
  return out;
}
/* Lo que se ve en la foto: con menos de 3 charms, huecos «+» a los lados. */
function idsEscena(){
  const c=vivos();
  if(c.length===0) return ['_','_','_'];
  if(c.length===1) return ['_',c[0],'_'];
  if(c.length===2) return [c[0],c[1],'_'];
  return c;
}
function etiquetas(){
  const c=vivos();
  if(st.tipo==='equipo'){ const r=c.filter(id=>RECIEN.indexOf(id)>=0); return r.length?[[r,'Recién llegados',true]]:[]; }
  if(st.tipo==='pieza'&&c.indexOf(st.pieza)>=0) return [[[st.pieza],RECIEN.indexOf(st.pieza)>=0?'Nuevo':'Tu charm',false]];
  return [];
}

/* ── La escena en capas: se reusa cada imagen por id para que se deslice al cambiar ── */
function pintarEscena(el){
  if(!el) return;
  let s=el._ar;
  if(!s){
    el.innerHTML='';
    const p=new Image(); p.className='ar-pul'; p.alt=''; p.decoding='async'; p.src=DIR+'pulsera-avengers.webp?v='+V; el.appendChild(p);
    const ex=document.createElement('div'); ex.className='ar-extra'; el.appendChild(ex);
    s=el._ar={pul:p,extra:ex,piezas:new Map()};
  }
  const W=el.clientWidth, H=el.clientHeight; if(!W||!H) return;
  const k=Math.min(W/ESC.w,H/ESC.h), ox=(W-ESC.w*k)/2, oy=(H-ESC.h*k)/2;
  const X=x=>(ox+x*k).toFixed(1)+'px', Y=v=>(oy+(v-ESC.y0)*k).toFixed(1)+'px', L=v=>(v*k).toFixed(1)+'px';
  Object.assign(s.pul.style,{left:X(PUL.x),top:Y(PUL.y),width:L(PUL.w),height:L(PUL.h)});
  const F=fila(idsEscena()), vistos=new Set();
  let extra='';
  const foco=st.tipo==='pieza'?st.pieza:null;
  F.forEach(it=>{
    if(it.id==='_'){
      const w=it.w*.92, h=it.alto*.8;
      extra+='<button type="button" class="ar-slot" data-ar-cat="'+catDe()+'" aria-label="Sumar un charm" style="left:'+X(it.cx-w/2)+';top:'+Y(BASE-h)+';width:'+L(w)+';height:'+L(h)+'">'+SVG.mas+'</button>';
      return;
    }
    vistos.add(it.id);
    const sc=it.alto/ALTO0, g=RECORTE[it.id];
    let n=s.piezas.get(it.id), nueva=false;
    if(!n){
      nueva=true;
      if(g){ n=new Image(); n.className='ar-pz'; n.decoding='async'; n.alt=nom(it.id); n.src=DIR+it.id+'.webp?v='+V; }
      else{ n=document.createElement('span'); n.className='ar-pz ar-ficha'; n.innerHTML='<img src="'+esc(T.foto(it.id))+'" alt="'+esc(nom(it.id))+'" decoding="async">'; }
      n.classList.add('ar-entra'); el.insertBefore(n,s.extra); s.piezas.set(it.id,n);
    }
    n.classList.remove('ar-sale');
    if(g) Object.assign(n.style,{left:X(it.cx+g[0]*sc),top:Y(BASE+g[1]*sc),width:L(g[2]*sc),height:L(g[3]*sc)});
    else { const d=it.alto*FICHA; Object.assign(n.style,{left:X(it.cx-d/2),top:Y(BASE-it.alto/2-d/2),width:L(d),height:L(d)}); }
    if(nueva) requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('ar-entra')));
    if(foco===it.id){
      const r=it.alto*.95, c=FOCO[it.id]||'255,226,170';
      extra+='<span class="ar-foco" style="left:'+X(it.cx-r)+';top:'+Y(BASE-it.alto/2-r)+';width:'+L(2*r)+';height:'+L(2*r)
        +';background:radial-gradient(closest-side,rgba('+c+',.34),rgba('+c+',.12) 55%,transparent)"></span>';
    }
  });
  s.piezas.forEach((n,id)=>{ if(vistos.has(id)) return; s.piezas.delete(id); n.classList.add('ar-sale'); setTimeout(()=>n.remove(),260); });
  /* La etiqueta encima de su charm (o de su grupo). Muy chica en la banda de la hoja: no va. */
  if(!el.classList.contains('ar-esc--banda')) etiquetas().forEach(([ids,txt,par])=>{
    const its=F.filter(it=>ids.indexOf(it.id)>=0); if(!its.length) return;
    const cx=its.reduce((a,it)=>a+it.cx,0)/its.length, tope=Math.min.apply(null,its.map(it=>BASE-it.alto));
    extra+='<span class="ar-tag'+(par?' ar-tag--par':'')+'" style="left:'+X(cx)+';top:calc('+Y(tope)+' - 27px)">'+esc(txt)+'</span>';
  });
  s.extra.innerHTML=extra;
  const c=vivos();
  el.setAttribute('aria-label','Pulsera Avengers'+(c.length?' con '+lista(c.map(nom)):''));
}
function lista(a){ return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]; }
function catDe(){ const p=st.pieza; return p&&CATS.v.ids.indexOf(p)>=0?'v':p&&CATS.s.ids.indexOf(p)>=0?'s':'h'; }

/* ── Textos que dependen de la cuenta ── */
function resumen(c){
  const n=c.piezas, g=c.gratis.length;
  if(g) return {t:n+' pieza'+y(n)+' · '+(g===1?'1 te sale gratis':g+' te salen gratis'),gris:false};
  if(!c.envio) return {t:n+' pieza'+y(n)+' · envío gratis',gris:true};
  return {t:n+' pieza'+y(n)+' · envío '+T.cop(c.envio),gris:true};
}
/* «Suma 1 más y …»: busca con cuántos charms más (1 a 3) sale una pieza gratis más. */
function empujon(c){
  const puestos=st.charms;
  const rel=[].concat(CATS.h.ids,CATS.v.ids,CATS.s.ids).filter(id=>existe(id)&&!T.agotado(id)&&puestos.indexOf(id)<0);
  if(!rel.length||vivos().length>=MAX) return '';
  const g0=c.gratis.length;
  for(let k=1;k<=3&&k<=rel.length&&vivos().length+k<=MAX;k++){
    const ck=T.cuenta({bases:[{id:BASE_ID}],charms:vivos().concat(rel.slice(0,k))});
    const gk=ck.gratis.length;
    if(gk>g0){
      const m='Suma '+k+' más';
      if(ck.total===c.total) return m+' y sigues en <b>'+T.cop(c.total)+'</b>: lleva '+ck.piezas+', paga '+(ck.piezas-gk);
      return m+' y '+(gk-g0===1?(g0?'otra te sale gratis':'1 te sale gratis'):(gk-g0)+' te salen gratis')+': <b>'+ck.piezas+' piezas por '+T.cop(ck.total)+'</b>';
    }
  }
  const c1=T.cuenta({bases:[{id:BASE_ID}],charms:vivos().concat(rel.slice(0,1))});
  return 'Suma 1 más: <b>'+c1.piezas+' piezas por '+T.cop(c1.total)+'</b>';
}
function titulo(){
  if(st.tipo==='equipo') return 'Tu equipo, ya empezado';
  if(st.tipo==='pieza') return 'Tu '+nom(st.pieza)+', ya puesto';
  return 'Tu Pulsera Avengers, lista';
}
function sub(){
  const n=vivos().length;
  if(st.tipo==='pieza'&&n===1&&vivos()[0]===st.pieza) return 'En la Pulsera Avengers · charm en plata 925';
  if(!n) return 'Pulsera Avengers · súmale tus charms';
  return 'Pulsera Avengers + '+n+' charm'+y(n)+' en plata 925';
}
function botonTalla(){
  const t=st.talla;
  return '<button type="button" class="ll-talla ar-talla'+(t?' is-ok':'')+'" data-ar-talla aria-haspopup="dialog">'
    +(t?'Talla '+t+' <span class="ll-ok" aria-hidden="true">✓</span>':'Talla '+SVG.flecha)+'</button>';
}
function chips(on){
  return Object.keys(CATS).map(k=>'<button type="button" class="ar-chip'+(on===k?' is-on':'')+'" data-ar-cat="'+k+'"'+(on===k?' aria-pressed="true"':'')+'>'
    +'<i><img src="'+esc(T.foto(CATS[k].rep))+'" alt="" loading="lazy" decoding="async"></i>'+CATS[k].n+'</button>').join('');
}

/* ── La página ── */
function pintar(){
  if(!raiz.querySelector('.ar-esc--main')){
    raiz.innerHTML='<section class="ll-sec ar"><div class="ar-esc ar-esc--main" role="img"></div><div class="ll-info ar-info"></div></section>';
    observarTam(raiz.querySelector('.ar-esc--main'));
  }
  pintarEscena(raiz.querySelector('.ar-esc--main'));
  const c=cuenta(), r=resumen(c), base=T.pieza(BASE_ID), baseAgot=T.agotado(BASE_ID);
  let solo='';
  if(st.tipo==='pieza'){
    const id=st.pieza, cs=T.cuenta({charms:[id]});
    solo=T.agotado(id)?'<p class="ar-solo">'+esc(nom(id))+' · agotado hoy</p>'
      :'<p class="ar-solo"><a href="#" data-ar-solo="'+esc(id)+'">Solo el '+esc(nom(id))+' · '+T.cop(cs.total)+'</a>'+(cs.envio?' + envío '+T.cop(cs.envio):'')+'</p>';
  }
  const e=empujon(c);
  raiz.querySelector('.ar-info').innerHTML=
    '<h1 class="ll-t">'+esc(titulo())+'</h1><p class="ll-sub">'+esc(sub())+'</p>'
    +'<div class="ar-compra"><div><p class="ll-precio"><b>'+T.cop(c.total)+'</b></p><p class="ar-res'+(r.gris?' ar-res--gris':'')+'">'+r.t+'</p></div>'+botonTalla()+'</div>'
    +(base&&!baseAgot?'<button type="button" class="ll-btn ll-btn--ancho" data-ar-quiero>La quiero así · '+T.cop(c.total)+'</button>'
      :'<button type="button" class="ll-btn ll-btn--ancho" aria-disabled="true">La pulsera se agotó hoy</button>')
    +solo
    +(e?'<button type="button" class="ar-empujon" data-ar-cat="'+catDe()+'"><i>'+SVG.mas12+'</i><span>'+e+'</span></button>':'')
    +'<p class="ar-envio">'+(c.envio?'Envío '+T.cop(c.envio)+' · desde 2 piezas, gratis':'Envío gratis · caja de regalo con dedicatoria')+'</p>'
    +'<div class="ar-cambia"><p class="ar-cambia-t">Cambia o suma</p><div class="ar-chips">'+chips(null)+'</div></div>';
  pintarBarra(c);
}

/* La barra de abajo de la página (#ll-barra) cuando el botón principal ya no se ve. */
let io=null;
function pintarBarra(c){
  const b=document.getElementById('ll-barra'); if(!b) return;
  const img=b.querySelector('img'); if(img&&img.getAttribute('src')!==T.foto(BASE_ID)) img.src=T.foto(BASE_ID);
  const sm=b.querySelector('small'), bb=b.querySelector('b'), bt=b.querySelector('button');
  if(sm) sm.textContent=st.talla?'Talla '+st.talla+' · '+c.piezas+' piezas':'Falta la talla';
  if(bb) bb.textContent=T.cop(c.total);
  if(bt) bt.textContent='La quiero así';
  const btn=raiz.querySelector('[data-ar-quiero]');
  if(io) io.disconnect();
  if(!btn||!('IntersectionObserver' in window)) return;
  io=new IntersectionObserver(es=>{ const r=es[0].boundingClientRect; b.classList.toggle('is-on',!es[0].isIntersecting&&r.top<0); });
  io.observe(btn);
}

/* ── Hojas (talla y «cambia o suma») en el #ll-hoja de la página ── */
const hojaEl=()=>document.getElementById('ll-hoja');
function abrirHoja(html,tipo){
  const v=hojaEl(); if(!v) return;
  const caja=v.querySelector('.ll-hoja-caja');
  caja.classList.toggle('ar-caja',tipo==='armar');
  caja.setAttribute('aria-label',tipo==='armar'?'Cambia o suma charms':'Elegir la talla');
  v.querySelector('.ll-hoja-in').innerHTML=html;
  v.hidden=false; document.documentElement.classList.add('ll-con-hoja');
  caja.scrollTop=0;
  requestAnimationFrame(()=>v.classList.add('is-on'));
}
function cerrarHoja(){
  const v=hojaEl(); if(!v) return;
  v.classList.remove('is-on'); v.hidden=true; document.documentElement.classList.remove('ll-con-hoja');
  v.querySelector('.ll-hoja-caja').classList.remove('ar-caja');
}
const hojaAbierta=tipo=>{ const v=hojaEl(); return v&&!v.hidden&&(tipo!=='armar'||v.querySelector('.ar-caja')); };

let trasTalla=false;
function hojaTalla(){
  const libres=T.tallasLibres(BASE_ID);
  abrirHoja('<h3>Elige la talla</h3>'
    +'<p class="ll-hoja-sub">Es la medida de la muñeca <b>más 2 cm</b>. Brazalete Avengers.</p>'
    +'<div class="ll-tallas">'+T.TALLAS.map(t=>{
      const no=!!libres&&libres.indexOf(t)<0;
      return '<button type="button" data-ar-elige-talla="'+t+'" class="'+(no?'no':'')+(t===st.talla?' is-on':'')+'"'+(no?' aria-disabled="true"':'')+'>'+t
        +'<small>'+(no?'agotada':'muñeca '+(t-2)+' cm')+'</small></button>';
    }).join('')+'</div>'
    +'<div class="ll-hoja-ayuda"><a href="#talla" data-ar-ayuda>Medir mi muñeca ›</a></div>','talla');
}

function hojaArmar(cat){
  st.cat=cat||st.cat||'h'; st.cambiar=null; st.msg='';
  abrirHoja('<h3>Cambia o suma</h3><div class="ar-esc ar-esc--banda" role="img"></div><div class="ar-hoja-cuerpo"></div><div class="ar-hoja-pie"></div>','armar');
  const b=hojaEl().querySelector('.ar-esc--banda'); observarTam(b);
  pintarHoja();
}
function pintarHoja(){
  const v=hojaEl(); if(!v||!v.querySelector('.ar-caja')) return;
  pintarEscena(v.querySelector('.ar-esc--banda'));
  const c=cuenta(), r=resumen(c), cs=vivos();
  const mini=id=>'<div class="ar-mini'+(st.cambiar===id?' is-sel':'')+'">'
    +'<button type="button" class="ar-mini-f" data-ar-elegir="'+esc(id)+'" aria-pressed="'+(st.cambiar===id)+'" aria-label="Cambiar '+esc(nom(id))+'"><img src="'+esc(T.foto(id))+'" alt="" decoding="async"></button>'
    +'<button type="button" class="ar-x" data-ar-quitar="'+esc(id)+'" aria-label="Quitar '+esc(nom(id))+'">'+SVG.x+'</button>'
    +'<span class="ar-mini-n">'+esc(nom(id))+'</span></div>';
  let pista;
  if(st.cambiar) pista='Elige en la lista el charm que entra por <b>'+esc(nom(st.cambiar))+'</b>';
  else if(st.msg) pista=st.msg;
  else if(cs.length>=MAX) pista='Llegaste a '+MAX+' charms: para sumar más, hazlo desde tu bolsa';
  else pista=cs.length?'Toca un charm para cambiarlo, o suma con <b>+</b>':'Suma tus charms con <b>+</b>';
  const ids=CATS[st.cat].ids.filter(existe);
  const tarj=id=>{
    const p=T.pieza(id), en=st.charms.indexOf(id)>=0, ag=T.agotado(id), lleno=!st.cambiar&&cs.length>=MAX;
    const foto='<span class="ar-tarj-f"><img src="'+esc(T.foto(id))+'" alt="" loading="lazy" decoding="async">'
      +(en?'<span class="ar-puesta">'+SVG.check+'Puesta</span>':ag?'<span class="ar-agotada">Agotado</span>':'<span class="ar-mas">'+SVG.mas+'</span>')+'</span>'
      +'<span class="ar-tarj-n">'+esc(p.n)+'</span><span class="ar-tarj-p">'+T.cop(p.p)+'</span>';
    if(en) return '<div class="ar-tarj is-en">'+foto+'</div>';
    if(ag||lleno) return '<button type="button" class="ar-tarj'+(ag?' is-agot':'')+'" aria-disabled="true">'+foto+'</button>';
    return '<button type="button" class="ar-tarj" data-ar-sumar="'+esc(id)+'" aria-label="'+(st.cambiar?'Poner '+esc(p.n)+' en vez de '+esc(nom(st.cambiar)):'Sumar '+esc(p.n))+'">'+foto+'</button>';
  };
  v.querySelector('.ar-hoja-cuerpo').innerHTML=
    '<div class="ar-minis">'
      +'<div class="ar-mini ar-mini--pul"><span class="ar-mini-f"><img src="'+esc(T.foto(BASE_ID))+'" alt="" decoding="async"></span>'
      +'<span class="ar-mini-n">Pulsera<button type="button" class="ar-mini-t" data-ar-talla>'+(st.talla?'Talla '+st.talla:'Elegir talla')+'</button></span></div>'
      +cs.map(mini).join('')
    +'</div>'
    +'<p class="ar-pista">'+(st.msg&&!st.cambiar?SVG.cambio:'')+'<span>'+pista+'</span></p>'
    +'<div class="ar-chips ar-chips--tabs">'+chips(st.cat)+'</div>'
    +'<div class="ar-rejilla">'+ids.map(tarj).join('')+'</div>';
  v.querySelector('.ar-hoja-pie').innerHTML='<div><span class="ar-pie-n">'+r.t+'</span><span class="ar-pie-p">'+T.cop(c.total)+'</span></div>'
    +'<button type="button" class="ll-btn" data-ar-quiero>La quiero así</button>';
}

/* ── Cambios en la pulsera ── */
function repintar(){ pintar(); if(hojaAbierta('armar')) pintarHoja(); }
function sumar(id){
  const antes=cuenta().total;
  if(st.cambiar){
    const i=st.charms.indexOf(st.cambiar), viejo=st.cambiar;
    if(i>=0) st.charms[i]=id; else st.charms.push(id);
    st.cambiar=null;
    const t=cuenta().total;
    st.msg='<b>'+esc(nom(id))+'</b> entró por '+esc(nom(viejo))+' · '+(t===antes?'mismo total':'total '+T.cop(t));
  }else{
    if(vivos().length>=MAX) return;
    st.charms.push(id);
    const t=cuenta().total;
    st.msg='<b>'+esc(nom(id))+'</b> quedó en tu pulsera · '+(t===antes?'mismo total':'total '+T.cop(t));
  }
  repintar();
}
function quitar(id){
  st.charms=st.charms.filter(x=>x!==id); if(st.cambiar===id) st.cambiar=null;
  st.msg='Quitaste <b>'+esc(nom(id))+'</b> · total '+T.cop(cuenta().total);
  repintar();
}

/* ── Comprar: sin talla, primero la hoja de tallas y luego sigue sola ── */
function quiero(){
  if(T.agotado(BASE_ID)) return;
  if(!st.talla){ trasTalla=true; hojaTalla(); return; }
  cerrarHoja();
  T.llevar(kit(),{nombre:'Llegada · '+clave});
}

function onClick(e){
  if(!st) return;
  const t=e.target.closest('button,a'); if(!t) return;
  const d=t.dataset;
  const nuestro=Object.keys(d).some(k=>/^ar[A-Z]/.test(k))||t.closest('#ll-barra');
  if(!nuestro){ if(t.matches('.ll-hoja-x')){ trasTalla=false; cerrarHoja(); } return; }
  e.preventDefault();
  if(t.getAttribute('aria-disabled')==='true') return;
  if(d.arQuiero!==undefined||t.closest('#ll-barra')){ quiero(); return; }
  if(d.arTalla!==undefined){ trasTalla=false; hojaTalla(); return; }
  if(d.arEligeTalla){ st.talla=d.arEligeTalla; cerrarHoja(); pintar();
    if(trasTalla){ trasTalla=false; quiero(); } return; }
  if(d.arCat){ if(hojaAbierta('armar')){ st.cat=d.arCat; pintarHoja(); } else { trasTalla=false; hojaArmar(d.arCat); } return; }
  if(d.arSumar){ sumar(d.arSumar); return; }
  if(d.arQuitar){ quitar(d.arQuitar); return; }
  if(d.arElegir){ st.cambiar=st.cambiar===d.arElegir?null:d.arElegir; st.msg=''; pintarHoja(); return; }
  if(d.arSolo){ T.llevar({charms:[d.arSolo]},{nombre:'Llegada · '+clave+' · solo',soloSumar:true}); return; }
  if(d.arAyuda!==undefined){ trasTalla=false; cerrarHoja();
    const des=document.getElementById('talla-des'), s=document.getElementById('talla');
    if(des) des.open=true; if(s) s.scrollIntoView({behavior:'smooth',block:'start'}); return; }
}

/* La foto se vuelve a acomodar cuando cambia el tamaño de su caja. */
function observarTam(el){
  if(!el) return;
  if('ResizeObserver' in window){ new ResizeObserver(()=>{ el.classList.add('ar-quieta'); pintarEscena(el);
    requestAnimationFrame(()=>el.classList.remove('ar-quieta')); }).observe(el); }
  else addEventListener('resize',()=>pintarEscena(el));
}

function estilos(){
  if(document.querySelector('link[href^="armador.css"]')) return Promise.resolve();
  return new Promise(ok=>{
    const l=document.createElement('link'); l.rel='stylesheet'; l.href='armador.css?v='+V;
    l.onload=l.onerror=()=>ok(); document.head.appendChild(l); setTimeout(ok,2500);
  });
}

function estadoInicial(c){
  if(/^pieza-/.test(c)){
    const id=c.slice(6);
    if(T.pieza(id)&&!T.pieza(id).brazalete) return {tipo:'pieza',pieza:id,charms:[id]};
  }
  if(c==='pulsera') return {tipo:'pulsera',pieza:null,charms:PULSERA3.filter(existe)};
  return {tipo:'equipo',pieza:null,charms:EQUIPO.filter(existe)};
}

let enMarcha=false;
function arrancar(r,c,tienda){
  T=tienda||window.zcTienda; raiz=r; clave=c||'equipo';
  if(!T||!raiz) return;
  st=Object.assign({talla:null,cat:'h',cambiar:null,msg:''},estadoInicial(clave));
  if(st.tipo==='pieza') st.cat=catDe();
  raiz.classList.add('ar-raiz'); raiz.style.visibility='hidden';
  estilos().then(()=>{ raiz.style.visibility=''; pintar(); });
  pintar();
  if(!enMarcha){ enMarcha=true; document.addEventListener('click',onClick); }
  if(window.clarity) try{ clarity('set','llegada_pagina',clave); }catch(_){}
  /* Con la disponibilidad real: los charms agotados salen de la foto y quedan
     en gris en la hoja; las tallas agotadas, en gris. */
  T.alInventario(()=>{ st.charms=st.charms.filter(id=>!T.agotado(id)); repintar(); });
}

window.zcArmador={arrancar:arrancar};
})();
