// Paradas de degradado: añadir, quitar, mover y leer el color en un punto.
const test = require("node:test");
const assert = require("node:assert/strict");
const St = require("../js/core/stops.js");

const bw = () => [{ offset: 0, color: "#000000" }, { offset: 1, color: "#FFFFFF" }];

test("colorAt interpola en RGB y respeta los extremos", () => {
  assert.equal(St.colorAt(bw(), 0.5), "#808080");
  assert.equal(St.colorAt(bw(), -1), "#000000");
  assert.equal(St.colorAt(bw(), 2), "#FFFFFF");
});

test("addStop interpola el color y respeta el máximo de 5", () => {
  const r = St.addStop(bw(), 0.5);
  assert.equal(r.length, 3);
  assert.deepEqual(r[1], { offset: 0.5, color: "#808080" });
  let five = bw();
  for (const o of [0.2, 0.4, 0.6]) five = St.addStop(five, o);
  assert.equal(five.length, 5);
  assert.equal(St.addStop(five, 0.9).length, 5);
});

test("addStop no modifica la lista original", () => {
  const s = bw();
  St.addStop(s, 0.5);
  assert.equal(s.length, 2);
});

test("removeStop no baja de 2", () => {
  const three = St.addStop(bw(), 0.5);
  assert.deepEqual(St.removeStop(three, 1).map((s) => s.color), ["#000000", "#FFFFFF"]);
  assert.equal(St.removeStop(bw(), 0).length, 2);
});

test("moveStop reordena y devuelve el índice nuevo", () => {
  const three = [{ offset: 0, color: "#FF0000" }, { offset: 0.5, color: "#00FF00" }, { offset: 1, color: "#0000FF" }];
  const r = St.moveStop(three, 0, 0.8);
  assert.deepEqual(r.stops.map((s) => s.color), ["#00FF00", "#FF0000", "#0000FF"]);
  assert.equal(r.index, 1);
  assert.equal(r.stops[1].offset, 0.8);
  assert.equal(St.moveStop(three, 2, 1.7).stops[2].offset, 1);
});
