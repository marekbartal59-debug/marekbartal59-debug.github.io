(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }


  document.querySelectorAll(".yt-load").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-ytid");
      var title = btn.getAttribute("data-title") || "YouTube video";
      if (!id) return;
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      btn.replaceWith(iframe);
    });
  });

  document.querySelectorAll("[data-open-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dialog = document.getElementById(btn.getAttribute("data-open-modal"));
      if (dialog && dialog.showModal) dialog.showModal();
    });
  });
  document.querySelectorAll("dialog.modal").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () { dialog.close(); });
    });
  });


  try { localStorage.setItem("marek-lang", document.documentElement.lang || "sk"); } catch (e) {}



  document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
    var main = gallery.querySelector("[data-gallery-main]");
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll("[data-gallery-thumb]"));
    var i = 0;
    function show(n) {
      if (!thumbs.length) return;
      i = (n + thumbs.length) % thumbs.length;
      var t = thumbs[i];
      if (main) {
        main.src = t.getAttribute("data-src") || main.src;
        var alt = t.getAttribute("data-alt");
        if (alt) main.alt = alt;
      }
      thumbs.forEach(function (btn, j) {
        if (j === i) btn.setAttribute("aria-current", "true");
        else btn.removeAttribute("aria-current");
      });
    }
    thumbs.forEach(function (btn, j) {
      btn.addEventListener("click", function () { show(j); });
    });
    var prev = gallery.querySelector("[data-gallery-prev]");
    var next = gallery.querySelector("[data-gallery-next]");
    if (prev) prev.addEventListener("click", function () { show(i - 1); });
    if (next) next.addEventListener("click", function () { show(i + 1); });
  });

  document.querySelectorAll(".book-card").forEach(function (card) {
    var cover = card.querySelector(".js-book-cover");
    var title = card.querySelector(".js-book-title");
    var buy = card.querySelector(".js-book-buy");
    var pills = card.querySelectorAll(".lang-pill");
    if (!pills.length) return;
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) {
          var on = p === pill;
          p.classList.toggle("is-active", on);
          p.setAttribute("aria-pressed", on ? "true" : "false");
        });
        if (cover && pill.getAttribute("data-cover")) {
          cover.src = pill.getAttribute("data-cover");
          var alt = pill.getAttribute("data-alt");
          if (alt) cover.alt = alt;
        }
        if (title && pill.getAttribute("data-title")) {
          title.textContent = pill.getAttribute("data-title");
        }
        if (buy && pill.getAttribute("data-href")) {
          buy.href = pill.getAttribute("data-href");
          var label = buy.getAttribute("data-label") || "";
          var price = pill.getAttribute("data-price") || "";
          if (label && price) buy.textContent = label + " · " + price;
        }
      });
    });
  });

})();

/* Ukážky z kníh + kontaktný formulár */
(function () {
  var dialog = document.getElementById("ukazka-dialog");
  if (dialog) {
    var img = dialog.querySelector(".preview-img");
    var titleEl = dialog.querySelector("#ukazka-title");
    var countEl = dialog.querySelector(".preview-count");
    var lulu = dialog.querySelector("[data-preview-lulu]");
    var payhip = dialog.querySelector("[data-preview-payhip]");
    var state = { book: "", count: 0, i: 0, title: "" };
    var base = dialog.getAttribute("data-base") || "ukazky/";
    function show(n) {
      state.i = (n + state.count) % state.count;
      img.src = base + state.book + "-" + (state.i + 1) + ".webp";
      img.alt = dialog.getAttribute("data-alt") + " " + (state.i + 1) + " — " + state.title;
      countEl.textContent = dialog.getAttribute("data-page") + " " + (state.i + 1) + " " + dialog.getAttribute("data-of") + " " + state.count;
      var pre = new Image();
      pre.src = base + state.book + "-" + (((state.i + 1) % state.count) + 1) + ".webp";
    }
    document.querySelectorAll(".js-preview").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.book = btn.getAttribute("data-book");
        state.count = parseInt(btn.getAttribute("data-count"), 10) || 4;
        state.title = btn.getAttribute("data-title") || "";
        titleEl.textContent = state.title;
        lulu.href = btn.getAttribute("data-lulu") || "#knihy";
        payhip.href = btn.getAttribute("data-payhip") || "#knihy";
        show(0);
        if (dialog.showModal) dialog.showModal();
      });
    });
    dialog.querySelector("[data-preview-prev]").addEventListener("click", function () { show(state.i - 1); });
    dialog.querySelector("[data-preview-next]").addEventListener("click", function () { show(state.i + 1); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(state.i - 1); }
      else if (e.key === "ArrowRight") { show(state.i + 1); }
    });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  /* Kontaktný formulár cez FormSubmit (https://formsubmit.co) — AJAX, návštevník zostane na stránke.
     Ochrana: skryté pole _honey, časová pasca (min. 3 s po načítaní), validácia, blokovanie dvojitého odoslania. */
  document.querySelectorAll("form.contact-form").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector("button[type=submit]");
    var MAIL_TO = "marekbartal59@gmail.com";
    var MIN_MS = 3000, COOLDOWN_MS = 15000, TIMEOUT_MS = 20000;
    var loadedAt = Date.now(), lastOk = 0, sending = false;
    function attr(n) { return form.getAttribute(n) || ""; }
    function setStatus(cls, text) {
      status.className = "form-status" + (cls ? " " + cls : "");
      status.textContent = text;
    }
    function addLink(href, label, external) {
      var a = document.createElement("a");
      a.href = href; a.textContent = label;
      if (external) { a.target = "_blank"; a.rel = "noopener"; }
      status.appendChild(document.createTextNode(" "));
      status.appendChild(a);
    }
    /* záloha len pri chybe: pripravený e-mail (mailto / Gmail) */
    function showFallback(name, email, msg) {
      var subject = attr("data-mail-subject") + " " + name;
      var body = msg + "\n\n— " + name + " (" + email + ")";
      var q = "subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setStatus("is-err", attr("data-err"));
      addLink("mailto:" + MAIL_TO + "?" + q, attr("data-mail-open") || MAIL_TO, false);
      addLink("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(MAIL_TO) + "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body), attr("data-mail-gmail") || "Gmail", true);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) { return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var name = form.elements["name"].value.trim();
      var email = form.elements["email"].value.trim();
      var msg = form.elements["message"].value.trim();
      var honey = form.elements["_honey"] ? form.elements["_honey"].value : "";
      if (honey) {
        /* bot: tvárime sa, že sa podarilo, nič neposielame */
        setStatus("is-ok", attr("data-ok"));
        form.reset();
        return;
      }
      if (name.length < 1 || name.length > 100 || msg.length < 5 || msg.length > 3000 || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setStatus("is-err", attr("data-invalid"));
        return;
      }
      var now = Date.now();
      if (now - loadedAt < MIN_MS || now - lastOk < COOLDOWN_MS) {
        setStatus("is-err", attr("data-wait"));
        return;
      }
      sending = true;
      button.disabled = true;
      setStatus("", attr("data-sending"));
      var payload = {
        name: name,
        email: email,
        message: msg,
        _replyto: email,
        _subject: attr("data-subject") + name,
        _template: "table",
        _captcha: "false",
        _honey: ""
      };
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
      fetch(attr("data-ajax"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().then(function (d) { return { ok: res.ok, d: d }; }, function () { return { ok: res.ok, d: null }; });
      }).then(function (x) {
        if (!(x.ok && x.d && String(x.d.success) === "true")) { throw new Error("FormSubmit"); }
        lastOk = Date.now();
        form.reset();
        setStatus("is-ok", attr("data-ok"));
      }).catch(function () {
        showFallback(name, email, msg);
      }).then(function () {
        if (timer) { window.clearTimeout(timer); }
        sending = false;
        button.disabled = false;
      });
    });
  });
})();
