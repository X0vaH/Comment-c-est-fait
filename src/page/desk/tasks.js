// ---------- Barre des tâches : réduire, restaurer, agrandir ----------
const bar = document.querySelector(".xp-bar");
const tasks = document.createElement("ul");
tasks.className = "xp-tasks";
tasks.setAttribute("aria-label", "Fenêtres ouvertes");
bar.insertBefore(tasks, bar.querySelector(".xp-tray"));
const creationTasks = new Map(); // slug → [{ key, title, min }]
function minimize(w) {
  w.dataset.min = "";
  if (active === w.dataset.app) active = null;
  drawTasks();
  opener?.offsetParent && opener.focus();
}
function maximize(w) {
  const on = w.toggleAttribute("data-max");
  const b = w.querySelector(".dk-max");
  b.textContent = on ? "❐" : "▢";
  b.title = on ? "Restaurer" : "Agrandir";
  b.setAttribute("aria-label", `${on ? "Restaurer" : "Agrandir"} ${w.querySelector("h2").textContent}`);
  front(w);
}
function task(label, icon, id, pressed, run) {
  const li = tasks.appendChild(document.createElement("li"));
  const b = li.appendChild(document.createElement("button"));
  b.type = "button";
  b.title = label;
  b.setAttribute("aria-pressed", String(pressed));
  if (icon) b.append(icon.cloneNode(true));
  b.append(Object.assign(document.createElement("span"), { textContent: label }));
  b.addEventListener("click", run);
}
function drawTasks() {
  tile();
  drawDock();
  tasks.textContent = "";
  for (const [id, w] of wins) {
    if (w.hidden) continue;
    const shown = !w.hasAttribute("data-min");
    task(w.querySelector("h2").textContent, w.querySelector(".dk-bar svg"), id, shown && active === id, () => {
      if (!shown) { w.removeAttribute("data-min"); front(w); }
      else if (active === id) minimize(w);
      else front(w);
    });
  }
  for (const [slug, list] of creationTasks) {
    const frame = creations.get(slug);
    for (const t of list) {
      const key = `${slug}:${t.key}`;
      task(t.title, null, key, !t.min && active === key, () => { front(frame); active = key; frame.contentWindow.postMessage({ ccf: true, task: t.key }, "*"); });
    }
  }
}

