// Movimento da página. Sem a biblioteca, ou com movimento reduzido, a página fica parada e completa.
document.addEventListener("DOMContentLoaded", () => {
  const M = window.Motion;
  if (!M || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const { animate, scroll, inView, stagger } = M;
  const suave = [0.2, 0.8, 0.2, 1];
  const um = s => document.querySelector(s);
  try {
    // barra de leitura no topo e sombra do cabeçalho
    scroll(animate(".progresso", { scaleX: [0, 1] }, { ease: "linear" }));
    const topo = um(".topo");
    // encolhe depois de 100px e só volta a crescer abaixo de 40px: com um limite só, o cabeçalho tremia
    const medir = () => {
      const y = window.scrollY;
      if (y > 100) topo.classList.add("rolou");
      else if (y < 40) topo.classList.remove("rolou");
    };
    addEventListener("scroll", medir, { passive: true });
    medir();

    // título entra palavra por palavra
    const pals = [];
    [...um(".abertura h1").childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.append(" "); return; }
          const s = document.createElement("span");
          s.className = "pal"; s.textContent = t; f.append(s); pals.push(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) { n.classList.add("pal"); pals.push(n); }
    });
    animate(pals, { opacity: [0, 1], y: ["0.7em", "0em"] }, { duration: 0.7, delay: stagger(0.07, { startDelay: 0.15 }), ease: suave });
    animate(".abertura .texto p, .abertura .acoes", { opacity: [0, 1], y: [18, 0] }, { duration: 0.6, delay: stagger(0.12, { startDelay: 0.65 }), ease: suave });

    // números contam até o valor final
    document.querySelectorAll(".prova b").forEach(b => {
      const m = b.textContent.match(/^(\d+)(.*)$/);
      if (!m || +m[1] < 2) return;
      const fim = +m[1], ini = fim > 1000 ? fim - 27 : 0;
      animate(ini, fim, { duration: 1.5, delay: 0.5, ease: "easeOut", onUpdate: v => { b.textContent = Math.round(v) + m[2]; } });
    });

    // o play do fundo desce e gira conforme a página rola
    const play = um(".play-fundo");
    if (play) scroll(animate(play, { y: [0, 140], rotate: [0, 10] }, { ease: "linear" }), { target: um(".abertura"), offset: ["start start", "end start"] });

    // blocos sobem ao entrar na tela, um depois do outro
    [".sobre-titulo", ".promo", ".passo", ".dica", ".motivos > div", "#form-cotacao", ".equipe .caixa"].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        const ordem = [...el.parentElement.children].filter(x => x.matches(sel)).indexOf(el);
        inView(el, () => { animate(el, { opacity: [0, 1], y: [32, 0] }, { duration: 0.65, delay: Math.min(ordem, 3) * 0.09, ease: suave }); });
      });
    });

    // trilho dos passos se enche com a rolagem
    const tri = um(".trilho i");
    if (tri) {
      const emPe = matchMedia("(max-width:720px)").matches;
      scroll(animate(tri, emPe ? { scaleY: [0, 1] } : { scaleX: [0, 1] }, { ease: "linear" }), { target: um(".passos"), offset: ["start 85%", "end 55%"] });
    }
  } catch (erro) { console.warn("Movimento desligado:", erro); }
});
