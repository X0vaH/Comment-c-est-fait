// Sons de l'échiquier : de vraies pièces en bois, enregistrées sur un échiquier (vendor/echecs/SOURCE.md).
const KEY = "ccf-echecs-son";
// Plusieurs prises d'un même geste : deux coups de suite ne sonnent jamais pareil.
export const FILES = {
  move: ["coup-1", "coup-2", "coup-3", "coup-4"], capture: ["prise-1", "prise-2"], check: ["echec"],
  mate: ["roi-couche"], draw: ["nulle"], start: ["debut"],
};
const TWICE = { castle: 0.18, promote: 0.24 }; // deux pièces posées, à tant de secondes l'une de l'autre

// Fin de partie : le roi du perdant est couché ; une nulle repose deux pièces.
export const endSound = (result) => (result.winner ? "mate" : "draw");
// Un seul son par coup, du plus important au plus banal. move : coup de chess.js ; result : résultat, ou null.
export function soundOf(move, result) {
  if (result) return endSound(result);
  if (move.san.endsWith("+")) return "check";
  if (move.promotion) return "promote";
  if (move.san.startsWith("O-O")) return "castle";
  return move.captured ? "capture" : "move";
}

let context = null;
let on = true;
try { on = localStorage.getItem(KEY) !== "non"; } catch {}

const buffers = {}; // un fichier n'est lu qu'une fois
const load = (file) => (buffers[file] ??= fetch(`son-${file}.mp3`).then((r) => r.arrayBuffer()).then((data) => context.decodeAudioData(data)));
const turn = {}; // prochaine prise de chaque geste
const nextFile = (name) => {
  turn[name] = ((turn[name] ?? -1) + 1) % FILES[name].length;
  return FILES[name][turn[name]];
};
function ring(buffer, at) {
  const source = Object.assign(context.createBufferSource(), { buffer });
  source.connect(context.destination);
  source.start(at);
}

export const sounds = {
  played: [], // les derniers sons joués, pour les tests
  get on() { return on; },
  toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? "oui" : "non"); } catch {}
    if (on) this.play("move");
    return on;
  },
  // Un navigateur sans audio, ou qui attend encore un clic, ne doit jamais bloquer la partie.
  async play(name) {
    if (!on) return;
    this.played = [...this.played.slice(-19), name];
    try {
      if (!context) {
        context = new AudioContext();
        for (const file of Object.values(FILES).flat()) load(file).catch(() => {}); // prêts d'avance : le coup sonne sans retard
      }
      if (context.state === "suspended") context.resume().catch(() => {});
      const gap = TWICE[name];
      const [first, second] = await Promise.all((gap ? ["move", "move"] : [name]).map((n) => load(nextFile(n))));
      ring(first, 0);
      if (second) ring(second, context.currentTime + gap);
    } catch {}
  },
  move(move, result) { this.play(soundOf(move, result)); },
  end(result) { this.play(endSound(result)); },
};
