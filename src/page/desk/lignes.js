// ---------- Fond « Lignes » : des collines faites de traits, aux couleurs de l'heure, que la souris tire ----------
// startLines() pose le dessin sur le bureau et rend la fonction qui l'enlève.
function startLines() {
  const TAU = Math.PI * 2;
  // Heure, puis couleurs : ciel, astre, trait, sol lointain, sol proche
  const TONES = [
    [0, "#101a4a", "#f2ecff", "#9fb4ff", "#1b2a66", "#0a1030"],
    [5, "#4b3a86", "#ffd9c0", "#ffc4d0", "#6a4a94", "#241a52"],
    [7, "#ffb59a", "#fff6da", "#ffffff", "#f58d8d", "#8c3f73"],
    [10, "#5cc3ee", "#fff27a", "#ffffff", "#36a3dd", "#0a4f9c"],
    [16, "#5cc3ee", "#fff27a", "#ffffff", "#36a3dd", "#0a4f9c"],
    [19, "#ff7a4d", "#ffe27a", "#ffe9c9", "#ee4f5e", "#5a1f63"],
    [21, "#2a1f63", "#ffd0e0", "#f39ac0", "#46297a", "#140f3c"],
    [24, "#101a4a", "#f2ecff", "#9fb4ff", "#1b2a66", "#0a1030"],
  ];
  // Styles qui ont leurs propres couleurs, à toute heure : ciel, astre, trait, sol lointain, sol proche
  const OWN = {
    "linux-tuiles": { light: ["#ddd4fa", "#ff9d8c", "#6a55c0", "#c6b9f2", "#a292e4"], dark: ["#17122b", "#ff8a7a", "#8a78d8", "#2a2050", "#120d24"] },
    eclatee: { light: ["#eef3fb", "#ffb27d", "#3a5fc4", "#e4ecf9", "#cbd9f3"], dark: ["#12306e", "#f07b35", "#bcd0ff", "#16387e", "#0d2456"] },
  };
  const STEP = 9; // pixels entre deux points d'un trait
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (dt, speed) => 1 - Math.exp(-dt * speed);
  const bell = (d, s) => Math.exp(-(d * d) / (2 * s * s));
  const rgb = (c) => [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16));
  const blend = (a, b, t) => {
    const to = rgb(b);
    return `#${rgb(a).map((v, i) => Math.round(mix(v, to[i], t)).toString(16).padStart(2, "0")).join("")}`;
  };
  // Bruit lisse et reproductible : le même relief à chaque visite
  const noise = (seed) => {
    let s = seed;
    const values = Array.from({ length: 256 }, () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; });
    return (x) => {
      const i = Math.floor(x), f = x - i;
      return mix(values[i & 255], values[(i + 1) & 255], f * f * (3 - 2 * f)) * 2 - 1;
    };
  };
  const [large, medium, fine] = [2, 6, 90].map(noise);

  const canvas = document.createElement("canvas");
  canvas.className = "dk-lines";
  canvas.setAttribute("aria-hidden", "true");
  desk.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const p = { x: 0, y: 0, vx: 0, tx: 0, ty: 0, on: false, down: false };
  let W = 0, H = 0, rows = [], rings = [], drift = 0, wind = 0.45, time = 0;
  let last = 0, awake = 0, frame = 0;

  function resize() {
    const k = Math.min(devicePixelRatio || 1, 2);
    W = desk.clientWidth;
    H = desk.clientHeight;
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const count = W < 700 ? 30 : 40, points = Math.ceil(W / STEP) + 2;
    rows = Array.from({ length: count }, (_, i) => {
      const near = i / (count - 1);
      return { near, y: H * mix(0.5, 1.06, near ** 1.35), lift: new Float32Array(points), speed: new Float32Array(points) };
    });
    draw();
  }

  function step(dt) {
    time += dt;
    const x = p.x;
    p.x += (p.tx - p.x) * ease(dt, 30);
    p.y += (p.ty - p.y) * ease(dt, 30);
    p.vx = (p.x - x) / dt;
    const push = p.on ? clamp(p.vx / 450, -4, 4) : 0;
    const base = calm.matches ? 0 : 0.45 + 0.2 * Math.sin(time * 0.4);
    wind = mix(wind, push + base, ease(dt, Math.abs(push) > Math.abs(wind) ? 5 : 0.6));
    drift += wind * dt * 0.16;
    for (const r of rings) r.age += dt;
    rings = rings.filter((r) => r.age < 2.8);
    // Chaque point est un ressort, tiré par la souris et par les ondes des clics
    for (const row of rows) {
      const pull = p.on ? bell(row.y - 20 - Math.max(p.y, H * 0.44), H * 0.075) : 0;
      for (let i = 0; i < row.lift.length; i++) {
        const px = i * STEP;
        let goal = pull > 0.01 ? H * 0.17 * pull * bell(px - p.x, 62) * (p.down ? 1.7 : 1) : 0;
        for (const r of rings) {
          const d = Math.hypot(px - r.x, (row.y - r.y) * 2.2) - r.age * 430;
          if (Math.abs(d) < 190) goal += H * 0.085 * bell(d, 55) * (1 - r.age / 2.8);
        }
        row.speed[i] += ((goal - row.lift[i]) * 120 - row.speed[i] * 9) * dt;
        row.lift[i] += row.speed[i] * dt;
      }
    }
  }

  function draw() {
    // Le thème sombre garde les couleurs de la nuit ; le clair suit l'horloge.
    const now = new Date();
    const hour = document.body.dataset.theme === "dark" ? 0 : now.getHours() + now.getMinutes() / 60;
    const i = TONES.findIndex((tone) => tone[0] > hour), from = TONES[i - 1], to = TONES[i];
    const [sky, star, line, far, near] = OWN[document.body.dataset.os]?.[document.body.dataset.theme] ?? from.slice(1).map((c, j) => blend(c, to[j + 1], (hour - from[0]) / (to[0] - from[0])));
    // Course du soleil (6 h à 20 h) ou de la lune, de gauche à droite
    const u = hour > 5.7 && hour < 20.3 ? (hour - 5.7) / 14.6 : ((hour + 3.7) % 24) / 9.4;
    const R = Math.min(W * 0.3, H * 0.25), sx = W * (0.22 + 0.56 * u), sy = H * (0.6 - 0.3 * Math.sin(u * Math.PI));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = star;
    ctx.beginPath();
    ctx.arc(sx, sy, R, 0, TAU);
    ctx.fill();
    ctx.fillStyle = sky;
    for (let j = 0; j < 7; j++) ctx.fillRect(sx - R - 2, sy + R * (0.12 + j * 0.13) + Math.sin(time * 0.6 + j) * 2, R * 2 + 4, 1.5 + j * 1.5);
    ctx.lineJoin = "round";
    for (const row of rows) {
      const d = row.near, height = H * mix(0.2, 0.09, d), length = mix(330, 760, d);
      ctx.beginPath();
      row.lift.forEach((lift, j) => {
        const x = j * STEP;
        const hill = large(x / length + drift * mix(0.5, 1.4, d) + d * 1.86 + 7) * 0.8 + medium(x / (length * 0.36) + drift * 1.5 + d * 5.27 + 30) * 0.3;
        ctx.lineTo(x, row.y - height * (clamp(hill + 0.25, 0, 1.3) ** 1.6 + fine(x / 46 + d * 23) * 0.05) - lift);
      });
      ctx.lineTo(W + 20, H + 4);
      ctx.lineTo(-4, H + 4);
      ctx.closePath();
      ctx.fillStyle = blend(far, near, d ** 0.8);
      ctx.fill();
      ctx.strokeStyle = blend(blend(far, line, 0.55), line, d);
      ctx.lineWidth = mix(1, 2.6, d);
      ctx.stroke();
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const idle = now > awake;
    if (idle && calm.matches) { last = now; return; } // mouvement réduit : rien ne bouge sans la souris
    if (idle && now - last < 30) return; // au repos, deux fois moins d'images
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (dt <= 0) return;
    step(dt);
    draw();
  }

  const wake = () => { awake = performance.now() + 3000; };
  const follow = (e) => {
    const r = desk.getBoundingClientRect();
    p.tx = e.clientX - r.left;
    p.ty = e.clientY - r.top;
    const ground = !e.target.closest(".dk-win, .dk-note");
    if (ground && !p.on) { p.x = p.tx; p.y = p.ty; }
    p.on = ground;
    wake();
  };
  const press = (e) => {
    follow(e);
    if (e.button || !e.target.matches(".dk, .dk-icons")) return;
    p.down = true;
    rings = [...rings.slice(-4), { x: p.tx, y: p.ty, age: 0 }];
  };
  const release = (e) => { p.down = false; if (e.pointerType !== "mouse") p.on = false; };
  const leave = () => { p.on = false; };

  const off = new AbortController();
  const { signal } = off;
  desk.addEventListener("pointermove", follow, { signal });
  desk.addEventListener("pointerdown", press, { signal });
  desk.addEventListener("pointerleave", leave, { signal });
  addEventListener("pointerup", release, { signal });
  addEventListener("pointercancel", release, { signal });
  const size = new ResizeObserver(resize);
  size.observe(desk);
  const theme = new MutationObserver(draw);
  theme.observe(document.body, { attributes: true, attributeFilter: ["data-theme", "data-os"] });
  const clock = setInterval(draw, 60000); // l'heure avance même quand rien ne bouge
  frame = requestAnimationFrame(tick);
  return () => {
    off.abort();
    size.disconnect();
    theme.disconnect();
    clearInterval(clock);
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
