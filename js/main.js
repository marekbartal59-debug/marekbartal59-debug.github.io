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

  document.querySelectorAll("form.contact-form").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector("button[type=submit]");
    /* Netlify Forms funguje len na Netlify. Inde (napr. GitHub Pages) pripravíme e-mail
       s vyplnenou správou pre marekbartal59@gmail.com (mailto), nič sa neposiela potichu. */
    var MAIL_TO = "marekbartal59@gmail.com";
    var onNetlify = /\.netlify\.app$/i.test(location.hostname) || !!window.MAREK_FORM_NETLIFY;
    function addLink(parent, href, label, external) {
      var a = document.createElement("a");
      a.href = href; a.textContent = label;
      if (external) { a.target = "_blank"; a.rel = "noopener"; }
      parent.appendChild(document.createTextNode(" "));
      parent.appendChild(a);
    }
    function sendByMail() {
      var f = form.elements;
      var name = (f["name"].value || "").trim();
      var email = (f["email"].value || "").trim();
      var msg = (f["message"].value || "").trim();
      var subject = (form.getAttribute("data-mail-subject") || "Web") + " " + name;
      var body = msg + "\n\n— " + name + " (" + email + ")";
      var q = "subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var mailto = "mailto:" + MAIL_TO + "?" + q;
      var gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(MAIL_TO) + "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.className = "form-status is-ok";
      status.textContent = form.getAttribute("data-mail-ok") || "";
      addLink(status, mailto, form.getAttribute("data-mail-open") || MAIL_TO, false);
      addLink(status, gmail, form.getAttribute("data-mail-gmail") || "Gmail", true);
      window.location.href = mailto;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var hp = form.querySelector("[name=bot-field]");
      if (hp && hp.value) { return; }
      if (!onNetlify) { sendByMail(); return; }
      status.className = "form-status";
      status.textContent = form.getAttribute("data-sending") || "";
      button.disabled = true;
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        status.className = "form-status is-ok";
        status.textContent = form.getAttribute("data-ok");
        var thanks = form.getAttribute("action");
        if (thanks) { window.location.assign(thanks); }
      }).catch(function () {
        status.className = "form-status is-err";
        status.textContent = form.getAttribute("data-err");
      }).then(function () { button.disabled = false; });
    });
  });
})();
