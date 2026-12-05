(function (global) {
  "use strict";
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const chip = status => `<span class="chip chip-${esc(String(status).toLowerCase())}">${esc(status)}</span>`;
  const docs = () => global.ARCHIVE_DOCS.documents;
  const doc = id => docs().find(d => d.id === id) || null;
  /* Enlace a un documento; «pág. N» en la ubicación abre esa página. */
  function refHTML(ref) {
    const d = doc(ref[0]); if (!d) return "";
    const m = /pág\.\s*(\d)/.exec(ref[1] || ""), page = d.images.length ? "/" + (m ? m[1] : 1) : "";
    return `<a class="ref" href="#documents/${esc(d.id)}${page}"><b>${esc(d.short)}</b>${ref[1] ? " · " + esc(ref[1]) : ""}</a>`;
  }
  global.ArchiveUI = { esc, chip, docs, doc, refHTML };
})(window);
