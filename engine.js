/* Replay the decisions to recover the week, including the links shown in its recap. */
const WeekGame = (() => {
  const version = 7;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const goalDay = days.length - 1;
  const cast = Object.entries(WEEK_STORIES).map(([id, story]) => ({ id, ...story }));
  const areas = { body: 'Physical', thinking: 'Cognitive', feeling: 'Emotional', people: 'Social' };

  function start(id) {
    const person = cast.find(character => character.id === id);
    return person ? {
      person, day: 0, phase: 'choice', facts: {},
      evidence: [], turns: [], moves: [], outcome: null
    } : null;
  }

  function unlockAfter(cleared, state) {
    return state?.outcome?.won && cast[cleared]?.id === state.person.id ? cleared + 1 : cleared;
  }

  function restoreProgress(savedCount) {
    return Number.isInteger(savedCount) && savedCount >= 0 && savedCount <= cast.length ? savedCount : 0;
  }

  function isUnlocked(id, clearedCount) {
    return cast.slice(0, clearedCount + 1).some(person => person.id === id);
  }

  function goalChecks(state) {
    return state.person.checks.map(check => ({ ...check, complete: state.facts[check.fact] === true }));
  }

  function goalReady(state) {
    return goalChecks(state).every(check => check.complete);
  }

  function options(state) {
    if (state.phase !== 'choice') return [];
    const scene = state.person.scenes[state.day];
    const ready = goalReady(state);
    return scene.choices.filter(choice => !choice.when || choice.when(state.facts, ready));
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
    const morning = state.person.morning;
    const evidence = day === 1 ? addEvidence(state.evidence, state.facts[morning.fact] ? morning.changed : morning.ordinary, day) : state.evidence;
    return { ...state, day, phase: 'choice', moves, evidence };
  }

  function finish(state) {
    const missing = goalChecks(state).filter(check => !check.complete);
    const won = missing.length === 0;
    return {
      won, label: won ? 'Goal reached' : 'Goal missed',
      title: won ? state.person.ending.won : state.person.ending.missed,
      reason: missing.map(check => check.missed).join(' ')
    };
  }

  function step(state, move) {
    if (!state || typeof move !== 'string') return null;
    if (state.phase === 'result' && move === 'next') return nextDay(state, [...state.moves, move]);
    const choice = options(state).find(option => option.id === move);
    if (!choice) return null;
    const facts = { ...state.facts, ...choice.changes };
    const evidence = addEvidence(state.evidence, choice.evidence, state.day);
    const turn = {
      day: state.day, id: choice.id, label: choice.label,
      text: typeof choice.result === 'function' ? choice.result(state.facts) : choice.result,
      outside: state.person.scenes[state.day].outside?.text ?? '',
      effects: evidence.slice(state.evidence.length)
    };
    return { ...state, facts, evidence, turns: [...state.turns, turn], phase: 'result',
      outcome: state.day === goalDay ? finish(state) : null, moves: [...state.moves, move] };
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
    return chains.reduce((best, chain) => {
      const coverage = entries => new Set(entries.map(entry => entry.area)).size;
      return coverage(chain) > coverage(best) || (coverage(chain) === coverage(best) && chain.length >= best.length) ? chain : best;
    }, []);
  }

  function view(state) {
    const scene = state.person.scenes[state.day];
    const setup = typeof scene.setup === 'function' ? scene.setup(state.facts, goalReady(state)) : scene.setup;
    return { scene, setup, checks: goalChecks(state), ready: goalReady(state), choices: options(state),
      result: state.phase === 'result' ? state.turns.at(-1) : null, outcome: state.outcome };
  }

  return { cast, days, goalDay, areas, start, options, step, snapshot, restore, view, connection, unlockAfter, restoreProgress, isUnlocked };
})();
