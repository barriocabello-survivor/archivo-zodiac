(function (global) {
  "use strict";
  /* Estado único de la partida. Se mantiene en memoria aunque el navegador bloquee localStorage. */
  const listeners = new Set();
  let state = global.ArchiveStorage.load();
  let saved = Boolean(state.updatedAt);
  const clone = v => JSON.parse(JSON.stringify(v));
  function emit() { listeners.forEach(fn => { try { fn(state); } catch (_) {} }); }
  function get() { return state; }
  function update(mutator) {
    const draft = clone(state); mutator(draft);
    state = global.ArchiveStorage.normalize(Object.assign(draft, { version: 5 }));
    saved = global.ArchiveStorage.save(state);
    if (saved) state.updatedAt = new Date().toISOString();
    emit(); return state;
  }
  function reset() { global.ArchiveStorage.clear(); state = global.ArchiveStorage.load(); saved = false; emit(); return state; }
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function addNote({ kind, text, docId, page }) {
    const id = "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let added = null;
    update(s => { s.notes.unshift({ id, kind, text, docId: docId || null, page: page || null, at: new Date().toISOString() }); });
    added = state.notes.find(n => n.id === id) || null; return added;
  }
  function deleteNote(id) { update(s => { s.notes = s.notes.filter(n => n.id !== id); }); }
  /* Marca un hito de documentos sin reescribir si ya estaba registrado. */
  function mark(field, id) { if (state.docs[field].includes(id)) return; update(s => { s.docs[field].push(id); }); }
  global.ArchiveStore = { get, update, reset, subscribe, addNote, deleteNote, mark, isSaved: () => saved };
})(window);
