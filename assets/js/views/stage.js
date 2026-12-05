(function (global) {
  "use strict";
  /* Visor forense: zoom real respecto a los píxeles nativos (100 % = tamaño nativo), desplazamiento, pellizco y filtros de contraste. */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function toolbarHTML(id) {
    const f = (k, t) => `<label class="tb-check"><input type="checkbox" data-f="${k}" aria-label="${t}"> ${t}</label>`;
    return `<div class="toolbar" role="toolbar" aria-label="Herramientas del visor" id="tb-${id}">
      <button type="button" data-z="out" aria-label="Alejar">−</button><button type="button" data-z="in" aria-label="Acercar">+</button>
      <button type="button" data-z="fit">AJUSTAR</button><button type="button" data-z="actual">100 %</button><span class="tb-sep"></span>
      ${f("contrast", "CONTRASTE")}${f("invert", "INVERTIR")}${f("gray", "GRISES")}</div>`;
  }
  function create(host, im, alt, onInteract) {
    host.innerHTML = `<div class="stage" tabindex="0" role="img" aria-label="${alt}"><img class="stage-img" alt="" draggable="false"></div><p class="stage-hud" aria-live="off"></p>`;
    const stage = host.querySelector(".stage"), img = host.querySelector("img"), hud = host.querySelector(".stage-hud");
    let z = 1, tx = 0, ty = 0, touched = false; const f = { contrast: false, invert: false, gray: false };
    stage.style.aspectRatio = im.w + " / " + im.h; img.src = im.src; img.style.width = im.w + "px"; img.style.height = im.h + "px";
    function apply() {
      img.style.transform = `translate(${tx}px,${ty}px) scale(${z})`;
      img.style.filter = [f.contrast && "contrast(1.9) brightness(1.08)", f.gray && "grayscale(1)", f.invert && "invert(1)"].filter(Boolean).join(" ") || "none";
      hud.textContent = `${im.w}×${im.h} px nativos · ${Math.round(z * 100)} %`;
    }
    function fit() { const r = stage.getBoundingClientRect(); if (!r.width) return; z = Math.min(r.width / im.w, r.height / im.h); tx = (r.width - im.w * z) / 2; ty = (r.height - im.h * z) / 2; apply(); }
    function touch() { if (!touched) { touched = true; if (onInteract) onInteract(); } }
    function zoomAt(k, cx, cy) { const nz = clamp(z * k, 0.1, 8); tx = cx - (cx - tx) * (nz / z); ty = cy - (cy - ty) * (nz / z); z = nz; apply(); touch(); }
    function center() { const r = stage.getBoundingClientRect(); return [r.width / 2, r.height / 2]; }
    function actual() { const [cx, cy] = center(); zoomAt(1 / z, cx, cy); }
    stage.addEventListener("wheel", e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const ptrs = new Map(); let last = 0;
    stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); last = 0; stage.classList.add("is-grab"); });
    stage.addEventListener("pointermove", e => {
      if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 1) { tx += e.clientX - prev[0]; ty += e.clientY - prev[1]; apply(); touch(); }
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (last) { const r = stage.getBoundingClientRect(); zoomAt(d / last, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); } last = d; }
    });
    const up = e => { ptrs.delete(e.pointerId); last = 0; if (!ptrs.size) stage.classList.remove("is-grab"); };
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    function fitScale() { const r = stage.getBoundingClientRect(); return Math.min(r.width / im.w, r.height / im.h); }
    stage.addEventListener("dblclick", e => { const r = stage.getBoundingClientRect(); if (z > fitScale() * 1.2) { fit(); touch(); } else zoomAt(2.5 / z, e.clientX - r.left, e.clientY - r.top); });
    stage.addEventListener("keydown", e => {
      const [cx, cy] = center(), step = 40;
      if (e.key === "+" || e.key === "=") zoomAt(1.25, cx, cy); else if (e.key === "-") zoomAt(0.8, cx, cy);
      else if (e.key === "0") { fit(); touch(); } else if (e.key === "1") actual();
      else if (e.key === "ArrowLeft") { tx += step; apply(); touch(); } else if (e.key === "ArrowRight") { tx -= step; apply(); touch(); }
      else if (e.key === "ArrowUp") { ty += step; apply(); touch(); } else if (e.key === "ArrowDown") { ty -= step; apply(); touch(); } else return;
      e.preventDefault();
    });
    let ro = null; if (global.ResizeObserver) { ro = new ResizeObserver(() => { if (!touched) fit(); }); ro.observe(stage); }
    global.requestAnimationFrame(fit);
    return {
      fit() { fit(); touch(); }, actual, zoomIn() { const [x, y] = center(); zoomAt(1.25, x, y); }, zoomOut() { const [x, y] = center(); zoomAt(0.8, x, y); },
      setFilter(k, on) { f[k] = on; apply(); touch(); }, state: () => ({ z, tx, ty, filters: Object.assign({}, f) }), destroy() { if (ro) ro.disconnect(); }
    };
  }
  function wire(root, st) {
    root.querySelectorAll("[data-z]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.z; if (k === "in") st.zoomIn(); else if (k === "out") st.zoomOut(); else if (k === "fit") st.fit(); else st.actual(); }));
    root.querySelectorAll("[data-f]").forEach(c => c.addEventListener("change", () => st.setFilter(c.dataset.f, c.checked)));
  }
  global.ArchiveStage = { create, wire, toolbarHTML };
})(window);
