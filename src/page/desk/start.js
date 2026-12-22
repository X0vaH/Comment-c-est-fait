// ---------- Menu démarrer et calendrier ----------
const EVENTS = __EVENTS__;
const startButton = document.querySelector(".xp-start");
const startMenu = document.querySelector(".xp-menu");
const clock = document.querySelector(".xp-clock");
const cal = document.querySelector(".xp-cal");
const popups = [[startButton, startMenu], [clock, cal]];
function toggle(button, popup, show = popup.hidden) {
  for (const [b, p] of popups) { p.hidden = true; b.setAttribute("aria-expanded", "false"); }
  popup.hidden = !show;
  button.setAttribute("aria-expanded", String(show));
}
let month;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const day = (s) => new Date(`${s}T12:00:00`);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function drawMonth() {
  cal.querySelector("strong").textContent = month.toLocaleDateString("fr-CA", { month: "long", year: "numeric" });
  const body = cal.querySelector("tbody");
  body.textContent = "";
  const first = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let i = 0, row; i < first + days; i++) {
    if (i % 7 === 0) row = body.appendChild(el("tr", ""));
    const td = row.appendChild(el("td", i < first ? "" : String(i - first + 1)));
    if (i < first) continue;
    const date = iso(new Date(month.getFullYear(), month.getMonth(), i - first + 1));
    const found = EVENTS.filter((e) => e.date === date);
    if (date === iso(new Date())) td.dataset.today = "";
    if (found.length) { td.dataset.event = ""; td.title = found.map((e) => e.titre).join(", "); }
  }
}
const eventList = cal.querySelector("ul");
for (const e of [...EVENTS].sort((a, b) => b.date.localeCompare(a.date))) {
  const li = eventList.appendChild(el("li", ""));
  const when = li.appendChild(el("button", day(e.date).toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" })));
  when.type = "button";
  when.addEventListener("click", () => { month = new Date(day(e.date).getFullYear(), day(e.date).getMonth(), 1); drawMonth(); });
  const name = li.appendChild(el(e.href ? "a" : "span", e.titre));
  if (e.href) name.setAttribute("href", e.href);
}
for (const b of cal.querySelectorAll("[data-month]")) b.addEventListener("click", () => { month = new Date(month.getFullYear(), month.getMonth() + Number(b.dataset.month), 1); drawMonth(); });
startButton.addEventListener("click", () => toggle(startButton, startMenu));
clock.addEventListener("click", () => {
  month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  drawMonth();
  toggle(clock, cal);
});
startMenu.addEventListener("click", () => toggle(startButton, startMenu, false));
document.addEventListener("pointerdown", (e) => {
  for (const [b, p] of popups) if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) toggle(b, p, false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") for (const [b, p] of popups) if (!p.hidden) { toggle(b, p, false); b.focus(); }
});
const tick = () => {
  const now = new Date();
  const date = now.toLocaleDateString("fr-CA", { weekday: "short", day: "numeric", month: "short" });
  clock.textContent = `${date} · ${now.toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}`;
  clock.title = now.toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
tick();
setInterval(tick, 15000);

