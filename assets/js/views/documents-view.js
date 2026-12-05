(function (global) {
  "use strict";
  const U = global.ArchiveUI, esc = U.esc, chip = U.chip, Store = global.ArchiveStore, R = global.ArchiveRouter, S = global.ArchiveStage;
  const KINDS = [["all", "TODO"], ["letter", "CARTAS"], ["worksheet", "HOJAS DE TRABAJO"], ["reference", "REFERENCIAS"]];
  let filter = "all";
  const imgDocs = () => U.docs().filter(d => d.images.length);
  const sealed = (d, st) => Boolean(d.spoiler) && !st.docs.spoilerAck.includes(d.id);
  const partLabel = (d, im) => im.role === "cipher-part" ? ` · PARTE ${d.cipherPart} DEL CRIPTOGRAMA` : "";

  /* ---------- comparación de transcripciones por palabras (LCS) ---------- */
  const words = lines => lines.join(" ").replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter(Boolean);
  const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, "") || w;
  function diff(linesA, linesB) {
    const A = words(linesA), B = words(linesB), n = A.length, m = B.length;
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = norm(A[i]) === norm(B[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ra = [], rb = []; let i = 0, j = 0;
    while (i < n && j < m) {
      if (norm(A[i]) === norm(B[j])) { ra.push({ w: A[i++], d: false }); rb.push({ w: B[j++], d: false }); }
      else if (L[i + 1][j] >= L[i][j + 1]) ra.push({ w: A[i++], d: true }); else rb.push({ w: B[j++], d: true });
    }
    while (i < n) ra.push({ w: A[i++], d: true }); while (j < m) rb.push({ w: B[j++], d: true });
    return { a: ra, b: rb, onlyA: ra.filter(x => x.d).length, onlyB: rb.filter(x => x.d).length };
  }
  const diffHTML = list => list.map(x => x.d ? `<mark>${esc(x.w)}</mark>` : esc(x.w)).join(" ");

  /* ---------- fragmentos reutilizables ---------- */
  function ficheHTML(d) {
    const rows = d.fiche.map(r => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.v)}${r.note ? `<small>${esc(r.note)}</small>` : ""}</td><td>${chip(r.s)}</td></tr>`).join("");
    const obs = (d.observations || []).map(o => `<li>${chip(o.s)}<div><p>${esc(o.t)}</p><small>${esc(o.n)}</small></div></li>`).join("");
    const claims = (d.claims || []).map(c => `<li>${chip(c.s)}<div><p>${esc(c.t)}</p><small>${esc(c.p)}</small></div></li>`).join("");
    return `<p class="fiche-sum">${esc(d.summary)}</p><table class="fiche-table"><tbody>${rows}</tbody></table>
      ${claims ? `<h4 class="mini-h">AFIRMACIONES RECOGIDAS</h4><ul class="obs">${claims}</ul>` : ""}
      ${obs ? `<h4 class="mini-h">OBSERVACIONES DEL ANALISTA</h4><ul class="obs">${obs}</ul>` : ""}
      ${d.refs && d.refs.length ? `<h4 class="mini-h">FUENTES RELACIONADAS</h4><p class="refs">${d.refs.map(r => U.refHTML([r, ""])).join("")}</p>` : ""}`;
  }
  function transcriptHTML(d, page) {
    const t = d.transcription; if (!t) return `<p class="empty">Este documento no tiene transcripción.</p>`;
    if (t.status === "PENDING") return `<p class="empty">${chip("PENDING")} ${esc(t.note)}</p>`;
    const lines = t.pages[page - 1];
    if (!lines) return `<p class="empty">Esta página es una parte del criptograma. Sus símbolos no se transcriben aquí: se estudian en THE CIPHER.</p>`;
    return `<p class="tx-meta">${chip(t.status)}<small>${esc(t.note)}</small></p><ol class="tx-lines" aria-label="Transcripción de la página ${page}">${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ol>`;
  }
  function notesHTML(d, page) {
    const mine = Store.get().notes.filter(n => n.docId === d.id);
    return `<form class="note-form" id="note-form"><label for="nf-kind" class="sr-only">Tipo</label>
      <select id="nf-kind"><option value="note">NOTA</option><option value="hypothesis">HIPÓTESIS</option></select>
      <label for="nf-text" class="sr-only">Texto</label><textarea id="nf-text" rows="3" maxlength="${global.ArchiveStorage.MAX_TEXT}" placeholder="Anota lo que observas. Una hipótesis queda marcada como tuya, nunca como hecho."></textarea>
      ${d.images.length ? `<label class="tb-check"><input type="checkbox" id="nf-page" checked> Vincular a la pág. ${page}</label>` : ""}
      <button type="submit" class="button button-primary">GUARDAR</button></form>
      <ul class="note-list">${mine.length ? mine.map(n => `<li>${n.kind === "hypothesis" ? '<span class="chip chip-hyp">HIPÓTESIS</span>' : '<span class="chip chip-note">NOTA</span>'}${n.page ? ` <a class="ref" href="#documents/${esc(d.id)}/${n.page}">pág. ${n.page}</a>` : ""}<p>${esc(n.text)}</p></li>`).join("") : '<li class="empty">Aún no hay notas sobre este documento.</li>'}</ul>
      <p class="step-note"><button type="button" class="btn-link" data-open-notebook>Abrir el cuaderno completo</button></p>`;
  }

  /* ---------- archivo ---------- */
  function archive(el) {
    function card(d, st) {
      const closed = sealed(d, st), inFile = st.docs.collected.includes(d.id), seen = st.docs.opened.includes(d.id);
      const thumb = d.images[0] ? `<img src="${esc(d.images[0].thumb)}" alt="" loading="lazy">` : `<span class="doc-glyph" aria-hidden="true">${d.kind === "reference" ? "¶" : "▤"}</span>`;
      const href = `#documents/${esc(d.id)}${d.images.length ? "/1" : ""}`;
      return `<article class="doc-card ${closed ? "is-sealed" : ""}"><a class="doc-thumb" href="${href}" tabindex="-1" aria-hidden="true">${thumb}${closed ? '<span class="seal">MATERIAL CON SOLUCIÓN</span>' : ""}</a>
        <div class="doc-body"><p class="doc-code">${esc(d.id)} · ${esc(d.kindLabel)}</p><h3>${esc(d.title)}</h3>
        <p class="doc-meta">${esc(d.dateLabel)}${d.recipient ? " · " + esc(d.recipient) : ""}</p><p class="doc-sum">${esc(d.summary)}</p>
        <p class="doc-flags">${chip(d.status)}${seen ? '<span class="flag">ABIERTO</span>' : ""}${inFile ? '<span class="flag flag-on">EN TU EXPEDIENTE</span>' : ""}</p>
        <div class="doc-actions"><a class="button" href="${href}">ABRIR</a><button type="button" class="btn-ghost" data-collect="${esc(d.id)}" aria-pressed="${inFile}">${inFile ? "QUITAR DEL EXPEDIENTE" : "ARCHIVAR"}</button></div></div></article>`;
    }
    function draw() {
      const st = Store.get(), list = U.docs().filter(d => filter === "all" || d.kind === filter), imgs = imgDocs();
      el.innerHTML = `<header class="lab-head"><p class="eyebrow"><span class="eyebrow-line"></span> ARCHIVE / AZ—001</p><h2 class="lab-title">THE <span>DOCUMENTS</span></h2>
        <p class="lab-lead">Cuatro documentos y dos fuentes de referencia. Cada reproducción va con su ficha de procedencia: lo que está comprobado, lo que no y lo que falta.</p></header>
        <div class="arch-bar"><div class="arch-filters" role="group" aria-label="Filtrar documentos">${KINDS.map(k => `<button type="button" class="chip-btn ${filter === k[0] ? "is-active" : ""}" data-filter="${k[0]}" aria-pressed="${filter === k[0]}">${k[1]}</button>`).join("")}</div>
        <p class="arch-count">${st.docs.opened.length} / ${U.docs().length} ABIERTOS · ${st.docs.collected.length} EN TU EXPEDIENTE</p></div>
        <div class="doc-grid">${list.map(d => card(d, st)).join("")}</div>
        <section class="arch-tools" aria-labelledby="cmp-h"><h3 id="cmp-h" class="mini-h">COMPARAR DOS DOCUMENTOS</h3>
          <div class="cmp-form"><label>A <select id="cmp-a">${imgs.map(d => `<option value="${d.id}">${esc(d.short)}</option>`).join("")}</select></label>
          <label>B <select id="cmp-b">${imgs.map((d, i) => `<option value="${d.id}" ${i === 1 ? "selected" : ""}>${esc(d.short)}</option>`).join("")}</select></label>
          <button type="button" class="button" id="cmp-go">COMPARAR</button></div></section>
        <section class="arch-leads" aria-labelledby="ld-h"><h3 id="ld-h" class="mini-h">FUENTES POR OBTENER</h3><ul class="obs">${global.ARCHIVE_DOCS.leads.map(l => `<li>${chip(l.s)}<div><p>${esc(l.t)}</p><small>${esc(l.why)}</small></div></li>`).join("")}</ul>
        <h3 class="mini-h">FUENTES CONSULTADAS PARA ESTE ARCHIVO</h3><ul class="obs">${global.ARCHIVE_DOCS.sources.map(s => `<li><span class="chip chip-note">${esc(s.id)}</span><div><p><a class="ref" href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a></p><small>${esc(s.n)}</small></div></li>`).join("")}</ul></section>`;
      el.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => { filter = b.dataset.filter; draw(); }));
      el.querySelectorAll("[data-collect]").forEach(b => b.addEventListener("click", () => { const id = b.dataset.collect; Store.update(s => { const i = s.docs.collected.indexOf(id); if (i >= 0) s.docs.collected.splice(i, 1); else s.docs.collected.push(id); }); draw(); }));
      el.querySelector("#cmp-go").addEventListener("click", () => { const a = el.querySelector("#cmp-a").value, b = el.querySelector("#cmp-b").value; R.go(`documents/compare/${a}/${b}`); });
    }
    draw();
  }

  /* ---------- aviso de material con solución ---------- */
  function gateHTML(d) {
    return `<div class="gate" role="alertdialog" aria-labelledby="gate-t"><p class="eyebrow">AVISO / ${esc(d.id)}</p><h3 id="gate-t">Material con la solución del Z408</h3>
      <p>«${esc(d.title)}» muestra la solución histórica del criptograma. Si lo abres ahora, ya no podrás descifrarlo sin haberla visto, y tu informe final registrará que la abriste.</p>
      <p>Nada te lo impide. Puedes volver cuando hayas hecho tu propio intento.</p>
      <div class="gate-actions"><a class="button" href="#documents">VOLVER AL ARCHIVO</a><button type="button" class="btn-ghost" data-ack="${esc(d.id)}">ABRIR DE TODAS FORMAS</button></div></div>`;
  }

  /* ---------- visor ---------- */
  function viewer(el, ctx, d, page) {
    const st0 = Store.get();
    if (sealed(d, st0)) { el.innerHTML = `<a class="back-link-inline" href="#documents">← ARCHIVO</a>${gateHTML(d)}`; el.querySelector("[data-ack]").addEventListener("click", () => { Store.update(s => { if (!s.docs.spoilerAck.includes(d.id)) s.docs.spoilerAck.push(d.id); }); viewer(el, ctx, d, page); }); return; }
    Store.update(s => { if (!s.docs.opened.includes(d.id)) s.docs.opened.push(d.id); if (d.images.length) { const p = s.docs.pages[d.id] || (s.docs.pages[d.id] = []); if (!p.includes(page)) p.push(page); } });
    ctx.setNotebookContext({ docId: d.id, page: d.images.length ? page : null });
    const im = d.images[page - 1], hasText = d.transcription && d.transcription.pages && d.transcription.pages[page - 1];
    let tab = !d.images.length ? "fiche" : hasText ? "transcript" : "fiche";
    const other = imgDocs().find(x => x.id !== d.id), inFile = () => Store.get().docs.collected.includes(d.id);
    el.innerHTML = `<a class="back-link-inline" href="#documents">← ARCHIVO</a>
      <header class="doc-head"><p class="doc-code">${esc(d.id)} · ${esc(d.kindLabel)}</p><h2 class="doc-title">${esc(d.title)}</h2>
      <p class="doc-flags">${chip(d.status)}<span class="flag">${esc(d.dateLabel)}</span>${d.recipient ? `<span class="flag">${esc(d.recipient)}</span>` : ""}</p>
      <div class="doc-actions"><button type="button" class="button" id="collect" aria-pressed="${inFile()}"></button>${other && d.images.length ? `<a class="btn-ghost" href="#documents/compare/${esc(d.id)}/${esc(other.id)}">COMPARAR CON OTRO</a>` : ""}</div></header>
      <div class="viewer ${d.images.length ? "" : "is-ref"}">
        ${d.images.length ? `<section class="stage-col" aria-label="Visor del documento"><nav class="page-tabs" aria-label="Páginas">${d.images.map((x, i) => `<a class="page-tab ${i + 1 === page ? "is-active" : ""}" href="#documents/${esc(d.id)}/${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ""}>${esc(x.label)}</a>`).join("")}</nav>
          ${S.toolbarHTML("v")}<div id="stage-host"></div><p class="stage-help">Rueda o pellizco para ampliar · arrastra para mover · doble clic alterna 250 %</p></section>` : ""}
        <section class="side-col" aria-label="Información del documento"><div class="side-tabs" role="tablist">${[["transcript", "TRANSCRIPCIÓN"], ["fiche", "FICHA"], ["notes", "NOTAS"]].filter(t => d.images.length || t[0] !== "transcript").map(t => `<button type="button" role="tab" class="side-tab" data-tab="${t[0]}">${t[1]}</button>`).join("")}</div><div id="side-body" role="tabpanel"></div></section></div>`;
    let stage = null;
    if (im) { stage = S.create(el.querySelector("#stage-host"), im, esc(`${d.title}, ${im.label}${partLabel(d, im)}`), () => Store.mark("zoomed", d.id)); S.wire(el.querySelector("#tb-v"), stage); ctx.onDispose(() => stage.destroy()); }
    const collect = el.querySelector("#collect");
    const paintCollect = () => { collect.textContent = inFile() ? "QUITAR DEL EXPEDIENTE" : "ARCHIVAR EN EL EXPEDIENTE"; collect.setAttribute("aria-pressed", String(inFile())); };
    collect.addEventListener("click", () => { Store.update(s => { const i = s.docs.collected.indexOf(d.id); if (i >= 0) s.docs.collected.splice(i, 1); else s.docs.collected.push(d.id); }); paintCollect(); }); paintCollect();
    function showTab() {
      el.querySelectorAll(".side-tab").forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", String(on)); });
      const body = el.querySelector("#side-body");
      if (tab === "fiche") { body.innerHTML = ficheHTML(d); Store.mark("fiche", d.id); }
      else if (tab === "transcript") { body.innerHTML = transcriptHTML(d, page); if (d.transcription && d.transcription.status !== "PENDING") Store.mark("transcript", d.id); }
      else {
        body.innerHTML = notesHTML(d, page);
        body.querySelector("#note-form").addEventListener("submit", e => {
          e.preventDefault(); const text = body.querySelector("#nf-text").value.trim(); if (!text) return;
          const link = body.querySelector("#nf-page"); Store.addNote({ kind: body.querySelector("#nf-kind").value, text, docId: d.id, page: link && link.checked ? page : null }); showTab();
        });
        body.querySelector("[data-open-notebook]").addEventListener("click", () => global.ArchiveNotebook.open());
      }
    }
    el.querySelectorAll(".side-tab").forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; showTab(); })); showTab();
  }

  /* ---------- comparador ---------- */
  function compare(el, ctx, ids) {
    const imgs = imgDocs();
    let A = U.doc(ids[0]), B = U.doc(ids[1]); if (!A || !A.images.length) A = imgs[0]; if (!B || !B.images.length) B = imgs[1];
    let pa = 1, pb = 1, sync = true; const stages = [];
    ctx.setNotebookContext(null);
    function pane(key, d, p) {
      const st = Store.get(), im = d.images[p - 1];
      const head = `<h3 class="cmp-h">${esc(d.short)} <small>${esc(d.id)}</small></h3><nav class="page-tabs" aria-label="Páginas de ${esc(d.short)}">${d.images.map((x, i) => `<button type="button" class="page-tab ${i + 1 === p ? "is-active" : ""}" data-page="${key}:${i + 1}">${esc(x.label)}</button>`).join("")}</nav>`;
      if (sealed(d, st)) return `<div class="cmp-pane">${head}<div class="gate gate-small"><p>Material con la solución del Z408.</p><button type="button" class="btn-ghost" data-ack="${esc(d.id)}">ABRIR DE TODAS FORMAS</button></div></div>`;
      return `<div class="cmp-pane">${head}${S.toolbarHTML(key)}<div id="host-${key}"></div><p class="stage-help">${esc(im.label)}${esc(partLabel(d, im))}</p></div>`;
    }
    function draw() {
      stages.splice(0).forEach(s => s.destroy());
      const st = Store.get(), ta = A.transcription && A.transcription.pages && A.transcription.pages[pa - 1], tb = B.transcription && B.transcription.pages && B.transcription.pages[pb - 1];
      const bothText = ta && tb && !sealed(A, st) && !sealed(B, st);
      let dres = bothText ? diff(ta, tb) : null;
      el.innerHTML = `<a class="back-link-inline" href="#documents">← ARCHIVO</a><header class="lab-head"><p class="eyebrow"><span class="eyebrow-line"></span> COMPARADOR / AZ—001</p><h2 class="lab-title">COMPARAR <span>DOCUMENTOS</span></h2></header>
        <div class="cmp-form"><label>A <select id="cmp-a">${imgs.map(d => `<option value="${d.id}" ${d.id === A.id ? "selected" : ""}>${esc(d.short)}</option>`).join("")}</select></label>
        <label>B <select id="cmp-b">${imgs.map(d => `<option value="${d.id}" ${d.id === B.id ? "selected" : ""}>${esc(d.short)}</option>`).join("")}</select></label>
        <label class="tb-check"><input type="checkbox" id="cmp-sync" ${sync ? "checked" : ""}> Sincronizar páginas</label></div>
        <div class="cmp-grid">${pane("a", A, pa)}${pane("b", B, pb)}</div>
        <section class="cmp-diff" aria-labelledby="df-h"><h3 id="df-h" class="mini-h">DIFERENCIAS EN EL TEXTO</h3>
        ${dres ? `<p class="step-note">Palabras que solo aparecen en cada lado: A ${dres.onlyA}, B ${dres.onlyB}. Se comparan transcripciones PROVISIONALES: una diferencia puede ser de lectura y no del documento.</p><div class="diff-cols"><p>${diffHTML(dres.a)}</p><p>${diffHTML(dres.b)}</p></div>`
          : `<p class="empty">${A.id === B.id ? "Elige dos documentos distintos." : "Las páginas elegidas no tienen texto transcrito en los dos lados. Compáralas a simple vista."}</p>`}</section>`;
      ["a", "b"].forEach(key => { const d = key === "a" ? A : B, p = key === "a" ? pa : pb, host = el.querySelector("#host-" + key); if (!host) return; const s = S.create(host, d.images[p - 1], esc(`${d.title}, ${d.images[p - 1].label}`), () => Store.mark("zoomed", d.id)); S.wire(el.querySelector("#tb-" + key), s); stages.push(s); });
      el.querySelector("#cmp-a").addEventListener("change", e => R.go(`documents/compare/${e.target.value}/${B.id}`));
      el.querySelector("#cmp-b").addEventListener("change", e => R.go(`documents/compare/${A.id}/${e.target.value}`));
      el.querySelector("#cmp-sync").addEventListener("change", e => { sync = e.target.checked; });
      el.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => { const [k, n] = b.dataset.page.split(":"); const v = Number(n); if (k === "a") { pa = v; if (sync && v <= B.images.length) pb = v; } else { pb = v; if (sync && v <= A.images.length) pa = v; } draw(); }));
      el.querySelectorAll("[data-ack]").forEach(b => b.addEventListener("click", () => { const id = b.dataset.ack; Store.update(s => { if (!s.docs.spoilerAck.includes(id)) s.docs.spoilerAck.push(id); }); draw(); }));
    }
    ctx.onDispose(() => stages.splice(0).forEach(s => s.destroy()));
    if (A.id !== B.id && !Store.get().docs.compared) Store.update(s => { s.docs.compared = true; [A.id, B.id].forEach(id => { if (!s.docs.opened.includes(id) && !(U.doc(id).spoiler)) s.docs.opened.push(id); }); });
    draw();
  }

  function render(el, ctx) {
    const sub = ctx.sub; ctx.setNotebookContext(null);
    if (!sub.length) return archive(el);
    if (sub[0] === "compare") return compare(el, ctx, sub.slice(1));
    const d = U.doc(sub[0]); if (!d) { R.go("documents"); return; }
    return viewer(el, ctx, d, Math.max(1, Math.min(d.images.length || 1, parseInt(sub[1], 10) || 1)));
  }
  global.ArchiveDocumentsView = { render, diff, words, ficheHTML, transcriptHTML };
})(window);
