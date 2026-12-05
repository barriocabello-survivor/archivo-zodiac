(function (global) {
  "use strict";
  /* Cuaderno del caso: notas e hipótesis del jugador, accesible desde cualquier sección. Lo usarán THE ANALYSIS y THE DECODING. */
  const U = global.ArchiveUI, esc = U.esc, Store = global.ArchiveStore;
  let ctx = null, drawer, toggle, lastFocus = null;
  function setContext(c) { ctx = c; if (drawer && !drawer.hidden) draw(); }
  function label(n) { const d = n.docId && U.doc(n.docId); return d ? `${d.short}${n.page ? " · pág. " + n.page : ""}` : ""; }
  function draw() {
    const st = Store.get(), cur = ctx && U.doc(ctx.docId);
    drawer.innerHTML = `<div class="nb-head"><h2 id="nb-title">CUADERNO DEL CASO</h2><button type="button" class="btn-ghost" id="nb-close" aria-label="Cerrar el cuaderno">CERRAR</button></div>
      <p class="step-note">Tus notas son tuyas. Una HIPÓTESIS nunca se presenta como hecho.</p>
      <form class="note-form" id="nb-form"><label class="sr-only" for="nb-kind">Tipo</label><select id="nb-kind"><option value="note">NOTA</option><option value="hypothesis">HIPÓTESIS</option></select>
      <label class="sr-only" for="nb-text">Texto</label><textarea id="nb-text" rows="3" maxlength="${global.ArchiveStorage.MAX_TEXT}" placeholder="Escribe una nota o una hipótesis"></textarea>
      ${cur ? `<label class="tb-check"><input type="checkbox" id="nb-attach" checked> Vincular a ${esc(cur.short)}${ctx.page ? " · pág. " + ctx.page : ""}</label>` : ""}
      <button type="submit" class="button button-primary">GUARDAR</button></form>
      <ul class="note-list">${st.notes.length ? st.notes.map(n => `<li>${n.kind === "hypothesis" ? '<span class="chip chip-hyp">HIPÓTESIS</span>' : '<span class="chip chip-note">NOTA</span>'}${n.docId ? ` <a class="ref" href="#documents/${esc(n.docId)}${n.page ? "/" + n.page : ""}" data-nb-link>${esc(label(n))}</a>` : ""}<p>${esc(n.text)}</p><button type="button" class="btn-link" data-del="${esc(n.id)}">Borrar</button></li>`).join("") : '<li class="empty">Todavía no hay notas.</li>'}</ul>`;
    drawer.querySelector("#nb-close").addEventListener("click", close);
    drawer.querySelector("#nb-form").addEventListener("submit", e => {
      e.preventDefault(); const text = drawer.querySelector("#nb-text").value.trim(); if (!text) return;
      const at = drawer.querySelector("#nb-attach"), link = at && at.checked ? ctx : null;
      Store.addNote({ kind: drawer.querySelector("#nb-kind").value, text, docId: link ? link.docId : null, page: link ? link.page : null }); draw(); drawer.querySelector("#nb-text").focus();
    });
    drawer.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { Store.deleteNote(b.dataset.del); draw(); }));
    drawer.querySelectorAll("[data-nb-link]").forEach(a => a.addEventListener("click", close));
  }
  function badge() { const n = Store.get().notes.length; toggle.innerHTML = `CUADERNO <b>${n}</b>`; }
  function open() { lastFocus = document.activeElement; drawer.hidden = false; toggle.setAttribute("aria-expanded", "true"); draw(); const t = drawer.querySelector("#nb-text"); if (t) t.focus(); }
  function close() { drawer.hidden = true; toggle.setAttribute("aria-expanded", "false"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function init() {
    drawer = document.getElementById("notebook"); toggle = document.getElementById("notebook-toggle");
    toggle.addEventListener("click", () => drawer.hidden ? open() : close());
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) close(); });
    Store.subscribe(() => { badge(); });
    badge();
  }
  global.ArchiveNotebook = { init, open, close, setContext };
})(window);
