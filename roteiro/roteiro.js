// Tudo o que vem da lista de destinos passa por aqui antes de ir para a tela: nenhum texto vira código
const limpo=t=>String(t??"").replace(/"([^"]*)"/g,"“$1”").replace(/[<>"`]/g,"");
const fotoBoa=f=>typeof f==="string"&&(/^[\w-]+$/.test(f)||/^https:\/\/(upload|thumb)\.wikimedia\.org\/[^\s"'()<>\\]+$/.test(f))?f:null;
function limpaTudo(j){return {destaque_titulo:limpo(j.destaque_titulo),destinos:j.destinos.map(d=>({id:limpo(d.id),nome:limpo(d.nome),sub:limpo(d.sub),pais:limpo(d.pais),destaque:!!d.destaque,
 cor:/^#[0-9a-f]{3,8}$/i.test(d.cor)?d.cor:"#02376B",sigla:limpo(d.sigla),
 lugares:d.lugares.map(l=>({nome:limpo(l.nome),tipo:limpo(l.tipo),horas:Number(l.horas)||1,lat:Number(l.lat),lon:Number(l.lon),descricao:limpo(l.descricao),
  fecha:(Array.isArray(l.fecha)?l.fecha:[]).map(Number).filter(x=>x>=0&&x<=6),gps:limpo(l.gps),foto:fotoBoa(l.foto),credito:limpo(l.credito)}))}))}}
let TITDEST="",D={},FOTOS={},CRED={},FECHA={},BUSCA={};
const CORES=["#FD6A00","#02376B","#128C4B","#B45309","#7A3EA8","#0E7C86","#B42318","#5B6B00","#3E6FA8","#8A4B08"];
const TONS={Vista:"#02376B",Praia:"#0E7C86",Natureza:"#1F7A3F",Cultura:"#7A3EA8",Família:"#B45309","Esporte":"#B42318",Sabor:"#9A4A0C",Parque:"#02376B",Compras:"#8A2C6B",Passeio:"#0E7C86",História:"#6B4A1E",Bairro:"#B45309","Bate e volta":"#1F7A3F"};


let dest=null,nd=4,fila=[],i=0,quer=[];
const $=id=>document.getElementById(id);
function tela(n){document.querySelectorAll(".tela").forEach(t=>t.classList.toggle("ativa",t.id==="t"+n));window.scrollTo(0,0)}
// passo 1
let PAIS="";
function cidades(){const todas=Object.entries(D);let cs,tit;if(PAIS){cs=todas.filter(([k,d])=>(d.pais||"Outros")===PAIS).sort((x,y)=>x[1].nome.localeCompare(y[1].nome,"pt"));tit=cs.length>1?"Toque na cidade":"Cidade disponível"}else{cs=todas.filter(([k,d])=>d.destaque);if(!cs.length)cs=todas;tit=TITDEST}$("tit-cid").textContent=tit;const g=$("destinos");g.innerHTML="";cs.forEach(([k,d])=>{const f=(FOTOS[k]||[]).find(Boolean);const b=document.createElement("button");b.type="button";b.className="cid";b.setAttribute("aria-pressed",dest===k);b.style.background=f?`linear-gradient(180deg,rgba(1,36,72,.05) 30%,rgba(1,36,72,.9) 82%),url(${/^https?:/.test(f)?f:"fotos/"+f+".jpg"}) center/cover #012448`:`linear-gradient(160deg,${d.cor},#012448)`;b.innerHTML=`<b>${d.nome}</b><small>${d.sub.split(" · ").slice(PAIS?1:0).join(" · ")}</small>${f?`<i>Foto: ${CRED[f]}</i>`:""}`;b.onclick=()=>{dest=k;if(!PAIS){PAIS=d.pais||"Outros";$("sel-pais").value=PAIS}cidades();datas();b.blur()};g.appendChild(b)})}
function inicia(){const ps=[...new Set(Object.values(D).map(d=>d.pais||"Outros"))].sort((x,y)=>x==="Brasil"?-1:y==="Brasil"?1:x.localeCompare(y,"pt"));$("paises").innerHTML=`<label>País<select id="sel-pais"><option value="">Todos os países</option>${ps.map(p=>`<option>${p}</option>`).join("")}</select></label>`;$("sel-pais").onchange=e=>{PAIS=e.target.value;dest=null;const cs=Object.entries(D).filter(([k,d])=>(d.pais||"Outros")===PAIS);if(cs.length===1)dest=cs[0][0];cidades();datas()};cidades()}
fetch("destinos.json",{cache:"no-store"}).then(r=>r.json()).then(limpaTudo).then(j=>{TITDEST=j.destaque_titulo||"Escolha a cidade";j.destinos.forEach(d=>{D[d.id]={nome:d.nome,sub:d.sub,pais:d.pais,destaque:!!d.destaque,cor:d.cor,sigla:d.sigla,lugares:d.lugares.map(l=>[l.nome,l.tipo,l.horas,l.lat,l.lon,l.descricao])};FOTOS[d.id]=d.lugares.map(l=>l.foto||null);d.lugares.forEach(l=>{if(l.foto)CRED[l.foto]=l.credito||"Wikimedia Commons";if(l.fecha&&l.fecha.length)FECHA[l.nome]=l.fecha;if(l.gps)BUSCA[l.nome]=l.gps})});inicia()}).catch(()=>{$("destinos").innerHTML='<p class="resumo erro">Não foi possível carregar os destinos. Atualize a página.</p>'});
const SEM=["dom","seg","ter","qua","qui","sex","sáb"],SEMP=["aos domingos","às segundas","às terças","às quartas","às quintas","às sextas","aos sábados"];

let ini=null;
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const lida=v=>{const p=v.split("-").map(Number);return new Date(p[0],p[1]-1,p[2],12)};
const dataDia=k=>{const d=new Date(ini);d.setDate(d.getDate()+k);return d};
const curta=d=>String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0");
const fechado=(l,k)=>k<nd&&(FECHA[l.n]||[]).includes(dataDia(k).getDay());
function datas(){const a=$("d-ini").value,b=$("d-fim").value,r=$("resumo");let ok=false;r.className="resumo";
 if(!a||!b)r.textContent="Informe a chegada e a saída.";
 else{ini=lida(a);const n=Math.round((lida(b)-ini)/864e5)+1;if(n<1){r.textContent="A saída precisa ser depois da chegada.";r.className="resumo erro"}else if(n>14){r.textContent="Este protótipo monta roteiros de até 14 dias.";r.className="resumo erro"}else{nd=n;ok=true;r.textContent=nd+(nd>1?" dias":" dia")+" de viagem, de "+SEM[ini.getDay()]+" "+curta(ini)+" a "+SEM[dataDia(nd-1).getDay()]+" "+curta(dataDia(nd-1))+"."}}
 $("comecar").disabled=!(ok&&dest);return ok}
{const h=new Date();h.setHours(12);h.setDate(h.getDate()+30);$("d-ini").value=iso(h);h.setDate(h.getDate()+3);$("d-fim").value=iso(h)}
$("d-ini").onchange=$("d-fim").onchange=datas;datas();
$("comecar").onclick=()=>{fila=D[dest].lugares.map((l,k)=>({n:l[0],t:l[1],h:l[2],la:l[3],lo:l[4],d:l[5],f:(FOTOS[dest]||[])[k]||null}));i=0;quer=[];if(!datas())return;$("onde").textContent=D[dest].nome+" · "+curta(ini)+" a "+curta(dataDia(nd-1));tela(2);pinta()};
// passo 2
function horas(h){return h>=7?"dia inteiro":(String(h).replace(".",",")+" h")}
function carta(l,fundo){const c=document.createElement("div");c.className="carta"+(fundo?" fundo":"");if(l.f){c.classList.add('foto');c.style.background=`linear-gradient(180deg,rgba(1,36,72,.25) 0%,rgba(1,36,72,0) 22%,rgba(1,36,72,.15) 45%,rgba(1,36,72,.93) 80%),url(${/^https?:/.test(l.f)?l.f:"fotos/"+l.f+".jpg"}) center/cover #012448`}else c.style.background=`linear-gradient(160deg,${TONS[l.t]||"#02376B"},#012448)`;c.innerHTML=`<span class="tipo">${l.t}</span><span class="tempo">${horas(l.h)}${FECHA[l.n]?" · fecha "+FECHA[l.n].map(x=>SEMP[x]).join(" e "):""}</span><span class="carimbo sim">QUERO</span><span class="carimbo nao">NÃO</span><h2>${l.n}</h2><p>${l.d}</p>${l.f?`<small class="cred">Foto: ${CRED[l.f]}${CRED[l.f].startsWith('Wikimedia')?'':', via Wikimedia Commons'}</small>`:''}`;return c}
function pinta(){const p=$("pilha");p.innerHTML="";$("quantos").textContent=Math.min(i+1,fila.length)+" de "+fila.length+" · "+quer.length+" escolhidos";$("prog").style.width=(i/fila.length*100)+"%";if(i>=fila.length){roteiro();return}
 if(fila[i+1])p.appendChild(carta(fila[i+1],true));const c=carta(fila[i],false);p.appendChild(c);arrasta(c)}
function decide(sim,c){if(i>=fila.length)return;if(sim)quer.push(fila[i]);const fim=()=>{i++;pinta()};if(c){c.style.transition="transform .25s,opacity .25s";c.style.transform=`translateX(${sim?480:-480}px) rotate(${sim?18:-18}deg)`;c.style.opacity="0";setTimeout(fim,220)}else fim()}
function arrasta(c){let x0=null,dx=0;const sim=c.querySelector(".sim"),nao=c.querySelector(".nao");
 c.addEventListener("pointerdown",e=>{x0=e.clientX;dx=0;c.setPointerCapture(e.pointerId);c.style.transition="none"});
 c.addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;c.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;sim.style.opacity=Math.max(0,Math.min(1,dx/90));nao.style.opacity=Math.max(0,Math.min(1,-dx/90))});
 const solta=()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>90)decide(dx>0,c);else{c.style.transition="transform .2s";c.style.transform="";sim.style.opacity=nao.style.opacity=0}};
 c.addEventListener("pointerup",solta);c.addEventListener("pointercancel",solta)}
$("b-sim").onclick=()=>decide(true,$("pilha").lastElementChild);
$("b-nao").onclick=()=>decide(false,$("pilha").lastElementChild);
document.addEventListener("keydown",e=>{if(!$("t2").classList.contains("ativa"))return;if(e.key==="ArrowRight")$("b-sim").click();if(e.key==="ArrowLeft")$("b-nao").click()});
$("gerar-ja").onclick=()=>roteiro();
// passo 3
function km(a,b){const R=6371,r=x=>x*Math.PI/180,dl=r(b.la-a.la),dn=r(b.lo-a.lo),s=Math.sin(dl/2)**2+Math.cos(r(a.la))*Math.cos(r(b.la))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(s))*1.3}
function trecho(d){if(d<1.2)return "cerca de "+Math.max(5,Math.round(d/0.07/5)*5)+" min a pé";const m=Math.max(10,Math.round(d/(d>25?65:28)*60/5)*5);return "cerca de "+(d<10?d.toFixed(1).replace(".",","):Math.round(d))+" km · "+(m>=60?Math.floor(m/60)+" h "+(m%60?m%60+" min":""):m+" min")+" de carro"}

function alvo(l){return encodeURIComponent(BUSCA[l.n]||(l.n+", "+D[dest].nome))}
function gmaps(l){return "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination="+alvo(l)}
function waze(l){return "https://waze.com/ul?navigate=yes&q="+alvo(l)}
function rotaDia(dia){let u="https://www.google.com/maps/dir/?api=1&travelmode=driving&origin="+alvo(dia[0])+"&destination="+alvo(dia[dia.length-1]);if(dia.length>2)u+="&waypoints="+dia.slice(1,-1).map(alvo).join("%7C");return u}
function monta(){const cheios=quer.filter(l=>l.h>=7),resto=quer.filter(l=>l.h<7),dias=[];
 let livres=resto.slice();
 while(livres.length){livres.sort((a,b)=>a.lo-b.lo);let at=livres.shift(),dia=[at],h=at.h;
  while(livres.length){livres.sort((a,b)=>km(at,a)-km(at,b));const p=livres[0],v=km(at,p)/28;if(h+p.h+v>8.5||km(at,p)>30)break;dia.push(p);h+=p.h+v;at=livres.shift()}
  dias.push(dia)}
 cheios.forEach(l=>dias.push([l]));
 // intercala dias leves e dias cheios
 const leves=dias.filter(d=>d[0].h<7),pes=dias.filter(d=>d[0].h>=7),ord=[];while(leves.length||pes.length){if(pes.length)ord.push(pes.shift());if(leves.length)ord.push(leves.shift())}
 return ord}
function agenda(grupos){const rest=grupos.slice(),sl=[],prob=[];
 for(let k=0;k<grupos.length;k++){let i=rest.findIndex(g=>g.every(l=>!fechado(l,k)));if(i<0)i=0;sl.push(rest.splice(i,1)[0])}
 sl.forEach((g,k)=>{g.slice().forEach(l=>{if(!fechado(l,k))return;
  let j=sl.findIndex((o,x)=>x!==k&&x<nd&&!fechado(l,x)&&!(o[0]&&o[0].h>=7)&&o.reduce((s,p)=>s+p.h,0)+l.h<=9.5);
  if(j<0&&sl.length<nd){for(let x=sl.length;x<nd;x++){if(!fechado(l,x)){while(sl.length<=x)sl.push([]);j=x;break}}}
  if(j>=0){g.splice(g.indexOf(l),1);sl[j].push(l)}else prob.push(l)})});
 while(sl.length&&!sl[sl.length-1].length)sl.pop();return {sl,prob}}
function roteiro(){if(quer.length<1){$("pilha").innerHTML="";tela(3);$("tit3").innerHTML="Você não escolheu <em>nenhum lugar</em>";$("avisos").innerHTML='<div class="aviso">Volte e marque pelo menos um lugar para gerar o roteiro.</div>';$("mapa").innerHTML="";$("dias").innerHTML="";document.querySelector(".guarda").hidden=true;return}
 document.querySelector(".guarda").hidden=false;
 const ag=agenda(monta()),dias=ag.sl,d=D[dest];tela(3);$("tit3").innerHTML=`Seu roteiro em <em>${d.nome}</em>`;
 let av="";if(dias.length>nd)av=`<div class="aviso"><b>Não dá para visitar tudo nesse período.</b> O que você escolheu pede ${dias.length} dias e a viagem tem ${nd}. É preciso mais ${dias.length-nd} dia${dias.length-nd>1?"s":""}, ou tirar algum lugar. Os dias a mais aparecem marcados.</div>`;
 else if(dias.length<nd)av=`<div class="aviso">Sobrou tempo: ${nd-dias.length} dia${nd-dias.length>1?"s":""} livre${nd-dias.length>1?"s":""} para descansar, fazer compras ou repetir o que mais gostou.</div>`;
 ag.prob.forEach(l=>{const todos=[...Array(nd).keys()].every(k=>fechado(l,k));av+=`<div class="aviso"><b>${l.n} fecha ${FECHA[l.n].map(x=>SEMP[x]).join(" e ")}.</b> ${todos?"Nas datas da sua viagem, não abre em nenhum dia.":"Não coube em outro dia em que esteja aberto."} Mude as datas ou tire do roteiro.</div>`});
 $("avisos").innerHTML=av;
 let rotas="";let h="",txt=`Destino: ${d.nome}\nPeríodo: ${curta(ini)} a ${curta(dataDia(nd-1))} (${nd} dia${nd>1?"s":""})\n`;
 dias.forEach((dia,k)=>{const rot=k<nd?" · "+SEM[dataDia(k).getDay()]+", "+curta(dataDia(k)):" (a mais)";if(!dia.length){h+=`<div class="dia livre"><h3>Dia ${k+1}${rot}<span>livre</span></h3><p>Sem compromisso marcado.</p></div>`;return}const cor=CORES[k%CORES.length],tot=dia.reduce((s,l)=>s+l.h,0);h+=`<div class="dia" style="--cor:${cor}"><h3>Dia ${k+1}${rot}<span>${dia[0].h>=7?"dia inteiro":"cerca de "+String(Math.round(tot*2)/2).replace(".",",")+" h de passeio"}</span></h3><ol>`;
  dia.forEach((l,j)=>{if(j)h+=`<li class="trecho" aria-label="Deslocamento">${trecho(km(dia[j-1],l))}</li>`;h+=`<li><i>${j+1}</i><span><b>${l.n}</b><small>${l.t} · ${horas(l.h)}${FECHA[l.n]?` · <span class="fecha">fecha ${FECHA[l.n].map(x=>SEMP[x]).join(" e ")}</span>`:""}${fechado(l,k)?`<span class="ruim">Fechado neste dia</span>`:""}</small><span class="gps"><a href="${gmaps(l)}" target="_blank" rel="noopener" aria-label="Abrir ${l.n} no Google Maps">Ir com Google Maps</a><a href="${waze(l)}" target="_blank" rel="noopener" aria-label="Abrir ${l.n} no Waze">Ir com Waze</a></span></span></li>`});
  rotas+=`Dia ${k+1}${k<nd?" ("+curta(dataDia(k))+")":""}: ${dia.map(l=>l.n).join(", ")}\n`+(dia.length>1?`Rota no GPS: ${rotaDia(dia)}\n`:`No GPS: ${gmaps(dia[0])}\n`);h+="</ol>"+(dia.length>1?`<a class="rota" href="${rotaDia(dia)}" target="_blank" rel="noopener">Abrir a rota do dia ${k+1} no GPS</a>`:"")+"</div>";txt+=`Dia ${k+1}${k<nd?" ("+curta(dataDia(k))+")":""}: ${dia.map(l=>l.n).join(", ")}\n`});
 for(let k=dias.length;k<nd;k++)h+=`<div class="dia livre"><h3>Dia ${k+1} · ${SEM[dataDia(k).getDay()]}, ${curta(dataDia(k))}<span>livre</span></h3><p>Sem passeio marcado. Um dia para descansar ou repetir o que mais gostou.</p></div>`;
 $("dias").innerHTML=h;mapa(dias);
  meuTexto=`Meu roteiro em ${d.nome}, de ${curta(ini)} a ${curta(dataDia(nd-1))}\n\n${rotas}\nFeito no Planeje seus passeios, da Play Turismo: https://playturismo.com/roteiro/`;$("z-eu").href="https://wa.me/?text="+encodeURIComponent(meuTexto);$("copiar").textContent="Copiar o roteiro";}
function mapa(dias){const arte=`<svg class="arte" viewBox="0 0 160 120" aria-hidden="true"><path d="M8 26l44-14 48 14 52-14v82l-52 14-48-14-44 14z" fill="#EAF1F8" stroke="#02376B" stroke-width="3" stroke-linejoin="round"/><path d="M52 12v82M100 26v82" stroke="#02376B" stroke-width="2" opacity=".25"/><path d="M26 86c18-22 30 6 46-14s22-10 34-26" fill="none" stroke="#FD6A00" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><circle cx="26" cy="86" r="6" fill="#02376B"/><path d="M118 20c-11 0-19 8-19 18 0 14 19 30 19 30s19-16 19-30c0-10-8-18-19-18z" fill="#FD6A00" stroke="#fff" stroke-width="3"/><circle cx="118" cy="38" r="6.5" fill="#fff"/></svg>`;
 let bt="";dias.forEach((dia,i)=>{if(!dia.length)return;const cor=CORES[i%CORES.length];bt+=`<a class="gpsdia" style="--c:${cor}" href="${dia.length>1?rotaDia(dia):gmaps(dia[0])}" target="_blank" rel="noopener"><b>Dia ${i+1}${i<nd?" · "+SEM[dataDia(i).getDay()]+", "+curta(dataDia(i)):""}</b><span>${dia.length>1?dia.length+" paradas, na ordem":dia[0].n}</span><i aria-hidden="true">Abrir</i></a>`});
 $("mapa").innerHTML=`<div class="gpstopo">${arte}<div><h3>Abra o seu roteiro no GPS</h3><p>Toque no dia e o caminho abre pronto no Google Maps do seu celular, com todas as paradas.</p></div></div><div class="gpsdias">${bt}</div><small>Prefere o Waze? Ele abre um lugar por vez: use o botão de cada passeio, logo abaixo.</small>`}
let meuTexto="";$("copiar").onclick=()=>{const b=$("copiar");try{navigator.clipboard.writeText(meuTexto).then(()=>{b.textContent="Roteiro copiado"},()=>{b.textContent="Não foi possível copiar aqui"})}catch(e){b.textContent="Não foi possível copiar aqui"}};
$("refazer").onclick=()=>{tela(1)};
