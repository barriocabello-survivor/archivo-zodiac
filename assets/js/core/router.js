(function (global) {
  "use strict";
  const LEGACY = { "chapter/code": "cipher" };
  function currentRoute() { const hash = (global.location.hash || "#index").slice(1); return hash || "index"; }
  function go(route) { global.location.hash = route; }
  function onChange(callback) { global.addEventListener("hashchange", callback); }
  /* {name:"index"} | {name:"section", id, sub:[...]} | {name:"redirect", to}. Ej.: documents/AZ-D-001/2 → id "documents", sub ["AZ-D-001","2"]. */
  function parse(route) {
    const r = String(route === undefined ? currentRoute() : route).replace(/^#/, "") || "index";
    if (r === "index") return { name: "index" };
    const parts = r.split("/").filter(Boolean);
    if (global.ARCHIVE_CASE.sections.some(s => s.id === parts[0])) return { name: "section", id: parts[0], sub: parts.slice(1) };
    return { name: "redirect", to: LEGACY[r] || "index" };
  }
  global.ArchiveRouter = { currentRoute, go, onChange, parse };
})(window);
