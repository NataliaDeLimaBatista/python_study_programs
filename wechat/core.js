"use strict";

const stages = [
  { title: "focus", minutes: 25, block: 1 },
  { title: "short", minutes: 5, block: 1 },
  { title: "focus", minutes: 25, block: 2 },
  { title: "short", minutes: 5, block: 2 },
  { title: "focus", minutes: 25, block: 3 },
  { title: "short", minutes: 5, block: 3 },
  { title: "focus", minutes: 25, block: 4 },
  { title: "long", minutes: 15, block: 4 }
];
const duration = step => stages[step].minutes * 60_000;
const newSession = () => ({ step: 0, completed: 0, remaining: duration(0), deadline: null, mode: "timer" });
const remainingAt = (state, now) => Math.max(0, state.deadline === null ? state.remaining : state.deadline - now);

function advance(state, now) {
  if (state.deadline === null || now < state.deadline) return state;
  let { step, deadline } = state;
  while (now >= deadline) {
    if (step === stages.length - 1) {
      return { ...state, step, completed: state.completed + 1, remaining: 0, deadline: null, mode: "decision" };
    }
    step += 1;
    deadline += duration(step);
  }
  return { ...state, step, deadline, remaining: duration(step) };
}

function toggle(state, now) {
  state = advance(state, now);
  if (state.mode !== "timer") return state;
  if (state.deadline === null) return { ...state, deadline: now + state.remaining };
  return { ...state, deadline: null, remaining: remainingAt(state, now) };
}

// At an expired deadline, restart the phase that is actually current.
function restart(state, now) {
  state = advance(state, now);
  if (state.mode !== "timer") return state;
  const remaining = duration(state.step);
  return { ...state, remaining, deadline: state.deadline === null ? null : now + remaining };
}

function continueCycle(state, now) {
  if (state.mode !== "decision") return state;
  return { ...newSession(), completed: state.completed, deadline: now + duration(0) };
}

function finish(state) {
  return state.mode === "decision" ? { ...state, mode: "finished" } : state;
}

function restore(raw) {
  try {
    const state = JSON.parse(raw);
    if (!state || !Number.isInteger(state.step) || !stages[state.step] ||
        !Number.isSafeInteger(state.completed) || state.completed < 0 ||
        !["timer", "decision", "finished"].includes(state.mode) ||
        !Number.isFinite(state.remaining) || state.remaining < 0 || state.remaining > duration(state.step) ||
        (state.deadline !== null && !Number.isFinite(state.deadline))) return newSession();
    if (state.mode !== "timer" && (state.deadline !== null || state.step !== 7 || state.completed === 0)) {
      return newSession();
    }
    return state;
  } catch {
    return newSession();
  }
}

if (typeof module !== "undefined") {
  module.exports = { stages, duration, newSession, remainingAt, advance, toggle, restart, continueCycle, finish, restore };
}
