// QR Studio — paradas de un degradado (2 a 5). Funciones puras: nunca modifican la lista recibida.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.stops = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MIN = 2, MAX = 5;
  const clamp01 = (n) => Math.min(1, Math.max(0, n));
  const copy = (stops) => stops.map((s) => ({ offset: s.offset, color: s.color }));
  const sorted = (stops) => stops.sort((a, b) => a.offset - b.offset);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

  function colorAt(stops, offset) {
    const s = sorted(copy(stops));
    const t = clamp01(offset);
    if (t <= s[0].offset) return s[0].color;
    for (let i = 1; i < s.length; i++) {
      if (t <= s[i].offset) {
        const a = s[i - 1], b = s[i];
        const k = b.offset === a.offset ? 0 : (t - a.offset) / (b.offset - a.offset);
        const ca = rgb(a.color), cb = rgb(b.color);
        return hex(ca.map((v, j) => v + (cb[j] - v) * k));
      }
    }
    return s[s.length - 1].color;
  }

  function addStop(stops, offset) {
    if (stops.length >= MAX) return copy(stops);
    const o = clamp01(offset);
    return sorted(copy(stops).concat({ offset: o, color: colorAt(stops, o) }));
  }

  function removeStop(stops, index) {
    if (stops.length <= MIN) return copy(stops);
    return copy(stops).filter((_, i) => i !== index);
  }

  function moveStop(stops, index, offset) {
    const list = copy(stops);
    const moved = list[index];
    moved.offset = clamp01(offset);
    sorted(list);
    return { stops: list, index: list.indexOf(moved) };
  }

  return { colorAt, addStop, removeStop, moveStop, MIN, MAX };
});
