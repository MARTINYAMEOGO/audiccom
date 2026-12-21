/* Objets 3D du carrousel d'accueil (Three.js r128, chargé par hero3d-boot.js).
   Disque-logo animé de la première diapositive, sur fond transparent. */
(function () {
  var T = window.THREE;
  var hero = document.querySelector(".hero.home.car");
  if (!T || !hero) return;
  var wrap = hero.querySelector(".wrap");
  try {
    var cv = document.createElement("canvas");
    cv.className = "h3d";
    cv.setAttribute("aria-hidden", "true");
    wrap.appendChild(cv);

    var r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    var s = new T.Scene();
    var cam = new T.PerspectiveCamera(45, 1, 0.1, 200);
    cam.position.set(0, 0, 22);
    s.add(new T.AmbientLight(0xffffff, 1.0));
    var dl = new T.DirectionalLight(0xffffff, 1.0);
    dl.position.set(10, 16, 20);
    s.add(dl);

    var GOLD = 0xe3c100, BLUE = 0x5b9cd4, GREEN = 0xabcf8f, PALE = 0xdfe9f7;
    function M(c, e) {
      return new T.MeshStandardMaterial({ color: c, metalness: 0.35, roughness: 0.35, emissive: c, emissiveIntensity: e == null ? 0.12 : e });
    }

    // 0 : disque-logo (4 pôles) avec le texte du logo sur chaque face
    function logoTexture() {
      var S = 1024, C = S / 2, c = document.createElement("canvas");
      c.width = c.height = S;
      var x = c.getContext("2d"), D = Math.PI / 180;
      // secteurs (angles canvas, sens horaire) : haut = or, droite = bleu, bas = vert, gauche = bleu
      [[-135, -45, "#e3c100"], [-45, 45, "#5b9cd4"], [45, 135, "#abcf8f"], [135, 225, "#5b9cd4"]].forEach(function (q) {
        x.beginPath(); x.moveTo(C, C); x.arc(C, C, C, q[0] * D, q[1] * D); x.closePath();
        x.fillStyle = q[2]; x.fill();
      });
      // bande de texte + anneaux
      x.beginPath(); x.arc(C, C, C * 0.97, 0, 2 * Math.PI); x.arc(C, C, C * 0.7, 0, 2 * Math.PI, true);
      x.fillStyle = "rgba(15,42,74,0.14)"; x.fill();
      x.strokeStyle = "#0f2a4a";
      x.lineWidth = 12; x.beginPath(); x.arc(C, C, C * 0.97, 0, 2 * Math.PI); x.stroke();
      x.lineWidth = 6; x.beginPath(); x.arc(C, C, C * 0.7, 0, 2 * Math.PI); x.stroke();
      // texte courbe : centre (deg canvas), sens (+1 horaire / -1 anti-horaire), rotation des lettres
      var font = 84, rt = C * 0.835;
      x.font = "800 " + font + "px Montserrat, 'Segoe UI', system-ui, sans-serif";
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#0f2a4a";
      function arc(txt, centerDeg, dir) {
        var gap = 6, ws = txt.split("").map(function (ch) { return x.measureText(ch).width + gap; });
        var total = ws.reduce(function (p, q) { return p + q; }, 0) / rt;
        var ang = centerDeg * D - dir * total / 2;
        for (var i = 0; i < txt.length; i++) {
          var mid = ang + dir * ws[i] / (2 * rt);
          x.save();
          x.translate(C + rt * Math.cos(mid), C + rt * Math.sin(mid));
          x.rotate(mid + (dir > 0 ? Math.PI / 2 : -Math.PI / 2));
          x.fillText(txt[i], 0, 0);
          x.restore();
          ang += dir * ws[i] / rt;
        }
      }
      arc("AUDIT", -90, 1);
      arc("FORMATION", 0, 1);
      arc("COMMERCE", 90, -1);
      arc("CONSEIL", 180, 1);
      var tex = new T.CanvasTexture(c);
      tex.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
      return tex;
    }
    function disc() {
      var g = new T.Group(), R = 4.4;
      var def = [[Math.PI / 4, GOLD], [-Math.PI / 4, BLUE], [5 * Math.PI / 4, GREEN], [3 * Math.PI / 4, BLUE]];
      var tex = logoTexture();
      // les UV des faces avant/arrière sont les coordonnées (x, y) du secteur : on les recale sur [0,1]
      tex.repeat.set(1 / (2 * R), 1 / (2 * R)); tex.offset.set(0.5, 0.5);
      var faceMat = new T.MeshStandardMaterial({ map: tex, color: 0xd2d2d2, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.14, metalness: 0.3, roughness: 0.45 });
      g.userData.sec = [];
      def.forEach(function (d) {
        var sh = new T.Shape();
        sh.moveTo(0, 0); sh.absarc(0, 0, R, d[0], d[0] + Math.PI / 2, false); sh.lineTo(0, 0);
        var geo = new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
        var m = new T.Mesh(geo, [faceMat, M(d[1], 0.18)]);
        var a = d[0] + Math.PI / 4;
        m.userData.dir = new T.Vector3(Math.cos(a), Math.sin(a), 0);
        g.add(m); g.userData.sec.push(m);
      });
      g.add(new T.Mesh(new T.TorusGeometry(R + 0.5, 0.14, 16, 96), M(PALE, 0.1)));
      return g;
    }
    var g0 = disc();
    g0.userData.base = 1.5; // taille du disque

    // Seul le disque-logo reste en 3D animée ; les autres diapositives montrent des icônes 3D en image.
    g0.scale.setScalar(g0.userData.base);
    s.add(g0);

    // état : diapositive active, souris
    var i, active = 0, mx = 0, my = 0;
    var dotsEl = hero.querySelectorAll(".car-dots button");
    for (i = 0; i < dotsEl.length; i++) if (dotsEl[i].hasAttribute("aria-current")) active = i;
    document.addEventListener("hero:slide", function (e) { active = e.detail; });
    hero.addEventListener("pointermove", function (e) {
      var b = hero.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5;
    });

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    addEventListener("resize", size);

    var running = true, t0 = performance.now();
    var vis = new IntersectionObserver(function (es) { running = es[0].isIntersecting && !document.hidden; if (running) loop(); });
    vis.observe(hero);
    document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) loop(); });

    var started = false;
    function loop() {
      if (!running) return;
      requestAnimationFrame(loop);
      var t = (performance.now() - t0) / 1000;
      // le disque n'apparaît que sur la première diapositive
      cv.style.visibility = active === 0 ? "" : "hidden";
      // animations propres à chaque objet
      g0.rotation.y = Math.sin(t * 0.5) * 0.75 + mx * 0.5; g0.rotation.x = Math.sin(t * 0.3) * 0.08 - my * 0.3;
      var ex = 0.45 + 0.3 * Math.sin(t * 0.7);
      g0.userData.sec.forEach(function (m) { m.position.copy(m.userData.dir).multiplyScalar(ex * 0.5); });
      r.render(s, cam);
      if (!started) { started = true; hero.classList.add("has3d"); }
    }
    size();
    loop();
  } catch (err) {
    // WebGL indisponible : on garde les visuels de secours (logo / icône)
    var c0 = hero.querySelector(".h3d"); if (c0) c0.remove();
  }
})();
