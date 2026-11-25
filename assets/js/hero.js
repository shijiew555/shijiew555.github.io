// Home page figure: an autotuner searching kernel configurations on a roofline chart.
// Illustration only: the numbers are generated, not measured.
(function () {
  var canvas = document.getElementById("hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Seeded RNG so every visit shows the same search.
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  var X0 = 0, X1 = 3, Y0 = 0.5, Y1 = 3.2; // log10 ranges: intensity 1..1000 FLOP/B, perf ~3..1600 TFLOP/s
  var PEAK = 3.0, RIDGE = 1.6;           // log10 of peak and of the ridge point
  function roof(x) { return Math.min(PEAK, PEAK - (RIDGE - x)); }

  // Build the candidate list: random exploration first, then refinement near the best.
  var N = 64, pts = [], best = null;
  for (var i = 0; i < N; i++) {
    var x, eff;
    if (i < 20 || !best) { x = X0 + 0.3 + rand() * 2.4; eff = 0.15 + rand() * 0.45; }
    else {
      x = Math.min(X1 - 0.1, Math.max(X0 + 0.2, best.x + (rand() - 0.4) * 0.5));
      eff = Math.min(0.93, best.eff + (rand() - 0.35) * 0.18);
    }
    var y = roof(x) + Math.log10(Math.max(eff, 0.05));
    // About one in eight candidates is fast but wrong: verification rejects it.
    var bad = i > 6 && rand() < 0.13;
    if (bad) y = Math.min(roof(x) - 0.02, y + 0.25);
    var p = { x: x, y: y, eff: eff, bad: bad };
    if (!bad && (!best || y > best.y)) { p.best = true; best = p; }
    pts.push(p);
  }

  var shown = reduce ? N : 0, W, H, pad;
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function sx(x) { return pad.l + (x - X0) / (X1 - X0) * (W - pad.l - pad.r); }
  function sy(y) { return H - pad.b - (y - Y0) / (Y1 - Y0) * (H - pad.t - pad.b); }

  function size() {
    var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pad = { l: 44, r: 22, t: 14, b: 36 };
  }

  function draw() {
    var fg = css("--fg"), muted = css("--muted"), line = css("--line"), accent = css("--accent"),
        warm = css("--warm"), danger = css("--danger"), mono = css("--f-mono");
    ctx.clearRect(0, 0, W, H);
    ctx.font = "11px " + mono;

    // Grid and axis labels (decades).
    ctx.strokeStyle = line; ctx.fillStyle = muted; ctx.lineWidth = 1;
    for (var d = 0; d <= 3; d++) {
      ctx.beginPath(); ctx.moveTo(sx(d), pad.t); ctx.lineTo(sx(d), H - pad.b); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillText(String(Math.pow(10, d)), sx(d), H - pad.b + 14);
    }
    for (var e = 1; e <= 3; e++) {
      ctx.beginPath(); ctx.moveTo(pad.l, sy(e)); ctx.lineTo(W - pad.r, sy(e)); ctx.stroke();
      ctx.textAlign = "right"; ctx.fillText(String(Math.pow(10, e)), pad.l - 6, sy(e) + 4);
    }
    ctx.textAlign = "center"; ctx.fillText("arithmetic intensity (FLOP/byte)", (pad.l + W - pad.r) / 2, H - 6);
    ctx.save(); ctx.translate(11, (pad.t + H - pad.b) / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText("TFLOP/s", 0, 0); ctx.restore();

    // Roofline.
    ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(sx(X0), sy(roof(X0))); ctx.lineTo(sx(RIDGE), sy(PEAK)); ctx.lineTo(sx(X1), sy(PEAK)); ctx.stroke();
    ctx.fillStyle = muted; ctx.textAlign = "left"; ctx.fillText("roofline", sx(RIDGE) + 6, sy(PEAK) - 6);

    // Candidates, then the path of best-so-far points.
    var trail = [];
    for (var i = 0; i < shown; i++) {
      var p = pts[i], X = sx(p.x), Y = sy(p.y);
      if (p.bad) {
        ctx.strokeStyle = danger; ctx.lineWidth = 1.5; ctx.beginPath();
        ctx.moveTo(X - 4, Y - 4); ctx.lineTo(X + 4, Y + 4); ctx.moveTo(X + 4, Y - 4); ctx.lineTo(X - 4, Y + 4); ctx.stroke();
      } else {
        ctx.fillStyle = muted; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(X, Y, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (p.best) trail.push(p);
    }
    if (trail.length) {
      ctx.strokeStyle = warm; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath();
      trail.forEach(function (p, k) { k ? ctx.lineTo(sx(p.x), sy(p.y)) : ctx.moveTo(sx(p.x), sy(p.y)); });
      ctx.stroke(); ctx.setLineDash([]);
      var b = trail[trail.length - 1];
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), 5.5, 0, 7); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), 10, 0, 7); ctx.stroke();
    }
  }

  function start() {
    var timer = setInterval(function () {
      shown++; draw();
      if (shown >= N) clearInterval(timer);
    }, 110);
  }

  size(); draw();
  window.addEventListener("resize", function () { size(); draw(); });
  document.addEventListener("themechange", draw);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
  if (!reduce) {
    // Start the search only when the figure is on screen.
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); start(); }
    });
    io.observe(canvas);
  }
})();
