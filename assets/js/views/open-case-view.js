(function (global) {
  "use strict";
  const U = global.ArchiveUI, esc = U.esc, chip = U.chip, Store = global.ArchiveStore;
  const PIPE = [
    ["THE DOCUMENTS", "Reúnes pruebas, notas e hipótesis.", "OPEN"],
    ["THE CIPHER", "Eliges los símbolos que vas a estudiar.", "PENDING"],
    ["THE ANALYSIS", "Buscas repeticiones y frecuencias.", "PENDING"],
    ["THE DECODING", "Pruebas correspondencias símbolo-letra.", "PENDING"],
    ["FINAL REPORT", "Se documenta tu trabajo y sus límites.", "PENDING"]];
  function claimsHTML(claims) {
    return `<ul class="claim-list">${claims.map(c => `<li>${chip(c.s)}<div><p>${esc(c.t)}</p><p class="refs">${c.refs.map(U.refHTML).join("")}</p></div></li>`).join("")}</ul>`;
  }
  function timelineHTML(tl) {
    return `<ol class="timeline" aria-label="Cronología">${tl.map(e => `<li><span class="tl-date">${esc(e.d)}</span><div><p>${esc(e.t)}</p><p class="refs">${chip(e.s)}${e.refs.map(U.refHTML).join("")}</p><p class="tl-pending">PENDING: ${esc(e.pending)}</p></div></li>`).join("")}</ol>`;
  }
  function stepHTML(step, B, state) {
    if (step.id === "assignment") return step.paras.map(p => `<p class="lead-p">${esc(p)}</p>`).join("");
    if (step.id === "context") return `<p class="step-note">${esc(step.note)}</p>${claimsHTML(B.claims)}<h4 class="mini-h">CRONOLOGÍA</h4>${timelineHTML(B.timeline)}`;
    if (step.id === "rules") return `<ol class="rules">${B.rules.map(r => `<li><h4>${esc(r.h)}</h4><p>${esc(r.b)}</p></li>`).join("")}</ol><h4 class="mini-h">ETIQUETAS</h4><dl class="legend-inline">${global.ARCHIVE_CASE.statusLabels.map(l => `<div>${chip(l.id)}<dd>${esc(l.meaning)}</dd></div>`).join("")}</dl>`;
    const d = state.docs;
    return `<p class="lead-p">Abre THE DOCUMENTS. Hay tres cartas del 31 de julio de 1969, cada una con una parte del Z408. Ábrelas, amplía las páginas, lee las fichas y guarda en tu expediente lo que te parezca relevante.</p>
      <p class="lead-p">Tu expediente ahora: <b>${d.collected.length}</b> pruebas archivadas, <b>${d.opened.length}</b> documentos abiertos y <b>${state.notes.length}</b> notas.</p>
      <h4 class="mini-h">CÓMO FLUYE TU TRABAJO</h4>
      <ol class="pipeline">${PIPE.map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span>${chip(p[2] === "OPEN" ? "PROVISIONAL" : "PENDING")}</li>`).join("")}</ol>
      <p class="step-note">Las secciones marcadas como PENDING todavía no tienen su mecánica jugable. Lo que archives y anotes ahora se conserva para ellas.</p>`;
  }
  function objectivesHTML(state) {
    const list = global.ArchiveProgression.objectives(state), n = list.filter(o => o.done).length;
    return `<h3 class="obj-title">OBJETIVOS <span>${n} / ${list.length}</span></h3><ul class="obj-list">${list.map(o => `<li class="${o.done ? "is-done" : ""}"><span class="obj-box" aria-hidden="true">${o.done ? "✓" : ""}</span>${o.go ? `<a href="#${esc(o.go)}">${esc(o.t)}</a>` : `<span>${esc(o.t)}</span>`}<span class="sr-only">${o.done ? " (hecho)" : " (pendiente)"}</span></li>`).join("")}</ul>`;
  }
  function render(el, ctx) {
    const B = global.ARCHIVE_CASE.briefing, steps = B.steps;
    function draw() {
      const st = Store.get(), cur = st.briefing.step, step = steps[cur], last = cur === steps.length - 1;
      el.innerHTML = `<header class="lab-head"><p class="eyebrow"><span class="eyebrow-line"></span> CASE AZ—001 / BRIEFING</p><h2 class="lab-title">OPEN THE <span>CASE</span></h2></header>
      <div class="open-grid">
        <article class="open-main" aria-labelledby="step-title">
          <nav class="step-tabs" aria-label="Pasos del briefing">${steps.map((s, i) => `<button type="button" class="step-tab ${i === cur ? "is-active" : ""}" data-step="${i}" ${i === cur ? 'aria-current="step"' : ""}><b>${i + 1}</b> ${esc(s.label)}</button>`).join("")}</nav>
          <h3 id="step-title" class="step-title">${esc(step.title)}</h3>
          <div class="step-body">${stepHTML(step, B, st)}</div>
          <div class="step-actions">
            <button type="button" class="btn-ghost" data-go="${cur - 1}" ${cur === 0 ? "disabled" : ""}>← ANTERIOR</button>
            ${last ? `<a class="button button-primary" href="#documents" data-finish>${st.briefing.done ? "IR A THE DOCUMENTS" : "FINALIZAR BRIEFING E IR A THE DOCUMENTS"}</a>` : `<button type="button" class="button button-primary" data-go="${cur + 1}">SIGUIENTE</button>`}
          </div>
        </article>
        <aside class="objectives" aria-label="Objetivos de la investigación" id="objectives">${objectivesHTML(st)}</aside>
      </div>`;
      el.querySelectorAll("[data-step],[data-go]").forEach(b => b.addEventListener("click", () => {
        const i = Number(b.dataset.step !== undefined ? b.dataset.step : b.dataset.go); if (i < 0 || i >= steps.length) return;
        Store.update(s => { s.briefing.step = i; }); draw(); el.querySelector("#step-title").scrollIntoView({ block: "nearest" });
      }));
      const fin = el.querySelector("[data-finish]"); if (fin) fin.addEventListener("click", () => { if (!Store.get().briefing.done) Store.update(s => { s.briefing.done = true; }); });
    }
    draw();
    ctx.onState(() => { const o = el.querySelector("#objectives"); if (o) o.innerHTML = objectivesHTML(Store.get()); });
  }
  global.ArchiveOpenCaseView = { render, stepHTML, objectivesHTML };
})(window);
