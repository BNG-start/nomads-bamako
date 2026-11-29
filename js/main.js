/* Nomads — en-tête, menu, composeur de plateau, réservation WhatsApp */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var WA = "22384949443";
  var header = document.querySelector(".header");
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav");
  var fab = document.querySelector(".fab");
  var plateaux = document.getElementById("plateaux");

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 30);
    var r = plateaux.getBoundingClientRect();
    fab.classList.toggle("is-visible", y > window.innerHeight * 0.7 && !(r.top < window.innerHeight * 0.8 && r.bottom > 0));
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    header.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(!header.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  function openWA(msg) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); }
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function frDate(v) { return new Date(v + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }

  /* Composeur de plateau */
  var pf = document.getElementById("plateau");
  var tSize = document.getElementById("t-size");
  var tList = document.getElementById("t-list");
  var pDate = document.getElementById("p-date");
  var pErr = document.getElementById("p-error");
  pDate.min = today();

  function values(name) {
    return Array.prototype.map.call(pf.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; });
  }
  function renderTicket() {
    var size = pf.querySelector('input[name="taille"]:checked');
    var label = size.nextElementSibling;
    tSize.textContent = label.querySelector("strong").textContent + " · " + label.childNodes[1].textContent.trim();
    var all = values("item").concat(values("side"));
    tList.innerHTML = "";
    if (!all.length) { var li = document.createElement("li"); li.textContent = "Choisissez au moins un élément"; li.style.opacity = ".6"; tList.appendChild(li); }
    all.forEach(function (v) { var li = document.createElement("li"); li.textContent = v; tList.appendChild(li); });
  }
  pf.addEventListener("change", function () { pErr.textContent = ""; renderTicket(); });
  renderTicket();

  document.getElementById("p-send").addEventListener("click", function () {
    var items = values("item"), sides = values("side");
    if (!items.length) { pErr.textContent = "Ajoutez au moins une viande ou un poisson."; return; }
    if (!pDate.value) { pErr.textContent = "Indiquez pour quel jour."; return; }
    var size = pf.querySelector('input[name="taille"]:checked').value;
    var msg = "Bonjour Nomads ! Je voudrais commander un plateau pour " + size + " le " + frDate(pDate.value) + " : " + items.join(", ") + (sides.length ? ", avec " + sides.join(", ") : "") + ". Pouvez-vous me confirmer le prix ?";
    openWA(msg);
  });

  /* Réservation / événement */
  var form = document.getElementById("booking");
  var error = document.getElementById("form-error");
  var typeSel = document.getElementById("type");
  document.getElementById("date").min = today();
  document.querySelectorAll("[data-type]").forEach(function (a) {
    a.addEventListener("click", function () { typeSel.value = a.getAttribute("data-type"); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    error.textContent = "";
    var f = form.elements;
    if (!f.nom.value.trim() || !f.date.value) { error.textContent = "Il nous manque votre prénom et la date."; return; }
    var msg = typeSel.value === "Organiser un événement"
      ? "Bonjour Nomads ! J'aimerais organiser un événement dans votre cour le " + frDate(f.date.value) + " vers " + f.heure.value + ", pour environ " + f.pers.value + " personnes. Au nom de " + f.nom.value.trim() + "."
      : "Bonjour Nomads ! Je souhaite réserver une table pour " + f.pers.value + " personnes le " + frDate(f.date.value) + " à " + f.heure.value + ". Au nom de " + f.nom.value.trim() + ".";
    if (f.msg.value.trim()) msg += " " + f.msg.value.trim();
    openWA(msg);
  });

  /* Apparitions */
  var items = document.querySelectorAll(".reveal");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = Math.min(i, 4) * 90 + "ms";
      io.observe(el);
    });
  }
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
