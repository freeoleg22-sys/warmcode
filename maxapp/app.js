/**
 * Мини-приложение MAX «Тёплый Код» — логика клиента.
 *
 * MAX Bridge (https://dev.max.ru/docs/webapps/bridge/):
 *   window.WebApp доступен после подключения https://st.max.ru/js/max-web-app.js
 *   — initData / initDataUnsafe  данные запуска (user, chat, start_param)
 *   — requestContact()           номер телефона из профиля MAX (нативный диалог)
 *   — enableClosingConfirmation защита заполненной формы при закрытии
 *   — HapticFeedback             тактильный отклик
 *   — openLink / openMaxLink     открытие ссылок
 *
 * Вне MAX (открыто в браузере) приложение работает в деградированном
 * режиме: ручное заполнение формы, заявка всё равно сохраняется в БД.
 */
(function () {
  "use strict";

  var wa = typeof window.WebApp !== "undefined" ? window.WebApp : null;
  var inMax = !!(wa && wa.initDataUnsafe && wa.initDataUnsafe.user);

  /* ---------- Переключение вкладок ---------- */
  var tabbar = document.querySelector(".tabbar");
  tabbar.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tab]");
    if (!btn) return;
    switchTab(btn.getAttribute("data-tab"));
    haptic("selection");
  });

  document.querySelectorAll("[data-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-goto"));
      haptic("light");
    });
  });

  function switchTab(id) {
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("active", t.id === id);
    });
    tabbar.querySelectorAll("[data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === id);
    });
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  /* ---------- MAX Bridge ---------- */
  if (inMax) {
    var user = wa.initDataUnsafe.user;

    document.getElementById("user-card").classList.remove("hidden");
    document.getElementById("browser-note").classList.add("hidden");

    document.getElementById("user-name").textContent =
      user.first_name || user.username || "друг";

    if (user.photo_url) {
      document.getElementById("user-photo").src = user.photo_url;
    }

    // Имя можно не вводить — подставим из профиля MAX
    var nameInput = document.getElementById("f-name");
    if (!nameInput.value && (user.first_name || user.last_name)) {
      nameInput.value = [user.first_name, user.last_name].filter(Boolean).join(" ");
    }

    var badge = document.getElementById("platform-badge");
    badge.textContent = "MAX · " + (wa.platform || "web");
    badge.classList.remove("hidden");

    // Защита заполненной формы от случайного закрытия
    try { wa.enableClosingConfirmation(); } catch (e) { /* не поддерживается */ }
  } else {
    document.getElementById("browser-note").classList.remove("hidden");
    document.getElementById("platform-badge").textContent = "браузер";
    document.getElementById("platform-badge").classList.remove("hidden");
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
    } catch (e) { /* веб-платформа может не поддерживать */ }
  }

  /* ---------- Открытие ссылок через MAX ---------- */
  document.querySelectorAll("[data-open-link]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var url = a.getAttribute("href");
      if (!inMax || !wa.openLink) return; // в браузере — обычный переход
      e.preventDefault();
      try { wa.openLink(url); } catch (err) { window.open(url, "_blank"); }
    });
  });

  /* ---------- Поделиться номером телефона из MAX ---------- */
  var shareBtn = document.getElementById("share-phone");
  var contactInput = document.getElementById("f-contact");
  var phoneHint = document.getElementById("phone-hint");
  var phoneAuth = null; // {authDate, hash} — сервер проверит подпись

  shareBtn.addEventListener("click", function () {
    if (!inMax || !wa.requestContact) {
      contactInput.focus();
      showStatus("Откройте приложение из MAX, чтобы поделиться номером автоматически — или введите его вручную.", "err");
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
      .catch(function (err) {
        var code = err && err.error && err.error.code || "";
        if (code.indexOf("user_refused") !== -1) {
          showStatus("Номер не передан — введите его вручную, это займёт секунду.", "err");
        } else {
          showStatus("Не удалось получить номер из MAX. Введите его вручную.", "err");
        }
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

    if (!name || !contact) {
      showStatus("Заполните имя и контакт для связи.", "err");
      haptic("error");
      return;
    }
    if (!consent) {
      showStatus("Нужно согласие с политикой конфиденциальности.", "err");
      haptic("error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправляем…";

    fetch("api.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        initData: inMax && wa.initData ? wa.initData : "",
        name: name,
        contact: contact,
        service: service,
        message: message,
        platform: inMax ? (wa.platform || "max") : "browser",
        phoneAuth: phoneAuth
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.ok) {
          showStatus("✅ Заявка №" + data.id + " принята! Ответим в течение часа " +
            "в рабочее время. Смета — за 48 часов.", "ok");
          form.reset();
          phoneHint.classList.add("hidden");
          phoneAuth = null;
          haptic("success");
        } else {
          var errText = data && data.error === "db" ?
            "Не удалось сохранить заявку (база недоступна)." :
            (data && data.error) || "Ошибка отправки.";
          showStatus(errText + " Позвоните: +7 996 708-28-57 — поможем сразу.", "err");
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
    showStatus._t = setTimeout(function () {
      statusBox.classList.add("hidden");
    }, 9000);
  }

  /* ---------- Поделиться приложением ---------- */
  var shareApp = document.getElementById("share-app");
  shareApp.addEventListener("click", function () {
    var text = "Мини-приложение веб-студии «Тёплый Код» в MAX: услуги, заявка за минуту, смета за 48 часов.";
    var link = "https://max.ru/se15293351_bot?startapp";
    if (inMax && wa.shareMaxContent) {
      wa.shareMaxContent({ text: text, link: link }).then(function (res) {
        if (res.status === "shared") haptic("success");
      }).catch(function () { /* пользователь закрыл шторку */ });
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Тёплый Код в MAX", text: text, url: link }).catch(function () {});
    } else {
      navigator.clipboard && navigator.clipboard.writeText(link).then(function () {
        showStatus("Ссылка скопирована: " + link, "ok");
      });
    }
  });
})();
