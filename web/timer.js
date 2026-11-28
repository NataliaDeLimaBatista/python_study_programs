const byId = id => document.getElementById(id);
const storageKey = "pomodoro-zh-v1";
let state = newSession();
try { state = restore(storage().getItem(storageKey)); } catch { /* The timer still runs without storage. */ }
let audio;
let lastMode;
let lastStep;

const twoDigits = value => String(value).padStart(2, "0");
const blockMarks = [...byId("blocks").children];

function armSound() {
  if (typeof AudioContext === "undefined") return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch { /* Audio is optional. */ }
}

function chime() {
  if (audio?.state !== "running") return;
  const start = audio.currentTime;
  const note = audio.createOscillator();
  const volume = audio.createGain();
  note.frequency.setValueAtTime(660, start);
  note.frequency.setValueAtTime(880, start + .16);
  volume.gain.setValueAtTime(.09, start);
  volume.gain.exponentialRampToValueAtTime(.001, start + .38);
  note.connect(volume).connect(audio.destination);
  note.start(start);
  note.stop(start + .4);
}

function save() {
  try { storage().setItem(storageKey, JSON.stringify(state)); } catch { /* Storage may be disabled. */ }
}

function render(now) {
  const { step, completed, mode, deadline } = state;
  const stage = stages[step];
  const seconds = Math.ceil(remainingAt(state, now) / 1000);
  const countdown = `${twoDigits(Math.floor(seconds / 60))}:${twoDigits(seconds % 60)}`;
  const isBreak = step % 2 === 1;
  byId("local-time").textContent = clockFormat.format(now);
  byId("countdown").textContent = countdown;
  byId("clock").style.setProperty("--arc", `${Math.min(1, remainingAt(state, now) / duration(step)) * 360}deg`);
  byId("toggle").textContent = t(deadline !== null ? "pause" : state.remaining === duration(step) ? "start" : "resume");
  if (lastStep !== step || lastMode !== mode) {
    byId("phase").textContent = t(stage.title);
    byId("clock").dataset.break = String(isBreak);
    byId("detail").textContent = t(step === 7 ? "afterAll" : isBreak ? "after" : "block", { n: stage.block });
    const blocksDone = Math.floor((step + 1) / 2);
    byId("blocks").setAttribute("aria-label", t("blocks", { n: blocksDone }));
    blockMarks.forEach((mark, index) => mark.classList.toggle("done", index < blocksDone));
    byId("toggle").classList.toggle("rest", isBreak);
    if (mode !== "timer") {
      byId("report-title").textContent = t(mode === "finished" ? "final" : "report");
      byId("report-count").textContent = t("total", { n: completed });
      byId("report-time").textContent = t("reportTime", { n: completed * 4, minutes: completed * 100 });
      byId("continue").textContent = t("next", { n: completed + 1 });
    }
  }
  byId("cycle").textContent = mode === "timer" ? t("round", { n: completed + 1 }) : "";
  byId("total").textContent = t("total", { n: completed });
  byId("timer").hidden = mode !== "timer";
  byId("report").hidden = mode === "timer";
  byId("decision").hidden = mode !== "decision";
  byId("new").hidden = mode !== "finished";
  if (lastMode !== undefined && lastMode !== mode) {
    byId(mode === "timer" ? "toggle" : "report-title").focus();
  }
  lastMode = mode;
  lastStep = step;
}

function tick(playSound = true) {
  const now = Date.now();
  const updated = advance(state, now);
  if (updated !== state) {
    state = updated;
    save();
    if (playSound) chime();
  }
  render(now);
}

function act(update) {
  armSound();
  state = update(state, Date.now());
  save();
  tick(false);
}

byId("toggle").addEventListener("click", () => act(toggle));
byId("restart").addEventListener("click", () => act(restart));
byId("continue").addEventListener("click", () => act(continueCycle));
byId("finish").addEventListener("click", () => act(finish));
byId("new").addEventListener("click", () => act(newSession));
window.addEventListener("pageshow", () => {
  try {
    const stored = storage().getItem(storageKey);
    if (stored !== null) state = restore(stored);
  } catch { /* Keep the state in memory. */ }
  tick(false);
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});
tick(false);
setInterval(tick, 250);
document.addEventListener("pomodoro-language", () => {
  lastStep = undefined;
  tick(false);
});
