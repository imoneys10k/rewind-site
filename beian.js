window.CAPSTAN_SITE = {
  contactEmail: "olp1@vip.qq.com",
  icp: "",
  appIcp: "",
  police: "",
  policeCode: ""
};

(function () {
  var SUPPORTED = ["zh-Hans", "zh-Hant", "en"];

  function detectLang() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get("lang");
    if (q && SUPPORTED.indexOf(q) !== -1) return q;
    try {
      var saved = localStorage.getItem("capstan_lang");
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || "zh-CN").toLowerCase();
    if (nav.indexOf("zh") === 0) {
      if (nav.indexOf("tw") !== -1 || nav.indexOf("hk") !== -1 || nav.indexOf("mo") !== -1 || nav.indexOf("hant") !== -1) {
        return "zh-Hant";
      }
      return "zh-Hans";
    }
    return "en";
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    var blocks = document.querySelectorAll("[data-lang]");
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      if (el.getAttribute("data-lang") === lang) {
        el.classList.remove("hidden");
      } else {
        el.classList.add("hidden");
      }
    }
    var buttons = document.querySelectorAll(".lang-switch button[data-set-lang]");
    for (var j = 0; j < buttons.length; j++) {
      var b = buttons[j];
      var selected = b.getAttribute("data-set-lang") === lang;
      b.classList.toggle("active", selected);
      b.setAttribute("aria-pressed", String(selected));
    }
    document.querySelectorAll("[data-screen]").forEach(function (image) {
      if (!image.hidden) loadScreen(image);
    });
    document.querySelector(".nav").setAttribute("aria-label", {en: "Navigation", "zh-Hans": "主导航", "zh-Hant": "主導覽"}[lang]);
    var titleEl = document.querySelector('meta[name="page-title-' + lang + '"]');
    if (titleEl && titleEl.content) {
      document.title = titleEl.content;
    }
    try {
      localStorage.setItem("capstan_lang", lang);
    } catch (e) {}
  }

  function renderBeian() {
    var cfg = window.CAPSTAN_SITE || {};
    var box = document.getElementById("beian-box");
    if (!box) return;
    var parts = [];
    if (cfg.icp) {
      parts.push('<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">' + cfg.icp + "</a>");
    }
    if (cfg.appIcp) {
      parts.push('<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">App备案号：' + cfg.appIcp + "</a>");
    }
    if (cfg.police) {
      var pUrl = cfg.policeCode
        ? "https://beian.mps.gov.cn/#/query/webSearch?code=" + encodeURIComponent(cfg.policeCode)
        : "https://beian.mps.gov.cn/";
      parts.push('<a href="' + pUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.police + "</a>");
    }
    if (parts.length > 0) {
      box.innerHTML = parts.join(" · ");
      box.classList.remove("hidden");
    } else {
      box.classList.add("hidden");
    }
  }

  function loadScreen(image) {
    var name = ["rack", "case", "decks"][image.dataset.screen];
    var src = "media/" + name + "-" + document.documentElement.lang + ".webp";
    if (src !== image.getAttribute("src")) image.setAttribute("src", src);
  }

  function setUpPlayer() {
    var keys = Array.from(document.querySelectorAll("[data-key]"));
    var images = document.querySelectorAll("[data-deck]");
    var captions = document.querySelectorAll("[data-status]");
    var steps = Array.from(document.querySelectorAll("[data-step]"));
    var screens = document.querySelectorAll("[data-screen]");
    if (!keys.length) return;
    function choose(key) {
      document.body.dataset.model = key.dataset.key;
      keys.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button === key));
      });
      images.forEach(function (image) {
        image.setAttribute("aria-hidden", String(image.dataset.deck !== key.dataset.key));
      });
      captions.forEach(function (caption) {
        caption.hidden = caption.dataset.status !== key.dataset.key;
      });
    }
    function showStep(step) {
      var id = step.dataset.step;
      steps.forEach(function (button) {
        var selected = step === button;
        button.setAttribute("aria-expanded", String(selected));
        document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
      });
      screens.forEach(function (image) {
        image.hidden = image.dataset.screen !== id;
        if (!image.hidden) loadScreen(image);
      });
    }
    function bind(buttons, change) {
      buttons.forEach(function (button, i) {
        button.addEventListener("click", function () { change(button); });
        button.addEventListener("keydown", function (event) {
          var next = {ArrowLeft:i-1, ArrowRight:i+1, ArrowUp:i-1, ArrowDown:i+1, Home:0, End:buttons.length-1}[event.key];
          if (next === undefined) return;
          event.preventDefault();
          var target = buttons[(next + buttons.length) % buttons.length];
          target.focus();
          change(target);
        });
      });
    }
    bind(keys, choose);
    bind(steps, showStep);
    choose(keys[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    setUpPlayer();
    var initial = detectLang();
    applyLang(initial);
    renderBeian();
    var buttons = document.querySelectorAll(".lang-switch button[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-set-lang"));
      });
    }
  });
})();
