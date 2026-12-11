/**
 * Мини-приложение MAX «Тёплый Код» — логика клиента.
 *
 * MAX Bridge (https://dev.max.ru/docs/webapps/bridge/):
 *   window.WebApp доступен после подключения https://st.max.ru/js/max-web-app.js
 *   — initData / initDataUnsafe  данные запуска (пользователь MAX)
 *   — requestContact()           номер телефона из профиля MAX
 *   — enableClosingConfirmation  защита заполненной формы при закрытии
 *   — BackButton                 «Назад» в шапке MAX: возврат на главную
 *   — HapticFeedback             тактильный отклик
 *   — openLink / shareMaxContent ссылки и шеринг
 *
 * Вне MAX приложение работает в деградированном режиме: форма
 * заполняется вручную, заявки всё равно сохраняются в базу.
 */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var wa = typeof window.WebApp !== "undefined" ? window.WebApp : null;
  var inMax = !!(wa && wa.initDataUnsafe && wa.initDataUnsafe.user);
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Уведомления ---------- */
  var toastEl = $("#toast");
  function toast(text, kind) {
    toastEl.textContent = text;
    toastEl.className = "toast is-show" + (kind ? " toast-" + kind : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("is-show"); }, 4200);
  }

  function haptic(type) {
    if (!wa || !wa.HapticFeedback) return;
    try {
      if (type === "success" || type === "error") {
        wa.HapticFeedback.notificationOccurred(type);
      } else if (type === "selection") {
        wa.HapticFeedback.selectionChanged();
      } else {
        wa.HapticFeedback.impactOccurred(type || "light");
      }
    } catch (e) { /* платформа может не поддерживать */ }
  }

  /* ---------- Заставка: перетащите ключ к замку ---------- */
  var splash = $("#splash");

  function openApp() {
    splash.classList.add("is-done");
    haptic("success");
    setTimeout(function () {
      splash.classList.add("is-gone");
    }, 460);
  }

  $("#splash-skip").addEventListener("click", openApp);

  if (reduceMotion) {
    openApp();
  } else {
    var key = $("#splash-key");
    var lock = $("#splash-lock");
    var card = $("#splash-card");
    var dragging = false;
    var grabX = 0;
    var grabY = 0;
    var near = false;

    key.addEventListener("pointerdown", function (e) {
      dragging = true;
      key.setPointerCapture(e.pointerId);
      var kr = key.getBoundingClientRect();
      grabX = e.clientX - kr.left;
      grabY = e.clientY - kr.top;
      key.classList.add("is-drag");
      e.preventDefault();
    });

    key.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var cr = card.getBoundingClientRect();
      var x = e.clientX - cr.left - grabX;
      var y = e.clientY - cr.top - grabY;
      x = Math.max(10, Math.min(cr.width - key.offsetWidth - 10, x));
      y = Math.max(10, Math.min(cr.height - key.offsetHeight - 10, y));
      key.style.left = x + "px";
      key.style.top = y + "px";

      var lr = lock.getBoundingClientRect();
      var dist = Math.hypot(
        e.clientX - (lr.left + lr.width / 2),
        e.clientY - (lr.top + lr.height / 2)
      );
      near = dist < 54;
      lock.classList.toggle("is-near", near);
    });

    key.addEventListener("pointerup", function (e) {
      dragging = false;
      key.classList.remove("is-drag");
      if (near) {
        lock.classList.add("is-open");
        haptic("success");
        setTimeout(openApp, 520);
      } else {
        key.style.left = "";
        key.style.top = "";
        lock.classList.remove("is-near");
      }
    });
  }

  /* ---------- Услуги ---------- */
  var SERVICES = [
    { icon: "i-layout", title: "Лендинги и промо-сайты", desc: "Одностраничник под рекламу: цепляет с первого экрана и собирает заявки.", price: "от 70 000 ₽" },
    { icon: "i-building", title: "Корпоративные сайты и каталоги", desc: "Многостраничный сайт с каталогом услуг и страницами команды.", price: "от 120 000 ₽" },
    { icon: "i-phone-device", title: "Мини-приложения MAX", desc: "Витрина, запись и оплата внутри мессенджера — как это приложение.", price: "от 45 000 ₽" },
    { icon: "i-db", title: "Мини-CRM и личный кабинет", desc: "Единая база клиентов: заявки, расписания, рассылки, оплаты.", price: "в тарифе «Бизнес»" },
    { icon: "i-bot", title: "ИИ-чат-боты", desc: "Отвечают круглосуточно, записывают клиентов и передают сложное менеджеру.", price: "от 35 000 ₽" },
    { icon: "i-chart", title: "SEO и аналитика", desc: "Яндекс.Метрика, 2ГИС и Яндекс Карты, отзывы и рейтинги, ВКонтакте.", price: "от 25 000 ₽" },
    { icon: "i-news", title: "Автопостинг и рассылки MAX", desc: "Статьи и рассылки на автопилоте — сайт продаёт сам себя.", price: "от 30 000 ₽" },
    { icon: "i-link", title: "Интеграции и автоматизация", desc: "Сайт, MAX, база данных и таблицы в едином контуре.", price: "от 25 000 ₽" },
    { icon: "i-heart", title: "Поддержка и развитие", desc: "Правки, мониторинг, бэкапы и отчёты после запуска.", price: "от 15 000 ₽/мес" }
  ];

  function icon(id) {
    return '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  $("#services-list").innerHTML = SERVICES.map(function (s) {
    return '<div class="row svc">' +
      '<span class="row-icon">' + icon(s.icon) + "</span>" +
      '<span class="svc-body"><b>' + s.title + "</b><p>" + s.desc + "</p>" +
      '<span class="svc-price">' + s.price + "</span></span></div>";
  }).join("");

  /* ---------- Вкладки (язычки-закладки под страницей-листом) ---------- */
  var tabbar = $(".tabbar");
  var page = $(".page");
  var content = $(".content");
  var current = "tab-home";

  /* Лист окрашивается в цвет активной закладки — страница и язычок единое целое */
  var PAGE_ACCENTS = {
    "tab-home": "#F97316",
    "tab-services": "#8B5CF6",
    "tab-ai": "#0EA5E9",
    "tab-request": "#EC4899"
  };
  function applyPageAccent(id) {
    if (page && PAGE_ACCENTS[id]) { page.style.setProperty("--page-accent", PAGE_ACCENTS[id]); }
  }
  applyPageAccent(current);

  /* В шапке: на вкладке ИИ — название раздела и индикатор онлайн */
  var brandDefault = $("#brand-default");
  var brandAi = $("#brand-ai");
  function applyHeaderBrand(id) {
    if (!brandDefault || !brandAi) return;
    var ai = id === "tab-ai";
    brandDefault.classList.toggle("is-hidden", ai);
    brandAi.classList.toggle("is-hidden", !ai);
    brandAi.setAttribute("aria-hidden", ai ? "false" : "true");
  }
  applyHeaderBrand(current);

  function switchTab(id) {
    current = id;

    $$(".tab").forEach(function (t) { t.classList.remove("is-active"); });
    var next = document.getElementById(id);
    if (next) {
      /* Перезапуск анимации появления */
      void next.offsetWidth;
      next.classList.add("is-active");
    }
    $$(".tabbtn", tabbar).forEach(function (b) {
      var isActive = b.getAttribute("data-tab") === id;
      b.classList.toggle("is-active", isActive);
      if (isActive) { b.setAttribute("aria-current", "page"); } else { b.removeAttribute("aria-current"); }
    });
    applyPageAccent(id);
    applyHeaderBrand(id);
    if (content) { content.scrollTop = 0; }

    if (inMax && wa.BackButton) {
      try {
        if (id === "tab-home") { wa.BackButton.hide(); } else { wa.BackButton.show(); }
      } catch (e) { /* не поддерживается */ }
    }
  }

  tabbar.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tab]");
    if (!btn) return;
    switchTab(btn.getAttribute("data-tab"));
    haptic("selection");
  });

  /* Переходы по кнопкам внутри страниц */
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-goto]");
    if (!trigger) return;
    switchTab(trigger.getAttribute("data-goto"));
    haptic("light");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var trigger = e.target.closest("[data-goto]");
    if (!trigger || trigger.tagName === "BUTTON") return;
    e.preventDefault();
    switchTab(trigger.getAttribute("data-goto"));
  });

  if (inMax && wa.BackButton) {
    try { wa.BackButton.onClick(function () { switchTab("tab-home"); }); } catch (e) {}
  }

  /* ---------- Счётчики статистики ---------- */
  var counters = $$("[data-count]");
  function runCounter(el) {
    var target = Number(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var start = performance.now();
    var duration = 1100;
    (function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Пользователь MAX ---------- */
  if (inMax) {
    var user = wa.initDataUnsafe.user;

    var photoEl = $("#user-photo");
    var photoFallback = $("#user-photo-fallback");
    if (user.photo_url) {
      photoEl.src = user.photo_url;
    } else {
      /* Нет фото — кружок с первой буквой имени */
      photoEl.classList.add("is-hidden");
      photoFallback.textContent = (user.first_name || user.username || "?").charAt(0).toUpperCase();
      photoFallback.classList.remove("is-hidden");
    }
    $("#user-card").classList.remove("is-hidden");
    $("#user-name").textContent = user.first_name || user.username || "друг";

    var nameInput = $("#f-name");
    if (!nameInput.value && (user.first_name || user.last_name)) {
      nameInput.value = [user.first_name, user.last_name].filter(Boolean).join(" ");
    }
    try { wa.enableClosingConfirmation(); } catch (e) {}
  } else {
    $("#browser-note").classList.remove("is-hidden");
  }

  /* ---------- Ссылки через MAX ---------- */
  $$("[data-open-link]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var url = a.getAttribute("href");
      if (!inMax || !wa.openLink || url.indexOf("tel:") === 0) return;
      e.preventDefault();
      try { wa.openLink(url); } catch (err) { window.open(url, "_blank"); }
    });
  });

  /* ---------- Адрес: выбор карты (2ГИС или Яндекс Карты) ---------- */
  var mapSheet = $("#map-sheet");

  function closeMapSheet() {
    mapSheet.hidden = true;
  }

  $("#open-map").addEventListener("click", function () {
    mapSheet.hidden = false;
    haptic("light");
  });

  mapSheet.addEventListener("click", function (e) {
    if (e.target.closest("[data-close-sheet]")) {
      closeMapSheet();
      return;
    }
    var link = e.target.closest("[data-map-link]");
    if (!link) return;

    var url = link.getAttribute("href");
    closeMapSheet();
    haptic("selection");

    /* В MAX внешние ссылки открываются через bridge, в браузере — как обычно */
    if (inMax && wa.openLink) {
      e.preventDefault();
      try {
        wa.openLink(url);
      } catch (err) {
        window.open(url, "_blank", "noopener");
      }
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mapSheet.hidden) {
      closeMapSheet();
    }
  });

  /* ---------- Чат с ИИ-консультантом ---------- */
  var chatLog = $("#chat-log");
  var chatQuick = $("#chat-quick");
  var chatForm = $("#chat-form");
  var chatInput = $("#chat-input");
  var chatSend = $(".chat-send", chatForm);
  var chatHistory = [];
  var chatBusy = false;

  var GREETING = "Привет! Я ИИ-консультант студии «Тёплый Код». Отвечу на вопросы об услугах, ценах и сроках.";
  var QUICK = ["Сколько стоит лендинг?", "Что входит в «Бизнес»?", "Что такое мини-CRM?", "Как оставить заявку?"];
  var FALLBACK = "Не получилось ответить. Позвоните: +7 996 708-28-57 — поможем сразу.";

  function scrollChat() {
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function addMsg(text, who) {
    var el = document.createElement("div");
    el.className = "msg msg-" + who;
    el.textContent = text;
    chatLog.appendChild(el);
    scrollChat();
    return el;
  }

  /* Ответ появляется печатанием; касание — показать сразу */
  function typeMsg(el, text, done) {
    if (reduceMotion) { el.textContent = text; done && done(); return; }
    var i = 0;
    el.textContent = "";
    var finish = function () {
      clearInterval(timer);
      el.textContent = text;
      chatLog.removeEventListener("click", finish);
      scrollChat();
      done && done();
    };
    var timer = setInterval(function () {
      i += 2;
      el.textContent = text.slice(0, i);
      scrollChat();
      if (i >= text.length) finish();
    }, 16);
    chatLog.addEventListener("click", finish, { once: true });
    el._finish = finish;
  }

  function renderQuick() {
    chatQuick.innerHTML = QUICK.map(function (q) {
      return '<button type="button" class="quick">' + q + "</button>";
    }).join("");
  }

  addMsg(GREETING, "bot");
  renderQuick();

  chatQuick.addEventListener("click", function (e) {
    var b = e.target.closest(".quick");
    if (b) sendChat(b.textContent);
  });

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = chatInput.value.trim();
    if (v) sendChat(v);
  });

  function sendChat(text) {
    if (chatBusy) return;
    chatBusy = true;
    chatInput.value = "";
    chatQuick.innerHTML = "";
    chatSend.disabled = true;
    addMsg(text, "user");

    var typing = document.createElement("div");
    typing.className = "msg msg-bot typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatLog.appendChild(typing);
    scrollChat();

    fetch("chat.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: chatHistory.slice(-8) })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        typing.remove();
        var reply = data && typeof data.reply === "string" ? data.reply : "";
        var answer = reply || FALLBACK;
        var el = addMsg("", "bot");
        chatHistory.push({ role: "user", content: text }, { role: "assistant", content: answer });
        typeMsg(el, answer, function () {
          chatBusy = false;
          chatSend.disabled = false;
          if (chatHistory.length <= 4) renderQuick();
        });
        haptic(reply ? "success" : "error");
      })
      .catch(function () {
        typing.remove();
        addMsg(FALLBACK, "bot");
        chatBusy = false;
        chatSend.disabled = false;
        haptic("error");
      });
  }

  /* ---------- Номер телефона из MAX ---------- */
  var shareBtn = $("#share-phone");
  var contactInput = $("#f-contact");
  var phoneHint = $("#phone-hint");
  var phoneAuth = null;

  shareBtn.addEventListener("click", function () {
    if (!inMax || !wa.requestContact) {
      toast("Откройте приложение из MAX, чтобы поделиться номером, или введите его вручную.", "err");
      contactInput.focus();
      return;
    }
    shareBtn.disabled = true;
    wa.requestContact()
      .then(function (res) {
        phoneAuth = { authDate: res.authDate, hash: res.hash };
        contactInput.value = (res.phone || "").replace(/^7/, "+7");
        phoneHint.classList.remove("is-hidden");
        haptic("success");
      })
      .catch(function () {
        toast("Номер не передан — введите его вручную.", "err");
        haptic("error");
      })
      .finally(function () { shareBtn.disabled = false; });
  });

  /* ---------- Заявка ---------- */
  var form = $("#request-form");
  var submitBtn = $("#submit-btn");
  var submitLabel = $("#submit-label");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = $("#f-name").value.trim();
    var contact = contactInput.value.trim();
    var service = $("#f-service").value;
    var message = $("#f-message").value.trim();
    var consent = $("#f-consent").checked;

    if (!name || !contact) { toast("Заполните имя и контакт для связи.", "err"); haptic("error"); return; }
    if (!consent) { toast("Нужно согласие с политикой конфиденциальности.", "err"); haptic("error"); return; }

    submitBtn.disabled = true;
    submitLabel.textContent = "Отправляем";
    var spinner = document.createElement("span");
    spinner.className = "spinner";
    submitBtn.appendChild(spinner);

    fetch("api.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        initData: inMax && wa.initData ? wa.initData : "",
        name: name, contact: contact, service: service, message: message,
        platform: inMax ? (wa.platform || "max") : "browser",
        phoneAuth: phoneAuth
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) {
          toast("Заявка №" + data.id + " принята. Ответим в течение часа в рабочее время.", "ok");
          form.reset();
          phoneHint.classList.add("is-hidden");
          phoneAuth = null;
          haptic("success");
        } else {
          toast(((data && data.error) || "Не удалось отправить.") + " Позвоните: +7 996 708-28-57.", "err");
          haptic("error");
        }
      })
      .catch(function () {
        toast("Нет связи с сервером. Позвоните: +7 996 708-28-57.", "err");
        haptic("error");
      })
      .finally(function () {
        spinner.remove();
        submitBtn.disabled = false;
        submitLabel.textContent = "Отправить заявку";
      });
  });

  /* ---------- Поделиться приложением ---------- */
  $("#share-app").addEventListener("click", function () {
    var text = "Мини-приложение веб-студии «Тёплый Код» в MAX: услуги, ИИ-консультант и заявка за минуту.";
    var link = "https://max.ru/se15293351_bot?startapp";
    if (inMax && wa.shareMaxContent) {
      wa.shareMaxContent({ text: text, link: link }).then(function (res) {
        if (res.status === "shared") haptic("success");
      }).catch(function () {});
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Тёплый Код в MAX", text: text, url: link }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(function () {
        toast("Ссылка скопирована", "ok");
      });
    }
  });
})();
