/**
 * Мини-приложение MAX «Тёплый Код» — логика клиента.
 *
 * MAX Bridge (https://dev.max.ru/docs/webapps/bridge/):
 *   window.WebApp доступен после подключения https://st.max.ru/js/max-web-app.js
 *   — initData / initDataUnsafe  данные запуска (user, start_param)
 *   — requestContact()           номер телефона из профиля MAX (нативный диалог)
 *   — enableClosingConfirmation  защита заполненной формы при закрытии
 *   — BackButton                 «Назад» в шапке MAX: возврат на главную
 *   — HapticFeedback             тактильный отклик
 *   — openLink / shareMaxContent ссылки и шеринг
 *
 * Вне MAX (открыто в браузере) приложение работает в деградированном
 * режиме: ручное заполнение формы, заявки всё равно сохраняются в БД.
 */
(function () {
  "use strict";

  var wa = typeof window.WebApp !== "undefined" ? window.WebApp : null;
  var inMax = !!(wa && wa.initDataUnsafe && wa.initDataUnsafe.user);

  /* ---------- Список услуг (вкладка «Услуги») ---------- */
  var SERVICES = [
    { icon: "🚀", title: "Лендинги и промо-сайты", desc: "Одностраничник под рекламу: цепляет с первого экрана и собирает заявки.", price: "от 70 000 ₽" },
    { icon: "🏢", title: "Корпоративные сайты и каталоги", desc: "Многостраничный сайт с каталогом услуг и страницами команды.", price: "от 120 000 ₽" },
    { icon: "📱", title: "Мини-приложения MAX", desc: "Витрина, запись и оплата внутри мессенджера — как это приложение.", price: "от 45 000 ₽" },
    { icon: "🗄️", title: "Мини-CRM и личный кабинет", desc: "Единая база клиентов: заявки, расписания, рассылки, оплаты.", price: "в тарифе «Бизнес»" },
    { icon: "🤖", title: "ИИ чат-боты", desc: "Отвечают 24/7, записывают клиентов и передают сложное менеджеру.", price: "от 35 000 ₽" },
    { icon: "📊", title: "SEO и аналитика", desc: "Метрика, GA4, 2GIS: отзывы и рейтинги работают на вас.", price: "от 25 000 ₽" },
    { icon: "📰", title: "Автопостинг и рассылки MAX", desc: "Статьи и рассылки на автопилоте — сайт продаёт сам себя.", price: "от 30 000 ₽" },
    { icon: "🔗", title: "Интеграции и автоматизация", desc: "Сайт, MAX, база данных и таблицы в едином контуре.", price: "от 25 000 ₽" },
    { icon: "🤝", title: "Поддержка и развитие", desc: "Правки, мониторинг, бэкапы и отчёты после запуска.", price: "от 15 000 ₽/мес" }
  ];

  var list = document.getElementById("services-list");
  list.innerHTML = SERVICES.map(function (s) {
    return '<div class="card svc">' +
      '<span class="card-icon">' + s.icon + '</span>' +
      '<span class="svc-body"><b>' + s.title + '</b><p>' + s.desc + '</p>' +
      '<span class="svc-price">' + s.price + '</span></span></div>';
  }).join("");

  /* ---------- Вкладки + BackButton ---------- */
  var tabbar = document.querySelector(".tabbar");

  function switchTab(id) {
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("active", t.id === id);
    });
    tabbar.querySelectorAll("[data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === id);
    });
    window.scrollTo(0, 0);

    /* Кнопка «Назад» в шапке MAX: на главной скрыта, в разделах — возврат */
    if (inMax && wa.BackButton) {
      try {
        if (id === "tab-home") { wa.BackButton.hide(); } else { wa.BackButton.show(); }
      } catch (e) { /* не поддерживается платформой */ }
    }
  }

  tabbar.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tab]");
    if (!btn) return;
    switchTab(btn.getAttribute("data-tab"));
    haptic("selection");
  });

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-goto]");
    if (!btn) return;
    switchTab(btn.getAttribute("data-goto"));
    haptic("light");
  });

  if (inMax && wa.BackButton) {
    try { wa.BackButton.onClick(function () { switchTab("tab-home"); }); } catch (e) {}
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
    } catch (e) {}
  }

  /* ---------- MAX Bridge: пользователь ---------- */
  if (inMax) {
    var user = wa.initDataUnsafe.user;
    document.getElementById("user-card").classList.remove("hidden");
    document.getElementById("user-name").textContent = user.first_name || user.username || "друг";
    if (user.photo_url) document.getElementById("user-photo").src = user.photo_url;

    var nameInput = document.getElementById("f-name");
    if (!nameInput.value && (user.first_name || user.last_name)) {
      nameInput.value = [user.first_name, user.last_name].filter(Boolean).join(" ");
    }
    try { wa.enableClosingConfirmation(); } catch (e) {}
  } else {
    document.getElementById("browser-note").classList.remove("hidden");
  }

  /* ---------- Открытие ссылок через MAX ---------- */
  document.querySelectorAll("[data-open-link]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var url = a.getAttribute("href");
      if (!inMax || !wa.openLink || url.indexOf("tel:") === 0) return;
      e.preventDefault();
      try { wa.openLink(url); } catch (err) { window.open(url, "_blank"); }
    });
  });

  /* ---------- Чат с ИИ-консультантом (вкладка «ИИ») ---------- */
  var chatLog = document.getElementById("chat-log");
  var chatQuick = document.getElementById("chat-quick");
  var chatForm = document.getElementById("chat-form");
  var chatInput = document.getElementById("chat-input");
  var chatSend = chatForm.querySelector(".chat-send");
  var chatHistory = [];
  var chatBusy = false;

  var GREETING = "Привет! Я ИИ-консультант студии «Тёплый Код». Расскажу про услуги, тарифы и сроки — спросите меня о чём угодно.";
  var QUICK = ["Сколько стоит лендинг?", "Что входит в тариф «Бизнес»?", "Что такое мини-CRM?", "Как оставить заявку?"];
  var FALLBACK = "Кажется, я немного перегрелся и не смог ответить. Позвоните: +7 996 708-28-57 — поможем сразу.";

  function addMsg(text, who) {
    var el = document.createElement("div");
    el.className = "msg msg-" + who;
    el.textContent = text;
    chatLog.appendChild(el);
    chatLog.scrollTop = chatLog.scrollHeight;
    return el;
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
    addMsg(text, "user");
    chatQuick.innerHTML = "";
    chatSend.disabled = true;

    var typing = document.createElement("div");
    typing.className = "msg msg-bot msg-typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatLog.appendChild(typing);
    chatLog.scrollTop = chatLog.scrollHeight;

    fetch("chat.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history: chatHistory.slice(-8) })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var reply = data && typeof data.reply === "string" ? data.reply : "";
        typing.remove();
        var answer = reply || FALLBACK;
        addMsg(answer, "bot");
        chatHistory.push({ role: "user", content: text }, { role: "assistant", content: answer });
        haptic(reply ? "success" : "error");
        if (chatHistory.length <= 4) renderQuick();
      })
      .catch(function () {
        typing.remove();
        addMsg(FALLBACK, "bot");
        haptic("error");
      })
      .finally(function () {
        chatBusy = false;
        chatSend.disabled = false;
      });
  }

  /* ---------- Поделиться номером телефона из MAX ---------- */
  var shareBtn = document.getElementById("share-phone");
  var contactInput = document.getElementById("f-contact");
  var phoneHint = document.getElementById("phone-hint");
  var phoneAuth = null;

  shareBtn.addEventListener("click", function () {
    if (!inMax || !wa.requestContact) {
      showStatus("Откройте приложение из MAX, чтобы поделиться номером — или введите его вручную.", "err");
      contactInput.focus();
      return;
    }
    shareBtn.disabled = true;
    wa.requestContact()
      .then(function (res) {
        phoneAuth = { authDate: res.authDate, hash: res.hash };
        contactInput.value = (res.phone || "").replace(/^7/, "+7");
        phoneHint.classList.remove("hidden");
        haptic("success");
      })
      .catch(function () {
        showStatus("Номер не передан — введите его вручную, это займёт секунду.", "err");
        haptic("error");
      })
      .finally(function () { shareBtn.disabled = false; });
  });

  /* ---------- Отправка заявки ---------- */
  var form = document.getElementById("request-form");
  var submitBtn = document.getElementById("submit-btn");
  var statusBox = document.getElementById("form-status");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = document.getElementById("f-name").value.trim();
    var contact = contactInput.value.trim();
    var service = document.getElementById("f-service").value;
    var message = document.getElementById("f-message").value.trim();
    var consent = document.getElementById("f-consent").checked;

    if (!name || !contact) { showStatus("Заполните имя и контакт для связи.", "err"); haptic("error"); return; }
    if (!consent) { showStatus("Нужно согласие с политикой конфиденциальности.", "err"); haptic("error"); return; }

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправляем…";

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
          showStatus("✅ Заявка №" + data.id + " принята! Ответим в течение часа в рабочее время. Смета — за 48 часов.", "ok");
          form.reset();
          phoneHint.classList.add("hidden");
          phoneAuth = null;
          haptic("success");
        } else {
          showStatus(((data && data.error) || "Ошибка отправки.") + " Позвоните: +7 996 708-28-57 — поможем сразу.", "err");
          haptic("error");
        }
      })
      .catch(function () {
        showStatus("Нет связи с сервером. Позвоните: +7 996 708-28-57 — поможем сразу.", "err");
        haptic("error");
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить заявку";
      });
  });

  function showStatus(text, kind) {
    statusBox.textContent = text;
    statusBox.className = "form-status " + kind;
    clearTimeout(showStatus._t);
    showStatus._t = setTimeout(function () { statusBox.classList.add("hidden"); }, 9000);
  }

  /* ---------- Поделиться приложением ---------- */
  document.getElementById("share-app").addEventListener("click", function () {
    var text = "Мини-приложение веб-студии «Тёплый Код» в MAX: услуги, ИИ-консультант, заявка за минуту.";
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
        showStatus("Ссылка скопирована: " + link, "ok");
      });
    }
  });
})();
