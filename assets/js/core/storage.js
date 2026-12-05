(function (global) {
  "use strict";
  const KEY = "archivo-zodiac:case-az-001:v5";
  const KEY_V4 = "archivo-zodiac:case-az-001:v4";
  const KEY_V3 = "archivo-zodiac:case-az-001:v3";
  const KEY_V2 = "archivo-zodiac:case-az-001:v2";
  const LEGACY_KEY = "archivo-zodiac:progress:v1";
  const MAX_NOTES = 200, MAX_TEXT = 1000;
  const DEFAULT_STATE = Object.freeze({
    version: 5, caseId: "AZ-001", introSeen: false, visited: [], lastSection: null,
    briefing: { step: 0, done: false },
    docs: { opened: [], pages: {}, zoomed: [], fiche: [], collected: [], transcript: [], compared: false, spoilerAck: [] },
    investigation: { fragments: [], cipherType: null, analysis: null, scope: null, workbench: { samples: [], comparisons: [], revealed: [] } },
    notes: [], updatedAt: null
  });
  const clone = v => JSON.parse(JSON.stringify(v));
  const sectionIds = () => global.ARCHIVE_CASE.sections.map(s => s.id);
  const docList = () => global.ARCHIVE_DOCS.documents;
  const docIds = () => docList().map(d => d.id);
  const ordered = (list, ids) => { const set = new Set(Array.isArray(list) ? list : []); return ids.filter(id => set.has(id)); };
  function normalizeNote(n) {
    if (!n || typeof n !== "object" || typeof n.text !== "string") return null;
    const text = n.text.trim().slice(0, MAX_TEXT); if (!text) return null;
    const doc = docList().find(d => d.id === n.docId);
    const page = doc && Number.isInteger(n.page) && n.page >= 1 && n.page <= Math.max(1, doc.images.length) ? n.page : null;
    return { id: typeof n.id === "string" && n.id ? n.id.slice(0, 40) : "n" + Date.now(), kind: n.kind === "hypothesis" ? "hypothesis" : "note", text, docId: doc ? doc.id : null, page: doc ? page : null, at: typeof n.at === "string" ? n.at : null };
  }
  function normalize(raw) {
    if (!raw || typeof raw !== "object" || ![2,3,4,5].includes(raw.version)) return clone(DEFAULT_STATE);
    const s = clone(DEFAULT_STATE), ids = sectionIds(), dids = docIds();
    s.introSeen = Boolean(raw.introSeen);
    s.visited = ordered(raw.visited, ids);
    s.lastSection = ids.includes(raw.lastSection) ? raw.lastSection : null;
    s.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
    if (raw.version >= 3) {
      const b = raw.briefing || {}, d = raw.docs || {};
      s.briefing = { step: Number.isInteger(b.step) ? Math.min(3, Math.max(0, b.step)) : 0, done: Boolean(b.done) };
      s.docs.opened = ordered(d.opened, dids); s.docs.zoomed = ordered(d.zoomed, dids); s.docs.fiche = ordered(d.fiche, dids);
      s.docs.collected = ordered(d.collected, dids); s.docs.transcript = ordered(d.transcript, dids);
      s.docs.spoilerAck = ordered(d.spoilerAck, docList().filter(x => x.spoiler).map(x => x.id));
      s.docs.compared = Boolean(d.compared);
      const pages = d.pages && typeof d.pages === "object" ? d.pages : {};
      for (const doc of docList()) { const seen = Array.isArray(pages[doc.id]) ? pages[doc.id] : []; const ok = [...new Set(seen.filter(n => Number.isInteger(n) && n >= 1 && n <= doc.images.length))].sort((a, b) => a - b); if (ok.length) s.docs.pages[doc.id] = ok; }
      s.notes = (Array.isArray(raw.notes) ? raw.notes : []).map(normalizeNote).filter(Boolean).slice(0, MAX_NOTES);
    }
    const inv = raw.investigation && typeof raw.investigation === "object" ? raw.investigation : {};
    const wb = inv.workbench && typeof inv.workbench === "object" ? inv.workbench : {};
    const validSamples = (Array.isArray(wb.samples) ? wb.samples : []).slice(0, 40).filter(x => x && ["AZ-D-001","AZ-D-002","AZ-D-003"].includes(x.docId) && Number.isFinite(x.x) && Number.isFinite(x.y) && x.x >= 0 && x.x <= 1 && x.y >= 0 && x.y <= 1).map((x,i) => ({ id: typeof x.id === "string" ? x.id.slice(0,40) : "sample-"+i, docId:x.docId, x:x.x, y:x.y, group:["A","B","C"].includes(x.group)?x.group:null }));
    const sampleIds = new Set(validSamples.map(x=>x.id));
    const comparisons = (Array.isArray(wb.comparisons) ? wb.comparisons : []).slice(0,100).filter(x => x && sampleIds.has(x.a) && sampleIds.has(x.b) && x.a !== x.b && ["same","different","unsure"].includes(x.judgement)).map(x=>({a:x.a,b:x.b,judgement:x.judgement}));
    s.investigation = {
      fragments: ordered(inv.fragments, ["AZ-D-001", "AZ-D-002", "AZ-D-003"]),
      cipherType: ["mono", "homo", "trans"].includes(inv.cipherType) ? inv.cipherType : null,
      analysis: ["one", "many", "unknown"].includes(inv.analysis) ? inv.analysis : null,
      scope: ["identity", "text", "case"].includes(inv.scope) ? inv.scope : null,
      workbench: { samples: validSamples, comparisons, revealed: ordered(wb.revealed, ["method","published-data","limits"]) }
    };
    return s;
  }
  function getStorage() { try { return global.localStorage; } catch (_) { return null; } }
  function read(storage, key) { const raw = storage.getItem(key); return raw === null ? null : JSON.parse(raw); }
  function load() {
    const storage = getStorage(); if (!storage) return clone(DEFAULT_STATE);
    try {
      for (const key of [KEY, KEY_V4, KEY_V3, KEY_V2]) { const found = read(storage, key); if (found) return normalize(found); }
      const v1 = read(storage, LEGACY_KEY);
      if (v1 && v1.version === 1 && v1.introSeen === true) return Object.assign(clone(DEFAULT_STATE), { introSeen: true });
    } catch (_) {}
    return clone(DEFAULT_STATE);
  }
  function save(state) {
    const storage = getStorage(); if (!storage) return false;
    try { const next = normalize(state); next.updatedAt = new Date().toISOString(); storage.setItem(KEY, JSON.stringify(next)); return true; } catch (_) { return false; }
  }
  function clear() { const storage = getStorage(); if (!storage) return false; try { [KEY, KEY_V4, KEY_V3, KEY_V2, LEGACY_KEY].forEach(k => storage.removeItem(k)); return true; } catch (_) { return false; } }
  global.ArchiveStorage = { KEY, KEY_V4, KEY_V3, KEY_V2, LEGACY_KEY, MAX_NOTES, MAX_TEXT, DEFAULT_STATE, load, save, clear, normalize };
})(window);
