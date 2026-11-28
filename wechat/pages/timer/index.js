const timer = require("../../core");
const strings = require("../../strings");
const languages = ["en-US", "pt-BR", "fr-FR", "zh-CN"];
const languageNames = ["English (US)", "Português (Brasil)", "Français (France)", "简体中文"];
const key = "pomodoro-study";
const pad = value => String(value).padStart(2, "0");

Page({
  data: { languageNames, languageIndex: 0, markers: [0, 1, 2, 3] },

  onLoad() {
    let stored = {};
    try { stored = wx.getStorageSync(key) || {}; } catch (_) { /* Optional storage. */ }
    const info = wx.getAppBaseInfo ? wx.getAppBaseInfo() : wx.getSystemInfoSync();
    const systemLanguage = (info.language || "en").replace("_", "-");
    const defaultLanguage = languages.find(locale => locale.split("-")[0] === systemLanguage.split("-")[0]);
    this.language = languages.includes(stored.language) ? stored.language : defaultLanguage || "en-US";
    this.state = timer.restore(stored.state);
    this.render();
  },

  onShow() {
    this.refresh(false);
    clearInterval(this.interval);
    this.interval = setInterval(() => this.refresh(true), 250);
  },

  onHide() {
    clearInterval(this.interval);
  },

  onUnload() {
    clearInterval(this.interval);
  },

  save() {
    try {
      wx.setStorageSync(key, { language: this.language, state: JSON.stringify(this.state) });
    } catch (_) { /* Optional storage. */ }
  },

  refresh(alertUser) {
    const updated = timer.advance(this.state, Date.now());
    if (updated !== this.state) {
      this.state = updated;
      this.save();
      if (alertUser) wx.vibrateShort({ type: "light", fail() {} });
    }
    this.render();
  },

  changeLanguage(event) {
    this.language = languages[Number(event.detail.value)];
    this.save();
    this.render();
  },

  apply(update) {
    this.state = update(this.state, Date.now());
    this.save();
    this.refresh(false);
  },

  toggle() { this.apply(timer.toggle); },
  restart() { this.apply(timer.restart); },
  next() { this.apply(timer.continueCycle); },
  finish() { this.apply(timer.finish); },
  newSession() { this.apply(timer.newSession); },

  render() {
    const words = strings[this.language];
    const text = (name, values = {}) => words[name].replace(/\{(\w+)\}/g, (_, key) => values[key]);
    const { step, mode, completed, deadline, remaining } = this.state;
    const stage = timer.stages[step];
    const seconds = Math.ceil(timer.remainingAt(this.state, Date.now()) / 1000);
    const blocksDone = Math.floor((step + 1) / 2);
    const date = new Date();
    const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join(":");
    const view = {
      languageIndex: languages.indexOf(this.language),
      words, mode, blocksDone,
      isBreak: step % 2 === 1,
      local: `${words.local} ${time}`,
      clock: `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`,
      phase: words[stage.title],
      detail: text(step === 7 ? "afterAll" : step % 2 ? "after" : "block", { n: stage.block }),
      cycle: text("round", { n: completed + 1 }),
      total: text("total", { n: completed }),
      toggle: text(deadline !== null ? "pause" : remaining === timer.duration(step) ? "start" : "resume"),
      next: text("next", { n: completed + 1 }),
      report: mode === "finished" ? words.final : words.report,
      reportTime: text("reportTime", { n: completed * 4, minutes: completed * 100 }),
    };
    if (this.lastTitle !== words.name) {
      wx.setNavigationBarTitle({ title: words.name });
      this.lastTitle = words.name;
    }
    // A 250 ms clock can render four times a second. Only send visible changes.
    if (this.lastView) {
      const changes = {};
      for (const key of Object.keys(view)) {
        if (view[key] !== this.lastView[key]) changes[key] = view[key];
      }
      if (Object.keys(changes).length) this.setData(changes);
    } else {
      this.setData(view);
    }
    this.lastView = view;
  },
});
