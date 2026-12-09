// Cadences et horloge. Le temps est calculé avec des horodatages : un onglet en veille ne fausse rien.
export const CONTROLS = [
  { id: "1+0", label: "1 min", minutes: 1, increment: 0 },
  { id: "3+2", label: "3 min + 2 s", minutes: 3, increment: 2 },
  { id: "5+0", label: "5 min", minutes: 5, increment: 0 },
  { id: "10+0", label: "10 min", minutes: 10, increment: 0 },
  { id: "30+0", label: "30 min", minutes: 30, increment: 0 },
  { id: "libre", label: "Sans horloge", minutes: null, increment: 0 },
];

const other = (color) => (color === "w" ? "b" : "w");

// saved : résultat de toJSON(). Une horloge restaurée est en pause (le temps hors de la page ne compte pas).
export function createClock(control, now = Date.now, saved = null) {
  const timed = control.minutes != null;
  const left = saved?.left ?? { w: (control.minutes ?? 0) * 60000, b: (control.minutes ?? 0) * 60000 };
  let running = null;
  let since = 0;
  const spend = () => {
    if (running && timed) left[running] = Math.max(0, left[running] - (now() - since));
    since = now();
  };
  return {
    start(color) {
      spend();
      running = color;
      since = now();
    },
    press() {
      if (!running) return;
      spend();
      if (timed) left[running] += control.increment * 1000;
      running = other(running);
    },
    pause() {
      spend();
      running = null;
    },
    remaining(color) {
      if (!timed) return null;
      return color === running ? Math.max(0, left[color] - (now() - since)) : left[color];
    },
    flagged() {
      if (!timed) return null;
      for (const color of ["w", "b"]) if (this.remaining(color) <= 0) return color;
      return null;
    },
    toJSON() {
      spend();
      return { left: { ...left }, turn: running };
    },
  };
}
