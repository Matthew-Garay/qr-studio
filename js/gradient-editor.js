// QR Studio — editor de degradados: barra con tiradores que se arrastran, de 2 a 5 colores.
// Clic en la barra añade un color; flechas mueven 1 % (Mayús: 10 %); Supr quita el color elegido.
// Uso: QRS.gradientEditor.mount(el, { get(): stops, set(stops, key), label })
window.QRS = window.QRS || {};
window.QRS.gradientEditor = (function () {
  "use strict";

  const St = window.QRS.stops;
  const tr = (...a) => (window.QRS.i18n ? window.QRS.i18n.t(...a) : a[0]);
  const K = window.QRS.color;
  const pct = (o) => Math.round(o * 100);

  function mount(el, opts) {
    let selected = 0;
    let gesture = 0;
    el.innerHTML =
      '<div class="grad-bar"><div class="grad-track"></div></div>' +
      '<div class="grad-row">' +
        '<div class="color"><button type="button" class="swatch-btn" aria-haspopup="dialog" aria-expanded="false"></button>' +
        '<input type="text" maxlength="40" spellcheck="false" autocomplete="off"></div>' +
        '<button type="button" class="btn btn-quiet grad-remove">Quitar</button>' +
      "</div>" +
      '<p class="note grad-hint">Haz clic en la barra para añadir un color (hasta 5).</p>';
    const bar = el.querySelector(".grad-bar");
    const track = el.querySelector(".grad-track");
    const swatch = el.querySelector(".swatch-btn");
    const hex = el.querySelector(".color input");
    const remove = el.querySelector(".grad-remove");

    const stops = () => opts.get();
    const set = (list, key) => opts.set(list, key || "grad-" + opts.label);
    const offsetAt = (clientX) => {
      const r = bar.getBoundingClientRect();
      return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    };

    function setColor(v) {
      const list = stops().map((s) => ({ offset: s.offset, color: s.color }));
      list[selected].color = v;
      set(list, "grad-color-" + opts.label);
    }

    function sync() {
      const list = stops();
      // Etiquetas aquí (no al montar) para que sigan al idioma de la interfaz.
      const name = tr(opts.label);
      swatch.setAttribute("aria-label", tr("Elegir el color seleccionado del {0}", name));
      hex.setAttribute("aria-label", tr("Color seleccionado del {0}: escribe HEX, RGB o HSL", name));
      if (selected >= list.length) selected = list.length - 1;
      track.style.background = "linear-gradient(90deg," + list.map((s) => s.color + " " + pct(s.offset) + "%").join(",") + ")";
      const handles = Array.from(bar.querySelectorAll(".grad-handle"));
      while (handles.length < list.length) {
        const h = document.createElement("button");
        h.type = "button";
        h.className = "grad-handle";
        h.setAttribute("role", "slider");
        h.setAttribute("aria-valuemin", "0");
        h.setAttribute("aria-valuemax", "100");
        bar.appendChild(h);
        handles.push(h);
      }
      while (handles.length > list.length) handles.pop().remove();
      handles.forEach((h, i) => {
        const s = list[i];
        h.dataset.index = i;
        h.style.left = pct(s.offset) + "%";
        h.style.setProperty("--c", s.color);
        h.setAttribute("aria-label", tr("Color {0} de {1} del {2}", i + 1, list.length, name));
        h.setAttribute("aria-valuenow", pct(s.offset));
        h.setAttribute("aria-valuetext", tr("{0} al {1} %", s.color, pct(s.offset)));
        h.setAttribute("aria-pressed", String(i === selected));
      });
      const cur = list[selected];
      swatch.style.background = cur.color;
      if (document.activeElement !== hex) hex.value = cur.color;
      remove.hidden = list.length <= St.MIN;
      el.querySelector(".grad-hint").textContent = tr(list.length >= St.MAX
        ? "Máximo 5 colores. Quita uno para añadir otro."
        : "Haz clic en la barra para añadir un color (hasta 5).");
    }

    function focusHandle(i) {
      const h = bar.querySelector('.grad-handle[data-index="' + i + '"]');
      if (h) h.focus();
    }

    // Arrastrar un tirador o hacer clic en un hueco de la barra.
    bar.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const handle = e.target.closest(".grad-handle");
      let index;
      if (handle) index = Number(handle.dataset.index);
      else {
        const list = stops();
        if (list.length >= St.MAX) return;
        const o = offsetAt(e.clientX);
        const next = St.addStop(list, o);
        index = next.findIndex((s) => s.offset === o);
        set(next, "grad-add-" + opts.label);
      }
      selected = index;
      sync();
      focusHandle(index);
      if (!handle) return;
      e.preventDefault();
      const key = "grad-drag-" + opts.label + "-" + ++gesture;
      handle.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const r = St.moveStop(stops(), selected, offsetAt(ev.clientX));
        selected = r.index;
        set(r.stops, key);
      };
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        focusHandle(selected);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });

    bar.addEventListener("focusin", (e) => {
      const h = e.target.closest(".grad-handle");
      if (h && Number(h.dataset.index) !== selected) { selected = Number(h.dataset.index); sync(); }
    });

    bar.addEventListener("keydown", (e) => {
      const h = e.target.closest(".grad-handle");
      if (!h) return;
      const list = stops();
      const step = e.shiftKey ? 0.1 : 0.01;
      let delta = 0;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -step;
      else if (e.key === "Home") delta = -list[selected].offset;
      else if (e.key === "End") delta = 1 - list[selected].offset;
      else if ((e.key === "Delete" || e.key === "Backspace") && list.length > St.MIN) {
        e.preventDefault();
        set(St.removeStop(list, selected), "grad-remove-" + opts.label);
        selected = Math.max(0, selected - 1);
        sync();
        focusHandle(selected);
        return;
      } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swatch.click(); return; }
      else return;
      e.preventDefault();
      const r = St.moveStop(list, selected, Math.round((list[selected].offset + delta) * 100) / 100);
      selected = r.index;
      set(r.stops, "grad-key-" + opts.label);
      sync();
      focusHandle(selected);
    });

    remove.addEventListener("click", () => {
      set(St.removeStop(stops(), selected), "grad-remove-" + opts.label);
      selected = Math.max(0, selected - 1);
      sync();
    });

    swatch.addEventListener("click", () => {
      const P = window.QRS.colorPicker;
      if (P.isOpenFor(swatch)) { P.close(true); return; }
      P.open(swatch, {
        value: stops()[selected].color,
        label: tr("Color {0} del {1}", selected + 1, tr(opts.label)),
        onInput: setColor,
        contrastWith: opts.contrastWith || null,
        contrastLabel: opts.contrastLabel || ""
      });
    });
    const apply = () => { const v = K.parseColor(hex.value); if (v && v !== stops()[selected].color) setColor(v); hex.value = stops()[selected].color; };
    hex.addEventListener("input", () => { if (K.isComplete(hex.value)) setColor(K.parseColor(hex.value)); });
    hex.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
    hex.addEventListener("blur", apply);

    sync();
    return { sync };
  }

  return { mount };
})();
