(function (global) {
  "use strict";
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const stateLabel = status => status === "PENDING" ? "EN PREPARACIÓN" : status === "PROVISIONAL" ? "EN INVESTIGACIÓN" : "DISPONIBLE";
  function cardsHTML(sections, state) {
    return sections.map(s => {
      const seen = state.visited.includes(s.id);
      const pending = s.contentStatus === "PENDING";
      return `<article class="desk-section-card ${pending ? "is-pending" : ""}" style="--section-accent:${esc(s.accent)}">
        <div class="desk-card-top"><span>${esc(s.number)} / ${esc(s.subtitle)}</span><span class="desk-card-status">${seen ? "✓ CONSULTADO" : stateLabel(s.contentStatus)}</span></div>
        <div class="desk-card-main"><span class="desk-card-glyph" aria-hidden="true">${esc(s.glyph)}</span><div><h4>${esc(s.title)}</h4><p>${esc(s.description)}</p></div></div>
        <div class="desk-card-bottom"><span>${pending ? "CONTENIDO PENDIENTE" : "ABRIR SECCIÓN"}</span><button type="button" data-open="${esc(s.id)}" aria-label="Abrir ${esc(s.title)}">${pending ? "CONSULTAR ESTADO" : "ENTRAR"} <b aria-hidden="true">→</b></button></div>
      </article>`;
    }).join("");
  }
  function progressNote(n, total) {
    if (n === 0) return "Tu avance se guarda en este dispositivo. Puedes volver a cualquier sección cuando quieras.";
    if (n === total) return "Has visitado las seis áreas del expediente. Puedes continuar revisando y completando tu investigación.";
    return `Has visitado ${n} de ${total} áreas. Tu expediente permanece disponible para seguir investigando.`;
  }
  function render(sections, state) {
    const P = global.ArchiveProgression, total = P.total(), n = P.count(state);
    const grid = document.getElementById("section-grid");
    grid.innerHTML = cardsHTML(sections, state);
    document.getElementById("progress-label").innerHTML = `${String(n).padStart(2, "0")} <small>/ ${String(total).padStart(2, "0")} SECTIONS VISITED</small>`;
    document.getElementById("progress-fill").style.width = `${(n / total) * 100}%`;
    document.getElementById("progress-bar").setAttribute("aria-valuenow", String(n));
    document.getElementById("progress-note").textContent = progressNote(n, total);
    grid.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => global.ArchiveRouter.go(button.dataset.open)));
  }
  global.ArchiveIndexView = { render, cardsHTML, progressNote };
})(window);
