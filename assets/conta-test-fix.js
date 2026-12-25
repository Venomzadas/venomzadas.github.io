/* BLUE CASH — correções conta de teste 24/12: fonte única de pontos,
   posse de banners, passe, entradas, duplicações, Hollow e modal. */
(function(){'use strict';
var balance=null,ownedBanners=null,timer=null,playerAge=null;
function arr(v){return Array.isArray(v)?v:[]}
function ls(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function meObj(){try{return typeof me!=='undefined'&&me?me:null}catch(e){return null}}
function catalogItems(){var out=[],cat=window.BC_LOJA4_CAT||{};Object.keys(cat).forEach(function(m){Object.keys(cat[m]||{}).forEach(function(c){arr(cat[m][c]).forEach(function(it){out.push(it)})})});return out}
function bannerItem(id){var key=norm(id);return catalogItems().filter(function(it){return norm(it.id)===key||norm(it.id).replace(/^banner-(v2|pontos)-/,'banner-')===key||key.indexOf(norm(it.id))>=0})[0]}
var PROFILE_BANNERS={'banner-origem':'banners/perfil/banner-origem.webp','banner-cristal-real':'banners/perfil/banner-cristal-real.webp','banner-cofre-dourado':'banners/perfil/banner-cofre-dourado.webp','banner-forja':'banners/perfil/banner-forja.webp','banner-arena-s1':'banners/perfil/banner-arena-s1.webp','banner-ego-azul':'banners/perfil/arquivados-futuros-passes/banner-ego-azul.webp','banner-valkyria':'banners/perfil/arquivados-futuros-passes/banner-valkyria.webp'};
function bannerSrc(id,current){if(PROFILE_BANNERS[id])return PROFILE_BANNERS[id];var it=bannerItem(id);if(it&&it.img)return it.img;return current||''}
async function loadState(){
 var m=meObj();balance=m&&m.points!=null?Number(m.points)||0:0;
 ownedBanners=new Set();
 arr(ls('bc_my_banners',[])).forEach(function(x){ownedBanners.add(String(x&&x.id||x))});
 arr(ls('bc_owned',[])).forEach(function(x){var id=String(x&&x.id||x);if(/banner/i.test(id))ownedBanners.add(id)});
 if(m&&m.bc_number!=null&&typeof api==='function'){
  try{var r=await api('/rest/v1/player_points?select=points&bc_number=eq.'+m.bc_number);if(r.ok&&arr(r.d)[0])balance=Number(arr(r.d)[0].points)||0}catch(e){}
  try{var e=await api('/rest/v1/player_extras?select=banners&bc_number=eq.'+m.bc_number);if(e.ok&&arr(e.d)[0])arr(arr(e.d)[0].banners).forEach(function(x){ownedBanners.add(String(x&&x.id||x))})}catch(e){}
  try{var a=await api('/rest/v1/players_age?select=bc_number,age&bc_number=eq.'+m.bc_number);if(a.ok&&arr(a.d)[0]&&arr(a.d)[0].age){playerAge=Number(arr(a.d)[0].age);m.age=playerAge}}catch(e){}
 }
 window.SHOP_PTS=balance;if(m)m.points=balance;
 run();
}
function syncPoints(){
 if(balance==null)return;
 document.querySelectorAll('.bc-pmenu-hd small,.pf-head .so,#bc-nv-perfil .so,.bc-l4-note,.bc-shop-note').forEach(function(el){
  if(/\b(pts|pontos)\b/i.test(el.textContent))el.textContent=el.textContent.replace(/\d[\d.]*\s*(pts|pontos)/i,balance+' $1');
 });
 document.querySelectorAll('button').forEach(function(b){
  if(!/^Resgatar( grátis| com pontos)?$/i.test(b.textContent.trim()))return;
  var card=b.closest('.bc-l4-card,.bc-panel,.card,#modc')||b.parentElement;
  var txt=card?card.textContent:'',match=txt.match(/([\d.]+)\s*(?:PTS|pontos)/i),cost=match?Number(match[1].replace(/\./g,'')):0;
  var no=cost>balance;b.disabled=no;b.classList.toggle('bc-sem-saldo',no);
  b.title=no?'Pontos insuficientes: você tem '+balance+' e este item custa '+cost+'.':'';
  b.setAttribute('aria-disabled',no?'true':'false');
 });
}
function fixBanners(){
 document.querySelectorAll('.bc-banner-card').forEach(function(card){
  var btn=card.querySelector('[data-usebanner]'),img=card.querySelector('img');
  var id=btn?btn.dataset.usebanner:'';
  if(img&&id){var src=bannerSrc(id,img.getAttribute('src'));if(src&&img.getAttribute('src')!==src)img.src=src;
   img.onerror=function(){var it=bannerItem(id);if(it&&it.img&&img.src.indexOf(it.img)<0)img.src=it.img;else card.style.display='none'};}
  if(btn&&ownedBanners&&!ownedBanners.has(id)){
   btn.disabled=true;btn.textContent='Adquirir na Loja';btn.removeAttribute('data-usebanner');btn.dataset.bcBannerLocked=id;
   btn.title='Só dá para usar depois de adquirir este banner.';
  }
 });
}
function fixPass(){
 var started=Date.now()>=new Date('2027-01-01T00:00:00-03:00').getTime();
 var level=started?Math.min(20,1+Math.floor((balance||0)/120)):0;
 document.querySelectorAll('.r3-pass-lv,.bc-pass-lv,[class*="pass-lv"]').forEach(function(cell,i){
  var lv=Number((cell.textContent.match(/Nv\.?\s*(\d+)/i)||[])[1])||(i%20)+1;
  cell.querySelectorAll('button').forEach(function(b){
   if(/coletar/i.test(b.textContent)){var locked=!started||lv>level;b.disabled=locked;b.title=locked?(!started?'Coletas abrem em 01/01/2027.':'Alcance o nível '+lv+' para coletar.'):'';
    if(locked)b.textContent='COLETAR';}
  });
 });
 document.querySelectorAll('p,.so,div').forEach(function(el){
  if(el.children.length===0&&/Você está no\s*Nv\./i.test(el.textContent))el.textContent=el.textContent.replace(/Nv\.\s*\d+/i,'Nv. '+level);
 });
 document.querySelectorAll('.bc-pass-120').forEach(function(el){el.remove()});
 document.querySelectorAll('p,div,span').forEach(function(el){
  var t=(el.textContent||'').replace(/\s+/g,' ').trim();
  if(/^Você está no Nv\.?\s*\d+\.?\s*As coletas abrem/i.test(t)&&!/Quem pode coletar/i.test(t))el.remove();
 });
}
function fixEntradas(){
 var pane=document.querySelector('.pf-pane[data-pf="cosm"]');if(!pane)return;
 var owned=arr(ls('bc_owned',[])).filter(function(x){return /entrada|glitch|hello-kitty-dark/i.test(String(x&&x.id||x))});
 if(!pane.querySelector('.bc-entradas-empty,.bc-entrada-owned')&&!/Entrada Glitch|Hello Kitty Dark|Nenhuma entrada/i.test(pane.textContent)){
  var box=document.createElement('div');box.className='bc-panel '+(owned.length?'bc-entrada-owned':'bc-entradas-empty');
  box.innerHTML=owned.length?'<b>Suas entradas</b><div class="so">'+owned.map(function(x){return String(x&&x.n||x&&x.id||x)}).join(' · ')+'</div>':'<b>Nenhuma entrada ainda.</b><div class="so">Quando você adquirir uma entrada na Loja ou no BLUE PASS, ela aparece aqui para equipar.</div>';
  pane.appendChild(box);
 }
}
function dedupe(){
 var seen={};
 document.querySelectorAll('.bc-l4-card,.bc-banner-card,.bc-esp-card').forEach(function(card){
  var buy=card.querySelector('[data-l4buy],[data-usebanner],[data-bc-esp-buy],[data-bc-esp-equip]');
  var key=(buy&&(buy.dataset.l4buy||buy.dataset.usebanner||buy.dataset.bcEspBuy||buy.dataset.bcEspEquip))||norm((card.querySelector('b,h3,h4')||{}).textContent);
  if(!key)return;if(seen[key])card.remove();else seen[key]=1;
 });
 ['[data-pft]','.pf-pane[data-pf]'].forEach(function(sel){var s={};document.querySelectorAll(sel).forEach(function(el){var k=el.dataset.pft||el.dataset.pf;if(s[k])el.remove();else s[k]=1})});
}
function fixHollow(){
 document.querySelectorAll('.bc-l4-card,.bc-panel,.card').forEach(function(card){
  if(!/Hollow Knight Ultimate/i.test(card.textContent))return;
  card.querySelectorAll('button').forEach(function(b){if(/comprar|equipar/i.test(b.textContent)){b.disabled=false;b.removeAttribute('aria-disabled')}});
  var badges=card.querySelectorAll('.bc-rar,.bc-pill,[class*="rar"]');badges.forEach(function(x,i){if(i&&/lock/i.test(x.textContent))x.remove()});
 });
}

function injectCss(){
 if(document.getElementById('bc-reteste-css'))return;
 var s=document.createElement('style');s.id='bc-reteste-css';s.textContent=[
 '#mod{padding:12px;box-sizing:border-box}',
 '#mod>div{width:min(560px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box}',
 '#modc .bc-l4-testwrap{max-width:min(440px,100%,calc(100dvh - 300px))!important;margin-left:auto!important;margin-right:auto!important}',
 '#modc img{max-width:100%}',
 '#modc .bc-l4-wm{font-size:clamp(18px,5vw,28px)!important;opacity:.55}',
 '#modc h2{overflow-wrap:anywhere}',
 'button.bc-sem-saldo,button.bc-sem-saldo:disabled{background:#2a3042!important;color:#8b93a7!important;border-color:#454d63!important;box-shadow:none!important;opacity:.75!important;cursor:not-allowed!important;filter:grayscale(.7)}',
 '.pf-tabs,.bc-l2-tabs,.bc-l4-tabs{display:flex;flex-wrap:wrap!important;overflow-x:visible!important;max-width:100%}',
 '.bc-empty-cat{grid-column:1/-1;text-align:center;padding:34px 18px}',
 '#bc-pf-editar-body{display:block!important}'
 ].join('\n');document.head.appendChild(s);
}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='fq')e.target.dataset.bcUserTyped='1'},true);
function fixAge(){
 if(!playerAge)return;
 document.querySelectorAll('input').forEach(function(inp){
  if(inp.id==='fq'||inp.type==='search'||/buscar/i.test(inp.placeholder||''))return;
  var labEl=inp.closest('label');var lab=labEl?labEl.textContent:'';
  var wrap=inp.parentElement;var wrapTxt=wrap&&wrap.children.length<=3?wrap.textContent:'';
  if(((inp.id&&/age|idade/i.test(inp.id))||(/idade/i.test(lab)||/idade/i.test(wrapTxt)))&&inp.type!=='hidden'&&!inp.value)inp.value=playerAge;
 });
 var fq=document.getElementById('fq');if(fq&&fq.value===String(playerAge)&&!fq.dataset.bcUserTyped)fq.value='';
 document.querySelectorAll('.pf-head .pf-ch').forEach(function(ch){if(!ch.querySelector('.pf-age')){var sp=document.createElement('span');sp.className='pf-age';sp.textContent=playerAge+' anos';ch.appendChild(sp)}});
 document.querySelectorAll('.pf-head,.pf-pane,#plficha,.bc-f24d-info').forEach(function(el){
  el.querySelectorAll('*').forEach(function(n){
   if(n.children.length===0&&/IDADE\s*:\s*(—|-)?\s*$/i.test(n.textContent))n.textContent='IDADE: '+playerAge;
   if(n.children.length===0&&/^—\s*anos?$/i.test(n.textContent.trim()))n.textContent=playerAge+' anos';
  });
 });
}
function fixCosmeticos(){
 document.querySelectorAll('.bc-cosmeticos').forEach(function(row){
  var label=(row.querySelector('b')||{}).textContent||'';
  if(/^Entrada:/i.test(label)&&row.querySelectorAll('button').length===0&&!row.querySelector('.bc-cosm-empty')){
   var sp=document.createElement('span');sp.className='so bc-cosm-empty';sp.textContent='Nenhuma entrada ainda — adquira na Loja ou no BLUE PASS.';
   row.appendChild(sp);
  }
  if(/^Moldura:/i.test(label)&&!/Nenhuma moldura/i.test(row.textContent)&&row.querySelectorAll('button').length<=1&&!row.querySelector('.bc-cosm-empty')){
   var sm=document.createElement('span');sm.className='so bc-cosm-empty';sm.textContent='Nenhuma moldura ainda — veja a aba Moldura da Loja.';
   row.appendChild(sm);
  }
 });
}
function fixEmptyShop(){
 if(!/loja/i.test(location.hash))return;
 document.querySelectorAll('.bc-l4-grid:not(.bc-f24-results)').forEach(function(grid){
  if(grid.querySelector('.bc-l4-card,.bc-empty-cat'))return;
  var active=document.querySelector('.bc-l2-tabs .on,.bc-l4-tabs .on,[data-r3cat].on');
  var cat=active?active.textContent.trim():'esta categoria';
  var box=document.createElement('div');box.className='bc-panel bc-empty-cat';
  box.innerHTML='<b>Nenhum item em '+cat+' por aqui ainda.</b><div class="so" style="margin-top:6px">Quando entrar item novo nesta categoria, ele aparece aqui.</div>';
  grid.appendChild(box);
 });
}
function fixPassText(){
 var started=Date.now()>=new Date('2027-01-01T00:00:00-03:00').getTime();
 var level=started?Math.min(20,1+Math.floor((balance||0)/120)):0;
 document.querySelectorAll('#bc-pass-nv,.bc-pass-nv').forEach(function(el){
  if(/NV\.?\s*\d+\s*DE\s*20/i.test(el.textContent))el.textContent='NV. '+level+' DE 20';
 });
 document.querySelectorAll('.bc-pass-bar').forEach(function(bar){
  bar.setAttribute('aria-valuenow',level);bar.setAttribute('aria-valuemin','0');
  var fill=bar.querySelector('i');if(fill&&!started)fill.style.width='0%';
 });
 document.querySelectorAll('p,div,span,small').forEach(function(el){
  if(el.children.length===0&&/Faltam\s+20\s+níveis/i.test(el.textContent))el.textContent=started?'Faltam '+(20-level)+' níveis':'Coletas abrem em 01/01/2027 — você começa no Nv. 1';
 });
 if(!started)document.querySelectorAll('.r3-pass-lv').forEach(function(cell,i){
  var lv=Number((cell.textContent.match(/Nv\.?\s*(\d+)/i)||[])[1])||(i%20)+1;
  if(lv===1&&!cell.querySelector('button')){
   var b=document.createElement('button');b.type='button';b.className='bc-btn bc-sem-saldo';b.disabled=true;b.textContent='COLETAR EM 01/01';b.title='As coletas abrem em 01/01/2027.';
   cell.appendChild(b);
  }
 });
}
function fixRanking(){
 document.querySelectorAll('dt').forEach(function(dt){
  if(!/Pro Nv\.\s*(60|80)/i.test(dt.textContent))return;
  var dd=dt.nextElementSibling;
  if(dd&&(!dd.textContent.trim()||/Infinity|NaN/i.test(dd.textContent)))dd.textContent='— sem ritmo ainda';
 });
}
function fixSpaces(){
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){
  var v=n.nodeValue;if(!v||v.length<4)return;
  var nv=v.replace(/oficialaprovado/gi,'oficial aprovado')
   .replace(/perfil,resgatável/gi,'perfil, resgatável')
   .replace(/praquando/gi,'pra quando')
   .replace(/([a-zà-ÿ]),([a-zà-ÿ])/gi,'$1, $2')
   .replace(/([a-zà-ÿ])\.([A-ZÀ-Ý])/g,'$1. $2');
  if(nv!==v)n.nodeValue=nv;
 });
}

/* ===== reteste 24/12 22:37 (rodada agendada) ===== */
function fixReteste2237(){
 /* item do BLUE PASS fora da loja (banner/moldura/especialidade Cristal/A Origem) */
 document.querySelectorAll('.bc-l4-card').forEach(function(card){
  if(card.querySelector('[data-l4pass]')||/VER NO BLUE PASS/i.test(card.textContent))card.remove();
 });
 /* especialidade no card: so o nome com aura — sem label ESPECIALIDADE
    nem o nome repetido embaixo da caixa */
 document.querySelectorAll('.bc-l4-card .bc-l4-espbox').forEach(function(box){
  var sm=box.querySelector('small');if(sm)sm.remove();
  var card=box.closest('.bc-l4-card');
  var nm=card&&card.querySelector('.bc-l4-name');if(nm)nm.remove();
 });
 /* funcao na ficha/perfil e BLUE CASH ou VALKYRIA, nunca COFRE */
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){
  if(/BC-\d+\s*•\s*COFRE/.test(n.nodeValue))
   n.nodeValue=n.nodeValue.replace(/(BC-\d+\s*•\s*)COFRE/g,'$1BLUE CASH');
  else if(n.nodeValue.trim()==='COFRE'&&n.parentElement&&n.parentElement.closest('.bc-f24d-info,.pf-head,#plficha,.fc,.bc-panel'))
   n.nodeValue=n.nodeValue.replace('COFRE','BLUE CASH');
 });
 /* subtitulo duplicado na aba Fichas do perfil publico */
 document.querySelectorAll('p,div,span').forEach(function(el){
  if(el.children.length===0&&/^A equipada aparece no topo do perfil\.$/.test(el.textContent.trim()))el.remove();
 });
 /* Diario Blue/Blue Apostas: nenhum botao/link de entrada no Discord */
 document.querySelectorAll('[data-lb-discord]').forEach(function(a){a.remove()});
 /* modal Testar: imagem quebrada/vazia sobreposta a ficha (Kaneki) some */
 document.querySelectorAll('#modc img').forEach(function(im){
  var src=im.getAttribute('src');
  if(!src){im.remove();return}
  if(im.complete&&im.naturalWidth===0&&!/^data:/.test(src))im.remove();
 });
}

function run(){fixReteste2237();injectCss();syncPoints();fixBanners();fixPass();fixPassText();fixEntradas();fixCosmeticos();fixEmptyShop();fixAge();fixRanking();fixSpaces();dedupe();fixHollow()}
document.addEventListener('click',function(e){
 var locked=e.target.closest('[data-bc-banner-locked]');if(locked){e.preventDefault();e.stopPropagation();location.hash='#loja';if(typeof show==='function')show();return}
 var b=e.target.closest('button');if(b&&b.disabled&&/^Resgatar$/i.test(b.textContent.trim())){e.preventDefault();e.stopPropagation();if(typeof toast==='function')toast(b.title||'Pontos insuficientes.')}
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var mod=document.getElementById('mod');if(mod&&mod.classList.contains('on')&&typeof closeM==='function'){e.preventDefault();closeM()}}},true);
new MutationObserver(function(){clearTimeout(timer);timer=setTimeout(run,80)}).observe(document.body,{childList:true,subtree:true});
loadState();setTimeout(loadState,1200);var _ageTry=0;var _ageIv=setInterval(function(){_ageTry++;if(playerAge||_ageTry>15){clearInterval(_ageIv);return}loadState()},2000);
})();
