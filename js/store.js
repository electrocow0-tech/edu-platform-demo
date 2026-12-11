/* Данные прототипа и действия: всё хранится в браузере, сервер не нужен.
   Тексты данных хранятся парой {ru, az}, на экран выводятся через App.tx(). */
(function (App) {
  "use strict";
  const u = App.u, T = App.T, tx = App.tx;
  const KEY = "edu-demo-v2";
  const UIKEY = "edu-ui-v2";
  const TODAY = "2026-12-11"; // «сегодня» в демо зафиксировано, чтобы прототип не устаревал
  const UNTIL = "2027-01-11"; // до какого числа действует оформленная подписка
  const STU = "u1", PAR = "u2", TEA = "u3", ADM = "u4"; // чьи кабинеты показываем
  const n2 = (ru, az) => ({ ru, az: az == null ? ru : az });
  const phone = (n) => "+994 50 000 00 " + u.pad(n);
  const hmNow = () => u.hm(Date.now());

  const SUBJ = [
    { id: "eng", name: n2("Английский язык", "İngilis dili"), short: n2("Английский", "İngilis dili") },
    { id: "math", name: n2("Математика", "Riyaziyyat"), short: n2("Математика", "Riyaziyyat") },
    { id: "hist", name: n2("История", "Tarix"), short: n2("История", "Tarix") },
  ];

  // готовые вопросы и ответы голосового репетитора: по кругу
  const AI = [
    { q: n2("Когда в английском ставится артикль an?", "İngilis dilində an artiklı nə vaxt işlənir?"),
      a: n2("Артикль an ставится перед словом, которое начинается с гласного звука: an apple, an hour. Перед согласным звуком пишем a: a book, a university.",
        "An artiklı sait səslə başlayan sözdən əvvəl işlənir: an apple, an hour. Samit səsdən əvvəl a yazılır: a book, a university.") },
    { q: n2("Чем Present Perfect отличается от Past Simple?", "Present Perfect Past Simple-dan nə ilə fərqlənir?"),
      a: n2("Past Simple говорит о законченном действии в прошлом, когда время известно: I saw him yesterday. В Present Perfect важен результат сейчас, а время не называется: I have seen this film.",
        "Past Simple keçmişdə, vaxtı məlum olan bitmiş hərəkəti bildirir: I saw him yesterday. Present Perfect-də isə indiki nəticə vacibdir, vaxt deyilmir: I have seen this film.") },
    { q: n2("Как найти 15 процентов от 200?", "200-ün 15 faizini necə tapım?"),
      a: n2("Переведите проценты в дробь: 15% = 0,15. Затем умножьте: 200 × 0,15 = 30. Ответ: 30.", "Faizi kəsrə çevirin: 15% = 0,15. Sonra vurun: 200 × 0,15 = 30. Cavab: 30.") },
  ];

  // вопрос, который преподаватель создаёт в сценарии («Заполнить за меня»)
  const NEWQ = {
    subj: "eng",
    text: n2("Выберите правильный вариант: «She ___ to school every day».", "Düzgün variantı seçin: «She ___ to school every day»."),
    opts: ["go", "goes", "going", "gone"], ok: 1,
  };

  function seed() {
    const P = (id, role, ru, az, x) => Object.assign({ id, role, name: n2(ru, az), phone: phone(+id.slice(1) + 10), status: "active" }, x || {});
    const users = [
      P("u1", "student", "Амина Мамедова", "Amina Məmmədova", { cls: "7A", prog: { eng: 72, math: 86, hist: 65 }, avg: 8.1, tests: 14 }),
      P("u2", "parent", "Лейла Мамедова", "Leyla Məmmədova", { child: "u1" }),
      P("u3", "teacher", "Тимур Алиев", "Timur Əliyev", { subj: "eng" }),
      P("u4", "admin", "Нармин Гасанова", "Nərmin Həsənova", { title: n2("Главный администратор", "Baş administrator") }),
      P("u5", "teacher", "Севиндж Рагимова", "Sevinc Rəhimova", { subj: "math" }),
      P("u6", "teacher", "Эльчин Кулиев", "Elçin Quliyev", { subj: "hist" }),
      P("u7", "admin", "Фарид Мамедли", "Fərid Məmmədli", { title: n2("Модератор контента", "Kontent moderatoru") }),
      P("u8", "student", "Рауф Гусейнов", "Rauf Hüseynov", { cls: "7A", prog: { eng: 81, math: 74, hist: 70 }, avg: 8.4, tests: 16 }),
      P("u9", "student", "Айсель Керимова", "Aysel Kərimova", { cls: "7A", prog: { eng: 90, math: 88, hist: 79 }, avg: 9.0, tests: 19 }),
      P("u10", "student", "Эльвин Наджафов", "Elvin Nəcəfov", { cls: "7A", prog: { eng: 54, math: 61, hist: 58 }, avg: 6.2, tests: 8 }),
      P("u11", "student", "Нигяр Исмайлова", "Nigar İsmayılova", { cls: "7A", prog: { eng: 77, math: 69, hist: 83 }, avg: 7.8, tests: 13 }),
      P("u12", "student", "Мурад Бабаев", "Murad Babayev", { cls: "7A", prog: { eng: 62, math: 80, hist: 57 }, avg: 7.1, tests: 11 }),
      P("u13", "student", "Фидан Алиева", "Fidan Əliyeva", { cls: "7A", prog: { eng: 68, math: 72, hist: 75 }, avg: 7.5, tests: 12 }),
      P("u14", "student", "Орхан Мустафаев", "Orxan Mustafayev", { cls: "7A", prog: { eng: 59, math: 66, hist: 61 }, avg: 6.8, tests: 9 }),
      P("u15", "student", "Зейнаб Гасымова", "Zeynəb Qasımova", { cls: "7A", prog: { eng: 85, math: 79, hist: 88 }, avg: 8.7, tests: 17 }),
      P("u16", "student", "Рустам Агаев", "Rüstəm Ağayev", { cls: "7A", status: "finished", done: "2026-11-30", prog: { eng: 93, math: 90, hist: 86 }, avg: 9.2, tests: 24 }),
      P("u17", "parent", "Севда Гусейнова", "Sevda Hüseynova", { child: "u8" }),
      P("u18", "parent", "Камран Керимов", "Kamran Kərimov", { child: "u9" }),
    ];
    const Q = (id, subj, author, status, ru, az, opts, ok, when) => ({ id, subj, author, status, text: n2(ru, az), opts, ok, when: when || n2("ноябрь", "noyabr") });
    const questions = [
      Q("q1", "eng", "u3", "pub", "Выберите правильный перевод слова «книга».", "«Kitab» sözünün düzgün tərcüməsini seçin.", ["book", "pen", "table", "chair"], 0),
      Q("q2", "eng", "u3", "pub", "Как по-английски «покупать»?", "İngiliscə «almaq» necədir?", ["buy", "sell", "eat", "drink"], 0),
      Q("q3", "eng", "u3", "pub", "Какой артикль нужен: «I have ___ apple»?", "Hansı artikl lazımdır: «I have ___ apple»?", ["a", "an", "the", "no article"], 1),
      Q("q4", "eng", "u3", "pending", "Форма Past Simple от глагола «go»:", "«Go» felinin Past Simple forması:", ["goed", "went", "gone", "going"], 1, n2("вчера", "dünən")),
      Q("q5", "eng", "u3", "draft", "Как сказать «Они читают» по-английски?", "«Onlar oxuyurlar» ingiliscə necə deyilir?", ["They read", "They are reading", "They reads", "They reading"], 1, n2("сегодня", "bu gün")),
      Q("q6", "math", "u5", "pub", "Чему равно 15% от 200?", "200-ün 15%-i neçədir?", ["15", "30", "20", "45"], 1),
      Q("q7", "hist", "u6", "pub", "В каком году основан Бакинский государственный университет?", "Bakı Dövlət Universiteti hansı ildə yaradılıb?", ["1905", "1919", "1936", "1969"], 1),
      Q("q8", "math", "u5", "pending", "Чему равна сумма углов треугольника?", "Üçbucağın bucaqlarının cəmi neçədir?", ["90°", "180°", "270°", "360°"], 1, n2("сегодня", "bu gün")),
    ];
    const materials = [
      { id: "m1", name: "Unit_4_Audio.mp3", kind: "audio", size: "4,2 MB", status: "pub", author: "u3" },
      { id: "m2", name: "Grammar_Slides.pdf", kind: "pdf", size: "2,8 MB", status: "pending", author: "u3" },
      { id: "m3", name: "Present_Perfect_video.mp4", kind: "video", size: "36 MB", status: "pub", author: "u3" },
    ];
    const tariffs = [
      { id: "base", name: n2("Базовый", "Baza"), price: 0, ai: 5, dev: 1 },
      { id: "std", name: n2("Стандарт", "Standart"), price: 29, ai: 30, dev: 2, rec: true },
      { id: "pro", name: n2("Премиум", "Premium"), price: 49, ai: 100, dev: 3 },
    ];
    const log = [
      { who: "u7", at: n2("вчера, 18:15", "dünən, 18:15"), k: "price", t: "std", from: 25, to: 29 },
      { who: "u4", at: "10.12, 11:42", k: "dev", t: "std", from: 1, to: 2 },
      { who: "u7", at: "08.12, 10:04", k: "set", s: "wm", to: true },
    ];
    const notes = [
      { id: 2, k: "topup", sum: 50, at: n2("вчера, 19:02", "dünən, 19:02"), read: true },
      { id: 1, k: "test", subj: "math", score: 4, of: 5, from: 83, to: 86, at: n2("вчера, 17:40", "dünən, 17:40"), read: true },
    ];
    const devices = [
      { id: "d1", kind: "phone", name: n2("iPhone · Амина", "iPhone · Amina"), where: n2("Баку · сейчас", "Bakı · indi") },
      { id: "d2", kind: "laptop", name: n2("Ноутбук · Chrome", "Noutbuk · Chrome"), where: n2("Баку · вчера, 20:14", "Bakı · dünən, 20:14") },
    ];
    return {
      v: 2, users, questions, materials, tariffs, log, notes, devices,
      balance: 45, sub: { active: false, tariff: "std", until: null, how: null },
      ai: { used: 0, chat: [], req: 206, cost: 4.12, month: 84.6, days: [6.8, 7.4, 5.9, 8.1, 7.7, 3.2, 2.9, 7.9, 8.4, 4.12] },
      tests: [{ subj: "math", score: 4, of: 5, at: n2("вчера", "dünən") }],
      set: { wm: true, nodl: true, one: false },
      seq: { q: 9, m: 4, note: 3 },
    };
  }

  let S = null;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); if (v && v.v === 2 && v.users) { S = v; return; } } } catch (e) { /* хранилище недоступно */ }
    S = seed();
  }
  let saveT = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* без сохранения */ } }, 120); }
  function reset() { clearTimeout(saveT); try { localStorage.removeItem(KEY); localStorage.removeItem(UIKEY); } catch (e) { /* ок */ } S = seed(); emit("change"); }

  // шина событий
  const subs = {};
  const on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); };
  const emit = (ev, data) => { (subs[ev] || []).forEach((fn) => fn(data)); (subs["*"] || []).forEach((fn) => fn(ev, data)); };

  // выборки
  const user = (id) => S.users.find((x) => x.id === id);
  const subject = (id) => SUBJ.find((x) => x.id === id);
  const sname = (id) => tx((subject(id) || {}).name);
  const name = (id) => { const x = user(id); return x ? (x.status === "deleted" ? T("Пользователь удалён", "İstifadəçi silinib") : tx(x.name)) : ""; };
  const first = (id) => name(id).split(" ")[0];
  const short = (id) => { const w = name(id).split(" "); return w[0] + (w[1] ? " " + w[1].charAt(0) + "." : ""); };
  const tariff = (id) => S.tariffs.find((x) => x.id === id);
  const q = (id) => S.questions.find((x) => x.id === id);
  const pool = (subj) => S.questions.filter((x) => x.status === "pub" && x.subj === subj);
  const pending = () => S.questions.filter((x) => x.status === "pending").length + S.materials.filter((x) => x.status === "pending").length;
  const me = () => user(STU);
  const myTariff = () => tariff(S.sub.tariff);
  const aiLimit = () => (S.sub.active ? myTariff().ai : 0);
  const aiLeft = () => Math.max(0, aiLimit() - S.ai.used);
  const unread = () => S.notes.filter((n) => !n.read);
  const opt = (o) => tx(o);

  // текст уведомления родителю
  function noteText(n) {
    const kid = first(STU);
    if (n.k === "test") return T(`${kid} прошла тест: ${sname(n.subj).toLowerCase()}, ${n.score} из ${n.of}. Прогресс ${n.from}% → ${n.to}%`, `${kid} testi keçdi: ${sname(n.subj).toLowerCase()}, ${n.of} sualdan ${n.score} düzgün. İrəliləyiş ${n.from}% → ${n.to}%`);
    if (n.k === "topup") return T(`Баланс пополнен на ${u.money(n.sum)}`, `Balans ${u.money(n.sum)} artırıldı`);
    if (n.k === "sub") return T(`Подписка «${tx(tariff(n.t).name)}» оплачена: ${u.money(n.sum)}. Действует до ${App.i18n.dLong(UNTIL)}`, `«${tx(tariff(n.t).name)}» abunəliyi ödənildi: ${u.money(n.sum)}. ${App.i18n.dLong(UNTIL)} tarixinədək qüvvədədir`);
    if (n.k === "tariff") {
      const w = n.what.map(([f, a, b]) => (f === "ai" ? T(`${b} запросов к ИИ в день вместо ${a}`, `gündə ${a} əvəzinə ${b} Sİ sorğusu`) : f === "dev" ? T(`устройств ${b} вместо ${a}`, `${a} əvəzinə ${b} cihaz`) : T(`цена ${b} AZN вместо ${a}`, `qiymət ${a} əvəzinə ${b} AZN`))).join(", ");
      return T(`Тариф «${tx(tariff(n.t).name)}» изменён: ${w}`, `«${tx(tariff(n.t).name)}» tarifi dəyişdi: ${w}`);
    }
    return "";
  }
  // запись журнала изменений
  function logText(e) {
    const tn = e.t ? tx(tariff(e.t).name) : "";
    if (e.k === "price") return T(`Тариф «${tn}»: ${e.from} → ${e.to} AZN / мес`, `«${tn}» tarifi: ${e.from} → ${e.to} AZN / ay`);
    if (e.k === "ai") return T(`Лимит запросов к ИИ «${tn}»: ${e.from} → ${e.to} в день`, `«${tn}» Sİ sorğu limiti: gündə ${e.from} → ${e.to}`);
    if (e.k === "dev") return T(`Число устройств «${tn}»: ${e.from} → ${e.to}`, `«${tn}» cihaz sayı: ${e.from} → ${e.to}`);
    if (e.k === "set") {
      const nm = { wm: T("Водяной знак на материалах", "Materiallarda su nişanı"), nodl: T("Запрет скачивания материалов", "Materialların yüklənməsinə qadağa"), one: T("Один вход одновременно", "Eyni anda bir giriş") }[e.s];
      return nm + ": " + (e.to ? T("включено", "aktivdir") : T("выключено", "söndürülüb"));
    }
    if (e.k === "mod") return (e.ok ? T("Опубликован вопрос", "Sual dərc olundu") : T("Вопрос возвращён на доработку", "Sual düzəlişə qaytarıldı")) + ": «" + cut(tx(q(e.q).text), 42) + "»";
    if (e.k === "modm") return (e.ok ? T("Опубликован материал", "Material dərc olundu") : T("Материал возвращён", "Material qaytarıldı")) + ": " + e.name;
    if (e.k === "del") return T("Удалены данные пользователя по завершении обучения", "Təhsil başa çatdıqdan sonra istifadəçi məlumatları silindi") + ": " + tx(e.name);
    return "";
  }
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
  const at = (x) => tx(x);

  function pushNote(n) { n.id = S.seq.note++; n.read = false; n.at = hmNow(); S.notes.unshift(n); emit("push", n); }
  function addLog(e) { e.at = hmNow(); S.log.unshift(e); }

  // ===== действия =====
  // родитель оформляет подписку: с баланса или картой
  function subscribe(how) {
    const t = myTariff();
    if (S.sub.active) return { ok: false, why: "active" };
    if (how === "bal" && S.balance < t.price) return { ok: false, why: "money" };
    if (how === "bal") S.balance = Math.round((S.balance - t.price) * 100) / 100;
    S.sub.active = true; S.sub.until = UNTIL; S.sub.how = how;
    S.notes.unshift({ id: S.seq.note++, k: "sub", t: t.id, sum: t.price, at: hmNow(), read: true });
    save(); emit("subscribed"); emit("change");
    return { ok: true };
  }
  function topUp(sum) { S.balance += sum; S.notes.unshift({ id: S.seq.note++, k: "topup", sum, at: hmNow(), read: true }); save(); emit("change"); }

  // ученица задаёт вопрос голосом: распознанный текст, ответ, лимит уменьшается
  function aiAsk() {
    if (!S.sub.active || aiLeft() <= 0) return null;
    const pair = AI[S.ai.chat.length % AI.length];
    const m = { id: S.ai.chat.length + 1, q: pair.q, a: pair.a, spoken: false, at: hmNow() };
    S.ai.chat.push(m); S.ai.used++; S.ai.req++; S.ai.cost = Math.round((S.ai.cost + 0.021) * 1000) / 1000;
    save(); emit("aiAsked", m); emit("change");
    return m;
  }
  function aiSpeak(id) {
    const m = S.ai.chat.find((x) => x.id === +id); if (!m) return;
    m.spoken = true; S.ai.cost = Math.round((S.ai.cost + 0.006) * 1000) / 1000;
    save(); emit("aiSpoken", m); emit("change");
  }

  // тест из банка вопросов: прогресс растёт, родителю уведомление
  function finishTest(subj, answers) {
    const list = answers.map((a) => ({ q: q(a.q), v: a.v }));
    const score = list.filter((x) => x.q && x.q.ok === x.v).length, of = list.length;
    const kid = me(), from = kid.prog[subj], to = Math.min(100, from + Math.round((score / of) * 8));
    kid.prog[subj] = to; kid.tests++;
    S.tests.unshift({ subj, score, of, at: n2("сегодня", "bu gün") });
    pushNote({ k: "test", subj, score, of, from, to });
    save(); emit("testDone", { score, of, from, to }); emit("change");
    return { score, of, from, to };
  }

  // банк вопросов
  function addQuestion(d, status) {
    const x = { id: "q" + S.seq.q++, subj: d.subj, author: TEA, status, text: d.text, opts: d.opts.slice(), ok: d.ok, when: n2("сегодня", "bu gün"), fresh: true };
    S.questions.unshift(x);
    save(); emit("qSubmitted", x); emit("change");
    return x;
  }
  function moderate(id, ok) {
    const x = q(id); if (!x || x.status !== "pending") return;
    x.status = ok ? "pub" : "draft"; x.returned = !ok; x.newPub = ok;
    addLog({ who: ADM, k: "mod", q: id, ok });
    save(); emit("qModerated", x); emit("change");
  }
  function submitDraft(id) { const x = q(id); if (!x) return; x.status = "pending"; x.returned = false; save(); emit("change"); }
  function addMaterial() {
    const m = { id: "m" + S.seq.m++, name: "Unit_5_Reading.pdf", kind: "pdf", size: "1,6 MB", status: "pending", author: TEA, fresh: true };
    S.materials.unshift(m); save(); emit("change"); return m;
  }
  function moderateMat(id, ok) {
    const m = S.materials.find((x) => x.id === id); if (!m) return;
    m.status = ok ? "pub" : "draft"; addLog({ who: ADM, k: "modm", name: m.name, ok });
    save(); emit("change");
  }

  // тарифы и лимиты меняет администратор: каждая правка пишется в журнал
  function applyTariff(id, d) {
    const t = tariff(id); if (!t) return 0;
    let n = 0; const what = [];
    [["price", "price"], ["ai", "ai"], ["dev", "dev"]].forEach(([f, k]) => {
      if (d[f] !== t[f]) { addLog({ who: ADM, k, t: id, from: t[f], to: d[f] }); n++; what.push([f, t[f], d[f]]); t[f] = d[f]; }
    });
    if (n && id === S.sub.tariff && S.sub.active) pushNote({ k: "tariff", t: id, what });
    if (n) { save(); emit("tariffApplied", { id, n }); emit("change"); }
    return n;
  }
  function setSetting(k, v) { S.set[k] = v; addLog({ who: ADM, k: "set", s: k, to: v }); save(); emit("change"); }
  // удаление данных пользователя по завершении обучения
  function deleteUser(id) {
    const x = user(id); if (!x || x.status === "deleted") return;
    const nm = Object.assign({}, x.name);
    x.status = "deleted"; x.prog = null; x.phone = "";
    addLog({ who: ADM, k: "del", name: nm });
    save(); emit("change");
  }
  function dropDevice(id) { S.devices = S.devices.filter((d) => d.id !== id); save(); emit("change"); }
  function readNotes() { let ch = false; S.notes.forEach((n) => { if (!n.read) { n.read = true; ch = true; } }); if (ch) { save(); emit("change"); } }

  load();
  App.store = {
    get S() { return S; }, TODAY, UNTIL, STU, PAR, TEA, ADM, SUBJ, NEWQ, AI,
    on, emit, save, reset,
    user, subject, sname, name, first, short, tariff, q, pool, pending, me, myTariff, aiLimit, aiLeft, unread, noteText, logText, at, opt, cut,
    subscribe, topUp, aiAsk, aiSpeak, finishTest, addQuestion, moderate, submitDraft, addMaterial, moderateMat, applyTariff, setSetting, deleteUser, dropDevice, readNotes,
  };
})(window.App);
