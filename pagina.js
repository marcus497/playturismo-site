document.querySelectorAll(".pessoa").forEach(a=>{a.href="https://wa.me/"+a.dataset.zap+"?text="+encodeURIComponent("Olá, "+a.dataset.nome+"! Vim pelo site da Play Turismo e gostaria de falar sobre uma viagem.");});
fetch("videos.json",{cache:"no-store"}).then(r=>r.ok?r.json():[]).then(lista=>{
  if(!Array.isArray(lista)||!lista.length) return;
  const caixa=document.getElementById("capas");
  const TOTAL=6, FIXOS=["E11a-F25J8g","1z92Mu2B70M","WFxcq8GyKvA"]; // fixos: agencia de viagem, seguro de viagem e visto americano
  const VENCE=[["viradas inesquecíveis","2027-01-03"],["fim de ano","2027-01-03"],["janeiro","2027-01-31"]]; // titulo com esse trecho sai depois da data
  const d=new Date(), hoje=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const vale=v=>v&&v.id&&!VENCE.some(([t,ate])=>(v.titulo||"").toLowerCase().includes(t)&&(v.data||"")<=ate&&hoje>ate);
  const fixos=FIXOS.map(id=>lista.find(v=>v&&v.id===id)).filter(Boolean);
  const novos=lista.filter(v=>vale(v)&&!FIXOS.includes(v.id)).slice(0,TOTAL-fixos.length);
  novos.concat(fixos).forEach(v=>{
    if(!v||!/^[\w-]{6,20}$/.test(v.id||"")) return;
    const a=document.createElement("a"); a.className="capa"; a.target="_blank"; a.rel="noopener";
    a.href=(v.curto?"https://www.youtube.com/shorts/":"https://www.youtube.com/watch?v=")+v.id;
    const img=document.createElement("img"); img.loading="lazy"; img.alt=""; const base="https://i.ytimg.com/vi/"+v.id+"/", fila=["maxresdefault.jpg","oar2.jpg","hqdefault.jpg"]; // a nossa capa fica no centro da maxresdefault
    img.onerror=()=>{ if(fila.length) img.src=base+fila.shift(); else img.onerror=null; }; img.src=base+fila.shift();
    const t=document.createElement("span"); t.textContent=v.titulo||"Assistir";
    a.append(img,t); caixa.append(a);
  });
  if(caixa.children.length) document.getElementById("videos").hidden=false;
}).catch(()=>{});

const ZAP={ "Lazer":["5561993148486","Célia, lazer e empresas, (61) 99314-8486"], "Empresa":["5561983777737","Marcus, contratos para empresas, (61) 98377-7737"], "Grupo ou cruzeiro":["5561981687173","Neide, lazer e empresas, (61) 98168-7173"] };
const v=id=>document.getElementById(id).value.trim();
const data=s=>s?s.split("-").reverse().join("/"):"a combinar";
(function(){var h=new Date();var hoje=h.getFullYear()+"-"+String(h.getMonth()+1).padStart(2,"0")+"-"+String(h.getDate()).padStart(2,"0");var v=0;document.querySelectorAll("#promocoes .promo").forEach(function(p){if(p.dataset.ate&&p.dataset.ate<hoje){p.remove()}else{v++}});if(!v){document.getElementById("promocoes").hidden=true;document.querySelectorAll('a[href="#promocoes"]').forEach(function(a){a.remove()})}})();
document.querySelectorAll("[data-destino]").forEach(a=>a.addEventListener("click",()=>{document.getElementById("c-destino").value=a.dataset.destino;}));
document.getElementById("form-cotacao").addEventListener("submit",e=>{
  e.preventDefault();
  const nome=v("c-nome"),destino=v("c-destino");
  if(!nome||!destino){ (nome?document.getElementById("c-destino"):document.getElementById("c-nome")).focus(); return; }
  const tipo=v("c-tipo"),linhas=["Olá! Quero uma cotação pela Play Turismo.","Nome: "+nome];
  if(v("c-fone")) linhas.push("WhatsApp: "+v("c-fone"));
  linhas.push("Tipo: "+tipo,"Destino: "+destino,"Ida: "+data(v("c-ida"))+" | Volta: "+data(v("c-volta")),"Passageiros: "+v("c-adultos")+" adulto(s), "+v("c-criancas")+" criança(s)");
  if(v("c-obs")) linhas.push("Pedido: "+v("c-obs"));
  const texto=linhas.join("\n"),[num,quem]=ZAP[tipo];
  document.getElementById("mensagem").textContent=texto;
  document.getElementById("abrir-zap").href="https://wa.me/"+num+"?text="+encodeURIComponent(texto);
  document.getElementById("destino-zap").textContent="Vai para: "+quem+". Se o botão não abrir, copie o texto e envie para esse número.";
  document.getElementById("retorno").classList.add("visivel");
});
document.getElementById("copiar").addEventListener("click",async e=>{
  try{ await navigator.clipboard.writeText(document.getElementById("mensagem").textContent); e.target.textContent="Texto copiado"; }
  catch{ e.target.textContent="Selecione o texto e copie"; }
});

(function(){const tela=document.getElementById("tela"),filme=document.getElementById("filme");
document.querySelectorAll(".ver").forEach(b=>b.addEventListener("click",()=>{filme.src=b.dataset.video;filme.setAttribute("aria-label","Promoção "+b.dataset.nome);tela.showModal();const p=filme.play();if(p)p.catch(()=>{});}));
document.getElementById("fechar").addEventListener("click",()=>tela.close());
tela.addEventListener("click",e=>{if(e.target===tela)tela.close()});
tela.addEventListener("close",()=>{filme.pause();filme.removeAttribute("src");filme.load();});})();
