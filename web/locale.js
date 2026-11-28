const storage = () => window.pomodoroStorage || window.localStorage;
const languagePicker = document.getElementById("language");
const defaultLanguage = document.documentElement.lang;
let locale = defaultLanguage;
try {
  const storedLocale = storage().getItem("pomodoro-language");
  if (Object.prototype.hasOwnProperty.call(translations, storedLocale)) locale = storedLocale;
} catch { /* The page still works without storage. */ }

let clockFormat;
const t = (key, values = {}) => translations[locale][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);

function applyLanguage() {
  document.documentElement.lang = locale;
  languagePicker.value = locale;
  document.title = t(document.body.dataset.title);
  clockFormat = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  for (const element of document.querySelectorAll("[data-text]")) {
    element.textContent = t(element.dataset.text);
  }
  for (const element of document.querySelectorAll("[data-language]")) {
    element.hidden = element.dataset.language !== locale;
  }
  for (const element of document.querySelectorAll("[data-label]")) {
    element.setAttribute("aria-label", t(element.dataset.label));
  }
}

languagePicker.addEventListener("change", () => {
  locale = languagePicker.value;
  try { storage().setItem("pomodoro-language", locale); } catch { /* Optional storage. */ }
  applyLanguage();
  document.dispatchEvent(new Event("pomodoro-language"));
});
applyLanguage();
