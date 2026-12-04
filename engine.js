/* Recover the week by replaying its decisions and the consequences they set in motion. */
const WeekGame = (() => {
  const version = 8;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const goalDay = days.length - 1;
  const cast = Object.entries(WEEK_STORIES).map(([id, story]) => ({ id, ...story }));
  const areas = { body: 'Physical', thinking: 'Cognitive', feeling: 'Emotional', people: 'Social' };

  function selectScene(person, day, facts) {
    const base = person.scenes[day];
    const route = base.routes.find(variant => variant.when(facts));
    const setup = route?.setup ?? base.setup;
    return {
      ...base, id: `${person.id}-${day + 1}:${route?.id ?? 'main'}`,
      title: route?.title ?? base.title,
      setup: typeof setup === 'function' ? setup(facts) : setup
    };
  }

  function start(id) {
    const person = cast.find(character => character.id === id);
    return person ? {
      person, day: 0, phase: 'choice', facts: {}, scene: selectScene(person, 0, {}),
      evidence: [], arrival: [], turns: [], moves: [], outcome: null
    } : null;
  }

  function unlockAfter(cleared, state) {
    return state?.outcome?.won === true && cast[cleared]?.id === state.person.id ? cleared + 1 : cleared;
  }

  function restoreProgress(savedCount, runs = []) {
    let cleared = Number.isInteger(savedCount) && savedCount >= 0 && savedCount <= cast.length ? savedCount : 0;
    const winners = new Set(runs.filter(run => run?.outcome?.won === true).map(run => run.person.id));
    while (cast[cleared] && winners.has(cast[cleared].id)) cleared++;
    return cleared;
  }

  function isUnlocked(id, clearedCount) {
    return cast.slice(0, clearedCount + 1).some(person => person.id === id);
  }

  function goalChecks(person, facts, ended = false) {
    return person.goals.map(goal => {
      const complete = facts[goal.fact] === true;
      const status = complete ? 'Ready' : ended ? 'Missed' : facts[goal.fact] === 'started' ? 'In progress' : 'To do';
      return { ...goal, status, complete };
    });
  }

  function options(state) {
    if (state.phase !== 'choice') return [];
    return state.scene.choices.filter(choice => !choice.when || choice.when(state.facts));
  }

  function addEvidence(previous, notes, day) {
    const evidence = [...previous];
    for (const [id, area, text, after] of notes) {
      const parent = after ? evidence.findLastIndex(entry => entry.id === after) : -1;
      evidence.push({ id, area, text, day, parent });
    }
    return evidence;
  }

  function nextDay(state, moves) {
    if (state.outcome) return { ...state, phase: 'summary', moves };
    const day = state.day + 1;
    const lastTurn = state.turns.at(-1);
    const evidence = addEvidence(state.evidence, lastTurn.tomorrow, day);
    return {
      ...state, day, phase: 'choice', moves, evidence,
      scene: selectScene(state.person, day, state.facts),
      arrival: evidence.slice(state.evidence.length)
    };
  }

  function finish(person, facts, choice) {
    const missed = goalChecks(person, facts).filter(check => !check.complete);
    const won = choice.finishes && missed.length === 0;
    const tip = missed[0]?.retry;
    return {
      won, label: won ? 'Goals reached' : 'Saturday plan missed',
      title: won ? person.ending.won : person.ending.missed,
      missed: missed.map(check => check.task),
      feedback: won ? '' : typeof tip === 'function' ? tip(facts) : tip ?? choice.retry
    };
  }

  function step(state, move) {
    if (!state || typeof move !== 'string') return null;
    if (state.phase === 'result' && move === 'next') return nextDay(state, [...state.moves, move]);
    const choice = options(state).find(option => option.id === move);
    if (!choice) return null;
    const changes = typeof choice.changes === 'function' ? choice.changes(state.facts) : choice.changes;
    const facts = { ...state.facts, ...changes };
    const notes = typeof choice.evidence === 'function' ? choice.evidence(state.facts) : choice.evidence;
    const evidence = addEvidence(state.evidence, notes, state.day);
    const before = goalChecks(state.person, state.facts);
    const turn = {
      day: state.day, scene: state.scene.id, id: choice.id, label: choice.label,
      text: typeof choice.result === 'function' ? choice.result(state.facts) : choice.result,
      outside: state.scene.outside ?? '', arrival: state.arrival,
      effects: evidence.slice(state.evidence.length), tomorrow: choice.tomorrow,
      reopened: goalChecks(state.person, facts).filter((check, index) => before[index].complete && !check.complete)
        .map(check => check.task)
    };
    return {
      ...state, facts, evidence, turns: [...state.turns, turn], phase: 'result', moves: [...state.moves, move],
      outcome: state.day === goalDay ? finish(state.person, facts, choice) : null
    };
  }

  function snapshot(state) {
    return { version, character: state.person.id, moves: [...state.moves] };
  }

  function restore(saved) {
    if (saved?.version !== version || !Array.isArray(saved.moves) || saved.moves.length > days.length * 2) return null;
    let state = start(saved.character);
    for (const move of saved.moves) {
      state = step(state, move);
      if (!state) return null;
    }
    return state;
  }

  function connection(state) {
    const chains = state.evidence.map((entry, index) => {
      const chain = [];
      for (let ancestor = index; ancestor >= 0; ancestor = state.evidence[ancestor].parent) chain.unshift(state.evidence[ancestor]);
      return chain;
    });
    const coverage = entries => new Set(entries.map(entry => entry.area)).size;
    return chains.reduce((best, chain) => coverage(chain) > coverage(best) ||
      (coverage(chain) === coverage(best) && chain.length >= best.length) ? chain : best, []);
  }

  function view(state) {
    return {
      scene: state.scene, checks: goalChecks(state.person, state.facts, Boolean(state.outcome)), choices: options(state),
      arrival: state.arrival, result: state.phase === 'result' ? state.turns.at(-1) : null, outcome: state.outcome
    };
  }

  return { cast, days, goalDay, areas, start, options, step, snapshot, restore, view, connection, unlockAfter, restoreProgress, isUnlocked };
})();
