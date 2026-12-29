// Impede que outro site exiba o nosso dentro de uma moldura para enganar o visitante
if (window.top !== window.self) {
  document.documentElement.style.display = "none";
  try { window.top.location.replace(window.self.location.href); } catch (e) {}
}
