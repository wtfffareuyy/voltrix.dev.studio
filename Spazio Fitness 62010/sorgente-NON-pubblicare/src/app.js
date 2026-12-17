(function () {
  "use strict";

  /* ---------- Link Google: sostituire con i link esatti della scheda ---------- */
  var GOOGLE_MAPS_URL = "https://www.google.com/maps/place/Spazio+Fitness+62010/@43.2834053,13.6481866,17z";
  var GOOGLE_WRITE_REVIEW_URL = "https://www.google.com/maps/place/Spazio+Fitness+62010/@43.2834053,13.6481866,17z";
  var WA = "393343947534";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var gr = $('[data-g="read"]'), gw = $('[data-g="write"]');
  if (gr) gr.href = GOOGLE_MAPS_URL;
  if (gw) gw.href = GOOGLE_WRITE_REVIEW_URL;
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Orari (indice 0 = domenica) ---------- */
  var DAYS = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  var HOURS = [["10:30", "12:30"], ["09:00", "21:30"], ["06:30", "21:30"], ["06:30", "21:30"], ["06:30", "21:30"], ["09:00", "21:30"], ["09:00", "16:30"]];
  var list = $("#hours"), status = $("#status");
  var toMin = function (t) { return Number(t.slice(0, 2)) * 60 + Number(t.slice(3)); };
  function update() {
    if (!list || !status) return;
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    var now = Number(p.hour) * 60 + Number(p.minute);
    var open = HOURS[day][0], close = HOURS[day][1];
    var isOpen = now >= toMin(open) && now < toMin(close);
    status.classList.toggle("on", isOpen);
    status.textContent = isOpen ? "APERTO ORA • CHIUDE ALLE " + close
      : now < toMin(open) ? "CHIUSO • APRE ALLE " + open
      : "CHIUSO • APRE DOMANI ALLE " + HOURS[(day + 1) % 7][0];
    list.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return "<li" + (d === day ? ' class="today" aria-current="date"' : "") + "><span>" + DAYS[d] + (d === day ? " · oggi" : "") +
        "</span><span>" + HOURS[d][0] + " – " + HOURS[d][1] + "</span></li>";
    }).join("");
  }
  update(); setInterval(update, 30000);

  /* ---------- Form → WhatsApp (nessun dato salvato sul sito) ---------- */
  var form = $("#form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var nome = String(d.get("nome") || "").trim().slice(0, 60);
    var text = "Ciao Spazio Fitness 62010, sono " + nome + ".\nRichiesta: " + d.get("obiettivo") + "\nGiorno preferito: " + d.get("giorno");
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });

  /* ---------- Comparsa allo scroll ---------- */
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .08 });
    $$(".fade").forEach(function (el) { io.observe(el); });
    var draw = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("draw"); draw.unobserve(en.target); } });
    }, { threshold: .6 });
    $$(".visual").forEach(function (s) {
      $$("path,rect,circle", s).forEach(function (el) { el.setAttribute("pathLength", "1"); });
      draw.observe(s);
    });
  }

  /* =================== 3D =================== */
  var V = window.__V;
  var stagesEl = $$(".stage[data-model]");
  function glOK() {
    try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }
  if (!V || !stagesEl.length) return;
  if (!glOK()) { stagesEl.forEach(function (el) { el.classList.add("fail"); var l = $(".load", el); if (l) l.textContent = "3D NON SUPPORTATO DAL BROWSER"; }); return; }

  var T = V.THREE;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.innerWidth < 860;
  var stages = [];

  function Stage(el) {
    this.el = el;
    this.src = el.getAttribute("data-model");
    this.base = reduce ? 0 : parseFloat(el.getAttribute("data-spin") || "0.006");
    this.tilt = parseFloat(el.getAttribute("data-tilt") || "0.18");
    this.yaw = parseFloat(el.getAttribute("data-yaw") || "0");
    this.rot = 0; this.vel = this.base; this.pitch = this.tilt; this.pitchT = this.tilt;
    this.visible = false; this.started = false; this.ready = false;
    this.drag = null; this.bob = Math.random() * 6;
  }
  Stage.prototype.start = function () {
    if (this.started) return; this.started = true;
    var self = this, el = this.el;
    var r = this.renderer = new T.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    el.appendChild(r.domElement);
    r.domElement.setAttribute("aria-hidden", "true");

    var sc = this.scene = new T.Scene();
    var pm = new T.PMREMGenerator(r);
    sc.environment = pm.fromScene(new V.RoomEnvironment(), 0.04).texture;
    var key = new T.DirectionalLight(0xffffff, 1.3); key.position.set(3, 5, 4); sc.add(key);
    var rim = new T.DirectionalLight(0x6fd6e4, 2.8); rim.position.set(-4, 2, -3); sc.add(rim);
    var warm = new T.DirectionalLight(0xd08a5a, 1.1); warm.position.set(4, -1, -3); sc.add(warm);
    this.cam = new T.PerspectiveCamera(30, 1, 0.01, 100);
    this.pivot = new T.Group(); sc.add(this.pivot);
    this.resize();
    if ("ResizeObserver" in window) new ResizeObserver(function () { self.resize(); }).observe(el);

    var loader = new V.GLTFLoader();
    loader.setMeshoptDecoder(V.MeshoptDecoder);
    var lab = $(".load", el);
    loader.load(this.src, function (g) {
      var m = g.scene;
      m.rotation.y = self.yaw;
      var box = new T.Box3().setFromObject(m);
      var size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
      var s = 2 / Math.max(size.x, size.y, size.z);
      m.scale.setScalar(s); m.position.copy(c).multiplyScalar(-s);
      self.pivot.add(m);
      var rad = new T.Box3().setFromObject(self.pivot).getBoundingSphere(new T.Sphere()).radius;
      var fit = parseFloat(el.getAttribute("data-fit") || "1.08");
      self.cam.position.set(0, 0, rad / Math.sin(T.MathUtils.degToRad(self.cam.fov / 2)) * fit);
      self.cam.lookAt(0, 0, 0);
      self.ready = true; el.classList.add("ready");
    }, function (e) {
      if (lab && e.total) lab.textContent = "CARICAMENTO 3D " + Math.round(e.loaded / e.total * 100) + "%";
    }, function () {
      el.classList.add("fail"); if (lab) lab.textContent = "MODELLO NON DISPONIBILE";
    });
    this.bind();
  };
  Stage.prototype.resize = function () {
    var w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h || !this.renderer) return;
    this.renderer.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? 36 : 30;
    this.cam.updateProjectionMatrix();
  };
  Stage.prototype.touched = function () { this.el.classList.add("touched"); };
  Stage.prototype.flick = function (dir) {
    this.vel += 0.32 * (dir || 1); this.touched();
    var el = this.el; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  };
  Stage.prototype.bind = function () {
    var self = this, el = this.el;
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      self.drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId };
      self.vel = 0;
    });
    el.addEventListener("pointermove", function (e) {
      var d = self.drag; if (!d || d.id !== e.pointerId) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.moved > 6 && !d.cap) { try { el.setPointerCapture(e.pointerId); } catch (x) {} d.cap = 1; self.touched(); }
      var k = 6 / Math.max(el.clientWidth, 1);
      self.rot += dx * k; self.vel = dx * k;
      self.pitchT = Math.max(-0.5, Math.min(0.8, self.pitchT + dy * k * 0.5));
      d.x = e.clientX; d.y = e.clientY;
    });
    function end(e) {
      var d = self.drag; if (!d) return;
      if (d.moved < 6 && performance.now() - d.t < 350 && e.type === "pointerup") self.flick(1);
      self.drag = null;
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { self.vel -= 0.08; self.touched(); e.preventDefault(); }
      else if (e.key === "ArrowRight") { self.vel += 0.08; self.touched(); e.preventDefault(); }
      else if (e.key === "Enter" || e.key === " ") { self.flick(1); e.preventDefault(); }
    });
  };
  Stage.prototype.tick = function (t, scrollY) {
    if (!this.ready) return;
    if (!this.drag) {
      this.rot += this.vel;
      this.vel += (this.base - this.vel) * 0.035;
      this.pitchT += (this.tilt - this.pitchT) * 0.02;
    }
    this.pitch += (this.pitchT - this.pitch) * 0.12;
    var scrollSpin = reduce ? 0 : scrollY * 0.0018;
    this.pivot.rotation.set(this.pitch, this.rot + scrollSpin, 0);
    this.pivot.position.y = reduce ? 0 : Math.sin(t / 900 + this.bob) * 0.04;
    this.renderer.render(this.scene, this.cam);
  };

  stagesEl.forEach(function (el) { stages.push(new Stage(el)); });
  var vis = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var s = stages[stagesEl.indexOf(en.target)];
      s.visible = en.isIntersecting;
      if (en.isIntersecting) s.start();
    });
  }, { rootMargin: "250px 0px" });
  stagesEl.forEach(function (el) { vis.observe(el); });

  var running = true;
  document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) requestAnimationFrame(loop); });
  function loop(t) {
    if (!running) return;
    var sy = window.scrollY || 0;
    for (var i = 0; i < stages.length; i++) if (stages[i].visible) stages[i].tick(t, sy);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
