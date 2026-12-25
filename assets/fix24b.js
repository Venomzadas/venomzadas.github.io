/* BLUE CASH fix24b: fichas padrão na loja, Diário/Blue Apostas em produção,
   BLUE PASS começa 01/01 (pré-acesso), reset mensal, molduras de evento
   só pelo evento, especialidade na cor certa, pontos enxuta p/ app. */
(function(){'use strict';
var INICIO=new Date('2027-01-01T00:00:00-03:00').getTime();
function ls(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var cat=window.BC_LOJA4_CAT||{};
/* --- fichas padrão de volta na premium (merge das ondas tinha tirado) --- */
var PADRAO=[
 {id:'f-hello',n:'Ficha Hello Kitty animada',p:'R$ 23,00',r:'limitada',gif:1,img:'assets/gif/ficha-hello-kitty-animada.gif',flame:'rosa',d:'Hello Kitty animada em rosa vivo, com a sua foto e os seus atributos. Edição limitada.'},
 {id:'f-kaneki',n:'Ficha Kaneki Ken animada',p:'R$ 19,90',r:'limitada',gif:1,img:'assets/gif/ficha-kaneki-animada.gif',flame:'branco',d:'Kaneki animado em preto e branco, presença pesada na ficha. Edição limitada.'},
 {id:'f-kuromi-gif',n:'Ficha Kuromi animada',p:'R$ 21,90',r:'limitada',gif:1,img:'assets/gif/ficha-kuromi-animada.gif',flame:'roxo',d:'Kuromi animada em roxo e preto: fofa, caótica e com a sua foto na ficha. Edição limitada.'},
 {id:'f-hollow',n:'Ficha Hollow Knight Ultimate',p:'R$ 10,90',r:'lock',img:'ficha-template-hallow.webp',flame:'preto',d:'O cavaleiro do vazio numa ficha escura e elegante, com a sua foto e os seus atributos.'},
 {id:'f-kuromi-dark',n:'Ficha Kuromi Dark',p:'R$ 10,90',r:'rara',img:'ficha-template-kuromi.webp',flame:'roxo',d:'Kuromi em versão dark, roxo profundo e presença pesada na ficha.'}];
if(cat.premium)cat.premium.ficha=PADRAO.slice();
/* --- loja de pontos: listar os banners reais do catálogo GFX --- */
var appCfg=ls('bc_app_loja_config',{});
window.BC_DESATIVADOS=[];
if(cat.pontos&&cat.pontos.banner){
 cat.pontos.banner=cat.pontos.banner.filter(function(it){
  var cfg=appCfg[it.id];
  if(cfg){if(cfg.ativo){it.p=cfg.preco||it.p;it.n=cfg.nome||it.n;it.d=cfg.descricao||it.d;return true}
   window.BC_DESATIVADOS.push(it);return false}
  if(/^banner-pontos-/.test(it.id)&&/^assets\/catalogo-gfx\/banners\//.test(it.img||''))return true;
  window.BC_DESATIVADOS.push(it);return false});
 ss('bc_desativados_app',window.BC_DESATIVADOS.map(function(it){
  return{id:it.id,nome:it.n,preco:it.p,descricao:it.d,img:it.img,ativo:false}}));
}
/* --- molduras de evento: por último, sem comprar, só ver evento --- */
if(cat.premium&&cat.premium.moldura){
 var evIds=['moldura-v2-natal-noite-magica','moldura-reveillon-2027'];
 var ev=cat.premium.moldura.filter(function(x){return evIds.indexOf(x.id)>=0});
 ev.forEach(function(x){x.evento=1;x.p='EVENTO';x.d='Recompensa de evento: colete a ficha em Eventos e a moldura cai junto na sua conta.'});
 cat.premium.moldura=cat.premium.moldura.filter(function(x){return evIds.indexOf(x.id)<0}).concat(ev);
}
/* --- especialidades: mais opções, cores complexas --- */
var ESP_EXTRA=[
 {id:'esp-cacador-p',n:'Caçador',p:'R$ 4,90',r:'comum',col:'#9FB0CF',col2:'#38E1FF',d:'Persegue até o fim da rodada.'},
 {id:'esp-muralha-p',n:'Muralha',p:'R$ 4,90',r:'comum',col:'#8FE3B0',col2:'#1FAe6B',d:'Segura posição e não cai.'},
 {id:'esp-headshot-p',n:'Headshot',p:'R$ 4,90',r:'rara',col:'#4DA3FF',col2:'#B26BFF',d:'Uma bala, uma capa.'},
 {id:'esp-rushador-p',n:'Rushador',p:'R$ 4,90',r:'rara',col:'#38E1FF',col2:'#FF2E9E',d:'Primeiro a entrar no rush.'},
 {id:'esp-easy-p',n:'EASY GAME',p:'R$ 6,90',r:'epica',col:'#B26BFF',col2:'#38E1FF',d:'Confronto como treino.'},
 {id:'esp-predador-p',n:'Predador',p:'R$ 6,90',r:'epica',col:'#FF2E9E',col2:'#FF8A1F',d:'Caça em silêncio e finaliza.'}];
if(cat.premium&&cat.premium.especialidade){
 ESP_EXTRA.forEach(function(x){if(!cat.premium.especialidade.some(function(y){return y.id===x.id}))cat.premium.especialidade.push(x)});
 var cores={'2QN':['#FFC21A','#FF8A1F'],'IMPERADOR':['#FF8A1F','#FF2D55'],'EGO SUPREMO':['#B26BFF','#38E1FF'],
  'XITADO':['#FF3B6B','#B26BFF'],'XIT PURO':['#B26BFF','#FF3B6B'],'BLATANDO TUDO':['#39E58C','#38E1FF'],'Lenda Viva':['#FFD76A','#FF8A1F']};
 cat.premium.especialidade.forEach(function(x){if(cores[x.n]){x.col=cores[x.n][0];x.col2=cores[x.n][1]}});
}
function espPorNome(n){var f=null;['premium','pontos'].forEach(function(m){
 ((cat[m]||{}).especialidade||[]).forEach(function(x){if(x.n.toUpperCase()===String(n).trim().toUpperCase())f=x})});return f}
/* --- nível/economia pelos placares reais do app (5–49 pts/partida) --- */
/* média ~28 pts; nível do passe a cada 120 pts da temporada; Nv.20 = 2.280 pts.
   Temporada = mês: virou o mês, pontos e passe resetam, passe novo. */
window.BC_NIVEL={ptsPorNivel:120,max:20,
 nivel:function(pts){return Date.now()<INICIO?0:Math.max(1,Math.min(20,1+Math.floor((pts||0)/120)))},
 faltam:function(pts){var n=this.nivel(pts);return n>=20?0:n*120-(pts||0)},
 temporada:function(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}};
(function resetMensal(){
 var temp=window.BC_NIVEL.temporada(),salva=ls('bc_temporada','');
 if(salva&&salva!==temp){['bc_pontos_temporada','bc_pass_claims','bc_pass_level'].forEach(function(k){localStorage.removeItem(k)})}
 ss('bc_temporada',temp);
 ss('bc_pass_level',Date.now()<INICIO?0:(ls('bc_pass_level',0)||1)); /* nível 0 até abrir; 01/01 começa nível 1 */
})();
/* --- CSS --- */
var css=document.createElement('style');css.textContent=[
 '.bc-prod-badge{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:99px;font:900 10px var(--font-mono,monospace);letter-spacing:.1em;color:#1a1205;background:linear-gradient(90deg,#FFC21A,#FF8A1F);vertical-align:middle}',
 '.bc-prod-banner{margin:14px 0;padding:16px 18px;border-radius:16px;border:1px solid rgba(255,193,26,.55);background:linear-gradient(120deg,rgba(255,193,26,.14),rgba(56,225,255,.08));line-height:1.6}',
 '.bc-pass-timer{margin:14px 0;padding:16px 18px;border-radius:16px;border:1px solid rgba(255,193,26,.6);background:linear-gradient(120deg,rgba(255,193,26,.16),rgba(178,107,255,.10));text-align:center;line-height:1.6}',
 '.bc-pass-timer b.cd{font:900 26px var(--font-display,sans-serif);color:#FFD76A;letter-spacing:.06em}',
 '.bc-l4-espbox b{background:linear-gradient(90deg,var(--rc),var(--rc2,var(--rc)));-webkit-background-clip:text;background-clip:text;color:transparent!important}',
 /* foto atrás da moldura, sempre */
 '.bc-l4-framebox .foto{z-index:1!important}.bc-l4-framebox .frame{z-index:2!important;pointer-events:none}',
 '.bc-f24-frame-ov{z-index:4!important}'
].join('\n');document.head.appendChild(css);
/* --- Diário Blue / Blue Apostas em produção ---
   Banner limpo (sem "em produção" dentro dele): a explicação fica num
   painel dentro da página, logo abaixo do banner. */
function emProducao(){
 /* limpa qualquer selo/aviso que uma versão anterior pôs dentro do banner */
 document.querySelectorAll('.bc-banner .bc-prod-badge,.bc-banner .bc-prod-banner')
  .forEach(function(n){n.remove()});
 document.querySelectorAll('.bc-banner[data-page="ligas"],.bc-banner[data-page="apostas"]')
  .forEach(function(banner){
   var page=banner.getAttribute('data-page');
   var view=banner.parentNode;if(!view)return;
   var panel=view.querySelector(':scope > .bc-prod-banner');
   if(!panel){
    panel=document.createElement('div');panel.className='bc-prod-banner';
    panel.setAttribute('role','note');
    view.insertBefore(panel,banner.nextSibling);
   }
   var nome=page==='apostas'?'Blue Apostas':'Diário Blue';
   var html='<b>🚧 '+nome+' em produção. </b> Estamos montando tudo com calma pra abrir do jeito certo. '
    +'Por enquanto dá pra conhecer como vai funcionar, as regras e os termos — a abertura oficial '
    +'vai ser anunciada no Discord da BLUE CASH.';
   if(panel.innerHTML!==html)panel.innerHTML=html;
  });
}
/* --- BLUE PASS: timer, pré-acesso, coletar só a partir de 01/01 --- */
function passTimer(){
 var aberto=Date.now()>=INICIO;
 document.querySelectorAll('h1,h2').forEach(function(h){
  if(h.tagName==='H1'||h.closest('.bc-banner'))return; /* fix24g: sem timer no banner do topo, só no bloco de baixo */
  if(!/BLUE PASS/i.test(h.textContent)||h.parentNode.querySelector('.bc-pass-timer'))return;
  var d=document.createElement('div');d.className='bc-pass-timer';
  if(aberto)d.innerHTML='<b>Temporada aberta! </b> Todos começam no <b> Nível 1</b> — jogue, ganhe pontos e colete as recompensas.';
  else d.innerHTML='⏳ <b>O BLUE PASS começa dia 01/01/2027.</b><br><b class="cd" data-bc-cd></b><br>'+
   'Você já pode comprar no <b> pré-acesso </b> pra não precisar comprar no dia — pagou no Pix e a diretoria confirmou, o passe ativa na sua conta. '+
   'Até lá todo mundo fica no <b> Nível 0</b>, com as recompensas travadas. As coletas abrem dia 01/01, todo mundo começa no <b> Nível 1 </b> e os pontos resetam. '+
   'A cada mês novo: pontos zeram e entra um passe novo.';
  h.parentNode.insertBefore(d,h.nextSibling);
 });
 var cd=document.querySelector('[data-bc-cd]');
 if(cd){var ms=Math.max(0,INICIO-Date.now()),s=Math.floor(ms/1000);
  cd.textContent=Math.floor(s/86400)+'d '+String(Math.floor(s%86400/3600)).padStart(2,'0')+'h '+
   String(Math.floor(s%3600/60)).padStart(2,'0')+'m '+String(s%60).padStart(2,'0')+'s';}
 /* fix 25/12: a trava é SÓ do BLUE PASS. Botão de evento
    (data-bc-nv-coletar) segue a janela própria dele — Natal abre
    25/12, Ano Novo 01/01 — com oficial/uma-por-pessoa já validados
    no render e no clique. Sem isso o Natal ficava "COMEÇA 01/01". */
 document.querySelectorAll('[data-bc-nv-coletar]').forEach(function(b){
  if(b.dataset.bcLock){delete b.dataset.bcLock;b.disabled=false;b.style.opacity='';
   b.removeAttribute('title');
   if(/^COMEÇA 01\/01/i.test(b.textContent.trim()))b.textContent='COLETAR RECOMPENSA';}
 });
 if(!aberto)document.querySelectorAll('button').forEach(function(b){
  if(b.hasAttribute('data-bc-nv-coletar')||b.closest('.bc-nv-card'))return;
  if(/^COLETAR/i.test(b.textContent.trim())&&!b.dataset.bcLock){
   b.dataset.bcLock='1';b.disabled=true;b.style.opacity=.45;
   b.title='Coletas abrem dia 01/01/2027';b.textContent='COMEÇA 01/01';
  }});
}
/* --- moldura de evento: botão vira Ver evento --- */
function moldurasEvento(){
 document.querySelectorAll('[data-l4buy]').forEach(function(b){
  if(['moldura-v2-natal-noite-magica','moldura-reveillon-2027'].indexOf(b.dataset.l4buy)>=0){
   b.textContent='Ver evento';b.dataset.bcVerEvento='1';delete b.dataset.l4buy;}
 });
}
/* --- especialidade: cor do testar igual à do card --- */
function espCor(){
 document.querySelectorAll('.bc-n23-esp-nome').forEach(function(el){
  var it=espPorNome(el.textContent);if(!it)return;
  el.style.color=it.col;el.style.textShadow='0 0 14px '+it.col+',0 0 30px '+(it.col2||it.col);
 });
 document.querySelectorAll('.bc-l4-espbox').forEach(function(box){
  var b=box.querySelector('b');if(!b)return;var it=espPorNome(b.textContent);
  if(it&&it.col2)box.style.setProperty('--rc2',it.col2);
 });
}
/* --- foguinho da ficha original: um pouco maior, um pouco pra baixo --- */
function foguinhoOriginal(){
 document.querySelectorAll('.bc-l4-media,.bc-l4-testwrap,.bc-nv-media').forEach(function(host){
  var img=host.querySelector('img.main,img.base,img');if(!img)return;
  if(!/ficha-template\.webp/.test(img.getAttribute('src')||''))return;
  host.querySelectorAll('.bc-fx23-fogo,.bc-n23-fogo').forEach(function(n){
   n.style.transform='translate(-50%,-68%)';n.style.width='3.8%';});
 });
}
/* --- entrada no testar: uma vez, com fim --- */
function entradaTestar(){
 var ov=document.querySelector('[data-f24-entrada] img.ov');
 if(ov&&!ov.dataset.bcFim){ov.dataset.bcFim='1';
  setTimeout(function(){ov.style.transition='opacity .5s';ov.style.opacity='0'},3200);}
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-bc-ver-evento]');
 if(b){e.preventDefault();location.hash='#events';}
},true);
var t=null;function run(){try{emProducao();passTimer();moldurasEvento();espCor();foguinhoOriginal();entradaTestar()}catch(x){}}
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,80)}).observe(document.body,{childList:true,subtree:true});
setInterval(passTimer,1000);
run();setTimeout(run,500);
window.BC_FIX24B={inicio:INICIO,padrao:PADRAO,run:run};
})();
