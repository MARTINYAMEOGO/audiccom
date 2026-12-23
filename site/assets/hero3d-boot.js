/* Chargement différé de la 3D du carrousel d'accueil.
   Conditions : grand écran, WebGL disponible, animations non réduites.
   Sinon la photo de fond reste seule (le logo figure déjà dans l'en-tête). */
(function () {
  var cs = document.currentScript;
  var base = (cs && cs.getAttribute("data-base")) || "";
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var hero = document.querySelector(".hero.home.car");
  if (!hero || innerWidth < 900) return;
  var t = document.createElement("canvas");
  if (!(t.getContext("webgl") || t.getContext("experimental-webgl"))) return;
  function load() {
    var s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.integrity = "sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==";
    s.crossOrigin = "anonymous";
    s.onload = function () {
      var s2 = document.createElement("script");
      s2.src = base + "assets/hero3d.js?v=" + ((cs && cs.getAttribute("data-v")) || "");
      document.body.appendChild(s2);
    };
    document.head.appendChild(s);
  }
  if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 2500 });
  else setTimeout(load, 1200);
})();
