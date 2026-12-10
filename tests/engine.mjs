import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, decide, tick, costs, estimate } from "../app/engine.ts";
test("pre-cooling and cancellation", () => {
  assert.ok(decide(defaults).on);
  assert.ok(!decide({ ...defaults, scheduled: false }).on);
});
test("arrival, departure and delayed shutdown", () => {
  let s = defaults;
  for (let i = 0; i < 10; i++) s = tick(s);
  assert.equal(s.people, 24);
  for (let i = 0; i < 114; i++) s = tick(s);
  assert.equal(s.people, 0);
  assert.ok(decide(s).on);
  assert.ok(!decide(tick(s)).on);
});
test("manual override", () =>
  assert.ok(!decide({ ...defaults, auto: false, people: 5 }).on));
test("still occupants", () =>
  assert.ok(
    decide({ ...defaults, scheduled: false, people: 2, pir: false }).on,
  ));
test("cash flow", () => {
  const x = estimate(costs);
  assert.equal(Math.round(x.gross), 89100);
  assert.equal(Math.round(x.net), 55767);
  assert.equal(x.payback.toFixed(1), "20.6");
});
test("negative savings", () =>
  assert.equal(estimate({ ...costs, smart: 11 }).payback, null));
import { forecast, history, sample } from "../app/engine.ts";
test("forecast and cancelled class", () => {
  assert.equal(forecast(defaults, 15), 24);
  assert.equal(forecast({ ...defaults, scheduled: false }, 15), 0);
  assert.equal(forecast({ ...defaults, minute: 570, people: 15 }, 15), 0);
});
test("sample tracking, edits and reset", () => {
  let h = [sample(defaults)];
  for (let i = 1; i <= 35; i++)
    h = history(h, { ...defaults, minute: 470 + i });
  assert.equal(h.length, 31);
  h = history(h, { ...defaults, minute: 505, people: 9 });
  assert.equal(h.at(-1).people, 9);
  assert.equal(h.length, 31);
  assert.equal(history(h, defaults, true).length, 1);
});
