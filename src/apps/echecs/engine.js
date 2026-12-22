// Stockfish dans un Web Worker (protocole UCI). Une recherche annulée rend toujours null, jamais le coup d'une autre.
const READY_MS = 10000;

export function createEngine(url) {
  let worker;
  let started = false;
  const searches = []; // une entrée par « go » envoyé : { resolve, live }
  const send = (line) => worker.postMessage(line);
  // Annule la recherche en cours ; sa promesse résout null tout de suite. Le « bestmove » qui suit sera jeté.
  const cancel = () => {
    const search = searches.at(-1);
    if (!search?.live) return;
    search.live = false;
    search.resolve(null);
    send("stop");
  };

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
      else if (line === "readyok" && !started) { clearTimeout(timer); started = true; resolve(); }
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
      cancel(); // jamais deux « go » à la fois : chaque « bestmove » doit retrouver sa recherche
      return new Promise((resolve) => {
        searches.push({ resolve, live: true });
        send(`position fen ${fen}`);
        send(`go ${go}`);
      });
    },
    cancel,
    dispose() {
      worker?.terminate();
    },
  };
}
