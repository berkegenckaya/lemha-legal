// Lemha site: language switching shared by every page.
// A page defines window.STR = {tr: {...}, en: {...}, ar: {...}} before loading this file, then marks elements with
//   data-t="key"        → innerHTML from STR[lang][key]
//   data-img="name_{lang}.jpg" → src with the language filled in
//   data-alt="key"      → alt text

// Set this once the app is live, e.g. "https://apps.apple.com/app/id1234567890". Empty = "coming soon" button.
window.APP_STORE_URL = "https://apps.apple.com/app/id6819683414";

(function () {
  var LANGS = ["tr", "en", "ar"];

  function initial() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    try {
      var saved = localStorage.getItem("lemha.lang");
      if (LANGS.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    var nav = (navigator.languages || [navigator.language || "en"]).map(function (l) { return l.slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return "en";
  }

  function apply(lang) {
    var s = window.STR[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (s.title) document.title = s.title;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var v = s[el.getAttribute("data-t")];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-img]").forEach(function (el) {
      el.src = el.getAttribute("data-img").replace("{lang}", lang);
    });
    document.querySelectorAll("[data-alt]").forEach(function (el) {
      var v = s[el.getAttribute("data-alt")];
      if (v != null) el.alt = v;
    });
    document.querySelectorAll(".langs button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    document.querySelectorAll("[data-cta]").forEach(function (a) {
      var live = !!window.APP_STORE_URL;
      a.querySelector("span").innerHTML = live ? s.ctaLive : s.ctaSoon;
      if (live) { a.href = window.APP_STORE_URL; a.removeAttribute("aria-disabled"); }
      else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    });
    // Keep the language when moving between pages.
    document.querySelectorAll("a[data-keep-lang]").forEach(function (a) {
      var base = a.getAttribute("data-keep-lang");
      a.href = base + "?lang=" + lang;
    });
    try { localStorage.setItem("lemha.lang", lang); } catch (e) {}
  }

  document.querySelectorAll(".langs button").forEach(function (b) {
    b.addEventListener("click", function () { apply(b.getAttribute("data-lang")); });
  });
  apply(initial());
})();
