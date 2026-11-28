const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const timer = require("../web/core");

test("running restart moves the deadline without changing the stage", () => {
  const started = timer.toggle(timer.newSession(), 1000);
  const reset = timer.restart(started, 21000);
  assert.equal(timer.remainingAt(reset, 21000), 1500000);
  assert.equal(timer.remainingAt(reset, 22000), 1499000);
  assert.equal(reset.step, 0);
});

test("a paused break can be restarted without resuming", () => {
  const started = timer.toggle(timer.newSession(), 0);
  const paused = timer.toggle(started, 1520000);
  assert.equal(paused.remaining, 280000);
  const reset = timer.restart(paused, 1550000);
  assert.equal(reset.step, 1);
  assert.equal(reset.deadline, null);
  assert.equal(timer.remainingAt(reset, 1600000), 300000);
});

test("deadline boundaries and completed cycles survive a restart and restore", () => {
  const started = timer.toggle(timer.newSession(), 0);
  const onBoundary = timer.restart(started, 1500000);
  assert.equal(onBoundary.step, 1);
  assert.equal(timer.remainingAt(onBoundary, 1500000), 300000);
  const end = 130 * 60000;
  const report = timer.restart(onBoundary, end);
  assert.equal(report.mode, "decision");
  assert.equal(report.completed, 1);
  const secondRound = timer.continueCycle(report, end + 10000);
  const restored = timer.restore(JSON.stringify(timer.restart(secondRound, end + 20000)));
  assert.equal(restored.completed, 1);
  assert.equal(timer.remainingAt(restored, end + 20000), 1500000);
});

test("the Mini Program ships the same rules and translations", () => {
  const root = join(__dirname, "..");
  assert.equal(readFileSync(join(root, "web/core.js"), "utf8"), readFileSync(join(root, "wechat/core.js"), "utf8"));
  const expected = require("../desktop/pomodoro/strings.json");
  assert.deepEqual(require("../wechat/strings"), expected);
  const keys = Object.keys(expected["en-US"]);
  for (const dictionary of Object.values(expected)) {
    assert.deepEqual(Object.keys(dictionary), keys);
  }
});
