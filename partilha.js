// Botões de compartilhar das promoções (WhatsApp e vídeo no celular) e aviso de promoção encerrada
(function () {
  const NOMES = { "aracaju": "Aracaju", "porto-de-galinhas": "Porto de Galinhas", "costa-do-sauipe": "Costa do Sauípe", "natal": "Natal" };
  const tela = document.getElementById("tela"), noDialogo = document.getElementById("partilha-tela");
  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; };

  // O envio do arquivo de vídeo só existe em celular e tablet; no computador fica só o WhatsApp
  let mandaVideo = false;
  try {
    mandaVideo = matchMedia("(pointer:coarse)").matches && !!navigator.canShare &&
      navigator.canShare({ files: [new File([new Uint8Array(1)], "video.mp4", { type: "video/mp4" })] });
  } catch (e) {}

  const arquivos = {};
  const baixa = video => arquivos[video] || (arquivos[video] = fetch(video)
    .then(r => { if (!r.ok) throw new Error("vídeo indisponível"); return r.blob(); })
    .then(b => new File([b], video.replace("promo-", "play-turismo-"), { type: "video/mp4" }))
    .catch(e => { delete arquivos[video]; throw e; }));

  function botoes(card) {
    const slug = card.id.replace("promo-", ""), nome = card.querySelector("h3").textContent;
    const quando = card.querySelector(".quando").textContent, parcela = card.querySelector(".preco b").textContent;
    const video = card.querySelector(".ver").dataset.video;
    const texto = "Olha essa viagem para " + nome + ", de " + quando + ": voo saindo de Brasília, resort, traslado e tudo incluído, a partir de 12x de R$ " + parcela +
      " por pessoa em quarto duplo.\n\nVeja o vídeo e os detalhes: https://playturismo.com/oferta-" + slug +
      "\n\nTarifa sujeita a alteração e pacote sujeito a disponibilidade. Só a emissão garante a tarifa.";
    const linha = el("div", "partilha");
    const zap = el("a", "botao pequeno vazado", "Enviar no WhatsApp");
    zap.href = "https://wa.me/?text=" + encodeURIComponent(texto); zap.target = "_blank"; zap.rel = "noopener";
    zap.setAttribute("aria-label", "Enviar a promoção de " + nome + " no WhatsApp");
    linha.append(zap);
    if (mandaVideo) {
      const rotulo = "Vídeo no Instagram e outros", b = el("button", "botao pequeno vazado", rotulo);
      b.type = "button";
      b.addEventListener("click", async () => {
        if (b.disabled) return;
        b.disabled = true; b.textContent = "Preparando o vídeo…";
        let fim = rotulo;
        try { await navigator.share({ files: [await baixa(video)] }); }
        catch (e) {
          // alguns celulares pedem um segundo toque depois que o vídeo termina de baixar
          if (e.name === "NotAllowedError") fim = "Vídeo pronto, toque de novo";
          else if (e.name !== "AbortError") fim = "Não deu certo, tente de novo";
        }
        b.disabled = false; b.textContent = fim;
      });
      linha.append(b);
    }
    return linha;
  }

  document.querySelectorAll("#promocoes .promo").forEach(card => {
    card.querySelector(".miolo > .botao").after(el("p", "partilha-titulo", "Mande para quem vai com você"), botoes(card));
    card.querySelector(".ver").addEventListener("click", () => noDialogo.replaceChildren(botoes(card)));
  });

  // Chegada por um link compartilhado: ?promo=natal
  const slug = new URLSearchParams(location.search).get("promo");
  if (!slug || !Object.hasOwn(NOMES, slug)) return;
  const card = document.getElementById("promo-" + slug), nome = NOMES[slug];
  let alvo = card;
  if (card) card.classList.add("escolhida");
  else {
    alvo = el("section", "encerrada"); alvo.id = "encerrada";
    const f = el("div", "faixa"), b = el("a", "botao", "Pedir orçamento para " + nome);
    b.href = "#cotacao"; b.addEventListener("click", () => { document.getElementById("c-destino").value = nome; });
    f.append(el("h2", "", "Promoção encerrada"), el("p", "", "A promoção de " + nome + " que você recebeu já terminou. Peça um orçamento e a nossa equipe procura uma opção para você."), b);
    alvo.append(f); document.getElementById("promocoes").before(alvo);
  }
  const mostra = () => alvo.scrollIntoView({ behavior: "instant", block: "start" });
  mostra(); addEventListener("load", () => setTimeout(mostra, 60), { once: true });
})();
