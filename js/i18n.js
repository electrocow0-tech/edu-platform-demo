/* Языки интерфейса: русский и азербайджанский. Выбор хранится в браузере, переключение без перезагрузки.
   Строки пишутся парой прямо в коде: T("по-русски", "azərbaycanca"); данные хранятся объектами {ru, az}. */
window.App = window.App || {};
(function (App) {
  "use strict";
  const KEY = "edu-lang";
  let lang = "ru";
  try { const v = localStorage.getItem(KEY); if (v === "ru" || v === "az") lang = v; } catch (e) { /* нет хранилища */ }
  document.documentElement.lang = lang;

  const T = (ru, az) => (lang === "az" && az != null ? az : ru);
  const tx = (o) => (o == null ? "" : typeof o === "object" ? (o[lang] != null ? o[lang] : o.ru) : String(o));

  // склонение по числу: в азербайджанском после числа существительное не меняется
  function plural(n, one, few, many, az) {
    if (lang === "az") return az;
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  const MON = {
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    az: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"],
  };
  const WD = {
    ru: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
    az: ["bazar", "bazar ertəsi", "çərşənbə axşamı", "çərşənbə", "cümə axşamı", "cümə", "şənbə"],
  };
  // дата строкой «ГГГГ-ММ-ДД» → «11 декабря» / «11 dekabr»
  const dLong = (d) => +d.slice(8, 10) + " " + MON[lang][+d.slice(5, 7) - 1];
  const wName = (d) => WD[lang][new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))).getUTCDay()];

  const subs = [];
  function set(l) {
    if (l !== "ru" && l !== "az") return;
    if (l === lang) return;
    lang = l;
    document.documentElement.lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* без сохранения */ }
    subs.forEach((fn) => fn(l));
  }

  App.T = T;
  App.tx = tx;
  App.i18n = { get lang() { return lang; }, set, on: (fn) => subs.push(fn), plural, dLong, wName };
})(window.App);
