/* Сценарий: от оплаты подписки родителем до изменения тарифа администратором.
   Затемняет экран, подсвечивает нужный элемент и показывает рядом подсказку «что сделать сейчас».
   Из сценария можно выйти в любой момент. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, I = u.icon, E = u.esc, T = App.T, tx = App.tx;
  const $ = (id) => document.getElementById(id);
  const sc = () => App.ui.scn;
  const q = (sel) => document.querySelector(sel);
  const X = (ru, az) => ({ ru, az });
  const NEXT = () => ({ act: "scnNext", actLabel: T("Дальше", "Davam"), pri: true });
  const sheetOpen = () => $("psheet").classList.contains("show");
  const modalOpen = () => $("modal").classList.contains("show");
  // телефон или компьютер не на том экране: подсказываем дорогу
  function phoneAt(role, tab, name) {
    if (App.ui.phoneRole !== role) return { sel: `#phoneRoles [data-role="${role}"]`, tip: role === "parent" ? T("Переключите телефон на родителя", "Telefonu valideynə keçirin") : T("Переключите телефон на ученика", "Telefonu şagirdə keçirin") };
    if (App.ui.phone !== tab) return { sel: `#ptabs [data-tab="${tab}"]`, tip: T(`Откройте вкладку «${name.ru}»`, `«${name.az}» bölməsini açın`) };
    return null;
  }
  function deskAt(role, screen, name) {
    if (App.ui.deskRole !== role) return { sel: `#deskRoles [data-role="${role}"]`, tip: role === "admin" ? T("Переключите компьютер на администратора", "Kompüteri administratora keçirin") : T("Переключите компьютер на преподавателя", "Kompüteri müəllimə keçirin") };
    if (App.ui.desk !== screen) return { sel: `#side [data-nav="${screen}"]`, tip: T(`Откройте «${name.ru}»`, `«${name.az}» bölməsini açın`) };
    return null;
  }
  const freshQ = () => st.S.questions.find((x) => x.fresh);
  const formReady = () => { const f = App.tmp.qf; return !!f && tx(f.text).trim().length >= 5 && f.opts.every((o) => String(o).trim()) && f.ok >= 0; };
  const nowLog = (e) => typeof e.at === "string" && /^\d\d:\d\d$/.test(e.at);

  // Каждый шаг: что показать (go) и подсказка для текущего состояния (hint → {sel, tip, act, actLabel})
  const STEPS = [
    { k: "sub", who: ["wallet", X("Родитель", "Valideyn")], t: X("Родитель оформляет подписку", "Valideyn abunə olur"),
      p: X("Справа телефон Лейлы, мамы Амины. Она оплачивает тариф «Стандарт» с внутреннего баланса платформы.", "Sağda Aminanın anası Leylanın telefonu. O, «Standart» tarifini platformanın daxili balansından ödəyir."),
      go: () => App.go.phone("psub", null, "parent"),
      hint: () => {
        if (st.S.sub.active) return null;
        const w = phoneAt("parent", "psub", X("Подписка", "Abunəlik")); if (w) return w;
        if (!sheetOpen()) return { sel: '#phoneView [data-hl="sub-btn"]', tip: T("Тариф «Стандарт»: 29 AZN в месяц. Нажмите «Оформить подписку».", "«Standart» tarifi: ayda 29 AZN. «Abunə ol» düyməsini basın.") };
        if (App.tmp.pay !== "bal" && App.tmp.pay !== "card") return { sel: '#psheet [data-hl="pay-bal"]', tip: T("Оплатим с внутреннего баланса: на нём 45 AZN.", "Daxili balansdan ödəyək: orada 45 AZN var.") };
        return { sel: '#psheet [data-hl="pay-go"]', tip: T("Подтвердите оплату.", "Ödənişi təsdiqləyin.") };
      } },
    { k: "ai", who: ["mic", X("Ученик", "Şagird")], t: X("Вопрос голосовому ИИ-репетитору", "Səsli Sİ-repetitora sual"),
      p: X("У Амины подписка уже активна, репетитор открылся. Она спрашивает голосом, получает ответ текстом и слушает его.", "Aminanın abunəliyi artıq aktivdir, repetitor açıldı. O, səslə soruşur, cavabı mətnlə alır və dinləyir."),
      go: () => App.go.phone("sai", null, "student"),
      hint: () => {
        const w = phoneAt("student", "sai", X("Репетитор", "Repetitor")); if (w) return w;
        const a = App.tmp.ai || {}, chat = st.S.ai.chat;
        if (a.ph === "listen" || a.ph === "think") return null;
        if (!chat.length) return { sel: '#phoneView [data-hl="ai-mic"]', tip: T("Нажмите на микрофон и «задайте вопрос голосом»: прототип покажет распознанный текст.", "Mikrofona basın və «sualı səslə verin»: prototip tanınmış mətni göstərəcək.") };
        if (!chat.some((m) => m.spoken)) return { sel: '#phoneView [data-hl="ai-say"]', tip: T("Ответ пришёл текстом, лимит запросов уже уменьшился. Нажмите «Озвучить».", "Cavab mətnlə gəldi, sorğu limiti artıq azaldı. «Səsləndir» düyməsini basın.") };
        return null;
      } },
    { k: "test", who: ["test", X("Ученик", "Şagird")], t: X("Тест из банка вопросов", "Suallar bankından test"),
      p: X("Тест собирается из вопросов, которые преподаватели опубликовали в банке. После теста прогресс по предмету растёт.", "Test müəllimlərin bankda dərc etdiyi suallardan yığılır. Testdən sonra fənn üzrə irəliləyiş artır."),
      go: () => App.go.phone("stest", null, "student"),
      hint: () => {
        const t = App.tmp.test;
        if (t && t.done) return null;
        const w = phoneAt("student", "stest", X("Тесты", "Testlər")); if (w) return w;
        if (!t || !t.qs) return { sel: '#phoneView [data-hl="test-start"]', tip: T("Нажмите «Начать тест».", "«Testə başla» düyməsini basın.") };
        const x = st.q(t.qs[t.i]);
        if (t.picked == null) return { sel: '#phoneView [data-hl="test-opts"]', tip: T(`Вопрос ${t.i + 1} из ${t.qs.length}. Выберите ответ, правильный: «${x.opts[x.ok]}».`, `Sual ${t.i + 1} / ${t.qs.length}. Cavabı seçin, düzgünü: «${x.opts[x.ok]}».`), act: "scnAns", actLabel: T("Ответить за меня", "Mənim yerimə cavab ver") };
        return { sel: '#phoneView [data-hl="test-next"]', tip: t.i + 1 < t.qs.length ? T("Переходите к следующему вопросу.", "Növbəti suala keçin.") : T("Завершите тест: результат сразу уйдёт родителю.", "Testi bitirin: nəticə dərhal valideynə gedəcək.") };
      } },
    { k: "parent", who: ["bell", X("Родитель", "Valideyn")], t: X("Родитель видит результат", "Valideyn nəticəni görür"),
      p: X("Маме пришло уведомление с результатом теста, а в её кабинете обновился прогресс ребёнка.", "Anaya test nəticəsi ilə bildiriş gəldi, kabinetində isə övladının irəliləyişi yeniləndi."),
      go: () => App.go.phone("ph", null, "parent"), manual: true,
      hint: () => phoneAt("parent", "ph", X("Ребёнок", "Övlad")) || Object.assign({ sel: '#phoneView [data-hl="ph-prog"]', tip: T("Прогресс по английскому уже вырос. Уведомление лежит во вкладке «Уведомления».", "İngilis dili üzrə irəliləyiş artıq artıb. Bildiriş «Bildirişlər» bölməsindədir.") }, NEXT()) },
    { k: "newq", who: ["edit", X("Преподаватель", "Müəllim")], t: X("Преподаватель создаёт вопрос", "Müəllim sual yaradır"),
      p: X("Тимур Алиев добавляет в банк новый вопрос. Сразу к ученикам он не попадёт: сначала проверка администратором.", "Timur Əliyev banka yeni sual əlavə edir. Sual şagirdlərə dərhal getməyəcək: əvvəlcə administrator yoxlayır."),
      go: () => App.go.desk("bank", null, "teacher"),
      hint: () => {
        const f = freshQ();
        if (f && f.status !== "draft") return null;
        if (f && f.status === "draft" && !modalOpen()) return deskAt("teacher", "bank", X("Банк вопросов", "Suallar bankı")) || { sel: `#deskView [data-q="${f.id}"] [data-act="qSend"]`, tip: T("Вопрос в черновиках. Отправьте его на проверку.", "Sual qaralamalardadır. Onu yoxlamaya göndərin.") };
        if (!modalOpen()) return deskAt("teacher", "bank", X("Банк вопросов", "Suallar bankı")) || { sel: '#deskView [data-hl="q-new"]', tip: T("Нажмите «Новый вопрос».", "«Yeni sual» düyməsini basın.") };
        if (!formReady()) return { sel: '#modal [data-hl="qf-text"]', tip: T("Напишите вопрос и четыре варианта ответа, отметьте правильный. Или заполните форму одной кнопкой.", "Sualı və dörd cavab variantını yazın, düzgününü qeyd edin. Ya da formanı bir düymə ilə doldurun."), act: "qFill", actLabel: T("Заполнить за меня", "Mənim yerimə doldur") };
        return { sel: '#modal [data-hl="qf-send"]', tip: T("Отправьте вопрос администратору на проверку.", "Sualı administratorun yoxlamasına göndərin.") };
      } },
    { k: "approve", who: ["check", X("Администратор", "Administrator")], t: X("Администратор одобряет вопрос", "Administrator sualı təsdiqləyir"),
      p: X("Нармин проверяет вопрос и публикует его. Справа телефон Амины: вопрос сразу появится в её тестах.", "Nərmin sualı yoxlayır və dərc edir. Sağda Aminanın telefonu: sual dərhal onun testlərində görünəcək."),
      go: () => { App.go.desk("moder", null, "admin"); App.tmp.test = null; App.go.phone("stest", null, "student"); },
      hint: () => {
        const f = freshQ(); if (!f || f.status === "pub") return null;
        const w = deskAt("admin", "moder", X("Модерация", "Moderasiya")); if (w) return w;
        if (f.status === "draft") return { sel: "#deskView .qlist", tip: T("Вопрос вернулся преподавателю. Для сценария отправим его на проверку ещё раз.", "Sual müəllimə qayıtdı. Ssenari üçün onu yenidən yoxlamaya göndərək."), act: "scnResend", actLabel: T("Отправить снова", "Yenidən göndər") };
        return { sel: `#deskView [data-hl="mod-ok-${f.id}"]`, tip: T("Вопрос Тимура Алиева на проверке. Нажмите «Одобрить».", "Timur Əliyevin sualı yoxlamadadır. «Təsdiqlə» düyməsini basın.") };
      } },
    { k: "tariff", who: ["coin", X("Администратор", "Administrator")], t: X("Лимит тарифа меняется без программиста", "Tarif limiti proqramçısız dəyişir"),
      p: X("Администратор поднимает лимит запросов к ИИ на тарифе «Стандарт». Изменение пишется в журнал, а у родителя сразу новая цифра.", "Administrator «Standart» tarifində Sİ sorğu limitini artırır. Dəyişiklik jurnala yazılır, valideyndə isə dərhal yeni rəqəm görünür."),
      go: () => { App.go.desk("tariffs", null, "admin"); App.go.phone("psub", null, "parent"); },
      hint: () => {
        if (st.S.log.some((e) => nowLog(e) && ["price", "ai", "dev"].includes(e.k))) return null;
        const w = deskAt("admin", "tariffs", X("Тарифы и лимиты", "Tariflər və limitlər")); if (w) return w;
        const d = App.tmp.tf, t = st.tariff("std");
        if (d && d.id !== "std") return { sel: '#deskView [data-act="tfPick"][data-k="std"]', tip: T("Выберите тариф «Стандарт».", "«Standart» tarifini seçin.") };
        if (!d || (d.price === t.price && d.ai === t.ai && d.dev === t.dev)) return { sel: '#deskView [data-hl="tf-ai"]', tip: T("Поднимем лимит с 30 до 40 запросов в день: нажмите «+» два раза.", "Limiti gündə 30-dan 40 sorğuya qaldıraq: «+» düyməsini iki dəfə basın."), act: "scnAi", actLabel: T("Сделать 40", "40 et") };
        return { sel: '#deskView [data-hl="tf-apply"]', tip: T("Примените изменения.", "Dəyişiklikləri tətbiq edin.") };
      } },
    { k: "seen", who: ["user", X("Родитель", "Valideyn")], t: X("У родителя уже новые цифры", "Valideyndə artıq yeni rəqəmlər var"),
      p: X("Запись появилась в журнале изменений, а в кабинете родителя тариф показывает новый лимит. Программист не понадобился.", "Qeyd dəyişikliklər jurnalında göründü, valideynin kabinetində isə tarif yeni limiti göstərir. Proqramçı lazım olmadı."),
      go: () => App.go.phone("psub", null, "parent"), manual: true,
      hint: () => phoneAt("parent", "psub", X("Подписка", "Abunəlik")) || Object.assign({ sel: '#phoneView [data-hl="psub-plan"]', tip: T("Новый лимит запросов к ИИ уже у родителя. Слева запись в журнале изменений.", "Yeni Sİ sorğu limiti artıq valideyndədir. Solda dəyişikliklər jurnalında qeyd var.") }, NEXT()) },
    { k: "end", who: ["spark", X("Готово", "Hazırdır")], t: X("Что входит в первую версию", "İlk versiyaya nələr daxildir"),
      p: X("Вы прошли путь от оплаты подписки до изменения тарифа. В «Что входит» собраны функции первой версии и опции на выбор.", "Siz abunə ödənişindən tarifin dəyişməsinə qədər yolu keçdiniz. «Nələr daxildir» bölməsində ilk versiyanın funksiyaları və seçim üçün opsiyalar toplanıb."),
      go: () => { App.go.desk("included", null, "teacher"); App.go.phone("sh", null, "student"); }, final: true, hint: () => null },
  ];
  const N = STEPS.length - 1;

  // ---------- нижняя панель ----------
  function dock() {
    const s = sc(), el = $("dock");
    let h;
    if (!s.on) {
      h = `<div class="free"><span>${T("Прототип для обсуждения. Данные вымышленные.", "Müzakirə üçün prototip. Məlumatlar uydurmadır.")}</span><button class="btn sm" type="button" data-act="scnStart">${I("play")}${T("Пройти сценарий", "Ssenarini keç")}</button></div>`;
    } else {
      const step = STEPS[s.step], pct = Math.round((Math.min(s.step, N) / N) * 100);
      h = `<div class="stp" style="--p:${pct}"><span>${step.final ? I("check") : s.step + 1 + "/" + N}</span></div>
        <div class="txt"><h4><span class="tt">${E(tx(step.t))}</span><span class="who">${I(step.who[0])}${E(tx(step.who[1]))}</span></h4><p>${E(tx(step.p))}</p></div>
        <div class="acts">${step.final ? `<button class="btn pri" type="button" data-act="scnEnd">${I("check")}${T("Завершить", "Bitir")}</button>` : `<button class="btn" type="button" data-act="scnShow">${T("Показать, где", "Yerini göstər")}</button>`}
          ${step.manual ? `<button class="btn pri" type="button" data-act="scnNext">${T("Дальше", "Davam")}</button>` : ""}
          ${step.final ? "" : `<button class="btn ghost" type="button" data-act="scnEnd" title="${T("Выйти из сценария", "Ssenaridən çıx")}">${I("exit")}${T("Выйти", "Çıx")}</button>`}</div>`;
    }
    if (el.dataset.k === (s.on ? "s" + s.step : "off")) { el.innerHTML = h; return; }
    el.dataset.k = s.on ? "s" + s.step : "off";
    el.classList.add("out");
    setTimeout(() => { el.innerHTML = h; el.classList.remove("out"); el.classList.add("pre"); void el.offsetHeight; el.classList.remove("pre"); }, 130);
  }

  // ---------- подсветка и подсказка ----------
  const spot = document.createElement("div"); spot.className = "spot";
  const coach = document.createElement("div"); coach.className = "coach"; coach.setAttribute("role", "status");
  document.body.append(spot, coach);
  let cur = null, curKey = "", curHtml = "", coachMode = "", scrolledFor = "";

  // ближайший прокручиваемый контейнер элемента (телефон, окно, шторка) или вся страница
  function scrollBox(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 2) return p;
    }
    return null;
  }
  function reveal(el) {
    const box = scrollBox(el), r = el.getBoundingClientRect();
    if (box) {
      const c = box.getBoundingClientRect();
      if (r.top < c.top + 16 || r.bottom > c.bottom - 16) box.scrollTo({ top: box.scrollTop + (r.top - c.top) - c.height * 0.3, behavior: "smooth" });
    }
    const r2 = el.getBoundingClientRect();
    if (r2.top < 70 || r2.bottom > innerHeight - 100) window.scrollTo({ top: scrollY + r2.top - innerHeight * 0.35, behavior: "smooth" });
  }
  // прокручиваем чуть позже: перерисовка экрана сначала возвращает прежнюю прокрутку
  function scrollToTarget(el, key) { if (scrolledFor === key) return; scrolledFor = key; setTimeout(() => { if (el.isConnected) reveal(el); }, 40); }

  // видимая часть элемента: обрезаем по всем предкам с overflow и по окну браузера
  function visible(el) {
    const r = el.getBoundingClientRect();
    let t = r.top, b = r.bottom, l = r.left, rt = r.right, box = null;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowY !== "visible" || cs.overflowX !== "visible") {
        const c = p.getBoundingClientRect();
        if (!box) box = c;
        t = Math.max(t, c.top); b = Math.min(b, c.bottom); l = Math.max(l, c.left); rt = Math.min(rt, c.right);
      }
    }
    t = Math.max(t, 0); b = Math.min(b, innerHeight);
    // видна только узкая полоска или ничего: считаем, что элемент за краем
    if (b - t < Math.min(28, r.height * 0.5)) {
      const c = box || { top: 0, bottom: innerHeight, left: 0, right: innerWidth };
      const clip = { top: Math.max(c.top, 0), bottom: Math.min(c.bottom, innerHeight), left: c.left, right: c.right };
      const dir = r.top + r.height / 2 < (clip.top + clip.bottom) / 2 ? "up" : "down";
      return { off: true, dir, clip };
    }
    return { off: false, r: { left: l, top: t, right: rt, bottom: b, width: rt - l, height: b - t } };
  }
  function setCoach(mode, dir) {
    const key = mode + (dir || "");
    if (coachMode === key) return;
    coachMode = key;
    coach.innerHTML = mode === "on" ? curHtml
      : `<i class="arw"></i><small>${T(`Шаг ${sc().step + 1} из ${N}`, `Addım ${sc().step + 1} / ${N}`)}</small><p>${dir === "up" ? T("Нужный элемент выше. Прокрутите вверх или нажмите «Показать».", "Lazımi element yuxarıdadır. Yuxarı sürüşdürün və ya «Göstər» düyməsini basın.") : T("Нужный элемент ниже. Прокрутите вниз или нажмите «Показать».", "Lazımi element aşağıdadır. Aşağı sürüşdürün və ya «Göstər» düyməsini basın.")}</p><div class="ca"><button class="btn sm pri" type="button" data-act="scnFocus">${I(dir === "up" ? "back" : "chevron")}${T("Показать", "Göstər")}</button></div>`;
    const a = coach.querySelector(".ca .ic"); if (a && mode !== "on") a.style.transform = "rotate(90deg)";
  }
  function hide() { spot.classList.remove("show"); coach.classList.remove("show"); cur = null; curKey = ""; coachMode = ""; }
  function decorate() {
    const s = sc();
    if (!s.on || $("ov").classList.contains("show")) { hide(); return; }
    const step = STEPS[s.step], h = step && step.hint && step.hint();
    const el = h && q(h.sel);
    if (!el) { hide(); return; }
    const key = s.step + "|" + h.sel + "|" + h.tip + "|" + App.i18n.lang;
    cur = el;
    if (key !== curKey) {
      curKey = key; coachMode = "";
      curHtml = `<i class="arw"></i><small>${T(`Шаг ${s.step + 1} из ${N}`, `Addım ${s.step + 1} / ${N}`)} · ${E(tx(step.who[1]))}</small><p>${E(h.tip)}</p>${h.act ? `<div class="ca"><button class="btn sm${h.pri ? " pri" : ""}" type="button" data-act="${h.act}">${E(h.actLabel)}</button></div>` : ""}`;
      scrollToTarget(el, s.step + "|" + h.sel);
    }
    place(true);
  }
  let last = "";
  function place(force) {
    if (!cur || !cur.isConnected) { if (cur) decorate(); return; }
    const v = visible(cur);
    const sig = v.off ? "off" + v.dir + Math.round(v.clip.top) + Math.round(v.clip.left) : [v.r.left, v.r.top, v.r.width, v.r.height].map(Math.round).join(",");
    if (!force && sig === last) return;
    last = sig;
    const W = innerWidth, H = innerHeight, cw = Math.min(300, W - 24), gap = 16;
    coach.style.width = cw + "px";
    let side, x, y, ax, ay;
    if (v.off) {
      // элемент прокручен за край: снимаем затемнение, подсказка у края контейнера
      spot.classList.remove("show");
      setCoach("off", v.dir);
      const ch = coach.offsetHeight || 110, c = v.clip;
      x = (c.left + c.right) / 2 - cw / 2;
      if (v.dir === "up") { side = "b"; y = c.top + 12; } else { side = "t"; y = c.bottom - ch - 12; }
      ax = (c.left + c.right) / 2; ay = null;
    } else {
      setCoach("on");
      const r = v.r, pad = 6;
      Object.assign(spot.style, { transform: `translate3d(${r.left - pad}px,${r.top - pad}px,0)`, width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
      spot.classList.add("show");
      const ch = coach.offsetHeight || 110;
      if (r.left - cw - gap > 8) { side = "l"; x = r.left - cw - gap; y = r.top + r.height / 2 - ch / 2; }
      else if (r.right + cw + gap < W - 8) { side = "r"; x = r.right + gap; y = r.top + r.height / 2 - ch / 2; }
      else if (r.bottom + ch + gap < H - 8) { side = "b"; x = r.left + r.width / 2 - cw / 2; y = r.bottom + gap; }
      else { side = "t"; x = r.left + r.width / 2 - cw / 2; y = r.top - ch - gap; }
      ax = r.left + r.width / 2; ay = r.top + r.height / 2;
    }
    const ch = coach.offsetHeight || 110;
    // подсказка не должна заходить на нижнюю панель: там её кнопки не нажать
    const floor = Math.min(H, Math.max(200, $("dock").getBoundingClientRect().top));
    x = Math.max(8, Math.min(W - cw - 8, x)); y = Math.max(8, Math.min(floor - ch - 8, y));
    coach.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; coach.dataset.side = side;
    const arw = coach.querySelector(".arw");
    if (arw) {
      if (side === "l" || side === "r") { arw.style.top = Math.max(14, Math.min(ch - 26, ay - y - 6)) + "px"; arw.style.left = ""; }
      else { arw.style.left = Math.max(14, Math.min(cw - 26, ax - x - 6)) + "px"; arw.style.top = ""; }
    }
    coach.classList.add("show");
  }
  function loop() { if (App.ui && sc().on) place(false); requestAnimationFrame(loop); }
  addEventListener("resize", () => place(true));

  // ---------- шаги ----------
  let advT = 0;
  function goStep(i, delay) {
    clearTimeout(advT);
    const run = () => { sc().step = Math.min(i, N); App.saveUI(); dock(); STEPS[sc().step].go(); setTimeout(decorate, 420); setTimeout(() => check("enter"), 480); };
    if (delay) { hide(); advT = setTimeout(run, delay); } else run();
  }
  // выполнен ли шаг прямо сейчас; null: шаг закрывается кнопкой «Дальше»
  function stepDone(k) {
    const f = freshQ();
    if (k === "sub") return st.S.sub.active;
    if (k === "ai") return st.S.ai.chat.some((m) => m.spoken);
    if (k === "test") return st.S.tests.some((t) => t.at && t.at.ru === "сегодня");
    if (k === "newq") return !!f && f.status !== "draft";
    if (k === "approve") return !!f && f.status === "pub";
    if (k === "tariff") return st.S.log.some((e) => nowLog(e) && ["price", "ai", "dev"].includes(e.k));
    return null;
  }
  const WAIT = { enter: 500, subscribed: 1700, aiSpoken: 2600, testDone: 2200, qSubmitted: 1500, qModerated: 1900, tariffApplied: 1700 };
  function check(ev) {
    const s = sc(); if (!s.on) return;
    if (WAIT[ev]) {
      const done = stepDone(STEPS[s.step].k);
      if (done === true) { goStep(s.step + 1, WAIT[ev]); return; }
      if (done === false) clearTimeout(advT);
    }
    setTimeout(decorate, 60);
  }
  // после любого клика или ввода пересчитываем подсказку (новое поле, открытое окно)
  document.addEventListener("click", () => { if (!App.ui || !sc().on) return; setTimeout(decorate, 40); setTimeout(() => sc().on && decorate(), 380); }, true);
  document.addEventListener("input", () => { if (App.ui && sc().on) setTimeout(decorate, 30); }, true);

  function start() {
    App.closeOverlay(); App.ui.introSeen = true;
    const s = sc(); s.on = true; s.step = 0;
    // сценарий всегда начинается с исходных данных
    App.closeDesk(); App.closeSheet(); st.reset(); App.resetTmp(); scrolledFor = "";
    App.saveUI(); goStep(0);
  }
  function stop(silent) {
    clearTimeout(advT); const s = sc(); s.on = false; App.saveUI(); dock(); hide();
    if (!silent) App.toast(T("Сценарий закрыт. Запустить снова можно кнопкой «Сценарий» вверху", "Ssenari bağlandı. Yuxarıdakı «Ssenari» düyməsi ilə yenidən başlatmaq olar"), "info");
  }

  Object.assign(App.acts, {
    scnStart: () => start(),
    scnOpen: () => { if (sc().on) { scrolledFor = ""; STEPS[sc().step].go(); setTimeout(decorate, 420); } else start(); },
    scnShow: () => { scrolledFor = ""; STEPS[sc().step].go(); setTimeout(decorate, 420); },
    scnFocus: () => { if (cur) reveal(cur); },
    scnNext: () => goStep(sc().step + 1),
    scnAns: () => { const t = App.tmp.test; if (t && t.qs && t.picked == null) App.acts.tPick({ v: String(st.q(t.qs[t.i]).ok) }); },
    scnResend: () => { const f = freshQ(); if (f) st.submitDraft(f.id); },
    scnAi: () => { if (!App.tmp.tf || App.tmp.tf.id !== "std") App.acts.tfPick({ k: "std" }); const t = st.tariff("std"); App.tmp.tf.ai = t.ai + 10; App.refresh(true); },
    scnEnd: () => { const fin = STEPS[sc().step].final; stop(fin); if (fin) App.toast(T("Спасибо! Дальше можно осматриваться самостоятельно", "Təşəkkürlər! Bundan sonra özünüz baxa bilərsiniz"), "check"); },
  });

  App.scenario = {
    init() { dock(); setTimeout(decorate, 300); requestAnimationFrame(loop); },
    render: dock, decorate, check,
    onNav() { check("nav"); },
    isStep: (k) => sc().on && STEPS[sc().step] && STEPS[sc().step].k === k,
  };
})(window.App);
