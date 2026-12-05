(function (global) {
  "use strict";
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const chip = status => `<span class="chip chip-${esc(status.toLowerCase())}">${esc(status)}</span>`;
  function pagerLink(id, dir) {
    if (!id) return `<span class="pager-end" aria-hidden="true"></span>`;
    const s = global.ARCHIVE_CASE.sections.find(x => x.id === id);
    const label = dir === "prev" ? `← ${esc(s.title)}` : `${esc(s.title)} →`;
    return `<a class="pager-link pager-${dir}" href="#${esc(id)}" rel="${dir}"><small>${dir === "prev" ? "PREVIOUS" : "NEXT"} / ${esc(s.number)}</small><span>${label}</span></a>`;
  }
  function legendHTML() {
    return `<section class="legend" aria-labelledby="legend-title"><h3 id="legend-title">CÓMO SE ETIQUETA CADA DATO</h3><dl>${global.ARCHIVE_CASE.statusLabels.map(l => `<div>${chip(l.id)}<dd>${esc(l.meaning)}</dd></div>`).join("")}</dl></section>`;
  }
  function inputsHTML(section, state) {
    if (!section.inputs) return section.id === "open-the-case" ? legendHTML() : "";
    const d = state.docs || { opened: [], collected: [], spoilerAck: [] }, live = section.id === "report"
      ? `<p class="step-note">Ahora mismo: ${d.opened.length} documentos abiertos, ${d.collected.length} pruebas archivadas, ${(state.notes || []).length} notas y ${d.spoilerAck.length ? "has abierto material con la solución" : "no has abierto material con la solución"}.</p>` : "";
    return `<section class="inputs" aria-labelledby="in-h"><h3 id="in-h" class="mini-h">QUÉ RECIBIRÁ DE TU TRABAJO</h3><ul class="obs">${section.inputs.map(i => `<li>${chip(i.s)}<div><p>${i.link ? `<a class="ref" href="#${esc(i.link)}">${esc(i.t)}</a>` : esc(i.t)}</p></div></li>`).join("")}</ul>${live}</section>`;
  }
  function build(section, state) {
    const n = global.ArchiveProgression.neighbors(section.id);
    const seen = state.visited.includes(section.id);
    return `<div class="dossier-hero" style="--dossier-accent:${esc(section.accent)}">
      <p class="dossier-kicker">${esc(global.ARCHIVE_CASE.case.reference)}</p>
      <h2 id="dossier-title" class="dossier-title">${esc(section.title)}</h2>
      <p class="dossier-lead">${esc(section.description)}</p>
      <div class="dossier-meta"><span>SECTION ${esc(section.number)} / 06</span><span>FOCUS / ${esc(section.focus.toUpperCase())}</span><span>CONTENT / ${esc(section.contentStatus)}</span><span>${seen ? "CONSULTED" : "NEW"}</span></div>
    </div>
    <div class="dossier-notice"><strong>FOUNDATION 0.2.0 — STRUCTURE ONLY</strong><p>${esc(section.notice)}</p></div>
    <ul class="scope-list" aria-label="Contenido previsto de esta sección">${section.scope.map(i => `<li>${chip(i.status)}<span class="scope-text">${esc(i.text)}</span></li>`).join("")}</ul>
    ${inputsHTML(section, state)}
    <nav class="pager" aria-label="Secciones contiguas">${pagerLink(n.prev, "prev")}${pagerLink(n.next, "next")}</nav>`;
  }
  function render(section, state) { document.getElementById("section-content").innerHTML = build(section, state); }
  global.ArchiveSectionView = { render, build };
})(window);
