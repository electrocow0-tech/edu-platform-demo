/* Экраны компьютера: преподаватель и администратор. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, I = u.icon, E = u.esc, T = App.T, tx = App.tx;
  const $ = (id) => document.getElementById(id);
  const optBtn = (k, label) => `<button class="opt" type="button" data-act="opt" data-k="${k}">${I((App.OPT[k] || {}).icon || "spark")}<span class="ol">${E(label)}</span><i>${T("опция", "opsiya")}</i></button>`;
  const STL = () => ({ pub: T("Опубликован", "Dərc olunub"), pending: T("На проверке", "Yoxlamada"), draft: T("Черновик", "Qaralama"), returned: T("Возвращён", "Qaytarılıb") });
  const badge = (x) => { const k = x.returned ? "returned" : x.status; return `<span class="bdg" data-s="${k}">${E(STL()[k])}</span>`; };
  const KIND = { pdf: "file", audio: "audio", video: "video" };
  const ROLE_NAME = () => ({ student: T("Ученик", "Şagird"), parent: T("Родитель", "Valideyn"), teacher: T("Преподаватель", "Müəllim"), admin: T("Администратор", "Administrator") });

  const TITLES = () => ({ bank: T("банк вопросов", "suallar bankı"), materials: T("материалы", "materiallar"), stats: T("статистика класса", "sinif statistikası"),
    tariffs: T("тарифы и лимиты", "tariflər və limitlər"), moder: T("модерация", "moderasiya"), users: T("пользователи и роли", "istifadəçilər və rollar"),
    protect: T("защита материалов", "materialların qorunması"), aicost: T("расходы на ИИ", "Sİ xərcləri"), included: T("что входит", "nələr daxildir") });
  const NAV = () => ({
    teacher: [["bank", "list", T("Банк вопросов", "Suallar bankı")], ["materials", "file", T("Материалы", "Materiallar")], ["stats", "chart", T("Статистика класса", "Sinif statistikası")]],
    admin: [["tariffs", "coin", T("Тарифы и лимиты", "Tariflər və limitlər")], ["moder", "check", T("Модерация", "Moderasiya")], ["users", "users", T("Пользователи и роли", "İstifadəçilər və rollar")],
      ["protect", "shield", T("Защита материалов", "Materialların qorunması")], ["aicost", "spark", T("Расходы на ИИ", "Sİ xərcləri")]],
  });
  const SIDE_OPT = () => ({
    teacher: [["live", "cal", T("Живые занятия", "Canlı dərslər")], ["chat", "chat", T("Чат с учениками", "Şagirdlərlə çat")]],
    admin: [["mailing", "send", T("Рассылки", "Bildiriş göndərişi")], ["analytics", "layers", T("Аналитика", "Analitika")]],
  });

  function side(role, cur, R) {
    const c = role === "teacher" ? { bank: st.S.questions.filter((x) => x.author === st.TEA && x.status === "pending").length || null } : { moder: st.pending() || null };
    const items = NAV()[role].map(([k, ic, t]) => `<a data-act="d" data-s="${k}" class="${cur === k ? "on" : ""}" data-nav="${k}">${I(ic)}<span class="nl">${E(t)}</span>${c[k] != null ? `<b>${c[k]}</b>` : ""}</a>`).join("");
    return `<div class="nav">${items}</div><div class="sep"></div>
      <div class="nav"><a data-act="d" data-s="included" class="${cur === "included" ? "on" : ""}" data-nav="included">${I("grid")}<span class="nl">${T("Что входит", "Nələr daxildir")}</span></a>${SIDE_OPT()[role].map(([k, ic, t]) => `<a class="optn" data-act="opt" data-k="${k}">${I(ic)}<span class="nl">${E(t)}</span><i>${T("опция", "opsiya")}</i></a>`).join("")}</div>
      <div class="me">${u.ava(R.name)}<span><b>${E(R.name)}</b><small>${E(R.role)}</small></span></div>`;
  }

  // ================= ПРЕПОДАВАТЕЛЬ =================
  function qCard(x, extra) {
    const opts = x.opts.map((o, i) => `<span class="qc${i === x.ok ? " ok" : ""}">${i === x.ok ? I("check") : ""}${E(o)}</span>`).join("");
    return `<div class="qcard${x.fresh ? " fresh" : ""}" data-q="${x.id}"><div class="qt">${badge(x)}<span class="qs">${E(st.sname(x.subj))} · ${E(tx(x.when))}</span></div>
      <div class="qx">${E(tx(x.text))}</div><div class="qcs">${opts}</div>${extra || ""}</div>`;
  }
  function bank() {
    const mine = st.S.questions.filter((x) => x.author === st.TEA), f = App.tmp.bankF || "all";
    const cnt = (k) => mine.filter((x) => (k === "draft" ? x.status === "draft" : x.status === k)).length;
    const tabs = [["all", T("Все", "Hamısı") + " (" + mine.length + ")"], ["pub", STL().pub], ["pending", STL().pending], ["draft", STL().draft]];
    const list = mine.filter((x) => f === "all" || x.status === f);
    const cards = list.map((x) => qCard(x, x.status === "draft" ? `<div class="qa"><button class="btn sm" type="button" data-act="qSend" data-id="${x.id}">${I("send")}${T("Отправить на проверку", "Yoxlamaya göndər")}</button>${x.returned ? `<span class="muted sm">${T("Администратор вернул на доработку", "Administrator düzəlişə qaytarıb")}</span>` : ""}</div>` : "")).join("")
      || `<div class="empty">${T("В этом статусе вопросов нет", "Bu statusda sual yoxdur")}</div>`;
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Банк вопросов", "Suallar bankı")}</h1><div class="sub">${T("Мои вопросы для тестов учеников · английский язык", "Şagird testləri üçün suallarım · ingilis dili")}</div></div><span class="grow"></span>
        <button class="btn pri" type="button" data-act="qNew" data-hl="q-new">${I("plus")}${T("Новый вопрос", "Yeni sual")}</button></div>
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" class="${f === k ? "on" : ""}" data-act="bankF" data-k="${k}">${E(t)}</button>`).join("")}</div>
      <div class="tgrid mt">
        <div class="qlist">${cards}</div>
        <div class="box flow"><h3>${I("shield")}${T("Как вопрос попадает к ученикам", "Sual şagirdlərə necə çatır")}</h3>
          <ol class="steps">
            <li><span class="bdg" data-s="draft">${STL().draft}</span><small>${T("преподаватель пишет вопрос и варианты ответа", "müəllim sualı və cavab variantlarını yazır")}</small></li>
            <li><span class="bdg" data-s="pending">${STL().pending}</span><small>${T("администратор проверяет и одобряет или возвращает", "administrator yoxlayır, təsdiqləyir və ya qaytarır")}</small></li>
            <li><span class="bdg" data-s="pub">${STL().pub}</span><small>${T("вопрос сразу появляется в тестах учеников", "sual dərhal şagird testlərində görünür")}</small></li>
          </ol>
          <div class="mini"><div><b>${cnt("pub")}</b><small>${STL().pub.toLowerCase()}</small></div><div><b>${cnt("pending")}</b><small>${STL().pending.toLowerCase()}</small></div><div><b>${cnt("draft")}</b><small>${STL().draft.toLowerCase()}</small></div></div>
        </div>
      </div>
    </div>`;
  }
  // форма нового вопроса
  function qfHtml() {
    const f = App.tmp.qf, val = (v) => E(tx(v));
    return `<div class="mh"><div class="mi">${I("edit")}</div><div><h2>${T("Новый вопрос", "Yeni sual")}</h2><small class="muted">${T("После отправки вопрос уйдёт администратору на проверку", "Göndərildikdən sonra sual administratorun yoxlamasına gedəcək")}</small></div><button class="x" type="button" data-act="closeAny" aria-label="${T("Закрыть", "Bağla")}">${I("x")}</button></div>
      <div class="fgrid">
        <label class="fld"><span>${T("Предмет", "Fənn")}</span><div class="tabs sm">${st.SUBJ.map((s) => `<button type="button" class="${f.subj === s.id ? "on" : ""}" data-act="qfSubj" data-k="${s.id}">${E(tx(s.name))}</button>`).join("")}</div></label>
        <label class="fld"><span>${T("Текст вопроса", "Sualın mətni")} <b>*</b></span><textarea class="inp ta" rows="2" id="qfText" data-in="qfText" data-hl="qf-text" placeholder="${T("Например: выберите правильный вариант", "Məsələn: düzgün variantı seçin")}">${val(f.text)}</textarea></label>
        <div class="fld"><span>${T("Варианты ответа: отметьте правильный", "Cavab variantları: düzgününü qeyd edin")} <b>*</b></span>
          <div class="qopts">${f.opts.map((o, i) => `<div class="qo${f.ok === i ? " on" : ""}"><button type="button" class="rad" data-act="qfOk" data-i="${i}" aria-label="${T("Правильный ответ", "Düzgün cavab")}">${I("check")}</button><input class="inp" data-in="qfOpt" data-i="${i}" value="${val(o)}" placeholder="${T("Вариант", "Variant")} ${i + 1}" autocomplete="off"></div>`).join("")}</div></div>
      </div>
      <div class="mf"><button class="btn ghost" type="button" data-act="qFill">${I("spark")}${T("Заполнить за меня", "Mənim yerimə doldur")}</button><span class="grow"></span>
        <button class="btn" type="button" data-act="qSave" data-s="draft">${T("В черновик", "Qaralamaya")}</button>
        <button class="btn pri" type="button" data-act="qSave" data-s="pending" data-hl="qf-send">${I("send")}${T("Отправить на проверку", "Yoxlamaya göndər")}</button></div>`;
  }

  function wmPreview() {
    const kid = st.me();
    return `<div class="wm"><div class="wm-doc"><b>Unit 4. Present Perfect</b><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div>
      <div class="wm-mark">${E(tx(kid.name))}<br>${E(kid.phone)} · ${u.dFull(st.TODAY)}</div></div>`;
  }
  function materials() {
    const up = App.tmp.up;
    const rows = st.S.materials.map((m) => `<div class="frow${m.fresh ? " fresh" : ""}"><span class="fi">${I(KIND[m.kind] || "file")}</span><span class="fn"><b>${E(m.name)}</b><small>${E(m.size)}</small>${st.S.set.wm ? `<small class="wmt">${I("shield")}${T("водяной знак с данными ученика", "şagird məlumatları ilə su nişanı")}</small>` : ""}</span>${badge(m)}</div>`).join("");
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Материалы", "Materiallar")}</h1><div class="sub">${T("Видео, аудио и презентации к урокам. Ученики открывают их в кабинете", "Dərslər üçün video, audio və təqdimatlar. Şagirdlər onları kabinetdə açır")}</div></div></div>
      <div class="tgrid">
        <div class="box"><h3>${I("file")}${T("Мои материалы", "Materiallarım")}<span class="grow"></span><span class="muted sm">${st.S.materials.length}</span></h3><div class="flist">${rows}</div></div>
        <div class="col">
          <div class="box"><h3>${I("upload")}${T("Загрузка материалов", "Materialların yüklənməsi")}</h3>
            <button class="drop${up ? " busy" : ""}" type="button" data-act="upload" data-hl="mat-drop">${I("upload")}<span>${up ? T("Загружается Unit_5_Reading.pdf", "Unit_5_Reading.pdf yüklənir") : T("PDF, аудио, видео или презентация", "PDF, audio, video və ya təqdimat")}</span><i class="bar"><b id="upBar"></b></i></button>
            <p class="note mt">${T("После загрузки материал проходит модерацию, как и вопросы.", "Yükləndikdən sonra material da suallar kimi moderasiyadan keçir.")}</p></div>
          <div class="box"><h3>${I("shield")}${T("Как ученик видит файл", "Şagird faylı necə görür")}</h3>${wmPreview()}
            <p class="note mt">${T("На каждой странице и в видео имя и телефон ученика: если файл утечёт, видно, чей он.", "Hər səhifədə və videoda şagirdin adı və telefonu var: fayl yayılsa, kimin olduğu görünür.")}</p></div>
        </div>
      </div>
    </div>`;
  }

  function stats() {
    const kids = st.S.users.filter((x) => x.role === "student" && x.cls === "7A" && x.status === "active");
    const avgP = Math.round(kids.reduce((a, k) => a + k.prog.eng, 0) / kids.length);
    const tests = kids.reduce((a, k) => a + k.tests, 0);
    const rows = kids.slice().sort((a, b) => b.prog.eng - a.prog.eng).map((k) => `<tr${k.id === st.STU ? ' class="me"' : ""}${k.id === st.STU ? ' data-hl="st-amina"' : ""}><td><span class="stu">${u.ava(tx(k.name))}<span class="si"><b>${E(tx(k.name))}</b></span></span></td>
      <td><span class="pbar"><i style="--w:${k.prog.eng}%"></i></span></td><td class="r"><b>${k.prog.eng}%</b></td><td class="r">${k.tests}</td><td class="r">${u.dec(k.avg)}</td></tr>`).join("");
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Статистика класса", "Sinif statistikası")}</h1><div class="sub">${T("7 «А» · английский язык · обновляется после каждого теста", "7 «A» · ingilis dili · hər testdən sonra yenilənir")}</div></div><span class="grow"></span>${optBtn("analytics", T("Аналитика по классам", "Siniflər üzrə analitika"))}</div>
      <div class="kpis">
        <div class="kpi hero"><span>${T("Средний прогресс", "Orta irəliləyiş")}</span><strong>${avgP}%</strong><small>${T("по английскому языку", "ingilis dili üzrə")}</small></div>
        <div class="kpi"><span>${T("Учеников", "Şagird")}</span><strong>${kids.length}</strong><small>${T("в классе 7 «А»", "7 «A» sinfində")}</small></div>
        <div class="kpi"><span>${T("Тестов пройдено", "Keçilmiş testlər")}</span><strong>${tests}</strong><small>${T("с начала месяца", "ayın əvvəlindən")}</small></div>
        <div class="kpi"><span>${T("Вопросов в банке", "Bankdakı suallar")}</span><strong>${st.pool("eng").length}</strong><small>${T("опубликовано", "dərc olunub")}</small></div>
      </div>
      <div class="tblw"><table class="tbl"><thead><tr><th>${T("Ученик", "Şagird")}</th><th>${T("Прогресс", "İrəliləyiş")}</th><th class="r"></th><th class="r">${T("Тестов", "Testlər")}</th><th class="r">${T("Средний балл", "Orta bal")}</th></tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  }

  // ================= АДМИНИСТРАТОР =================
  function logList(n) {
    return st.S.log.slice(0, n).map((e, i) => `<div class="log${i === 0 && App.tmp.logFresh ? " fresh" : ""}"><div class="lt"><b>${E(st.short(e.who))}</b><span>${E(st.at(e.at))}</span></div><div class="lm">${E(st.logText(e))}</div></div>`).join("");
  }
  function tfDraft() {
    let d = App.tmp.tf; const t = st.tariff(d ? d.id : "std");
    if (!d) d = App.tmp.tf = { id: t.id, price: t.price, ai: t.ai, dev: t.dev };
    return d;
  }
  function tariffs() {
    const d = tfDraft(), t = st.tariff(d.id), changed = d.price !== t.price || d.ai !== t.ai || d.dev !== t.dev;
    const row = (f, title, sub, val, hl) => `<div class="lim"><div><b>${title}</b><small>${sub}</small></div><span class="stp"${hl ? ` data-hl="${hl}"` : ""}><button type="button" data-act="tfStep" data-f="${f}" data-d="-1" aria-label="−">${I("minus")}</button><b class="${val !== t[f] ? "chg" : ""}">${val}</b><button type="button" data-act="tfStep" data-f="${f}" data-d="1" aria-label="+">${I("plus")}</button></span></div>`;
    const subs = { base: 412, std: 268 + (st.S.sub.active ? 1 : 0), pro: 57 };
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Тарифы и лимиты", "Tariflər və limitlər")}</h1><div class="sub">${T("Цены и лимиты меняются здесь кнопками, без программиста. Ученики и родители видят новые цифры сразу", "Qiymət və limitlər burada düymələrlə, proqramçısız dəyişir. Şagird və valideynlər yeni rəqəmləri dərhal görür")}</div></div></div>
      <div class="agrid">
        <div class="box"><h3>${T("Тариф", "Tarif")} «${E(tx(t.name))}»<span class="grow"></span><span class="nocode">${T("Без программиста", "Proqramçısız")}</span></h3>
          <div class="tabs sm mb">${st.S.tariffs.map((x) => `<button type="button" class="${x.id === d.id ? "on" : ""}" data-act="tfPick" data-k="${x.id}">${E(tx(x.name))}</button>`).join("")}</div>
          ${row("price", T("Цена подписки", "Abunə qiyməti"), T("AZN в месяц", "ayda AZN"), d.price, "tf-price")}
          ${row("ai", T("Запросы к ИИ в день", "Gündəlik Sİ sorğuları"), T("голос и чат ученика", "şagirdin səsi və çatı"), d.ai, "tf-ai")}
          ${row("dev", T("Число устройств", "Cihaz sayı"), T("на один аккаунт", "bir hesaba"), d.dev, "tf-dev")}
          <div class="row mt"><button class="btn pri" type="button" data-act="tfApply" data-hl="tf-apply" ${changed ? "" : "disabled"}>${I("check")}${T("Применить изменения", "Dəyişiklikləri tətbiq et")}</button><span class="muted sm">${changed ? T("Есть несохранённые изменения", "Saxlanmamış dəyişikliklər var") : T("Изменений нет", "Dəyişiklik yoxdur")}</span></div>
        </div>
        <div class="box"><h3>${I("list")}${T("Журнал изменений", "Dəyişikliklər jurnalı")}<span class="grow"></span><span class="muted sm">${st.S.log.length}</span></h3><div class="logs" data-hl="log">${logList(5)}</div></div>
      </div>
      <div class="tcards mt">${st.S.tariffs.map((x) => `<div class="tcard${x.rec ? " rec" : ""}"><div class="row"><b>${E(tx(x.name))}</b>${x.rec ? `<span class="bdg" data-s="pub">${T("Популярный", "Populyar")}</span>` : ""}</div>
        <strong>${x.price ? x.price + "<small> AZN / " + T("мес", "ay") + "</small>" : T("Бесплатно", "Pulsuz")}</strong>
        <ul><li>${I("spark")}${x.ai} ${T("запросов к ИИ в день", "Sİ sorğusu gündə")}</li><li>${I("phone")}${x.dev} ${T(u.plural(x.dev, "устройство", "устройства", "устройств"), "cihaz")}</li><li>${I("users")}${subs[x.id]} ${T("подписчиков", "abunəçi")}</li></ul></div>`).join("")}</div>
    </div>`;
  }

  function moder() {
    const qs = st.S.questions.filter((x) => x.status === "pending"), ms = st.S.materials.filter((x) => x.status === "pending");
    const btns = (act, id) => `<div class="qa"><button class="btn sm pri" type="button" data-act="${act}" data-id="${id}" data-ok="1" data-hl="mod-ok-${id}">${I("check")}${T("Одобрить", "Təsdiqlə")}</button><button class="btn sm" type="button" data-act="${act}" data-id="${id}" data-ok="0">${I("undo")}${T("Вернуть", "Qaytar")}</button></div>`;
    const qh = qs.map((x) => qCard(x, `<div class="qby">${u.ava(st.name(x.author), "sm")}<span>${E(st.name(x.author))}</span></div>${btns("modQ", x.id)}`)).join("");
    const mh = ms.map((m) => `<div class="qcard"><div class="frow plain"><span class="fi">${I(KIND[m.kind] || "file")}</span><span class="fn"><b>${E(m.name)}</b><small>${E(m.size)} · ${E(st.name(m.author))}</small></span>${badge(m)}</div>${btns("modM", m.id)}</div>`).join("");
    const done = st.S.log.filter((e) => e.k === "mod" || e.k === "modm").slice(0, 4);
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Модерация", "Moderasiya")}</h1><div class="sub">${T("Вопросы и материалы преподавателей перед публикацией", "Müəllimlərin sual və materialları dərcdən əvvəl")}</div></div></div>
      <div class="tgrid">
        <div class="qlist">${qh + mh || `<div class="empty">${I("check")}${T("Всё проверено, очередь пуста", "Hər şey yoxlanılıb, növbə boşdur")}</div>`}</div>
        <div class="box"><h3>${I("clock")}${T("Недавние решения", "Son qərarlar")}</h3><div class="logs">${done.map((e) => `<div class="log"><div class="lt"><b>${E(st.short(e.who))}</b><span>${E(st.at(e.at))}</span></div><div class="lm">${E(st.logText(e))}</div></div>`).join("") || `<p class="muted sm">${T("Пока ничего не проверяли", "Hələ heç nə yoxlanılmayıb")}</p>`}</div></div>
      </div>
    </div>`;
  }

  function users() {
    const f = App.tmp.uf || "all", RN = ROLE_NAME();
    const list = st.S.users.filter((x) => f === "all" || x.role === f);
    const stl = (x) => x.status === "active" ? `<span class="bdg" data-s="pub">${T("активен", "aktiv")}</span>` : x.status === "finished" ? `<span class="bdg" data-s="pending">${T("курс завершён", "kurs bitib")} ${u.dShort(x.done)}</span>` : `<span class="bdg" data-s="draft">${T("данные удалены", "məlumatlar silinib")}</span>`;
    const rows = list.map((x) => `<tr${x.status === "deleted" ? ' class="gone"' : ""}><td><span class="stu">${u.ava(x.status === "deleted" ? "? ?" : tx(x.name))}<span class="si"><b>${E(st.name(x.id))}</b>${x.title ? `<small>${E(tx(x.title))}</small>` : x.cls ? `<small>7 «${T("А", "A")}»</small>` : x.subj ? `<small>${E(st.sname(x.subj))}</small>` : x.child ? `<small>${T("ребёнок", "övladı")}: ${E(st.first(x.child))}</small>` : ""}</span></span></td>
      <td><span class="rp" data-r="${x.role}">${E(RN[x.role])}</span></td><td class="nw muted">${E(x.phone)}</td><td>${stl(x)}</td>
      <td class="r">${x.status === "finished" ? `<button class="btn sm danger" type="button" data-act="delAsk" data-id="${x.id}" data-hl="del-${x.id}">${I("trash")}${T("Удалить данные", "Məlumatları sil")}</button>` : ""}</td></tr>`).join("");
    const R = [[T("Видит свой прогресс и тесты", "Öz irəliləyişini və testlərini görür"), 1, 1, 1, 1], [T("Оплачивает подписку", "Abunəliyi ödəyir"), 0, 1, 0, 1], [T("Создаёт вопросы и материалы", "Sual və material yaradır"), 0, 0, 1, 1],
      [T("Публикует после проверки", "Yoxlamadan sonra dərc edir"), 0, 0, 0, 1], [T("Меняет тарифы и лимиты", "Tarif və limitləri dəyişir"), 0, 0, 0, 1], [T("Удаляет данные пользователей", "İstifadəçi məlumatlarını silir"), 0, 0, 0, 1]];
    const yn = (v) => `<td class="c">${v ? `<span class="y">${I("check")}</span>` : `<span class="n">${I("minus")}</span>`}</td>`;
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Пользователи и роли", "İstifadəçilər və rollar")}</h1><div class="sub">${T("Ученики, родители, преподаватели и администраторы с разными правами", "Fərqli hüquqlu şagirdlər, valideynlər, müəllimlər və administratorlar")}</div></div></div>
      <div class="tabs">${[["all", T("Все", "Hamısı")], ["student", T("Ученики", "Şagirdlər")], ["parent", T("Родители", "Valideynlər")], ["teacher", T("Преподаватели", "Müəllimlər")], ["admin", T("Администраторы", "Administratorlar")]].map(([k, t]) => `<button type="button" class="${f === k ? "on" : ""}" data-act="uF" data-k="${k}">${E(t)}</button>`).join("")}</div>
      <div class="tblw mt"><table class="tbl"><thead><tr><th>${T("Пользователь", "İstifadəçi")}</th><th>${T("Роль", "Rol")}</th><th>${T("Телефон", "Telefon")}</th><th>${T("Статус", "Status")}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="box mt2"><h3>${I("lock")}${T("Права ролей", "Rolların hüquqları")}</h3><div class="tblw"><table class="tbl perm"><thead><tr><th></th>${["student", "parent", "teacher", "admin"].map((r) => `<th class="c"><span class="rp" data-r="${r}">${E(RN[r])}</span></th>`).join("")}</tr></thead><tbody>${R.map((r) => `<tr><td>${E(r[0])}</td>${yn(r[1])}${yn(r[2])}${yn(r[3])}${yn(r[4])}</tr>`).join("")}</tbody></table></div></div>
    </div>`;
  }
  function delHtml(id) {
    const x = st.user(id);
    return `<div class="mh"><div class="mi bad">${I("trash")}</div><div><h2>${T("Удалить данные пользователя?", "İstifadəçi məlumatları silinsin?")}</h2><small class="muted">${E(st.name(id))} · ${T("курс завершён", "kurs bitib")} ${x.done ? u.dFull(x.done) : ""}</small></div><button class="x" type="button" data-act="closeAny" aria-label="${T("Закрыть", "Bağla")}">${I("x")}</button></div>
      <ul class="dl">${[T("профиль, телефон и вход", "profil, telefon və giriş"), T("прогресс и результаты тестов", "irəliləyiş və test nəticələri"), T("история запросов к ИИ и записи голоса", "Sİ sorğuları tarixçəsi və səs yazıları"), T("устройства и сессии", "cihazlar və sessiyalar")].map((t) => `<li>${I("x")}${E(t)}</li>`).join("")}</ul>
      <p class="note">${T("Платежи остаются в учёте без имени: так требует закон о бухгалтерском учёте. Действие попадёт в журнал изменений.", "Ödənişlər mühasibat uçotu qanununa görə adsız saxlanılır. Əməliyyat dəyişikliklər jurnalına düşəcək.")}</p>
      <div class="mf"><span class="grow"></span><button class="btn" type="button" data-act="closeAny">${T("Отмена", "Ləğv et")}</button><button class="btn danger solid" type="button" data-act="delYes" data-id="${id}" data-hl="del-yes">${I("trash")}${T("Удалить навсегда", "Həmişəlik sil")}</button></div>`;
  }

  function protect() {
    const s = st.S.set;
    const sw = (k, title, sub) => `<div class="lim"><div><b>${title}</b><small>${sub}</small></div><button type="button" class="sw${s[k] ? " on" : ""}" data-act="setT" data-k="${k}" aria-pressed="${s[k]}"><i></i></button></div>`;
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Защита материалов", "Materialların qorunması")}</h1><div class="sub">${T("Чтобы платные уроки не расходились по чатам", "Ödənişli dərslər çatlarda yayılmasın deyə")}</div></div></div>
      <div class="agrid">
        <div class="box"><h3>${I("shield")}${T("Правила", "Qaydalar")}</h3>
          ${sw("wm", T("Водяной знак с данными ученика", "Şagird məlumatları ilə su nişanı"), T("имя, телефон и дата на каждой странице и в видео", "hər səhifədə və videoda ad, telefon və tarix"))}
          ${sw("nodl", T("Запрет скачивания", "Yükləmə qadağası"), T("материалы открываются только в кабинете", "materiallar yalnız kabinetdə açılır"))}
          ${sw("one", T("Один вход одновременно", "Eyni anda bir giriş"), T("второе устройство выходит из аккаунта", "ikinci cihaz hesabdan çıxır"))}
        </div>
        <div class="box"><h3>${I("eye")}${T("Так видит файл ученик", "Şagird faylı belə görür")}</h3>${s.wm ? wmPreview() : `<div class="wm off"><div class="wm-doc"><b>Unit 4. Present Perfect</b><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div></div>`}</div>
      </div>
      <div class="box mt"><h3>${I("phone")}${T("Лимит устройств по тарифам", "Tariflər üzrə cihaz limiti")}<span class="grow"></span><a class="lnk sm" data-act="d" data-s="tariffs">${T("изменить в тарифах", "tariflərdə dəyiş")}</a></h3>
        <div class="tcards">${st.S.tariffs.map((x) => `<div class="tcard sm"><b>${E(tx(x.name))}</b><strong>${x.dev}<small> ${T(u.plural(x.dev, "устройство", "устройства", "устройств"), "cihaz")}</small></strong></div>`).join("")}</div></div>
    </div>`;
  }

  function aicost() {
    const a = st.S.ai, days = a.days.slice(0, -1).concat([a.cost]), mx = Math.max.apply(null, days);
    const lab = (i) => u.dShort(u.addDays(st.TODAY, i - days.length + 1));
    const split = [[T("Языковая модель", "Dil modeli"), 62], [T("Озвучка ответов", "Cavabların səsləndirilməsi"), 23], [T("Распознавание речи", "Nitqin tanınması"), 15]];
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Расходы на ИИ", "Sİ xərcləri")}</h1><div class="sub">${T("Языковая модель, озвучка и распознавание речи: сколько стоит каждый запрос", "Dil modeli, səsləndirmə və nitqin tanınması: hər sorğu neçəyə başa gəlir")}</div></div></div>
      <div class="kpis" data-hl="ai-kpi">
        <div class="kpi hero"><span>${T("Сегодня", "Bu gün")}</span><strong>${u.money(a.cost)}</strong><small>${a.req} ${T("запросов", "sorğu")}</small></div>
        <div class="kpi"><span>${T("За декабрь", "Dekabrda")}</span><strong>${u.money(a.month + a.cost - 4.12)}</strong><small>${T("бюджет 150 AZN", "büdcə 150 AZN")}</small></div>
        <div class="kpi"><span>${T("Цена запроса", "Sorğunun qiyməti")}</span><strong>0,02 AZN</strong><small>${T("в среднем", "orta hesabla")}</small></div>
        <div class="kpi"><span>${T("На одного ученика", "Bir şagirdə")}</span><strong>0,31 AZN</strong><small>${T("в месяц", "ayda")}</small></div>
      </div>
      <div class="agrid">
        <div class="box"><h3>${I("chart")}${T("Расходы по дням, AZN", "Günlər üzrə xərclər, AZN")}</h3><div class="bars">${days.map((v, i) => `<div class="bcol"><div class="b${i === days.length - 1 ? " cur" : ""}" style="height:${Math.max(6, Math.round((v / mx) * 100))}%"><span>${u.dec(v)}</span></div><small>${lab(i)}</small></div>`).join("")}</div></div>
        <div class="box"><h3>${I("layers")}${T("Из чего складываются", "Nədən ibarətdir")}</h3>${split.map(([t, p]) => `<div class="hbar"><span>${E(t)}</span><i><b style="width:${p}%"></b></i><b>${p}%</b></div>`).join("")}
          <p class="note mt">${T("Лимиты тарифов защищают от перерасхода: на «Стандарте» ученик делает до", "Tarif limitləri artıq xərcin qarşısını alır: «Standart»da şagird gündə")} ${st.tariff("std").ai} ${T("запросов в день.", "sorğuya qədər edir.")}</p></div>
      </div>
    </div>`;
  }

  // ================= ЧТО ВХОДИТ =================
  function included() {
    const V1 = [
      [T("Кабинеты", "Kabinetlər"), T("ученика, родителя, преподавателя и администраторов с разными правами", "şagird, valideyn, müəllim və fərqli hüquqlu administrator kabinetləri")],
      ["PWA", T("ставится на iPhone, Android и компьютер как приложение, без магазинов", "iPhone, Android və kompüterə tətbiq kimi, mağazasız quraşdırılır")],
      [T("Два языка", "İki dil"), T("русский и азербайджанский, переключение одной кнопкой", "rus və Azərbaycan dili, bir düymə ilə keçid")],
      [T("Подписки и баланс", "Abunəlik və balans"), T("оплата с внутреннего баланса или картой, статус подписки у ученика", "daxili balansdan və ya kartla ödəniş, abunə statusu şagirddə görünür")],
      [T("Админка без программиста", "Proqramçısız admin paneli"), T("тарифы, лимиты и правила меняются кнопками", "tariflər, limitlər və qaydalar düymələrlə dəyişir")],
      [T("Банк вопросов и материалы", "Suallar bankı və materiallar"), T("с модерацией перед публикацией", "dərcdən əvvəl moderasiya ilə")],
      [T("ИИ", "Sİ"), T("языковая модель, озвучка, распознавание речи, лимиты и учёт расходов", "dil modeli, səsləndirmə, nitqin tanınması, limitlər və xərclərin uçotu")],
      [T("Защита материалов", "Materialların qorunması"), T("водяной знак с данными ученика, ограничение устройств", "şagird məlumatları ilə su nişanı, cihaz məhdudiyyəti")],
      [T("Удаление данных", "Məlumatların silinməsi"), T("по завершении обучения, с подтверждением", "təhsil bitdikdən sonra, təsdiqlə")],
      [T("Журнал изменений", "Dəyişikliklər jurnalı"), T("кто, что и когда поменял в настройках", "parametrlərdə kim, nəyi və nə vaxt dəyişib")],
    ];
    return `<div class="pane">
      <div class="ph"><div><h1>${T("Что входит", "Nələr daxildir")}</h1><div class="sub">${T("Первая версия платформы и опции на выбор", "Platformanın ilk versiyası və seçim üçün opsiyalar")}</div></div></div>
      <div class="inc">
        <div class="box"><h3>${I("check")}${T("Первая версия", "İlk versiya")}</h3><ul class="inc-list">${V1.map(([b, t]) => `<li><span class="ck">${I("check")}</span><span><b>${E(b)}:</b> ${E(t)}</span></li>`).join("")}</ul></div>
        <div class="box"><h3>${I("spark")}${T("Опции", "Opsiyalar")}</h3><p class="muted sm" style="margin:-4px 0 12px">${T("Добавляются сразу или следующим этапом, по вашему выбору.", "Seçiminizlə dərhal və ya növbəti mərhələdə əlavə olunur.")}</p>
          ${Object.keys(App.OPT).map((k) => { const o = App.OPT[k]; return `<button class="opt-card" type="button" data-act="opt" data-k="${k}"><span class="oi">${I(o.icon)}</span><span><b>${E(tx(o.t))}<i>${T("опция", "opsiya")}</i></b><small>${E(tx(o.s))}</small></span></button>`; }).join("")}</div>
      </div>
    </div>`;
  }

  // ---------- действия ----------
  const chk = (ev, data) => { if (App.scenario) App.scenario.check(ev, data); };
  const blankQ = () => ({ subj: "eng", text: "", opts: ["", "", "", ""], ok: -1 });
  Object.assign((App.acts = App.acts || {}), {
    bankF: (d) => { App.tmp.bankF = d.k; App.refresh(true); },
    qNew: () => { App.tmp.qf = blankQ(); App.modal(qfHtml); },
    qfSubj: (d) => { App.tmp.qf.subj = d.k; App.modal(qfHtml, true); },
    qfOk: (d) => { App.tmp.qf.ok = +d.i; App.modal(qfHtml, true); chk("qfEdit"); },
    qFill: () => {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      App.tmp.qf = { subj: st.NEWQ.subj, text: Object.assign({}, st.NEWQ.text), opts: st.NEWQ.opts.slice(), ok: st.NEWQ.ok };
      App.modal(qfHtml, true); chk("qfEdit");
    },
    qSave: (d) => {
      const f = App.tmp.qf, text = typeof f.text === "object" ? f.text : { ru: f.text.trim(), az: f.text.trim() };
      if (tx(text).trim().length < 5) { App.toast(T("Напишите текст вопроса", "Sualın mətnini yazın"), "info"); return; }
      if (f.opts.some((o) => !String(o).trim())) { App.toast(T("Заполните все четыре варианта ответа", "Dörd cavab variantının hamısını doldurun"), "info"); return; }
      if (f.ok < 0) { App.toast(T("Отметьте правильный ответ", "Düzgün cavabı qeyd edin"), "info"); return; }
      const x = st.addQuestion({ subj: f.subj, text, opts: f.opts.map((o) => String(o).trim()), ok: f.ok }, d.s);
      App.closeDesk(); App.tmp.bankF = "all";
      App.toast(d.s === "pending" ? T("Вопрос отправлен на проверку администратору", "Sual administratorun yoxlamasına göndərildi") : T("Вопрос сохранён в черновики", "Sual qaralamalarda saxlanıldı"), d.s === "pending" ? "send" : "check");
      chk("qSubmitted", x);
    },
    qSend: (d) => { st.submitDraft(d.id); App.toast(T("Вопрос отправлен на проверку", "Sual yoxlamaya göndərildi"), "send"); },
    upload: () => {
      if (App.tmp.up) return;
      App.tmp.up = 1; App.refresh(true);
      requestAnimationFrame(() => { const b = $("upBar"); if (b) requestAnimationFrame(() => b.classList.add("go")); });
      setTimeout(() => { App.tmp.up = 0; st.addMaterial(); App.toast(T("Файл загружен и отправлен на модерацию", "Fayl yükləndi və moderasiyaya göndərildi"), "upload"); }, 1500);
    },
    modQ: (d) => { st.moderate(d.id, d.ok === "1"); App.toast(d.ok === "1" ? T("Вопрос опубликован: он уже в тестах учеников", "Sual dərc olundu: artıq şagird testlərindədir") : T("Вопрос возвращён преподавателю на доработку", "Sual düzəliş üçün müəllimə qaytarıldı"), d.ok === "1" ? "check" : "undo"); chk("qModerated"); },
    modM: (d) => { st.moderateMat(d.id, d.ok === "1"); App.toast(d.ok === "1" ? T("Материал опубликован", "Material dərc olundu") : T("Материал возвращён преподавателю", "Material müəllimə qaytarıldı"), "check"); },
    tfPick: (d) => { const t = st.tariff(d.k); App.tmp.tf = { id: t.id, price: t.price, ai: t.ai, dev: t.dev }; App.refresh(true); },
    tfStep: (d) => {
      const x = tfDraft(), step = { price: 1, ai: 5, dev: 1 }[d.f], min = { price: 0, ai: 0, dev: 1 }[d.f], max = { price: 199, ai: 500, dev: 10 }[d.f];
      x[d.f] = Math.max(min, Math.min(max, x[d.f] + step * +d.d)); App.refresh(true); chk("tfEdit");
    },
    tfApply: () => {
      const x = tfDraft(), n = st.applyTariff(x.id, x); if (!n) return;
      App.tmp.logFresh = true; setTimeout(() => { App.tmp.logFresh = false; }, 2500);
      App.toast(T("Изменения применены и записаны в журнал. Родители и ученики уже видят новые цифры", "Dəyişikliklər tətbiq olundu və jurnala yazıldı. Valideyn və şagirdlər yeni rəqəmləri artıq görür"), "check");
      chk("tariffApplied");
    },
    uF: (d) => { App.tmp.uf = d.k; App.refresh(true); },
    delAsk: (d) => App.modal(() => delHtml(d.id)),
    delYes: (d) => { st.deleteUser(d.id); App.closeDesk(); App.toast(T("Данные удалены, запись добавлена в журнал изменений", "Məlumatlar silindi, dəyişikliklər jurnalına qeyd əlavə olundu"), "trash"); },
    setT: (d) => { st.setSetting(d.k, !st.S.set[d.k]); },
  });
  App.ins = Object.assign(App.ins || {}, {
    qfText: (v) => { App.tmp.qf.text = v; },
    qfOpt: (v, el) => { App.tmp.qf.opts[+el.dataset.i] = v; },
  });

  App.D = {
    side, title: (k) => TITLES()[k] || "",
    screens: { bank, materials, stats, tariffs, moder, users, protect, aicost, included },
    homeOf: (role) => (role === "admin" ? "tariffs" : "bank"),
  };
})(window.App);
