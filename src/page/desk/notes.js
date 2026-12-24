// ---------- Notes (gardées dans le navigateur) et menu du clic droit sur le fond du bureau ----------
const NOTES = "ccf-notes";
let notes = [];
try { notes = JSON.parse(localStorage.getItem(NOTES)) ?? []; } catch {}
const saveNotes = () => { try { localStorage.setItem(NOTES, JSON.stringify(notes)); } catch {} };
function showNote(note) {
  const box = el("section", "");
  box.className = "dk-note";
  box.setAttribute("aria-label", "Note");
  const head = el("div", "");
  head.className = "dk-bar";
  const close = el("button", "×");
  close.type = "button";
  close.className = "dk-close";
  close.setAttribute("aria-label", "Supprimer la note");
  head.append(el("span", "Note"), close);
  const text = el("textarea", "");
  text.value = note.text;
  text.maxLength = 4000;
  text.setAttribute("aria-label", "Texte de la note");
  box.append(head, text);
  Object.assign(box.style, { left: `${note.x}px`, top: `${note.y}px` });
  if (note.w) Object.assign(box.style, { width: `${note.w}px`, height: `${note.h}px` });
  text.addEventListener("input", () => { note.text = text.value; saveNotes(); });
  close.addEventListener("click", () => {
    if (note.text.trim() && !confirm("Supprimer cette note ?")) return;
    notes = notes.filter((n) => n !== note);
    saveNotes();
    box.remove();
  });
  box.addEventListener("pointerdown", () => front(box));
  drag(head, box, (moved) => { if (moved) { note.x = box.offsetLeft; note.y = box.offsetTop; saveNotes(); } });
  new ResizeObserver(() => {
    if (!wide.matches || !box.style.width) return;
    note.w = box.offsetWidth;
    note.h = box.offsetHeight;
    saveNotes();
  }).observe(box);
  desk.append(box);
  front(box);
  return text;
}
notes.forEach(showNote);

const menu = el("ul", "");
menu.className = "dk-menu";
menu.hidden = true;
let at = [0, 0];
const ACTIONS = [
  ["Nouvelle note", () => {
    const note = { text: "", x: Math.max(0, Math.min(desk.clientWidth - 230, at[0])), y: Math.max(0, Math.min(desk.clientHeight - 190, at[1])) };
    notes.push(note);
    saveNotes();
    showNote(note).focus();
  }],
  ["Changer le fond d'écran…", () => open("fond")],
  ["Fond animé « Lignes »", () => choose("")],
  ["Fond jaune uni", () => choose(PLAIN)],
  ["Ranger les icônes", () => {
    saved = {};
    try { localStorage.removeItem(placesKey()); } catch {}
    placeIcons();
  }],
  ["Changer de thème", () => document.querySelector(".dk-theme").click()],
  ["Paramètres", () => open("parametres")],
];
for (const [label, run] of ACTIONS) {
  const b = menu.appendChild(el("li", "")).appendChild(el("button", label));
  b.type = "button";
  b.addEventListener("click", () => { menu.hidden = true; run(); });
}
document.body.append(menu);
desk.addEventListener("contextmenu", (e) => {
  // Seulement sur le fond : les fenêtres, notes et icônes gardent le menu du navigateur.
  if (!e.target.matches(".dk, .dk-icons, .dk-wall")) return;
  e.preventDefault();
  const r = desk.getBoundingClientRect();
  at = [e.clientX - r.left, e.clientY - r.top];
  menu.hidden = false;
  menu.style.left = `${Math.min(e.clientX, innerWidth - menu.offsetWidth - 4)}px`;
  menu.style.top = `${Math.min(e.clientY, innerHeight - menu.offsetHeight - 4)}px`;
  menu.querySelector("button").focus();
});
document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) menu.hidden = true; });
menu.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.hidden = true; });
