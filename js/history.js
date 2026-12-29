// Undo stack of JSON snapshots. State is tiny, so whole copies are simplest.
function createHistory(initial) {
  const past = [];
  let last = JSON.stringify(initial);
  return {
    commit(state) {
      const next = JSON.stringify(state);
      if (next === last) return;
      past.push(last);
      if (past.length > 100) past.shift();
      last = next;
    },
    undo() {
      if (past.length) last = past.pop();
      return JSON.parse(last);
    },
    get canUndo() { return past.length > 0; }
  };
}
