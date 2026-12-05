(function (global) {
  "use strict";
  /* Sin bloqueos: las seis secciones están siempre abiertas. El progreso registra qué se ha consultado y qué objetivos se han cumplido. */
  function ids() { return global.ARCHIVE_CASE.sections.map(s => s.id); }
  function isValid(id) { return ids().includes(id); }
  function isVisited(id, state) { return state.visited.includes(id); }
  function count(state) { return state.visited.length; }
  function total() { return ids().length; }
  function visit(id, state) {
    if (!isValid(id)) return { ok: false, changed: false, state };
    const changed = !state.visited.includes(id) || state.lastSection !== id;
    const order = ids(), set = new Set([...state.visited, id]);
    return { ok: true, changed, state: Object.assign({}, state, { visited: order.filter(x => set.has(x)), lastSection: id }) };
  }
  function neighbors(id) {
    const list = ids(), i = list.indexOf(id);
    if (i < 0) return { prev: null, next: null };
    return { prev: i > 0 ? list[i - 1] : null, next: i < list.length - 1 ? list[i + 1] : null };
  }
  const LETTERS = ["AZ-D-001", "AZ-D-002", "AZ-D-003"];
  function objectives(state) {
    const d = state.docs;
    const done = {
      briefing: state.briefing.done, letters: LETTERS.every(id => d.opened.includes(id)), zoom: d.zoomed.length > 0,
      fiche: d.fiche.length > 0, compare: d.compared, note: state.notes.length > 0, collect: d.collected.length >= 3
    };
    return global.ARCHIVE_CASE.objectives.map(o => Object.assign({}, o, { done: Boolean(done[o.id]) }));
  }
  function objectiveCount(state) { return objectives(state).filter(o => o.done).length; }
  global.ArchiveProgression = { ids, isValid, isVisited, count, total, visit, neighbors, objectives, objectiveCount };
})(window);
