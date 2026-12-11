/**
 * 备案号与多语切换配置（纯静态零依赖）。
 * 说明：
 * 1. 首次网站 ICP 备案审核通过后，将真实备案号填入 `icp`（例如 "粤ICP备2026000000号-1"），
 *    App 备案通过后可将 App 备案号填入 `appIcp`（例如 "粤ICP备2026000000号-1A"）。
 * 2. 若需悬挂公安联网备案号，填入 `police` 与 `policeCode` 即可自动展示。
 * 3. 在未取得备案号前保持为空字符串，不展示占位假号。
 */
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
      b.classList.toggle("active", b.getAttribute("data-set-lang") === lang);
    }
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

  document.addEventListener("DOMContentLoaded", function () {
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
