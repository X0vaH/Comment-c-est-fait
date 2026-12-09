// Stockfish dans un Web Worker (protocole UCI). Une recherche annulée rend toujours null, jamais le coup d'une autre.
const READY_MS = 10000;

export function createEngine(url) {
  let worker;
  let listener = null; // reçoit chaque ligne du moteur
  const searches = []; // une entrée par « go » envoyé : { resolve, live }
  const send = (line) => worker.postMessage(line);

  const ready = new Promise((resolve, reject) => {
    const fail = (why) => reject(new Error(why));
    const timer = setTimeout(() => fail("Le moteur ne répond pas."), READY_MS);
    try {
      worker = new Worker(url);
    } catch (e) {
      clearTimeout(timer);
      return fail(String(e));
    }
    worker.onerror = () => { clearTimeout(timer); fail("Le moteur n'a pas pu démarrer."); };
    worker.onmessage = (event) => {
      const line = String(event.data);
      if (line === "uciok") send("isready");
      else if (line === "readyok" && listener === null) { clearTimeout(timer); listener = line; resolve(); }
      else if (line.startsWith("bestmove")) {
        const search = searches.shift();
        const move = line.split(" ")[1];
        search?.resolve(search.live && move && move !== "(none)" ? move : null);
      }
    };
    send("uci");
  });
  ready.catch(() => {}); // l'appelant décide quoi afficher

  return {
    ready,
    // level : un élément de LEVELS (levels.js)
    setLevel(level) {
      send("stop");
      for (const [name, value] of Object.entries(level.options)) send(`setoption name ${name} value ${value}`);
      send("ucinewgame");
    },
    // go : « depth 3 », « movetime 500 »… Résout avec un coup « e2e4 », ou null si annulée ou sans coup.
    bestMove(fen, go) {
      return new Promise((resolve) => {
        searches.push({ resolve, live: true });
        send(`position fen ${fen}`);
        send(`go ${go}`);
      });
    },
    // Annule la recherche en cours ; sa promesse résout null tout de suite.
    cancel() {
      const search = searches.at(-1);
      if (!search?.live) return;
      search.live = false;
      search.resolve(null);
      send("stop");
    },
    dispose() {
      worker?.terminate();
    },
  };
}
