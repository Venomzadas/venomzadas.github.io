/* BLUE CASH — urgente 24/12: só fichas padrão, foguinho 2 cores subido,
   selo AGORA em Eventos, Eventos ficha+banner+moldura. */
(function(){'use strict';
var PADRAO=['Ficha Hello Kitty animada','Ficha Kaneki Ken animada','Ficha Kuromi animada','Ficha Hollow Knight Ultimate','Ficha Kuromi Dark'];
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
var cat=window.BC_LOJA4_CAT;
if(cat){['premium','pontos'].forEach(function(mode){if(!cat[mode])return;
 cat[mode].ficha=(cat[mode].ficha||[]).filter(function(it){
  return PADRAO.some(function(n){return norm(it.n).indexOf(norm(n.replace('Ficha ','')))>-1||norm(n).indexOf(norm(it.n))>-1})});
 /* banners das ondas fora deste pacote urgente (arquivos não vão no zip) */
 cat[mode].banner=(cat[mode].banner||[]).filter(function(it){return !/onda[12]\//.test(it.img||'')});
});}
/* moldura Réveillon também na loja premium */
if(cat&&cat.premium){cat.premium.moldura=cat.premium.moldura||[];
 if(!cat.premium.moldura.some(function(x){return x.id==='moldura-reveillon-2027'}))
  cat.premium.moldura.unshift({id:'moldura-reveillon-2027',n:'Moldura Réveillon 2027',p:'R$ 9,90',r:'limitada',gif:0,
   img:'assets/eventos/moldura-reveillon-2027.webp',d:'Dourado, fogos e meia-noite ao redor da sua foto. Pra começar 2027 brilhando.'});}

var css=document.createElement('style');css.textContent=[
 /* foguinho: bem mais pra cima, sem ultrapassar a linha da defesa */
 '.bc-fx23-fogo{transform:translate(-50%,-84%)!important;width:3.1%!important}',
 '.bc-n23-fogo{transform:translate(-50%,-84%)!important}',
 /* selo AGORA chamativo */
 '.bc-agora-badge{background:linear-gradient(90deg,#FF2D55,#FFC21A)!important;color:#1a0505!important;border:0!important;font-weight:900!important;animation:bcAgoraPulse 1s ease-in-out infinite alternate;box-shadow:0 0 14px rgba(255,80,80,.75)}',
 '@keyframes bcAgoraPulse{from{transform:scale(1)}to{transform:scale(1.12)}}',
 /* recompensas do evento */
 '.bc-ev-kit{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 16px 4px}',
 '.bc-ev-kit figure{margin:0;text-align:center}',
 '.bc-ev-kit img{width:100%;height:86px;object-fit:cover;border-radius:12px;border:1px solid rgba(255,193,26,.5);background:#05060f}',
 '.bc-ev-kit img.mold{object-fit:contain;background:repeating-conic-gradient(#16213f 0 25%,#0b1226 0 50%) 0 0/18px 18px}',
 '.bc-ev-kit figcaption{font:800 10.5px var(--font-mono,monospace);letter-spacing:.08em;color:#FFD76A;margin-top:6px;line-height:1.35}'
].join('\n');document.head.appendChild(css);

/* foguinho 2 cores por tema + chama externa combinando */
var TEMAS=[
 [/hello.?kitty/i,'hue-rotate(305deg) saturate(1.9) brightness(1.15) drop-shadow(0 0 3px #fff) drop-shadow(0 0 6px #FF5FA2)'],
 [/kaneki/i,'grayscale(.85) brightness(2.1) contrast(1.25) drop-shadow(0 0 3px #FF2D2D) drop-shadow(0 0 7px rgba(255,45,45,.9))'],
 [/kuromi dark/i,'hue-rotate(245deg) saturate(1.6) brightness(.75) drop-shadow(0 0 3px #000) drop-shadow(0 0 7px #8B5CFF)'],
 [/kuromi/i,'hue-rotate(275deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #FF8AC6) drop-shadow(0 0 7px #8B5CFF)'],
 [/hollow|hallow/i,'grayscale(1) brightness(.22) contrast(1.5) drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px rgba(255,255,255,.95)) drop-shadow(0 0 9px rgba(140,120,255,.8))']
];
function pintarFoguinhos(root){
 (root||document).querySelectorAll('.bc-l4-media,.bc-l4-testwrap,.bc-nv-media').forEach(function(host){
  var img=host.querySelector('img.main,img.base,img');if(!img)return;
  var chave=(img.getAttribute('src')||'')+' '+(img.alt||'');
  var card=host.closest('.bc-l4-card,.bc-nv-card');if(card)chave+=' '+card.textContent.slice(0,120);
  var f=null;TEMAS.forEach(function(t){if(t[0].test(chave))f=t[1]});
  if(!f)return;
  host.querySelectorAll('.bc-fx23-fogo,.bc-n23-fogo').forEach(function(n){n.style.filter=f});
  host.querySelectorAll('.bc-fx23-outer,.bc-n23-outer').forEach(function(n){n.style.filter=f});
 });
}
/* selos do menu: AGORA em Eventos; sem ABERTO/ELITE/NOVO nos pedidos */
function selos(){
 document.querySelectorAll('a,button,li,div').forEach(function(el){
  if(el.children.length>4)return;
  var t=(el.textContent||'').trim();
  if(!/^(Eventos|Recrutamento|Hall da Fama|Criadores)/.test(t)||t.length>60)return;
  el.querySelectorAll('span,small,b,i').forEach(function(b){
   var bt=b.textContent.trim().toUpperCase();
   if(/^Eventos/.test(t)){if(bt==='AGORA')b.classList.add('bc-agora-badge')}
   else if(/^(ABERTO|ELITE|NOVO)$/.test(bt))b.remove();
  });
  if(/^Eventos/.test(t)&&!/AGORA/.test(t)){
   var s=document.createElement('span');s.className='bc-pill bc-agora-badge';s.textContent='AGORA';
   s.style.cssText='margin-left:8px;padding:2px 8px;border-radius:99px;font-size:10px;letter-spacing:.08em';
   el.appendChild(s);
  }
 });
}
/* Eventos: ficha + banner + moldura em cada card; coleta concede os 3 */
var KITS={
 'ficha-natal-2026':{banner:'assets/eventos/banner-natalino-noite-magica.webp',bannerNome:'Banner Natalino — Noite Mágica',
  moldura:'assets/catalogo-gfx/molduras/moldura-natal-noite-magica.webp',molduraNome:'Moldura Natal Noite Mágica',
  ids:['banner-natalino-noite-magica','moldura-v2-natal-noite-magica']},
 'ficha-ano-novo-2027':{banner:'assets/eventos/banner-ano-novo-reveillon.webp',bannerNome:'Banner Ano Novo — Réveillon 2027',
  moldura:'assets/eventos/moldura-reveillon-2027.webp',molduraNome:'Moldura Réveillon 2027',
  ids:['banner-ano-novo-reveillon','moldura-reveillon-2027']}
};
function eventosKit(){
 document.querySelectorAll('.bc-nv-card').forEach(function(card){
  var id=card.id.replace('bc-nv-ev-',''),kit=KITS[id];
  if(!kit){/* fallback 25/12: card sem id esperado, casa pelo título */
   var h=card.querySelector('h3'),t=h?h.textContent:'';
   if(/Natal/i.test(t))kit=KITS['ficha-natal-2026'];
   else if(/Ano Novo/i.test(t))kit=KITS['ficha-ano-novo-2027'];}
  if(!kit||card.querySelector('.bc-ev-kit'))return;
  var div=document.createElement('div');div.className='bc-ev-kit';
  div.innerHTML='<figure><img loading="lazy" src="'+kit.banner+'" alt="'+kit.bannerNome+'"><figcaption>+ '+kit.bannerNome.toUpperCase()+'</figcaption></figure>'
   +'<figure><img class="mold" loading="lazy" src="'+kit.moldura+'" alt="'+kit.molduraNome+'"><figcaption>+ '+kit.molduraNome.toUpperCase()+'</figcaption></figure>';
  var media=card.querySelector('.bc-nv-media');
  if(media&&media.nextSibling)card.insertBefore(div,media.nextSibling);else card.appendChild(div);
 });
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-bc-nv-coletar]');if(!b)return;
 var kit=KITS[b.dataset.bcNvColetar];if(!kit)return;
 try{var owned=JSON.parse(localStorage.getItem('bc_owned')||'[]');
  kit.ids.forEach(function(id){if(owned.indexOf(id)<0)owned.push(id)});
  localStorage.setItem('bc_owned',JSON.stringify(owned));}catch(x){}
},true);
/* 25/12: cada passo isolado — erro num não pode matar o kit do evento */
var t=null;function run(){[selos,eventosKit,function(){pintarFoguinhos(document)}]
 .forEach(function(f){try{f()}catch(x){}})}
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,80)}).observe(document.body,{childList:true,subtree:true});
run();setTimeout(run,500);
window.BC_URGENTE24={padrao:PADRAO,kits:KITS,run:run};
})();
