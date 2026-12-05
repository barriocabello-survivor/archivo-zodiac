const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const IDS = ['open-the-case','documents','cipher','analysis','decoding','report'];

function makeWindow(files, hash = '') {
  const store = new Map();
  const window = { localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k,v) => store.set(k,v), removeItem: k => store.delete(k) }, location: { hash }, addEventListener(){} };
  const context = { window, document: {}, Date, JSON, Object, Array, Boolean, String, Set };
  vm.createContext(context);
  for (const f of files) vm.runInContext(read(f), context);
  return { window, store };
}
const CORE = ['assets/data/case.js','assets/data/documents.js','assets/js/core/storage.js','assets/js/core/store.js','assets/js/core/progression.js','assets/js/core/router.js'];
const VIEWS = ['assets/js/views/ui.js','assets/js/views/stage.js','assets/js/views/index-view.js','assets/js/views/section-view.js','assets/js/views/open-case-view.js','assets/js/views/documents-view.js'];
const J = x => JSON.parse(JSON.stringify(x));
const DOCS = () => JSON.parse(read('assets/data/documents.json'));
function jpegSize(file) { const b = fs.readFileSync(path.join(root, file)); let i = 2; while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i+1]; if (m >= 0xC0 && m <= 0xC3) return { h: b.readUInt16BE(i+5), w: b.readUInt16BE(i+7) }; i += 2 + b.readUInt16BE(i+2); } return null; }

test('case.json define una única investigación con seis secciones en orden', () => {
  const d = JSON.parse(read('assets/data/case.json'));
  assert.equal(d.case.id, 'AZ-001'); assert.equal(d.case.title, 'THE CODE'); assert.equal(d.version, '0.4.5');
  assert.deepEqual(d.sections.map(s => s.id), IDS);
  assert.deepEqual(d.statusLabels.map(l => l.id), ['CONFIRMED','VERIFIED','PROVISIONAL','PENDING']);
  assert.equal(d.objectives.length, 7); assert.equal(d.briefing.steps.length, 4);
  for (const s of d.sections) for (const i of s.scope) assert.ok(d.statusLabels.some(l => l.id === i.status), `${s.id}: estado válido`);
});
test('case.js y documents.js son espejo exacto de sus JSON', () => {
  const { window: w } = makeWindow(['assets/data/case.js','assets/data/documents.js']);
  assert.deepEqual(J(w.ARCHIVE_CASE), JSON.parse(read('assets/data/case.json')));
  assert.deepEqual(J(w.ARCHIVE_DOCS), DOCS());
});
test('inventario: imágenes existen, miden lo declarado y cada ficha lleva estado válido', () => {
  const d = DOCS(), valid = ['CONFIRMED','VERIFIED','PROVISIONAL','PENDING'];
  assert.deepEqual(d.documents.map(x => x.id), ['AZ-D-001','AZ-D-002','AZ-D-003','AZ-D-004','AZ-R-001','AZ-R-002']);
  for (const doc of d.documents) {
    assert.ok(valid.includes(doc.status), doc.id);
    for (const r of doc.fiche) assert.ok(valid.includes(r.s), `${doc.id}/${r.k}`);
    for (const o of doc.observations || []) assert.ok(valid.includes(o.s));
    for (const c of doc.claims || []) { assert.ok(valid.includes(c.s)); assert.ok(c.p); }
    if (doc.transcription) assert.equal(doc.transcription.pages.length, doc.images.length, `${doc.id}: una entrada de transcripción por página`);
    for (const im of doc.images) {
      for (const f of [im.src, im.thumb]) assert.ok(fs.existsSync(path.join(root, f)), f);
      const sz = jpegSize(im.src); assert.deepEqual([sz.w, sz.h], [im.w, im.h], `${im.src} tamaño nativo`);
    }
  }
  assert.ok(d.documents.filter(x => x.kind === 'reference').every(x => x.images.length === 0), 'las referencias con derechos de autor no se reproducen');
});
test('documentos con solución están marcados y la solución no aparece en ninguna ficha ni dato', () => {
  const d = DOCS(); assert.equal(d.documents.find(x => x.id === 'AZ-D-004').spoiler, 'solution');
  const all = (read('assets/data/documents.json') + read('assets/data/case.json')).toLowerCase();
  for (const leak of ['like killing', 'because it is so much fun', 'will not give you my name', 'paradice', 'rocks off']) assert.ok(!all.includes(leak), leak);
});
test('cada afirmación histórica del briefing apunta a un documento existente', () => {
  const c = JSON.parse(read('assets/data/case.json')), ids = DOCS().documents.map(x => x.id);
  for (const item of [...c.briefing.claims, ...c.briefing.timeline]) { assert.ok(item.refs.length > 0); for (const r of item.refs) assert.ok(ids.includes(r[0]), r[0]); }
});
test('ninguna sección está bloqueada: cualquiera se puede visitar primero', () => {
  const { window: w } = makeWindow(CORE);
  assert.equal(w.ArchiveProgression.isUnlocked, undefined);
  for (const id of IDS) { const r = w.ArchiveProgression.visit(id, J(w.ArchiveStorage.DEFAULT_STATE)); assert.equal(r.ok, true); assert.equal(r.state.visited.length, 1); }
});
test('visit rechaza ids desconocidos y no duplica; neighbors recorre los extremos', () => {
  const { window: w } = makeWindow(CORE);
  let s = J(w.ArchiveStorage.DEFAULT_STATE);
  assert.equal(w.ArchiveProgression.visit('trace', s).ok, false);
  s = w.ArchiveProgression.visit('report', s).state; s = w.ArchiveProgression.visit('cipher', s).state;
  const again = w.ArchiveProgression.visit('cipher', s);
  assert.equal(again.changed, false); assert.deepEqual(Array.from(again.state.visited), ['cipher','report']);
  assert.deepEqual(J(w.ArchiveProgression.neighbors('open-the-case')), { prev: null, next: 'documents' });
  assert.deepEqual(J(w.ArchiveProgression.neighbors('report')), { prev: 'decoding', next: null });
});
test('storage v4: round-trip, normalización de documentos, páginas y notas', () => {
  const { window: w } = makeWindow(CORE);
  const raw = { version: 4, introSeen: true, visited: ['report','bogus','cipher'], lastSection: 'bogus', briefing: { step: 9, done: true },
    docs: { opened: ['AZ-D-002','nope'], pages: { 'AZ-D-001': [3, 9, 1, 1, 'x'], bogus: [1] }, zoomed: ['AZ-D-001'], fiche: [], collected: ['AZ-D-004','AZ-D-001'], transcript: [], compared: 1, spoilerAck: ['AZ-D-001','AZ-D-004'] },
    notes: [{ id: 'a', kind: 'hypothesis', text: '  hola  ', docId: 'AZ-D-001', page: 2 }, { id: 'b', kind: 'x', text: 'x'.repeat(2000), docId: 'nope', page: 3 }, { id: 'c', text: '   ' }, null] };
  assert.equal(w.ArchiveStorage.save(raw), true);
  const l = w.ArchiveStorage.load();
  assert.deepEqual(Array.from(l.visited), ['cipher','report']); assert.equal(l.lastSection, null); assert.equal(l.briefing.step, 3); assert.equal(l.briefing.done, true);
  assert.deepEqual(Array.from(l.docs.opened), ['AZ-D-002']); assert.deepEqual(Array.from(l.docs.pages['AZ-D-001']), [1, 3]); assert.equal(l.docs.pages.bogus, undefined);
  assert.deepEqual(Array.from(l.docs.collected), ['AZ-D-001','AZ-D-004']); assert.deepEqual(Array.from(l.docs.spoilerAck), ['AZ-D-004']); assert.equal(l.docs.compared, true);
  assert.equal(l.notes.length, 2); assert.equal(l.notes[0].text, 'hola'); assert.equal(l.notes[0].kind, 'hypothesis'); assert.equal(l.notes[1].text.length, 1000); assert.equal(l.notes[1].docId, null); assert.equal(l.notes[1].kind, 'note');
  assert.equal(w.ArchiveStorage.clear(), true); assert.deepEqual(Array.from(w.ArchiveStorage.load().visited), []);
});
test('storage: datos corruptos o de otra versión devuelven el estado por defecto', () => {
  const { window: w, store } = makeWindow(CORE);
  store.set(w.ArchiveStorage.KEY, '{no-json'); assert.deepEqual(Array.from(w.ArchiveStorage.load().visited), []);
  store.set(w.ArchiveStorage.KEY, JSON.stringify({ version: 1, visited: ['cipher'] })); assert.deepEqual(Array.from(w.ArchiveStorage.load().visited), []);
});
test('migraciones: v2 (0.2.0) conserva intro y secciones; v1 (0.1.x) solo la intro', () => {
  const { window: w, store } = makeWindow(CORE);
  store.set(w.ArchiveStorage.KEY_V3, JSON.stringify({ version: 3, introSeen: true, visited: ['cipher','documents'], lastSection: 'cipher' }));
  let l = w.ArchiveStorage.load();
  assert.equal(l.version, 5); assert.equal(l.introSeen, true); assert.deepEqual(Array.from(l.visited), ['documents','cipher']); assert.deepEqual(Array.from(l.notes), []);
  store.clear(); store.set(w.ArchiveStorage.LEGACY_KEY, JSON.stringify({ version: 1, completed: ['code','trace'], introSeen: true }));
  l = w.ArchiveStorage.load(); assert.equal(l.introSeen, true); assert.deepEqual(Array.from(l.visited), []);
  w.ArchiveStorage.clear(); assert.equal(store.size, 0);
});
test('store: notas, hitos y objetivos se actualizan y se persisten', () => {
  const { window: w, store } = makeWindow(CORE), S = w.ArchiveStore, P = w.ArchiveProgression;
  assert.equal(P.objectiveCount(S.get()), 0);
  S.update(s => { s.briefing.done = true; }); S.mark('zoomed', 'AZ-D-001'); S.mark('fiche', 'AZ-D-002'); S.mark('zoomed', 'AZ-D-001');
  assert.equal(S.get().docs.zoomed.length, 1);
  S.update(s => { s.docs.opened.push('AZ-D-001','AZ-D-002','AZ-D-003'); s.docs.compared = true; s.docs.collected.push('AZ-D-001','AZ-D-002','AZ-D-003'); });
  const n = S.addNote({ kind: 'hypothesis', text: 'La hoja del Examiner tiene una anotación', docId: 'AZ-D-002', page: 3 });
  assert.equal(n.kind, 'hypothesis'); assert.equal(P.objectiveCount(S.get()), 7);
  assert.ok(JSON.parse(store.get(w.ArchiveStorage.KEY)).notes.length === 1);
  S.deleteNote(n.id); assert.equal(S.get().notes.length, 0); assert.equal(P.objectiveCount(S.get()), 6);
  S.reset(); assert.equal(P.objectiveCount(S.get()), 0); assert.equal(store.size, 0);
});
test('store: sigue funcionando en memoria si localStorage falla', () => {
  const { window: w } = makeWindow(CORE); w.localStorage.setItem = () => { throw new Error('cuota'); };
  const S = w.ArchiveStore; S.update(s => { s.briefing.done = true; });
  assert.equal(S.get().briefing.done, true); assert.equal(S.isSaved(), false);
});
test('router: secciones, subrutas de documentos, index y redirecciones', () => {
  const { window: w } = makeWindow(CORE); const p = x => J(w.ArchiveRouter.parse(x));
  assert.deepEqual(p('index'), { name: 'index' });
  assert.deepEqual(p('#cipher'), { name: 'section', id: 'cipher', sub: [] });
  assert.deepEqual(p('documents/AZ-D-001/2'), { name: 'section', id: 'documents', sub: ['AZ-D-001','2'] });
  assert.deepEqual(p('documents/compare/AZ-D-001/AZ-D-002'), { name: 'section', id: 'documents', sub: ['compare','AZ-D-001','AZ-D-002'] });
  assert.deepEqual(p('chapter/code'), { name: 'redirect', to: 'cipher' });
  assert.deepEqual(p('chapter/trace'), { name: 'redirect', to: 'index' });
  assert.deepEqual(p('nada'), { name: 'redirect', to: 'index' }); assert.deepEqual(p(''), { name: 'index' });
});
test('comparador: la diferencia de palabras detecta cambios reales entre transcripciones', () => {
  const { window: w } = makeWindow([...CORE, ...VIEWS]), D = w.ArchiveDocumentsView, docs = DOCS().documents;
  const r = D.diff(['one two three four'], ['one TWO, five four']);
  assert.equal(r.onlyA, 1); assert.equal(r.onlyB, 1); assert.equal(r.a.find(x => x.d).w, 'three');
  assert.equal(D.diff(['a b'], ['a b']).onlyA, 0);
  const ch = docs[0].transcription.pages[0], ex = docs[1].transcription.pages[0];
  const real = D.diff(ch, ex); assert.ok(real.onlyA > 0 && real.onlyB > 0);
  assert.ok(real.a.some(x => x.d && /murderer/i.test(x.w)), 'detecta «murderer» frente a «killer»');
});
test('vistas: tarjetas, briefing, fichas y transcripciones se generan con estados y fuentes', () => {
  const { window: w } = makeWindow([...CORE, ...VIEWS]), C = w.ARCHIVE_CASE, st = J(w.ArchiveStore.get());
  st.visited = ['cipher'];
  const cards = w.ArchiveIndexView.cardsHTML(C.sections, st);
  assert.equal((cards.match(/<article/g) || []).length, 6); assert.equal((cards.match(/✓ CONSULTADO/g) || []).length, 1); assert.equal((cards.match(/disabled/g) || []).length, 0);
  const O = w.ArchiveOpenCaseView, steps = C.briefing.steps;
  const ctx = O.stepHTML(steps[1], C.briefing, st); assert.match(ctx, /href="#documents\/AZ-D-001/); assert.match(ctx, /PENDING/); assert.match(ctx, /chip-verified/);
  assert.match(O.stepHTML(steps[0], C.briefing, st), /no demuestra quién fue el autor/);
  assert.match(O.stepHTML(steps[3], C.briefing, st), /pruebas archivadas/);
  assert.match(O.objectivesHTML(st), /0 \/ 7/);
  const D = w.ArchiveDocumentsView, d1 = DOCS().documents[0];
  assert.match(D.ficheHTML(d1), /San Francisco Chronicle/); assert.match(D.ficheHTML(d1), /chip-pending/);
  assert.match(D.transcriptHTML(d1, 1), /Dear Editor/); assert.match(D.transcriptHTML(d1, 3), /THE CIPHER/);
  assert.match(D.transcriptHTML(DOCS().documents[3], 1), /THE DECODING/);
  const last = w.ArchiveSectionView.build(C.sections[5], st); assert.match(last, /no resuelve la identidad/); assert.match(last, /documentos abiertos/); assert.match(last, /rel="prev"/);
  assert.match(w.ArchiveSectionView.build(C.sections[2], st), /documents\/AZ-D-001\/3/);
});
test('THE CODE landing: escritorio de investigación, expediente y seis áreas compactas', () => {
  const html = read('index.html'), view = read('assets/js/views/index-view.js');
  assert.match(html, /desk-feature/); assert.match(html, /AZ-D-001_p3\.jpg/);
  assert.match(html, /desk-section-grid/); assert.match(view, /desk-section-card/);
  assert.match(html, /06 ÁREAS DE INVESTIGACIÓN/);
  assert.ok(fs.existsSync(path.join(root, 'assets/documents/AZ-D-001_p3.jpg')));
});
test('index.html referencia solo recursos existentes (incluye prefijo ./) y carga los scripts nuevos', () => {
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.length >= 20, `se esperaban ≥12 referencias, hay ${refs.length}`);
  for (const r of refs) assert.equal(fs.existsSync(path.join(root, r)), true, `${r} existe`);
  for (const must of ['case.js','documents.js','store.js','documents-view.js','open-case-view.js','notebook-view.js','stage.js','lab.css']) assert.ok(refs.some(r => r.endsWith(must)), must);
});
test('todos los ids que usan los scripts existen en index.html', () => {
  const html = read('index.html');
  const used = new Set();
  for (const f of ['assets/js/app.js','assets/js/views/index-view.js','assets/js/views/section-view.js','assets/js/views/intro.js','assets/js/views/notebook-view.js'])
    for (const m of read(f).matchAll(/(?:\$|getElementById)\(\s*"([\w-]+)"/g)) used.add(m[1]);
  assert.ok(used.size >= 10);
  for (const id of used) { if (id === 'dossier-title') continue; assert.match(html, new RegExp(`id="${id}"`), `#${id}`); }
});
test('sin referencias activas a THE TRACE / THE TRUTH ni a capítulos', () => {
  const files = ['index.html', 'assets/data/case.json', 'assets/data/case.js', 'assets/js/app.js', 'assets/js/views/index-view.js', 'assets/js/views/section-view.js', 'assets/js/views/open-case-view.js', 'assets/js/views/documents-view.js', 'assets/js/core/progression.js', 'assets/css/components.css', 'assets/css/base.css', 'assets/css/motion.css', 'assets/css/tokens.css', 'assets/css/sections.css', 'assets/css/lab.css'];
  for (const f of files) assert.doesNotMatch(read(f), /trace|truth|chapter|steel-blue/i, f);
});
test('identidad: paleta, tipografías y textos de THE CODE', () => {
  const tk = read('assets/css/tokens.css').toLowerCase(), html = read('index.html');
  for (const c of ['#111315','#d0b98d','#c28b45','#803f38']) assert.ok(tk.includes(c), c);
  for (const f of ['Bebas+Neue','IBM+Plex+Mono','Source+Serif+4','Inter']) assert.ok(html.includes(f), f);
  for (const t of ['ARCHIVO ZODIAC PRESENTS','A CRYPTOGRAPHIC INVESTIGATION','One case. One cipher. Every piece of evidence matters.','CASE AZ-001 · Z408 · SAN FRANCISCO 1969']) assert.ok(html.includes(t), t);
});
test('CSS: llaves balanceadas en todos los archivos', () => {
  for (const f of fs.readdirSync(path.join(root, 'assets/css'))) {
    const s = read('assets/css/' + f);
    assert.equal((s.match(/{/g) || []).length, (s.match(/}/g) || []).length, f);
  }
});


test('storage v4 conserva el recorrido histórico y filtra respuestas no válidas', () => {
  const { window: w } = makeWindow(CORE);
  const raw = { version: 4, introSeen: true, visited: ['documents','cipher'], docs: { opened:['AZ-D-001'] },
    notes:[{id:'keep',kind:'note',text:'nota preservada'}],
    investigation:{fragments:['AZ-D-001','AZ-D-003','FAKE'],cipherType:'homo',analysis:'many',scope:'text'} };
  assert.equal(w.ArchiveStorage.save(raw), true);
  const loaded = w.ArchiveStorage.load();
  assert.deepEqual(J(loaded.investigation), {fragments:['AZ-D-001','AZ-D-003'],cipherType:'homo',analysis:'many',scope:'text',workbench:{samples:[],comparisons:[],revealed:[]}});
  assert.deepEqual(Array.from(loaded.docs.opened),['AZ-D-001']);
  assert.equal(loaded.notes[0].text,'nota preservada');
});
test('THE CODE 0.4.5: recorrido guiado usa reproducciones reales y elimina el dataset sintético de la experiencia principal', () => {
  const html = read('index.html'), app = read('assets/js/app.js'), view = read('assets/js/views/guided-investigation-view.js');
  assert.match(html, /guided-investigation-view\.js/);
  for (const id of ['cipher','analysis','decoding','report']) assert.match(app, new RegExp(`${id}:\\s*\\(\\)\\s*=>\\s*global\\.ArchiveGuidedInvestigationView`));
  for (const id of ['AZ-D-001_p3.jpg','AZ-D-002_p3.jpg','AZ-D-003_p3.jpg']) assert.ok(view.includes(id));
  assert.match(view, /Raddum y Sýs/);
  assert.match(view, /54/);
  assert.match(view, /siete símbolos/);
  assert.match(view, /AZ-D-004/);
  assert.doesNotMatch(view, /TEST-01|DEMO-408|TEST DATA/); assert.equal(fs.existsSync(path.join(root,'assets/js/views/cipher-view.js')), false);
});
test('storage conserva el recorrido guiado y filtra respuestas no válidas', () => {
  const { window: w } = makeWindow(CORE);
  const raw = { version: 4, investigation: { fragments:['AZ-D-003','AZ-D-001','FAKE'], cipherType:'homo', analysis:'many', scope:'text' } };
  const n = w.ArchiveStorage.normalize(raw);
  assert.deepEqual(Array.from(n.investigation.fragments), ['AZ-D-001','AZ-D-003']);
  assert.equal(n.investigation.cipherType,'homo');
  assert.equal(n.investigation.analysis,'many');
  assert.equal(n.investigation.scope,'text');
  const bad = w.ArchiveStorage.normalize({version:4, investigation:{cipherType:'fake',analysis:'wrong',scope:'nope'}});
  assert.equal(bad.investigation.cipherType,null);
  assert.equal(bad.investigation.analysis,null);
  assert.equal(bad.investigation.scope,null);
});


test('THE CODE 0.4.5: el laboratorio permite capturar muestras, compararlas y clasificarlas sin inventar glifos', () => {
  const view = read('assets/js/views/guided-investigation-view.js'), storage = read('assets/js/core/storage.js'), html = read('index.html');
  assert.match(view, /play-cipher-image/); assert.match(view, /data-crop/); assert.match(view, /REGISTRAR COMPARACIÓN/);
  assert.match(view, /data-group-sample/); assert.match(view, /muestras que tú has seleccionado/);
  assert.match(view, /no es una estadística del Z408 completo/); assert.match(view, /MOSTRAR EL DATO HISTÓRICO/);
  assert.match(storage, /case-az-001:v5/); assert.match(storage, /KEY_V4/); assert.match(html, /BUILD 0.4.5/);
  assert.doesNotMatch(view, /TEST-01|DEMO-408|TEST DATA|símbolo correcto|símbolo incorrecto/);
});

test('storage v5 conserva muestras válidas y descarta coordenadas, grupos y comparaciones inválidas', () => {
  const { window: w } = makeWindow(CORE);
  const n = w.ArchiveStorage.normalize({version:5, investigation:{workbench:{samples:[
    {id:'a',docId:'AZ-D-001',x:.25,y:.5,group:'A'},
    {id:'b',docId:'AZ-D-002',x:2,y:.5,group:'B'},
    {id:'c',docId:'AZ-D-003',x:.4,y:.7,group:'Z'}
  ],comparisons:[{a:'a',b:'c',judgement:'same'},{a:'a',b:'missing',judgement:'same'}],revealed:['published-data','fake']}}});
  assert.equal(n.investigation.workbench.samples.length,2);
  assert.equal(n.investigation.workbench.samples[0].group,'A');
  assert.equal(n.investigation.workbench.samples[1].group,null);
  assert.deepEqual(J(n.investigation.workbench.comparisons),[{a:'a',b:'c',judgement:'same'}]);
  assert.deepEqual(Array.from(n.investigation.workbench.revealed),['published-data']);
});


test('THE CODE 0.4.5: el jugador puede enfocar muestras en el documento y archivar razonamientos propios', () => {
  const view = read('assets/js/views/guided-investigation-view.js'), css = read('assets/css/lab.css');
  assert.match(view, /play-image-markers/);
  assert.match(view, /data-focus-sample/);
  assert.match(view, /CUADERNO DE CAMPO/);
  assert.match(view, /ARCHIVAR MI OBSERVACIÓN/);
  assert.match(view, /Store\.addNote\(\{kind:'hypothesis'/);
  assert.match(css, /play-image-marker/);
  assert.match(css, /field-note-station/);
  assert.match(view, /Tus marcas son observaciones personales/);
});
