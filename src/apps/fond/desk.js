// ---------- Fonds d'écran : « Lignes » (src/page/desk/lignes.js) par défaut, le jaune uni, ou des fichiers du propriétaire, gardés dans son navigateur seulement ----------
const wallWin = wins.get("fond");
const wallStatus = wallWin.querySelector("[role=status]");
const wallList = wallWin.querySelector(".dk-walls");
const ACTIVE = "ccf-fond"; // "" : Lignes ; "uni" : jaune ; sinon, la clé d'un fichier
const PLAIN = "uni";
let wall = null;
let stopLines = null;
function media(file, className) {
  const node = document.createElement(file.type.startsWith("video/") ? "video" : "img");
  node.className = className;
  node.alt = "";
  Object.assign(node, { muted: true, loop: true, playsInline: true });
  node.src = URL.createObjectURL(file);
  return node;
}
function showWall(file) {
  if (wall) { URL.revokeObjectURL(wall.src); wall.remove(); wall = null; }
  const lines = !file && current !== PLAIN;
  if (lines) stopLines ??= startLines();
  else { stopLines?.(); stopLines = null; }
  if (!file) return;
  wall = media(file, "dk-wall");
  if (wall.play) wall.autoplay = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  desk.prepend(wall);
}
function store(mode, run) {
  const request = indexedDB.open("ccf", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("fond");
  request.onsuccess = () => run(request.result.transaction("fond", mode).objectStore("fond"));
}
let current = "fichier"; // clé du premier fond gardé, avant l'historique
try { current = localStorage.getItem(ACTIVE) ?? current; } catch {}
if (current === "" || current === "fichier") showWall(); // sans attendre la lecture des fichiers
function choose(key) {
  current = key;
  try { localStorage.setItem(ACTIVE, key); } catch {}
  loadWalls();
}
function loadWalls() {
  store("readonly", (s) => {
    const keys = s.getAllKeys();
    const files = s.getAll();
    files.onsuccess = () => {
      showWall(files.result[keys.result.indexOf(current)]);
      for (const old of wallList.querySelectorAll("img,video")) URL.revokeObjectURL(old.src);
      wallList.textContent = "";
      files.result.forEach((file, i) => {
        const key = keys.result[i];
        const li = wallList.appendChild(document.createElement("li"));
        const pick = li.appendChild(document.createElement("button"));
        pick.type = "button";
        pick.className = "dk-pick";
        pick.setAttribute("aria-pressed", String(key === current));
        pick.append(media(file, "dk-thumb"), Object.assign(document.createElement("span"), { textContent: file.name }));
        pick.addEventListener("click", () => choose(key));
        const remove = li.appendChild(document.createElement("button"));
        remove.type = "button";
        remove.className = "dk-btn";
        remove.textContent = "Supprimer";
        remove.addEventListener("click", () => {
          store("readwrite", (w) => { w.delete(key).onsuccess = () => choose(key === current ? "" : current); });
        });
      });
    };
  });
}
loadWalls();
wallWin.querySelector("[data-wall]").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const key = `f${Date.now()}`;
  store("readwrite", (s) => { s.put(file, key).onsuccess = () => { choose(key); wallStatus.textContent = "Fond d'écran changé."; }; });
  e.target.value = "";
});
wallWin.querySelector("[data-wall-reset]").addEventListener("click", () => {
  choose("");
  wallStatus.textContent = "";
});
wallWin.querySelector("[data-wall-plain]").addEventListener("click", () => {
  choose(PLAIN);
  wallStatus.textContent = "";
});

