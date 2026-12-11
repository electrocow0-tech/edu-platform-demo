/* Оболочка: роли, навигация с плавной сменой экранов, окна, уведомления, язык, запуск. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, T = App.T, tx = App.tx, $ = (id) => document.getElementById(id);
  const UIKEY = "edu-ui-v2";
  const DEF = { deskRole: "teacher", desk: "bank", deskP: null, phoneRole: "student", phone: "sh", phoneP: null, introSeen: false, scn: { on: false, step: 0, min: false } };
  function loadUI() { try { const v = JSON.parse(localStorage.getItem(UIKEY) || "null"); if (v && v.desk) return v; } catch (e) { /* нет хранилища */ } return {}; }
  const ui = (App.ui = Object.assign(JSON.parse(JSON.stringify(DEF)), loadUI()));
  App.saveUI = () => { try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (e) { /* без сохранения */ } };
  const TMP0 = () => ({ bankF: "all", qf: null, tf: null, up: 0, uf: "all", ai: {}, test: null, pay: null, fresh: [], logFresh: false });
  App.tmp = TMP0();
  App.resetTmp = () => { App.tmp = TMP0(); };
  const n2 = (ru, az) => ({ ru, az });

  // ===== каталог опций (без цен) =====
  App.OPT = {
    live: { icon: "cal", t: n2("Расписание и живые занятия", "Cədvəl və canlı dərslər"), s: n2("Расписание групп и онлайн-уроки с преподавателем.", "Qrup cədvəli və müəllimlə onlayn dərslər."),
      d: n2("Расписание по группам и преподавателям, запись на живое занятие, ссылка на видеоурок прямо в кабинете ученика. Родитель видит, когда у ребёнка занятия.", "Qruplar və müəllimlər üzrə cədvəl, canlı dərsə yazılış, videodərs keçidi birbaşa şagird kabinetində. Valideyn övladının dərslərinin vaxtını görür.") },
    chat: { icon: "chat", chat: true, t: n2("Чат ученика с преподавателем", "Şagird və müəllim çatı"), s: n2("Вопросы по урокам и домашним заданиям.", "Dərslər və ev tapşırıqları üzrə suallar."),
      d: n2("Ученик пишет преподавателю прямо из урока или теста, преподаватель отвечает из своего кабинета. История переписки хранится, администратор может подключиться при споре.", "Şagird müəllimə birbaşa dərsdən və ya testdən yazır, müəllim öz kabinetindən cavab verir. Yazışma tarixçəsi saxlanılır, mübahisə olarsa administrator qoşula bilər.") },
    certs: { icon: "award", t: n2("Сертификаты", "Sertifikatlar"), s: n2("Сертификат с QR-кодом после курса.", "Kursdan sonra QR-kodlu sertifikat."),
      d: n2("По завершении курса ученик получает сертификат в PDF с номером и QR-кодом для проверки подлинности. Шаблон сертификата настраивает администратор.", "Kurs başa çatdıqda şagird nömrəli və həqiqiliyin yoxlanması üçün QR-kodlu PDF sertifikat alır. Sertifikat şablonunu administrator tənzimləyir.") },
    rating: { icon: "star", t: n2("Рейтинги и награды", "Reytinqlər və mükafatlar"), s: n2("Баллы, значки и рейтинг класса.", "Ballar, nişanlar və sinif reytinqi."),
      d: n2("Баллы за тесты и серии занятий без пропусков, значки за достижения, рейтинг внутри класса. Помогает удерживать интерес и продлевать подписку.", "Testlərə və buraxılmadan dərs seriyalarına görə ballar, nailiyyət nişanları, sinif daxilində reytinq. Marağı saxlamağa və abunəliyi uzatmağa kömək edir.") },
    mailing: { icon: "send", chat: true, t: n2("Рассылки родителям", "Valideynlərə bildiriş göndərişi"), s: n2("Новости и напоминания в мессенджер.", "Messencerə xəbərlər və xatırlatmalar."),
      d: n2("Администратор отправляет новость, напоминание об оплате или итоги месяца всем родителям, одному классу или выбранным семьям.", "Administrator xəbəri, ödəniş xatırlatmasını və ya ayın nəticələrini bütün valideynlərə, bir sinfə və ya seçilmiş ailələrə göndərir.") },
    analytics: { icon: "layers", t: n2("Аналитика по классам", "Siniflər üzrə analitika"), s: n2("Сравнение классов и слабые темы.", "Siniflərin müqayisəsi və zəif mövzular."),
      d: n2("Сравнение классов и групп по прогрессу, темы, в которых ошибаются чаще всего, ученики, у которых результаты пошли вниз. Выгрузка в Excel.", "Siniflərin və qrupların irəliləyişə görə müqayisəsi, ən çox səhv edilən mövzular, nəticələri aşağı düşən şagirdlər. Excel-ə ixrac.") },
    login: { icon: "shield", t: n2("Вход через госуслуги или банк", "Dövlət xidmətləri və ya bank ilə giriş"), s: n2("Подтверждённая личность без паролей.", "Parolsuz təsdiqlənmiş şəxsiyyət."),
      d: n2("Вход и подтверждение личности родителя через государственный портал или банковское приложение. Меньше фальшивых аккаунтов и передачи доступа.", "Valideynin dövlət portalı və ya bank tətbiqi vasitəsilə girişi və şəxsiyyətinin təsdiqi. Saxta hesablar və girişin ötürülməsi azalır.") },
  };
  function optHtml(k) {
    const o = App.OPT[k]; if (!o) return "";
    const chat = o.chat ? `<div class="chat-prev"><div class="bub">${k === "mailing" ? T("Уважаемые родители! Итоги декабря уже в кабинете: прогресс по предметам и результаты тестов.", "Hörmətli valideynlər! Dekabrın nəticələri artıq kabinetdədir: fənlər üzrə irəliləyiş və test nəticələri.") : T("Не понимаю, почему здесь an, а не a?", "Niyə burada a yox, an olduğunu başa düşmürəm?")}<small>${k === "mailing" ? T("Администрация · рассылка", "Administrasiya · göndəriş") : T("Амина · вопрос к уроку", "Amina · dərsə sual")}</small></div><div class="bub me">${k === "mailing" ? T("Спасибо, посмотрим", "Təşəkkürlər, baxarıq") : T("Потому что apple начинается с гласного звука", "Çünki apple sait səslə başlayır")}<small>${k === "mailing" ? T("родитель", "valideyn") : T("преподаватель", "müəllim")}</small></div></div>` : "";
    return `<div class="mh"><div class="mi">${u.icon(o.icon)}</div><div><h2>${u.esc(tx(o.t))}</h2><span class="opt" style="margin-top:6px">${u.icon("spark")}<span class="ol">${T("Дополнительная опция", "Əlavə opsiya")}</span></span></div><button class="x" type="button" data-act="closeAny" aria-label="${T("Закрыть", "Bağla")}">${u.icon("x")}</button></div><p>${u.esc(tx(o.d))}</p>${chat}<div class="note">${T("Не входит в первую версию. Добавляется по вашему выбору сразу или следующим этапом.", "İlk versiyaya daxil deyil. Seçiminizlə dərhal və ya növbəti mərhələdə əlavə olunur.")}</div>`;
  }

  // ===== плавная смена содержимого =====
  const TM = new Map();
  let navAt = { desk: 0, phone: 0 };
  function swap(view, html, scroller, after) {
    clearTimeout(TM.get(view));
    view.classList.add("out");
    TM.set(view, setTimeout(() => {
      view.innerHTML = html;
      if (scroller) scroller.scrollTop = 0;
      view.classList.remove("out"); view.classList.add("pre");
      void view.offsetHeight;
      if (after) after();
      view.classList.remove("pre");
    }, 130));
  }
  function put(view, html, after) { view.innerHTML = html; if (after) after(); }

  const ROLE = {
    teacher: () => ({ name: st.name(st.TEA), role: T("Преподаватель английского", "İngilis dili müəllimi") }),
    admin: () => ({ name: st.name(st.ADM), role: tx(st.user(st.ADM).title) }),
  };

  function setOn(sel, val) { document.querySelectorAll(sel).forEach((b) => b.classList.toggle("on", b.dataset.role === val)); }
  function chrome() {
    $("deskUrl").innerHTML = u.icon("lock") + "<span>" + T("платформа", "platforma") + u.NB + "/" + u.NB + u.esc(App.D.title(ui.desk)) + "</span>";
    $("deskWho").textContent = ROLE[ui.deskRole]().name;
    document.querySelector(".desk").classList.toggle("dark", ui.deskRole === "admin");
    setOn("#deskRoles button", ui.deskRole); setOn("#phoneRoles button", ui.phoneRole);
    $("parentDot").classList.toggle("show", st.unread().length > 0 && ui.phoneRole !== "parent");
    $("pcap").textContent = ui.phoneRole === "parent" ? T("Телефон мамы: подписка, баланс и успехи ребёнка", "Ananın telefonu: abunəlik, balans və övladın uğurları") : T("Телефон ученицы: приложение ставится как PWA, без магазина", "Şagirdin telefonu: tətbiq PWA kimi, mağazasız quraşdırılır");
  }
  // тексты оболочки: шапка, переключатели ролей, кнопки
  function shellText() {
    document.title = T("Учебная платформа · прототип", "Təhsil platforması · prototip");
    $("brandName").textContent = T("Учебная платформа", "Təhsil platforması");
    $("brandTag").textContent = T("прототип", "prototip");
    $("deskLbl").textContent = T("Компьютер:", "Kompüter:");
    const R = {
      teacher: [T("Преподаватель", "Müəllim"), T("вопросы, материалы", "suallar, materiallar")],
      admin: [T("Администратор", "Administrator"), T("тарифы, модерация", "tariflər, moderasiya")],
      student: [T("Ученик", "Şagird"), T("ИИ и тесты", "Sİ və testlər")],
      parent: [T("Родитель", "Valideyn"), T("оплата, успехи", "ödəniş, uğurlar")],
    };
    document.querySelectorAll("#deskRoles button, #phoneRoles button").forEach((b) => { const r = R[b.dataset.role]; b.querySelector(".rn").textContent = r[0]; b.querySelector("small").textContent = r[1]; });
    $("btnScn").innerHTML = u.icon("play") + "<span>" + T("Сценарий", "Ssenari") + "</span>";
    $("btnReset").innerHTML = u.icon("refresh") + "<span>" + T("Сбросить демо", "Demonu sıfırla") + "</span>";
    document.querySelectorAll("#langSw button").forEach((b) => b.classList.toggle("on", b.dataset.l === App.i18n.lang));
    document.querySelector(".desk").setAttribute("aria-label", T("Экран компьютера", "Kompüter ekranı"));
    document.querySelector(".pcol").setAttribute("aria-label", T("Экран телефона", "Telefon ekranı"));
  }
  function decorate() { if (App.scenario) App.scenario.decorate(); }

  function renderSide(anim) { const h = App.D.side(ui.deskRole, ui.desk, ROLE[ui.deskRole]()); anim ? swap($("side"), h, null) : put($("side"), h); }
  function renderDesk(anim) {
    if (!App.D.screens[ui.desk]) { ui.desk = App.D.homeOf(ui.deskRole); ui.deskP = null; }
    let h; try { h = App.D.screens[ui.desk](ui.deskP); } catch (e) { console.error(e); ui.desk = App.D.homeOf(ui.deskRole); ui.deskP = null; h = App.D.screens[ui.desk](); }
    anim ? swap($("deskView"), h, $("deskScroll"), decorate) : put($("deskView"), h, decorate);
    chrome();
  }
  function renderPhone(anim) {
    if (!App.P.screens[ui.phone]) { ui.phone = App.P.homeOf(ui.phoneRole); ui.phoneP = null; }
    if (ui.phoneRole === "parent" && ui.phone === "pnote") { const ids = st.unread().map((n) => n.id); if (ids.length) { App.tmp.fresh = App.tmp.fresh.concat(ids); st.readNotes(); } }
    let h; try { h = App.P.screens[ui.phone](ui.phoneP); } catch (e) { console.error(e); ui.phone = App.P.homeOf(ui.phoneRole); ui.phoneP = null; h = App.P.screens[ui.phone](); }
    $("ptabs").innerHTML = App.P.tabs(ui.phoneRole, ui.phone);
    anim ? swap($("phoneView"), h, $("phoneScroll"), decorate) : put($("phoneView"), h, decorate);
    chrome();
  }
  App.refresh = function (force) {
    const now = Date.now();
    if (force || now - navAt.desk > 320) {
      const a = document.activeElement;
      const typing = a && a.closest && a.closest("#deskView") && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
      if (!typing) { const sc = $("deskScroll").scrollTop; renderDesk(false); $("deskScroll").scrollTop = sc; }
    }
    if (force || now - navAt.phone > 320) {
      const a = document.activeElement;
      const typing = a && a.closest && a.closest("#phoneView") && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
      if (!typing) { const sc = $("phoneScroll").scrollTop; renderPhone(false); $("phoneScroll").scrollTop = sc; }
    }
    renderSide(false); chrome();
  };

  App.go = {
    desk(screen, p, role) {
      closeDesk();
      const roleChanged = role && role !== ui.deskRole;
      if (roleChanged) ui.deskRole = role;
      ui.desk = screen; ui.deskP = p == null ? null : p; navAt.desk = Date.now(); App.saveUI();
      renderDesk(true); renderSide(!!roleChanged);
      if (App.scenario) App.scenario.onNav();
    },
    phone(screen, p, role) {
      closeSheet(); if ((role || ui.phoneRole) !== "parent") $("push").classList.remove("show");
      const wasParent = ui.phoneRole === "parent";
      if (role) ui.phoneRole = role;
      if (ui.phone === "stest" && screen !== "stest" && App.tmp.test && App.tmp.test.done) App.tmp.test = null;
      ui.phone = screen; ui.phoneP = p == null ? null : p; navAt.phone = Date.now(); App.saveUI();
      const unread = st.unread();
      renderPhone(true);
      if (ui.phoneRole === "parent" && !wasParent && unread.length && screen !== "pnote") setTimeout(() => showPush(unread[0]), 420);
      if (App.scenario) App.scenario.onNav();
    },
  };

  // ===== окна: содержимое строкой или функцией (функция перерисуется при смене языка) =====
  const W = { drawer: null, modal: null, sheet: null, ov: null };
  const html = (k, h) => { W[k] = typeof h === "function" ? h : null; return typeof h === "function" ? h() : h; };
  function openDesk(kind, h, keep) {
    const el = $(kind), other = kind === "drawer" ? $("modal") : $("drawer");
    const body = html(kind, h);
    if (keep && el.classList.contains("show")) { const sc = el.scrollTop; el.innerHTML = body; el.scrollTop = sc; decorate(); return; }
    other.classList.remove("show"); el.innerHTML = body; el.scrollTop = 0;
    requestAnimationFrame(() => { el.classList.add("show"); $("deskDim").classList.add("show"); decorate(); });
  }
  function closeDesk() { $("drawer").classList.remove("show"); $("modal").classList.remove("show"); $("deskDim").classList.remove("show"); W.drawer = W.modal = null; }
  App.drawer = (h, keep) => openDesk("drawer", h, keep);
  App.modal = (h, keep) => openDesk("modal", h, keep);
  App.closeDesk = closeDesk;
  App.sheet = (h, keep) => {
    const s = $("psheet"), body = '<div class="grab"></div>' + html("sheet", h);
    if (keep && s.classList.contains("show")) { s.innerHTML = body; decorate(); return; }
    s.innerHTML = body; s.scrollTop = 0; requestAnimationFrame(() => { s.classList.add("show"); $("pdim").classList.add("show"); decorate(); });
  };
  function closeSheet() { $("psheet").classList.remove("show"); $("pdim").classList.remove("show"); W.sheet = null; }
  App.closeSheet = closeSheet;
  App.overlay = (h) => { $("ovCard").innerHTML = html("ov", h); $("ov").classList.add("show"); };
  App.closeOverlay = () => { $("ov").classList.remove("show"); W.ov = null; };
  let toastT = 0;
  App.toast = (text, ic) => { const t = $("toast"); t.innerHTML = u.icon(ic || "check") + "<span>" + u.esc(text) + "</span>"; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200); };
  App.opt = (k, inPhone) => (inPhone ? App.sheet(() => optHtml(k).replace('data-act="closeAny"', 'data-act="closeSheet"')) : App.modal(() => optHtml(k)));

  // ===== уведомление на телефоне родителя =====
  let pushT = 0;
  function showPush(n) {
    const p = $("push");
    p.innerHTML = `<span class="mk">${u.icon("cap")}</span><div><b>${T("Учебная платформа", "Təhsil platforması")}</b><p>${u.esc(st.noteText(n))}</p></div><small>${T("сейчас", "indi")}</small>`;
    p.classList.remove("show"); void p.offsetWidth; p.classList.add("show");
    clearTimeout(pushT); pushT = setTimeout(() => p.classList.remove("show"), 6000);
  }
  st.on("push", (n) => { if (ui.phoneRole === "parent") showPush(n); chrome(); });

  // ===== смена языка: перерисовываем всё, открытые окна тоже =====
  App.i18n.on(() => {
    shellText();
    renderSide(true); renderDesk(true); renderPhone(true);
    if (W.modal && $("modal").classList.contains("show")) openDesk("modal", W.modal, true);
    if (W.drawer && $("drawer").classList.contains("show")) openDesk("drawer", W.drawer, true);
    if (W.sheet && $("psheet").classList.contains("show")) App.sheet(W.sheet, true);
    if (W.ov && $("ov").classList.contains("show")) $("ovCard").innerHTML = W.ov();
    $("push").classList.remove("show");
    if (App.scenario) { App.scenario.render(); setTimeout(App.scenario.decorate, 160); }
  });

  // ===== обработчики =====
  const acts = (App.acts = Object.assign(App.acts || {}, {
    deskRole: (d) => { if (d.role !== ui.deskRole) App.go.desk(App.D.homeOf(d.role), null, d.role); },
    phoneRole: (d) => { if (d.role !== ui.phoneRole) App.go.phone(App.P.homeOf(d.role), null, d.role); },
    d: (d) => App.go.desk(d.s, d.p || null, d.role || null),
    p: (d) => App.go.phone(d.s, d.p || null, d.role || null),
    lang: (d) => App.i18n.set(d.l),
    closeDesk: () => closeDesk(),
    closeSheet: () => closeSheet(),
    closeAny: () => { closeDesk(); closeSheet(); App.closeOverlay(); },
    opt: (d, el) => App.opt(d.k, !!el.closest(".screen")),
    toast: (d) => App.toast(d.t, d.i),
    pushOpen: () => { $("push").classList.remove("show"); if (ui.phoneRole === "parent") App.go.phone("pnote"); },
    reset: () => App.overlay(() => `<span class="opt">${u.icon("refresh")}<span class="ol">${T("Сброс", "Sıfırlama")}</span></span><h2>${T("Начать демо заново?", "Demonu yenidən başlatmaq?")}</h2><p>${T("Все изменения, которые вы сделали в прототипе, пропадут, данные вернутся к исходным.", "Prototipdə etdiyiniz bütün dəyişikliklər silinəcək, məlumatlar ilkin vəziyyətə qayıdacaq.")}</p><div class="of"><button class="btn pri lg" type="button" data-act="resetYes">${T("Сбросить", "Sıfırla")}</button><button class="btn lg" type="button" data-act="closeAny">${T("Отмена", "Ləğv et")}</button></div>`),
    resetYes: () => {
      App.closeOverlay(); closeDesk(); closeSheet(); $("push").classList.remove("show");
      st.reset(); Object.assign(ui, JSON.parse(JSON.stringify(DEF)), { introSeen: true }); App.tmp = TMP0();
      App.saveUI(); renderSide(true); renderDesk(true); renderPhone(true); chrome();
      if (App.scenario) App.scenario.render();
      App.toast(T("Демо сброшено, данные вернулись к исходным", "Demo sıfırlandı, məlumatlar ilkin vəziyyətə qayıtdı"), "refresh");
    },
  }));
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]"); if (!el) return;
    const fn = acts[el.dataset.act]; if (!fn) return;
    e.preventDefault(); fn(el.dataset, el, e);
  });
  document.addEventListener("input", (e) => {
    const el = e.target.closest("[data-in]"); if (!el) return;
    const fn = App.ins && App.ins[el.dataset.in]; if (fn) fn(el.value, el, e);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDesk(); closeSheet(); App.closeOverlay(); }
    if (e.key === "Enter") { const el = e.target.closest && e.target.closest("[data-enter]"); if (el) { const b = document.querySelector(el.dataset.enter); if (b && !b.disabled) b.click(); } }
  });

  // изменения данных → мягкая перерисовка
  let refT = 0;
  st.on("change", () => { clearTimeout(refT); refT = setTimeout(() => App.refresh(), 0); });

  // часы в строке состояния
  function clock() { const d = new Date(); $("clock").textContent = d.getHours() + ":" + u.pad(d.getMinutes()); }
  clock(); setInterval(clock, 20000);

  // ===== запуск =====
  function intro() {
    return `<span class="opt">${u.icon("spark")}<span class="ol">${T("Прототип", "Prototip")}</span></span>
      <h2>${T("Учебная платформа: как это будет работать", "Təhsil platforması: necə işləyəcək")}</h2>
      <p>${T("Это кликабельный прототип. Слева компьютер преподавателя или администратора, справа телефон ученика или родителя. Всё, что вы нажимаете, сразу видно у других ролей.", "Bu kliklənən prototipdir. Solda müəllimin və ya administratorun kompüteri, sağda şagirdin və ya valideynin telefonu. Basdığınız hər şey dərhal digər rollarda görünür.")}</p>
      <ul><li>${T("Родитель оформляет подписку с внутреннего баланса", "Valideyn daxili balansdan abunə olur")}</li><li>${T("Ученик спрашивает голосового ИИ-репетитора и проходит тесты", "Şagird səsli Sİ-repetitordan soruşur və testlər keçir")}</li><li>${T("Преподаватель пополняет банк вопросов, администратор проверяет и публикует", "Müəllim suallar bankını doldurur, administrator yoxlayır və dərc edir")}</li><li>${T("Тарифы и лимиты меняются в админке без программиста", "Tariflər və limitlər admin panelində proqramçısız dəyişir")}</li></ul>
      <p class="hint">${u.icon("info")}<span>${T("Вашу категорию мы пока не знаем: предметы и материалы здесь для примера, после ТЗ подставим ваши.", "Sizin kateqoriyanı hələ bilmirik: fənlər və materiallar burada nümunə üçündür, texniki tapşırıqdan sonra sizinkiləri qoyacağıq.")}</span></p>
      <p class="muted">${T("Данные вымышленные. Можно смело нажимать всё подряд: кнопка «Сбросить демо» вернёт всё как было. Язык меняется переключателем RU / AZ вверху.", "Məlumatlar uydurmadır. Hər şeyi cəsarətlə basa bilərsiniz: «Demonu sıfırla» düyməsi hər şeyi əvvəlki kimi qaytaracaq. Dil yuxarıdakı RU / AZ açarı ilə dəyişir.")}</p>
      <div class="of"><button class="btn pri lg" type="button" data-act="scnStart">${u.icon("play")}${T("Пройти сценарий, 3 минуты", "Ssenarini keç, 3 dəqiqə")}</button><button class="btn lg" type="button" data-act="introClose">${T("Осмотреться самостоятельно", "Özüm baxım")}</button></div>`;
  }
  $("brandMark").innerHTML = u.icon("cap");
  shellText();
  renderSide(false); renderDesk(false); renderPhone(false); chrome();
  if (App.scenario) App.scenario.init();
  if (!ui.introSeen) setTimeout(() => App.overlay(intro), 350);
  App.intro = () => App.overlay(intro);
  acts.introClose = () => { ui.introSeen = true; App.saveUI(); App.closeOverlay(); };
  // показываем страницу, когда готовы и шрифт, и интерфейс: без пустых кнопок и сдвигов
  window.__ar = 1; if (window.__fr) document.documentElement.classList.remove("fl");
})(window.App);
