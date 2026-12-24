// Stockfish dans un Web Worker (protocole UCI). Une recherche annulée rend toujours null, jamais le coup d'une autre.
const READY_MS = 10000;

export function createEngine(url) {
  let worker;
  let started = false;
  const searches = []; // une entrée par « go » envoyé : { resolve, live, info }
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
      else if (line.startsWith("info ") && line.includes(" score ") && searches[0]) searches[0].info = line;
      else if (line.startsWith("bestmove")) {
        const search = searches.shift();
        const move = line.split(" ")[1];
        search?.resolve(search.live && move && move !== "(none)" ? { move, info: search.info } : null);
      }
    };
    send("uci");
  });
  ready.catch(() => {}); // l'appelant décide quoi afficher

  const search = (fen, go) => {
    cancel(); // jamais deux « go » à la fois : chaque « bestmove » doit retrouver sa recherche
    return new Promise((resolve) => {
      searches.push({ resolve, live: true, info: "" });
      send(`position fen ${fen}`);
      send(`go ${go}`);
    });
  };

  return {
    ready,
    // level : un élément de LEVELS (levels.js)
    setLevel(level) {
      send("stop");
      for (const [name, value] of Object.entries(level.options)) send(`setoption name ${name} value ${value}`);
      send("ucinewgame");
    },
    // go : « depth 3 », « movetime 500 »… Résout avec un coup « e2e4 », ou null si annulée ou sans coup.
    async bestMove(fen, go) {
      return (await search(fen, go))?.move ?? null;
    },
    // Comme bestMove, avec l'évaluation pour le camp au trait : { move, score (centipions ; un mat vaut près de 10 000), mate, line }.
    async analyse(fen, go) {
      const found = await search(fen, go);
      if (!found) return null;
      const [, kind, value] = found.info.match(/ score (cp|mate) (-?\d+)/) ?? [null, "cp", "0"];
      const n = Number(value);
      const mate = kind === "mate" ? n : null;
      return { move: found.move, score: mate === null ? n : Math.sign(n) * (10000 - Math.abs(n)), mate, line: found.info.split(" pv ")[1]?.split(" ") ?? [found.move] };
    },
    cancel,
    dispose() {
      worker?.terminate();
    },
  };
}
