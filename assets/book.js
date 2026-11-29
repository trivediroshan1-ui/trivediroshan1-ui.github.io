/* Book page: copy buttons, link copy, toast. Nothing is sent anywhere. */
(function () {
  "use strict";
  var toastT;
  function $(s) { return document.querySelector(s); }
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 1800);
  }
  function copy(text, msg) {
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(msg || "Copied"); } catch (e) { toast("Select and copy by hand"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(msg || "Copied"); }, fallback);
    else fallback();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function () { copy(b.getAttribute("data-copy"), "Checksum copied"); });
  });
  var cl = $("#copyLink");
  if (cl) cl.addEventListener("click", function () { copy(cl.getAttribute("data-url") || "https://roshantrivedi.co.in/book/", "Link copied"); });
})();

(function () {
  var sel = document.getElementById("bookpick"); if (!sel) return;
  function apply() {
    var cards = document.querySelectorAll("#booklist [data-book]");
    Array.prototype.forEach.call(cards, function (c) { c.hidden = sel.value !== "all" && c.getAttribute("data-book") !== sel.value; });
  }
  sel.addEventListener("change", apply);
  // A link like /book/#nhi (from the Book menu) opens the library on that book.
  function fromHash() {
    var h = (location.hash || "").replace("#", ""), ok = false;
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value === h && h !== "all") ok = true; });
    if (!ok) return;
    sel.value = h; apply();
    var lib = document.getElementById("library"); if (lib && lib.scrollIntoView) lib.scrollIntoView();
  }
  window.addEventListener("hashchange", fromHash); fromHash();
})();
