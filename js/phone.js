/* Экраны телефона: ученик и родитель. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, I = u.icon, E = u.esc, T = App.T, tx = App.tx;
  const optBtn = (k, label) => `<button class="opt" type="button" data-act="opt" data-k="${k}">${I((App.OPT[k] || {}).icon || "spark")}<span class="ol">${E(label)}</span><i>${T("опция", "opsiya")}</i></button>`;

  function tabs(role, cur) {
    const map = role === "parent"
      ? [["ph", "user", T("Ребёнок", "Övlad")], ["psub", "wallet", T("Подписка", "Abunəlik")], ["pnote", "bell", T("Уведомления", "Bildirişlər")], ["pdev", "phone", T("Устройства", "Cihazlar")]]
      : [["sh", "home", T("Главная", "Əsas")], ["sai", "mic", T("Репетитор", "Repetitor")], ["stest", "test", T("Тесты", "Testlər")], ["ssub", "card", T("Подписка", "Abunəlik")]];
    const badge = role === "parent" ? { pnote: st.unread().length } : {};
    return map.map(([k, ic, t]) => `<button type="button" class="${cur === k ? "on" : ""}" data-act="p" data-s="${k}" data-tab="${k}">${I(ic)}<span>${E(t)}</span><i class="${badge[k] ? "show" : ""}">${badge[k] || ""}</i></button>`).join("");
  }
  const head = (t, small, right) => `<div class="phead"><div>${small ? `<small>${small}</small>` : ""}<h2>${t}</h2></div>${right || ""}</div>`;
  const chipSub = () => (st.S.sub.active ? `<span class="chip ok">${T("Подписка активна", "Abunəlik aktivdir")}</span>` : `<span class="chip">${T("Без подписки", "Abunəsiz")}</span>`);
  const kid = () => st.me();

  // ================= УЧЕНИК =================
  function bigProg(hl, delta) {
    const p = kid().prog;
    return `<div class="pc"${hl ? ` data-hl="${hl}"` : ""}><div class="pch"><b>${T("Прогресс по предметам", "Fənlər üzrə irəliləyiş")}</b><small>${st.SUBJ.length}</small></div>
      <div class="big3">${st.SUBJ.map((s) => `<div><strong>${p[s.id]}<small>%</small></strong><span>${E(tx(s.short))}</span><i class="pbar"><b style="--w:${p[s.id]}%"></b></i>${delta && delta[s.id] ? `<em>+${delta[s.id]}%</em>` : ""}</div>`).join("")}</div></div>`;
  }
  function lastDelta() { const n = st.S.notes.find((x) => x.k === "test" && x.at && !x.at.ru); return n ? { [n.subj]: n.to - n.from } : null; }
  function sh() {
    const k = kid(), pool = st.pool("eng"), q0 = pool[pool.length - 1];
    return `<div class="pp">
      <div class="pgreet"><h2>${T("Привет", "Salam")}, ${E(st.first(st.STU))}!</h2>${chipSub()}</div>
      <div class="lesson"><div><small>${T("Урок дня", "Günün dərsi")}</small><b>Present Perfect: ${T("практика", "təcrübə")}</b><span>${T("Английский", "İngilis dili")} · 12 ${T("мин", "dəq")}</span></div><button class="play" type="button" data-act="toast" data-t="${E(T("Урок открывается в кабинете: видео и задания с водяным знаком ученика", "Dərs kabinetdə açılır: şagirdin su nişanı ilə video və tapşırıqlar"))}" data-i="video" aria-label="${T("Открыть урок", "Dərsi aç")}">${I("play")}</button></div>
      ${bigProg("sh-prog", lastDelta())}
      <button class="pc voice" type="button" data-act="p" data-s="sai" data-hl="sh-ai"><span class="disc">${I("mic")}</span><span class="vi"><b>${T("Голосовой ИИ-репетитор", "Səsli Sİ-repetitor")}</b><span class="bub">${st.S.sub.active ? T("Нажми микрофон и задай вопрос голосом", "Mikrofona bas və sualını səslə ver") : T("Откроется после подписки", "Abunəlikdən sonra açılacaq")}</span></span></button>
      <div class="pc"><div class="pch"><b>${T("Тест из банка вопросов", "Suallar bankından test")}</b><small>${pool.length} ${T(u.plural(pool.length, "вопрос", "вопроса", "вопросов"), "sual")}</small></div>
        ${q0 ? `<p class="qq">${E(tx(q0.text))}</p><div class="qg">${q0.opts.map((o, i) => `<span>${"ABCD"[i]}. ${E(o)}</span>`).join("")}</div>` : ""}
        <button class="btn dark block mt" type="button" data-act="p" data-s="stest">${I("test")}${T("Перейти к тестам", "Testlərə keç")}</button></div>
      <div class="opts-row">${optBtn("certs", T("Сертификаты", "Sertifikatlar"))}${optBtn("rating", T("Рейтинг и награды", "Reytinq və mükafatlar"))}</div>
      <p class="muted xs">${E(tx(k.name))} · 7 «${T("А", "A")}»</p>
    </div>`;
  }

  function sai() {
    const s = st.S, a = App.tmp.ai || {}, lim = st.aiLimit(), left = st.aiLeft();
    if (!s.sub.active) {
      return `<div class="pp">${head(T("ИИ-репетитор", "Sİ-repetitor"), T("голосом, как с учителем", "müəllimlə danışan kimi, səslə"))}
        <div class="pc lockc">${I("lock")}<b>${T("Репетитор доступен по подписке", "Repetitor abunəlik ilə əlçatandır")}</b><p>${T("Подписку оформляет родитель в своём кабинете. Как только оплата пройдёт, микрофон заработает.", "Abunəliyi valideyn öz kabinetində rəsmiləşdirir. Ödəniş keçən kimi mikrofon işləyəcək.")}</p>
          <button class="btn block" type="button" data-act="nudge">${I("bell")}${T("Напомнить родителю", "Valideynə xatırlat")}</button></div></div>`;
    }
    const chat = s.ai.chat.map((m, i) => {
      const last = i === s.ai.chat.length - 1, thinking = last && a.ph === "think", playing = a.speak === m.id;
      return `<div class="msg me"><small>${T("Распознано", "Tanındı")} · ${E(m.at)}</small>${E(tx(m.q))}</div>` +
        (thinking ? `<div class="msg ai wait"><span class="tdots"><i></i><i></i><i></i></span>${T("Думаю над ответом", "Cavab hazırlanır")}</div>`
          : `<div class="msg ai"><small>${I("spark")}${T("ИИ-репетитор", "Sİ-repetitor")}</small>${E(tx(m.a))}
            <button class="say${playing ? " on" : ""}" type="button" data-act="aiSay" data-id="${m.id}"${last ? ' data-hl="ai-say"' : ""}>${playing ? `<span class="wave"><i></i><i></i><i></i><i></i></span>${T("Звучит", "Səslənir")}` : `${I("speaker")}${m.spoken ? T("Озвучить ещё раз", "Yenidən səslə") : T("Озвучить", "Səsləndir")}`}</button></div>`);
    }).join("");
    const listen = a.ph === "listen";
    return `<div class="pp aip">${head(T("ИИ-репетитор", "Sİ-repetitor"), T("голосом, как с учителем", "müəllimlə danışan kimi, səslə"))}
      <div class="pc lim" data-hl="ai-limit"><div><small>${T("Запросов сегодня", "Bu gün sorğular")}</small><strong>${left}<small> / ${lim}</small></strong></div><i class="pbar"><b style="--w:${lim ? Math.round((left / lim) * 100) : 0}%"></b></i><span>${T("осталось по тарифу", "tarif üzrə qalıb")} «${E(tx(st.myTariff().name))}»</span></div>
      <div class="chat">${chat || `<p class="muted xs center">${T("Спросите что угодно по урокам: репетитор ответит текстом и голосом.", "Dərslərlə bağlı istənilən sualı verin: repetitor mətn və səslə cavab verəcək.")}</p>`}
        ${listen ? `<div class="msg me live"><small>${T("Слушаю", "Dinləyirəm")}</small><span class="wave dark"><i></i><i></i><i></i><i></i><i></i></span></div>` : ""}</div>
      <div class="micw"><button class="mic${listen ? " on" : ""}" type="button" data-act="aiMic" data-hl="ai-mic" ${left <= 0 ? "disabled" : ""} aria-label="${T("Задать вопрос голосом", "Səslə sual ver")}">${I("mic")}</button>
        <small>${left <= 0 ? T("Лимит на сегодня закончился", "Bu günlük limit bitdi") : listen ? T("Говорите, я слушаю", "Danışın, dinləyirəm") : T("Нажмите и задайте вопрос голосом", "Basın və sualı səslə verin")}</small></div>
    </div>`;
  }

  function stest() {
    const t = App.tmp.test;
    if (t && t.done) {
      const r = t.done;
      return `<div class="pp">${head(T("Результат", "Nəticə"), T("английский язык", "ingilis dili"))}
        <div class="pc res" data-hl="test-res"><div class="okmark">${I("award")}</div><strong>${r.score} ${T("из", "/")} ${r.of}</strong><p>${T("Прогресс по английскому", "İngilis dili üzrə irəliləyiş")}: <b>${r.from}% → ${r.to}%</b></p>
          <span class="chip ok">${I("send")}${T("Результат уже у родителя", "Nəticə artıq valideyndədir")}</span></div>
        <button class="btn block mt" type="button" data-act="testBack">${T("К списку тестов", "Testlər siyahısına")}</button></div>`;
    }
    if (t && t.qs) {
      const x = st.q(t.qs[t.i]), n = t.qs.length, picked = t.picked;
      return `<div class="pp">${head(T("Тест", "Test"), T("английский язык", "ingilis dili"))}
        <div class="tprog"><span>${T("Вопрос", "Sual")} ${t.i + 1} ${T("из", "/")} ${n}</span><i class="pbar"><b style="--w:${Math.round(((t.i + (picked != null ? 1 : 0)) / n) * 100)}%"></b></i></div>
        <div class="pc"><p class="qq big">${E(tx(x.text))}</p>
          <div class="qopts2" data-hl="test-opts">${x.opts.map((o, i) => { const cls = picked == null ? "" : i === x.ok ? " ok" : i === picked ? " no" : ""; return `<button type="button" class="qb${cls}" data-act="tPick" data-v="${i}" ${picked != null ? "disabled" : ""}><span>${"ABCD"[i]}</span>${E(o)}</button>`; }).join("")}</div>
          <div class="tfoot">${picked == null ? `<small class="muted">${T("Выберите ответ", "Cavabı seçin")}</small>` : `<small class="${picked === x.ok ? "good" : "bad"}">${picked === x.ok ? T("Верно!", "Düzdür!") : T("Неверно, правильный ответ отмечен", "Səhvdir, düzgün cavab qeyd olunub")}</small><button class="btn pri sm" type="button" data-act="tNext" data-hl="test-next">${t.i + 1 < n ? T("Следующий вопрос", "Növbəti sual") : T("Завершить тест", "Testi bitir")}${I("chevron")}</button>`}</div></div></div>`;
    }
    const pool = st.pool("eng").slice(0, 4);
    return `<div class="pp">${head(T("Тесты", "Testlər"), T("из банка вопросов преподавателей", "müəllimlərin suallar bankından"))}
      <div class="pc"><div class="pch"><b>${T("Английский язык", "İngilis dili")}</b><small>${pool.length} ${T(u.plural(pool.length, "вопрос", "вопроса", "вопросов"), "sual")}</small></div>
        <ul class="ql" data-hl="test-list">${pool.map((x, i) => `<li${x.newPub ? ' class="new"' : ""}><span>${i + 1}</span><p>${E(tx(x.text))}</p>${x.newPub ? `<em>${T("новый", "yeni")}</em>` : ""}</li>`).join("")}</ul>
        <button class="btn pri block" type="button" data-act="tStart" data-hl="test-start">${I("play")}${T("Начать тест", "Testə başla")}</button></div>
      <div class="pc"><div class="pch"><b>${T("Мои результаты", "Nəticələrim")}</b></div>${st.S.tests.slice(0, 4).map((r) => `<div class="pline"><span><b>${E(st.sname(r.subj))}</b><small>${E(tx(r.at))}</small></span><span class="chip ok">${r.score} ${T("из", "/")} ${r.of}</span></div>`).join("")}</div>
    </div>`;
  }

  function ssub() {
    const s = st.S, t = st.myTariff();
    return `<div class="pp">${head(T("Подписка", "Abunəlik"), E(st.name(st.STU)))}
      ${s.sub.active ? `<div class="pc subok" data-hl="ssub"><span class="chip ok">${I("check")}${T("Подписка активна", "Abunəlik aktivdir")}</span><strong>«${E(tx(t.name))}»</strong><small>${T("до", "")} ${App.i18n.dLong(s.sub.until)}${T("", " tarixinədək")} · ${T("оплатила мама", "anası ödəyib")}</small></div>`
        : `<div class="pc subno" data-hl="ssub"><span class="chip">${T("Подписка не оформлена", "Abunəlik yoxdur")}</span><p>${T("Родитель оформляет подписку в своём кабинете: с внутреннего баланса или картой.", "Valideyn abunəliyi öz kabinetində rəsmiləşdirir: daxili balansdan və ya kartla.")}</p><button class="btn block" type="button" data-act="nudge">${I("bell")}${T("Напомнить родителю", "Valideynə xatırlat")}</button></div>`}
      <div class="pc"><div class="pch"><b>${T("Лимиты на сегодня", "Bu günün limitləri")}</b></div>
        <div class="pline"><span><b>${T("Запросы к ИИ", "Sİ sorğuları")}</b><small>${T("голос и чат", "səs və çat")}</small></span><b>${s.ai.used} / ${st.aiLimit()}</b></div>
        <div class="pline"><span><b>${T("Устройства", "Cihazlar")}</b><small>${T("телефон и компьютер", "telefon və kompüter")}</small></span><b>${s.devices.length} / ${s.sub.active ? t.dev : 1}</b></div></div>
    </div>`;
  }

  // ================= РОДИТЕЛЬ =================
  function ph() {
    const k = kid(), d = lastDelta();
    return `<div class="pp">
      <div class="pgreet"><h2>${E(st.first(st.STU))}, 7 ${T("класс", "sinif")}</h2><span class="chip ok">${T("Сегодня", "Bu gün")}</span></div>
      <div class="kpi2"><button class="pk" type="button" data-act="p" data-s="psub"><small>${T("Внутренний баланс", "Daxili balans")}</small><strong>${u.dec(st.S.balance, st.S.balance % 1 ? 2 : 0)}<small> AZN</small></strong></button><div class="pk"><small>${T("Средний балл", "Orta bal")}</small><strong>${u.dec(k.avg)}<small> / 10</small></strong></div></div>
      <div class="pc" data-hl="ph-prog"><div class="pch"><b>${T("Прогресс ребёнка", "Övladın irəliləyişi")}</b><small>${T("за неделю", "həftəlik")}</small></div>
        ${st.SUBJ.map((s) => `<div class="srow"><div><span>${E(tx(s.name))}</span>${d && d[s.id] ? `<em>+${d[s.id]}%</em>` : ""}<b class="sc">${k.prog[s.id]}%</b></div><i class="pbar"><b style="--w:${k.prog[s.id]}%"></b></i></div>`).join("")}</div>
      <div class="pc"><div class="pch"><b>${T("Последние тесты", "Son testlər")}</b><button class="lnk xs" type="button" data-act="p" data-s="pnote">${T("все", "hamısı")}</button></div>
        ${st.S.tests.slice(0, 3).map((r) => `<div class="pline"><span><b>${E(st.sname(r.subj))}</b><small>${E(tx(r.at))}</small></span><span class="chip ok">${r.score} ${T("из", "/")} ${r.of}</span></div>`).join("")}</div>
      <div class="opts-row">${optBtn("mailing", T("Рассылки школы", "Məktəb bildirişləri"))}</div>
    </div>`;
  }

  function planBox(t) {
    return `<div class="plan${t.rec ? " rec" : ""}"><div class="pt"><b>${E(tx(t.name))}</b>${t.rec ? `<span class="bdg" data-s="pub">${T("Рекомендуем", "Tövsiyə edirik")}</span>` : ""}</div>
      <strong>${t.price}<small> AZN / ${T("мес", "ay")}</small></strong>
      <ul><li data-hl="${t.id === "std" ? "psub-ai" : ""}">${I("spark")}${t.ai} ${T("запросов к ИИ в день", "Sİ sorğusu gündə")}</li><li>${I("phone")}${t.dev} ${T(u.plural(t.dev, "устройство", "устройства", "устройств"), "cihaz")}</li><li>${I("test")}${T("все предметы, тесты и отчёты родителю", "bütün fənlər, testlər və valideynə hesabatlar")}</li></ul>`;
  }
  function psub() {
    const s = st.S, t = st.myTariff();
    const bal = `<div class="pc balc"><div><small>${T("Внутренний баланс", "Daxili balans")}</small><strong data-hl="bal">${u.dec(s.balance, s.balance % 1 ? 2 : 0)}<small> AZN</small></strong></div><button class="btn sm" type="button" data-act="topUp">${I("plus")}${T("Пополнить", "Artır")}</button></div>`;
    if (s.sub.active) {
      return `<div class="pp">${head(T("Подписка", "Abunəlik"), E(st.name(st.STU)))}${bal}
        <div class="pc subok"><span class="chip ok">${I("check")}${T("Подписка активна", "Abunəlik aktivdir")}</span><small>${T("до", "")} ${App.i18n.dLong(s.sub.until)}${T("", " tarixinədək")} · ${s.sub.how === "bal" ? T("оплачено с баланса", "balansdan ödənilib") : T("оплачено картой", "kartla ödənilib")}</small></div>
        <div data-hl="psub-plan">${planBox(t)}</div></div>
        <p class="muted xs">${T("Цены и лимиты задаёт администратор платформы. Если они изменятся, здесь сразу будут новые цифры.", "Qiymət və limitləri platformanın administratoru təyin edir. Dəyişsələr, burada dərhal yeni rəqəmlər görünəcək.")}</p></div>`;
    }
    const other = s.tariffs.filter((x) => x.id !== t.id);
    return `<div class="pp">${head(T("Подписка", "Abunəlik"), E(st.name(st.STU)))}${bal}
      ${planBox(t)}<p class="pd">${T("Все предметы, тесты, голосовой ИИ-репетитор и отчёты для родителей.", "Bütün fənlər, testlər, səsli Sİ-repetitor və valideynlər üçün hesabatlar.")}</p>
      <button class="btn dark block lg" type="button" data-act="subOpen" data-hl="sub-btn">${T("Оформить подписку", "Abunə ol")}</button></div>
      <div class="pc"><div class="pch"><b>${T("Другие тарифы", "Digər tariflər")}</b></div>${other.map((x) => `<div class="pline"><span><b>${E(tx(x.name))}</b><small>${x.ai} ${T("запросов к ИИ в день", "Sİ sorğusu gündə")} · ${x.dev} ${T(u.plural(x.dev, "устройство", "устройства", "устройств"), "cihaz")}</small></span><b>${x.price ? x.price + " AZN" : T("бесплатно", "pulsuz")}</b></div>`).join("")}</div>
    </div>`;
  }
  function payHtml() {
    const t = st.myTariff(), m = App.tmp.pay, s = st.S;
    if (m === "done") return `<div class="center"><div class="okmark">${I("check")}</div><h3>${T("Подписка оформлена", "Abunəlik rəsmiləşdirildi")}</h3><p>«${E(tx(t.name))}» ${T("до", "")} ${App.i18n.dLong(st.UNTIL)}${T("", " tarixinədək")}. ${T("У Амины уже открыт ИИ-репетитор.", "Amina üçün Sİ-repetitor artıq açıqdır.")}</p><button class="btn block" type="button" data-act="closeSheet">${T("Готово", "Hazırdır")}</button></div>`;
    return `<h3>${T("Оплата подписки", "Abunəliyin ödənişi")}</h3><p>«${E(tx(t.name))}» · ${t.price} AZN / ${T("мес", "ay")}</p>
      <div class="choice">
        <button type="button" class="${m === "bal" ? "on" : ""}" data-act="payM" data-m="bal" data-hl="pay-bal">${I("wallet")}<span>${T("С внутреннего баланса", "Daxili balansdan")}<small>${T("доступно", "mövcuddur")} ${u.money(s.balance)}</small></span></button>
        <button type="button" class="${m === "card" ? "on" : ""}" data-act="payM" data-m="card">${I("card")}<span>${T("Банковской картой", "Bank kartı ilə")}<small>Visa •••• 4417</small></span></button></div>
      <button class="btn pri block lg mt" type="button" data-act="payGo" data-hl="pay-go" ${m ? "" : "disabled"}>${T("Оплатить", "Ödə")} ${t.price} AZN</button>
      <p class="muted xs center mt">${T("В прототипе деньги не списываются.", "Prototipdə pul silinmir.")}</p>`;
  }

  function pnote() {
    const list = st.S.notes;
    const ic = { test: "award", topup: "wallet", sub: "card", tariff: "coin" };
    return `<div class="pp">${head(T("Уведомления", "Bildirişlər"), T("об учёбе и оплате", "təhsil və ödəniş haqqında"))}
      ${list.map((n, i) => `<div class="note-i${App.tmp.fresh && App.tmp.fresh.includes(n.id) ? " fresh" : ""}"${i === 0 ? ' data-hl="note-0"' : ""}><span class="ni" data-k="${n.k}">${I(ic[n.k] || "bell")}</span><div><p>${E(st.noteText(n))}</p><small>${E(st.at(n.at))}</small></div></div>`).join("")}
    </div>`;
  }
  function pdev() {
    const s = st.S, lim = s.sub.active ? st.myTariff().dev : 1;
    return `<div class="pp">${head(T("Устройства", "Cihazlar"), T("аккаунт", "hesab") + " " + E(st.first(st.STU)))}
      <div class="pc lim"><div><small>${T("Подключено", "Qoşulub")}</small><strong>${s.devices.length}<small> / ${lim}</small></strong></div><i class="pbar"><b style="--w:${Math.min(100, Math.round((s.devices.length / lim) * 100))}%"></b></i><span>${T("лимит устройств по тарифу защищает материалы от передачи", "tarif üzrə cihaz limiti materialları ötürülmədən qoruyur")}</span></div>
      <div class="pc">${s.devices.map((d) => `<div class="pline"><span class="dv">${I(d.kind)}<span><b>${E(tx(d.name))}</b><small>${E(tx(d.where))}</small></span></span><button class="btn sm ghost" type="button" data-act="devDrop" data-id="${d.id}">${T("Отключить", "Ayır")}</button></div>`).join("") || `<p class="muted xs">${T("Нет подключённых устройств", "Qoşulmuş cihaz yoxdur")}</p>`}</div>
      <div class="opts-row">${optBtn("login", T("Вход через госуслуги или банк", "Dövlət xidmətləri və ya bank ilə giriş"))}</div>
    </div>`;
  }

  // ---------- действия ----------
  const chk = (ev, data) => { if (App.scenario) App.scenario.check(ev, data); };
  const scrollEnd = () => { const el = document.getElementById("phoneScroll"); if (el) el.scrollTop = el.scrollHeight; };
  Object.assign(App.acts, {
    nudge: () => App.toast(T("Напоминание отправлено родителю", "Xatırlatma valideynə göndərildi"), "bell"),
    aiMic: () => {
      const a = App.tmp.ai || {}; if (a.ph === "listen" || a.ph === "think" || st.aiLeft() <= 0) return;
      App.tmp.ai = { ph: "listen" }; App.refresh(true); scrollEnd();
      setTimeout(() => {
        const m = st.aiAsk(); if (!m) { App.tmp.ai = {}; App.refresh(true); return; }
        App.tmp.ai = { ph: "think" }; App.refresh(true); scrollEnd();
        setTimeout(() => { App.tmp.ai = {}; App.refresh(true); scrollEnd(); chk("aiAnswered"); }, 900);
      }, 1500);
    },
    aiSay: (d) => {
      const a = App.tmp.ai || {}; a.speak = +d.id; App.tmp.ai = a; st.aiSpeak(d.id);
      clearTimeout(App.tmp.sayT); App.tmp.sayT = setTimeout(() => { if (App.tmp.ai) App.tmp.ai.speak = null; App.refresh(true); }, 2600);
      chk("aiSpoken");
    },
    tStart: () => { const pool = st.pool("eng").slice(0, 4); App.tmp.test = { i: 0, qs: pool.map((x) => x.id), ans: [], picked: null }; App.refresh(true); },
    tPick: (d) => { const t = App.tmp.test; if (!t || t.picked != null) return; t.picked = +d.v; App.refresh(true); chk("testEdit"); },
    tNext: () => {
      const t = App.tmp.test; if (!t || t.picked == null) return;
      t.ans.push({ q: t.qs[t.i], v: t.picked }); t.picked = null;
      if (t.i + 1 < t.qs.length) { t.i++; App.refresh(true); chk("testEdit"); return; }
      const r = st.finishTest("eng", t.ans); App.tmp.test = { done: r }; App.refresh(true);
      App.toast(T("Тест пройден, результат отправлен родителю", "Test keçildi, nəticə valideynə göndərildi"), "send");
      chk("testDone");
    },
    testBack: () => { App.tmp.test = null; App.refresh(true); },
    subOpen: () => { App.tmp.pay = null; App.sheet(payHtml); },
    payM: (d) => { App.tmp.pay = d.m; App.sheet(payHtml, true); },
    payGo: () => {
      const r = st.subscribe(App.tmp.pay);
      if (!r.ok) { App.toast(r.why === "money" ? T("На балансе не хватает денег, пополните или оплатите картой", "Balansda kifayət qədər pul yoxdur, artırın və ya kartla ödəyin") : T("Подписка уже активна", "Abunəlik artıq aktivdir"), "info"); return; }
      App.tmp.pay = "done"; App.sheet(payHtml, true);
      chk("subscribed");
    },
    topUp: () => App.sheet(() => `<h3>${T("Пополнить баланс", "Balansı artır")}</h3><p>${T("С баланса оплачиваются подписка и дополнительные запросы.", "Balansdan abunəlik və əlavə sorğular ödənilir.")}</p><div class="choice cols3">${[10, 20, 50].map((n) => `<button type="button" data-act="topGo" data-n="${n}">+${n} AZN</button>`).join("")}</div>`),
    topGo: (d) => { st.topUp(+d.n); App.closeSheet(); App.toast(T("Баланс пополнен", "Balans artırıldı") + ": +" + d.n + " AZN", "wallet"); },
    devDrop: (d) => { st.dropDevice(d.id); App.toast(T("Устройство отключено, на нём нужно будет войти заново", "Cihaz ayrıldı, orada yenidən daxil olmaq lazım olacaq"), "phone"); },
  });

  App.P = { tabs, screens: { sh, sai, stest, ssub, ph, psub, pnote, pdev }, homeOf: (role) => (role === "parent" ? "ph" : "sh") };
})(window.App);
