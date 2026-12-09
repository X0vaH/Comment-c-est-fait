// ---------- Vue 3D : WebGL sans dépendance ----------
// Ajouté après search.js. L'état (masqué, isolé, survolé) est lu sur le SVG, qui reste la seule référence.
// Primitives (D.solids = [[id, primitive], …]), repère x vers l'avant, y vers la gauche, z vers le haut :
//   ["r", F, profil]            révolution autour de F.a        ["p", F, polygone, s0, s1]  prisme
//   ["x", centre, axes, demi]   boîte                           ["s", centre, rayon]        sphère
//   ["t", points, rayons]       tube                            F = [o, a, u, v]
const gl3 = document.createElement("canvas");
const gl = gl3.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
const bar3 = document.querySelector(".sb-3d");
if (!gl) bar3.remove();
else {
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // Grille de points (anneaux) → triangles
  function skin(out, rings) {
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i], b = rings[i + 1];
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length;
        triangle(out, a[j], b[j], b[k]);
        triangle(out, a[j], b[k], a[k]);
      }
    }
  }
  function triangle(out, a, b, c) {
    const n = cross(add(b, a, -1), add(c, a, -1));
    if (Math.hypot(...n) < 1e-6) return;
    const u = unit(n);
    for (const p of [a, b, c]) out.push(p[0], p[1], p[2], u[0], u[1], u[2]);
  }
  const SEG = 16;
  const circle = (o, u, v, r) => Array.from({ length: SEG }, (_, i) => { const t = (i / SEG) * Math.PI * 2; return add(add(o, u, r * Math.cos(t)), v, r * Math.sin(t)); });
  const MESH = {
    m(out, rings) {
      skin(out, rings);
    },
    r(out, [o, a, u, v], profile) {
      skin(out, profile.map(([s, r]) => circle(add(o, a, s), u, v, r)));
    },
    p(out, [o, a, u, v], poly, s0, s1) {
      const face = (s) => poly.map(([x, y]) => add(add(add(o, a, s), u, x), v, y));
      const lo = face(s0), hi = face(s1);
      skin(out, [lo, hi]);
      const mid = (ring) => ring.reduce((m, p) => add(m, p, 1 / ring.length), [0, 0, 0]);
      for (const ring of [lo, hi]) {
        const c = mid(ring);
        ring.forEach((p, i) => triangle(out, c, p, ring[(i + 1) % ring.length]));
      }
    },
    x(out, c, axes, half) {
      const poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * half[0], y * half[1]]);
      MESH.p(out, [c, axes[2], axes[0], axes[1]], poly, -half[2], half[2]);
    },
    s(out, c, r) {
      const rings = Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI; return circle(add(c, [0, 0, 1], -r * Math.cos(t)), [1, 0, 0], [0, 1, 0], r * Math.sin(t)); });
      skin(out, rings);
    },
    t(out, points, radii) {
      let side = null;
      skin(out, points.map((p, i) => {
        const d = unit(add(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)], -1));
        side = side ? unit(add(side, d, -dot(side, d))) : unit(cross(Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], d));
        return circle(p, side, cross(d, side), Array.isArray(radii) ? radii[i] : radii);
      }));
    },
  };

  // Un seul tampon ; une plage par id (les primitives d'une même pièce sont regroupées).
  const byId = new Map();
  for (const [id, [kind, ...args]] of D.solids) {
    if (!byId.has(id)) byId.set(id, []);
    MESH[kind](byId.get(id), ...args);
  }
  const data = [];
  const ranges = [];
  for (const [id, list] of byId) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < list.length; i += 6) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], list[i + k]); hi[k] = Math.max(hi[k], list[i + k]); }
    ranges.push({ id, first: data.length / 6, count: list.length / 6, lo, hi });
    for (const v of list) data.push(v);
  }

  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec3 p,n;uniform mat4 m;varying vec3 vn;void main(){vn=n;gl_Position=m*vec4(p,1.);}"));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, "precision mediump float;uniform vec4 c;uniform vec3 l;uniform float flatness;varying vec3 vn;void main(){float d=abs(dot(normalize(vn),l));gl_FragColor=vec4(c.rgb*mix(.35+.7*d,1.,flatness),c.a);}"));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  ["p", "n"].forEach((name, i) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, i * 12);
  });
  const U = Object.fromEntries(["m", "c", "l", "flatness"].map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.enable(gl.DEPTH_TEST);

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const colors = new Map(ranges.map((r) => [r.id, rgb(D.colors[r.id] ?? "#b9bcc2")]));

  // ---------- Caméra orthographique : lacet, tangage, zoom ----------
  const VIEWS = { iso: [0.55, 0.55], front: [0, 0], back: [Math.PI, 0], left: [Math.PI / 2, 0], right: [-Math.PI / 2, 0], top: [0, 1.5707] };
  let [yaw, pitch] = VIEWS[D.store ? "iso" : "front"];
  let zoom = 1;
  let on = false;
  let queued = 0;

  const state = () => {
    const iso = car.hasAttribute("data-iso");
    const shownIds = new Set(), lit = new Set();
    for (const el of car.querySelectorAll(".it")) {
      if (iso ? el.hasAttribute("data-keep") : !el.hasAttribute("data-off")) shownIds.add(el.dataset.p);
      if (el.hasAttribute("data-on")) lit.add(el.dataset.p);
    }
    // Les schémas à côté du corps n'apparaissent qu'isolés.
    if (!iso) for (const id of D.aside) shownIds.delete(id);
    return { iso, shownIds, lit };
  };

  function matrix(shownIds) {
    const back = [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch)]; // vers l'observateur
    const right = [-Math.sin(yaw), Math.cos(yaw), 0];
    const up = cross(back, right);
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const r of ranges) if (shownIds.has(r.id)) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], r.lo[k]); hi[k] = Math.max(hi[k], r.hi[k]); }
    const c = lo[0] === Infinity ? [0, 0, 0] : [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2);
    const radius = lo[0] === Infinity ? 100 : Math.max(8, Math.hypot(...add(hi, lo, -1)) / 2);
    const aspect = gl3.width / gl3.height || 1;
    const s = ((zoom * (D.store ? 1.4 : 1)) / radius) * Math.min(1, aspect);
    const rows = [[right, s / aspect], [up, s], [back, -1 / 2000]];
    const m = new Float32Array(16);
    rows.forEach(([axis, k], row) => { for (let col = 0; col < 3; col++) m[col * 4 + row] = axis[col] * k; m[12 + row] = -dot(axis, c) * k; });
    m[15] = 1;
    gl.uniform3fv(U.l, unit(add(add(back, up, 0.6), right, 0.35)));
    return m;
  }

  // pick : chaque pièce peinte avec son numéro comme couleur
  function paint(pick = false) {
    const w = Math.round(stage.clientWidth * devicePixelRatio), h = Math.round(stage.clientHeight * devicePixelRatio);
    if (gl3.width !== w || gl3.height !== h) { gl3.width = w; gl3.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { iso, shownIds, lit } = state();
    gl.uniformMatrix4fv(U.m, false, matrix(shownIds));
    gl.uniform1f(U.flatness, pick ? 1 : 0);
    const dim = !pick && lit.size > 0 && !iso;
    ranges.forEach((r, i) => {
      if (!r.id || !shownIds.has(r.id)) return;
      let c = colors.get(r.id);
      if (lit.has(r.id)) c = [0.95, 0.72, 0.02];
      else if (dim) c = c.map((v) => v * 0.45 + 0.4);
      gl.uniform4f(U.c, ...(pick ? [((i + 1) & 255) / 255, ((i + 1) >> 8) / 255, 0, 1] : [...c, 1]));
      gl.drawArrays(gl.TRIANGLES, r.first, r.count);
    });
    // Enveloppe translucide (id vide) : la peau du corps, jamais cliquable
    const shell = ranges.find((r) => !r.id);
    if (!pick && shell && !iso) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform4f(U.c, 0.6, 0.6, 0.65, 0.12);
      gl.drawArrays(gl.TRIANGLES, shell.first, shell.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }
  const redraw = () => { if (on && !queued) queued = requestAnimationFrame(() => { queued = 0; paint(); }); };

  function pickAt(e) {
    const r = gl3.getBoundingClientRect();
    paint(true);
    const px = new Uint8Array(4);
    gl.readPixels((e.clientX - r.left) * devicePixelRatio, gl3.height - (e.clientY - r.top) * devicePixelRatio, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    paint();
    return px[3] ? ranges[px[0] + (px[1] << 8) - 1]?.id : null;
  }

  gl3.className = "sb-gl";
  gl3.hidden = true;
  gl3.setAttribute("role", "img");
  gl3.setAttribute("aria-label", "Vue 3D : glisser pour tourner, molette pour zoomer");
  stage.append(gl3);

  let drag = null;
  gl3.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: false }; gl3.setPointerCapture(e.pointerId); });
  gl3.addEventListener("pointermove", (e) => {
    if (!drag) return select(pickAt(e));
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag = { x: e.clientX, y: e.clientY, moved: true };
    turn(-dx * 0.01, dy * 0.01);
  });
  gl3.addEventListener("pointerup", (e) => {
    const clicked = drag && !drag.moved;
    drag = null;
    const id = clicked && pickAt(e);
    if (id) openSheet(id);
  });
  gl3.addEventListener("pointercancel", () => { drag = null; });
  gl3.addEventListener("pointerleave", () => select(null));
  gl3.addEventListener("wheel", (e) => { e.preventDefault(); scale(1.0015 ** -e.deltaY); }, { passive: false });

  function turn(dyaw, dpitch) {
    yaw += dyaw;
    pitch = Math.max(-1.5707, Math.min(1.5707, pitch + dpitch));
    redraw();
  }
  function scale(f) {
    zoom = Math.max(0.4, Math.min(8, zoom * f));
    redraw();
  }
  stage.addEventListener("keydown", (e) => {
    if (!on) return;
    const step = { ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key];
    if (step) turn(...step);
    else if (e.key === "+" || e.key === "=") scale(1.25);
    else if (e.key === "-") scale(0.8);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  zoomBar.addEventListener("click", (e) => {
    const which = on && e.target.closest("[data-zoom]")?.dataset.zoom;
    if (which === "in") scale(1.25);
    else if (which === "out") scale(0.8);
    else if (which === "reset") { zoom = 1; [yaw, pitch] = VIEWS[D.store ? "iso" : "front"]; redraw(); }
  });

  const toggle = bar3.querySelector("[data-3d]");
  function show(value) {
    on = value;
    gl3.hidden = !on;
    stage.toggleAttribute("data-3d", on);
    toggle.setAttribute("aria-pressed", on);
    bar3.querySelector(".sb-views").hidden = !on;
    redraw();
  }
  toggle.addEventListener("click", () => show(!on));
  for (const b of bar3.querySelectorAll("[data-view]")) b.addEventListener("click", () => { [yaw, pitch] = VIEWS[b.dataset.view]; redraw(); });
  new MutationObserver(redraw).observe(car, { subtree: true, attributes: true, attributeFilter: ["data-on", "data-off", "data-keep", "data-iso"] });
  new ResizeObserver(redraw).observe(stage);
  if (!D.store) show(true); // le corps s'ouvre en 3D
}
