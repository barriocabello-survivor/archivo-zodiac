(function (global) {
  "use strict";
  const CASE = global.ARCHIVE_CASE, sections = CASE.sections;
  const P = global.ArchiveProgression, R = global.ArchiveRouter, Store = global.ArchiveStore;
  const $ = id => document.getElementById(id);
  const CUSTOM = { "open-the-case": () => global.ArchiveOpenCaseView, documents: () => global.ArchiveDocumentsView, cipher: () => global.ArchiveGuidedInvestigationView, analysis: () => global.ArchiveGuidedInvestigationView, decoding: () => global.ArchiveGuidedInvestigationView, report: () => global.ArchiveGuidedInvestigationView };
  let disposers = [], unsub = [];
  function updateSaveState() { const ok = Store.isSaved(); $("save-state").textContent = ok ? "PROGRESS SAVED LOCALLY" : (Store.get().updatedAt ? "PROGRESS SAVED LOCALLY" : "LOCAL SAVE READY"); }
  function buildSectionNav() {
    $("section-nav-list").innerHTML = `<a class="section-tab" href="#index" data-nav="index">INDEX</a>` + sections.map(s => `<a class="section-tab" href="#${s.id}" data-nav="${s.id}"><b>${s.number}</b>${s.title}</a>`).join("");
  }
  function refreshNav(active) {
    const state = Store.get();
    document.querySelectorAll("[data-nav]").forEach(a => {
      const on = a.dataset.nav === active; a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      a.classList.toggle("is-visited", state.visited.includes(a.dataset.nav));
    });
    const current = document.querySelector(".section-tab.is-active");
    if (current && current.scrollIntoView) current.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function show(view) { $("index-view").hidden = view !== "index"; $("section-view").hidden = view !== "section"; }
  function cleanup() { disposers.forEach(fn => { try { fn(); } catch (_) {} }); disposers = []; unsub.forEach(fn => fn()); unsub = []; }
  function renderIndex() {
    cleanup(); global.ArchiveNotebook.setContext(null);
    show("index"); global.ArchiveIndexView.render(sections, Store.get()); refreshNav("index"); document.title = "ARCHIVO ZODIAC — THE CODE · INDEX";
  }
  function renderSection(id, sub) {
    cleanup();
    const section = sections.find(s => s.id === id), visit = P.visit(id, Store.get());
    if (visit.changed) Store.update(s => { const v = P.visit(id, s); s.visited = v.state.visited; s.lastSection = id; });
    show("section");
    $("back-to-index").hidden = Boolean(CUSTOM[id]);
    const host = $("section-content"), custom = CUSTOM[id] && CUSTOM[id]();
    const ctx = { sub: sub || [], section, onState: fn => unsub.push(Store.subscribe(fn)), onDispose: fn => disposers.push(fn), setNotebookContext: c => global.ArchiveNotebook.setContext(c) };
    if (custom) { host.className = "section-host is-custom"; host.innerHTML = ""; custom.render(host, ctx); }
    else { host.className = "section-host"; global.ArchiveSectionView.render(section, Store.get()); global.ArchiveNotebook.setContext(null); }
    refreshNav(id); document.title = `ARCHIVO ZODIAC — ${section.title}`; global.scrollTo(0, 0);
  }
  function route() {
    const r = R.parse();
    if (r.name === "section") renderSection(r.id, r.sub); else if (r.name === "redirect") R.go(r.to); else renderIndex();
  }
  function init() {
    buildSectionNav(); global.ArchiveNotebook.init();
    global.ArchiveIntro.init(() => { $("app-shell").hidden = false; if (!Store.get().introSeen) Store.update(s => { s.introSeen = true; }); route(); });
    $("back-to-index").addEventListener("click", () => R.go("index"));
    $("reset-progress").addEventListener("click", () => {
      if (global.confirm("¿Borrar el progreso, las pruebas archivadas y las notas de ARCHIVO ZODIAC en este dispositivo?")) { Store.reset(); updateSaveState(); global.ArchiveNotebook.close(); R.go("index"); renderIndex(); }
    });
    const menu = $("mobile-menu"), nav = $("top-navigation");
    menu.addEventListener("click", () => { const open = menu.getAttribute("aria-expanded") !== "true"; menu.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open); });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); }));
    R.onChange(route); Store.subscribe(() => { updateSaveState(); refreshNav((R.parse().id) || "index"); }); updateSaveState();
    if (Store.get().introSeen) { $("intro").hidden = true; $("app-shell").hidden = false; route(); }
  }
  global.addEventListener("DOMContentLoaded", init);
  /* API pública para las mecánicas de investigación interactiva. */
  global.ArchiveAPI = { getProgress: () => JSON.parse(JSON.stringify(Store.get())), addNote: n => Store.addNote(n), objectives: () => P.objectives(Store.get()) };
})(window);
