/* Stable choice IDs are the saved record. Replaying them derives the same story and result. */
const WeekGame = (() => {
  const version = 5;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const showcaseDay = days.length - 1;
  const cast = Object.entries(WEEK_STORIES).map(([id, story]) => ({ id, ...story }));
  const showcaseLabels = {
    'full-demo': 'The full demo worked',
    'starter-demo': 'The starter demo worked',
    stalled: 'The demo stalled',
    draft: 'Visitors saw a draft'
  };

  function start(id) {
    const person = cast.find(character => character.id === id);
    return person ? {
      person, day: 0, phase: 'choice', late: false, checked: false, extension: 'absent',
      polished: false, briefed: false, answerShared: false, appointment: person.promise.day, promise: 'pending',
      reachedOut: false, showcase: null, turns: [], moves: []
    } : null;
  }

  function waiting(state) {
    return state.promise === 'pending' && state.appointment === state.day;
  }

  function fullReady(state) {
    return state.extension === 'ready' && state.checked;
  }

  function scope(state) {
    if (state.extension === 'absent') return 'build';
    if (state.extension === 'deferred') return null;
    return state.polished ? null : 'polish';
  }

  function lab(state) {
    if (state.extension === 'rough' && (state.checked || !state.person.checkStarterFirst)) return 'test';
    return state.checked ? null : 'check';
  }

  function bench(state) {
    if (state.extension === 'fault') return 'fix';
    return lab(state) ?? scope(state);
  }

  function activities(state) {
    const { person } = state;
    const actions = {
      scope: () => scope(state),
      early: () => !state.late && !state.checked ? 'check' : null,
      starter: () => !state.checked ? 'check' : null,
      lab: () => lab(state),
      bench: () => bench(state),
      repair: () => state.extension === 'fault' ? 'fix' : null,
      trim: () => state.extension === 'rough' || state.extension === 'fault' || state.extension === 'setting' ? 'trim' : null,
      move: () => state.promise === 'pending' && state.appointment === person.promise.day &&
        state.day < Math.min(person.promise.day, person.promise.alternate) ? 'move' : null,
      meet: () => waiting(state) ? 'meet' : null,
      apology: () => state.promise === 'missed' && !state.reachedOut ? 'apology' : null,
      explain: () => state.promise === 'pending' && !state.briefed ? 'explain' : null,
      brief: () => !state.briefed ? 'brief' : null
    };
    const scene = person.scenes[state.day];
    const possible = [...new Set(scene.moves.map(move => actions[move]()).filter(Boolean))];
    const available = (waiting(state) && possible.length > 2 ? possible.filter(id => id !== 'brief') : possible).slice(0, 3);
    return available.length > 1 ? available : [...available, 'finish-day'];
  }

  function options(state) {
    if (state.phase !== 'choice') return [];
    const { day, person } = state;
    if (day === 0) return ['late', 'stop'].map(id => workChoice(state, id));
    if (day === showcaseDay) {
      const choices = [
        { id: 'starter', label: `Show the ${person.starter.toLowerCase()}`,
          stake: state.checked ? 'Someone has tried this version.' : 'Visitors would be the first to try it.' },
        { id: 'draft', label: 'Show how it’s meant to work', stake: 'Get a reaction without running the demo.' }
      ];
      if (state.extension !== 'absent' && state.extension !== 'deferred') choices.unshift({
        id: 'full', label: `Demo the ${person.extension.toLowerCase()} too`, stake: fullStake(state)
      });
      return choices;
    }
    return activities(state).map(id => workChoice(state, id));
  }

  function fullStake(state) {
    const { extension, person } = state;
    if (extension === 'rough') return 'Nobody has tried the whole version yet.';
    if (extension === 'fault') return `${person.extension} still has the problem you found.`;
    if (extension === 'setting') return person.setting.stake;
    if (person.setting) return 'The seal has had time to set.';
    return 'The whole version has been checked.';
  }

  function workChoice(state, id) {
    const { person } = state;
    if (id === 'move') return { id, label: `Ask ${person.partner} to move the plan to ${days[person.promise.alternate]}`,
      stake: 'Use this time to talk it through together.' };
    if (id === 'meet') return { id, label: person.promise.task,
      stake: state.answerShared ? `${person.partner} already knows the answer.` : person.promise.tests === false ?
        'Keep the time you promised.' : 'Keep your plan and see how the starter works.' };
    if (id === 'apology') return { id, label: `Tell ${person.partner} what happened`,
      stake: 'Make time to talk about the missed plan.' };
    const copy = id === 'finish-day' ? ['Leave the rest of today open'] : person.work[id === 'check' ? 'early' : id];
    const stake = waiting(state) ? `This overlaps with the time you promised ${person.partner}.` : copy[2];
    return { id, label: copy[0], stake };
  }

  function showcase(state, id) {
    const { person } = state;
    if (id === 'draft') return { kind: 'draft', text: person.ending.draft };
    const full = id === 'full';
    const ready = full ? fullReady(state) : state.checked;
    if (!ready) return { kind: 'stalled', text: full && state.extension === 'setting' ?
      person.setting.stalled : full ? person.ending.fullStall : person.ending.starterStall };
    const detail = [person.ending[id], state.polished && person.ending.polish, state.briefed && person.ending.brief].filter(Boolean);
    return { kind: full ? 'full-demo' : 'starter-demo', text: detail.join(' ') };
  }

  function resolve(state, id) {
    const { person, day } = state;
    const work = person.work;
    switch (id) {
      case 'late': return { patch: { extension: 'rough', late: true }, text: work.late[1], changes: ['built', 'late'] };
      case 'stop': return { patch: { checked: person.stopChecksStarter === true }, text: work.stop[1],
        changes: person.stopChecksStarter ? ['checked'] : [] };
      case 'build': return { patch: { extension: 'rough' }, text: work.build[1], changes: ['built'] };
      case 'polish': return { patch: { polished: true }, text: work.polish[1], changes: ['polished'] };
      case 'brief': return { patch: { briefed: true }, text: work.brief[1], changes: ['briefed'] };
      case 'trim': return { patch: { checked: true, extension: 'deferred' }, text: work.trim[1], changes: ['checked', 'trimmed'] };
      case 'finish-day': return { patch: {}, text: person.name + ' puts the project away for today.', changes: [] };
      case 'explain': return { patch: { briefed: true, answerShared: true }, text: work.explain[1], changes: ['spoiled'] };
      case 'check': return { patch: { checked: true }, text: work.early[1], changes: ['checked'] };
      case 'test': return { patch: { checked: true, extension: 'fault' }, text: work.test[1], changes: ['checked', 'fault'] };
      case 'fix': {
        const setting = person.setting && day >= person.setting.from;
        return { patch: { extension: setting ? 'setting' : 'ready' },
          text: setting ? person.setting.result : work.fix[1], changes: [setting ? 'setting' : 'fixed'] };
      }
      case 'move': return { patch: { appointment: person.promise.alternate },
        text: `${person.partner} agrees to ${days[person.promise.alternate]} and makes time for the new plan.`, changes: ['moved'] };
      case 'meet': {
        const checked = state.checked || (person.promise.tests !== false && !state.answerShared);
        return { patch: { checked, promise: state.appointment === person.promise.day ? 'kept' : 'rescheduled' },
          text: state.answerShared ? person.promise.spoiled : person.promise.together,
          changes: checked && !state.checked ? ['kept', 'checked'] : ['kept'] };
      }
      case 'apology': return { patch: { reachedOut: true }, text: person.promise.apology ??
        `${person.partner} hears what happened. They talk about trying again next week.`, changes: ['apology'] };
      default: {
        const result = showcase(state, id);
        return { patch: { showcase: result }, text: result.text, changes: ['showcase'] };
      }
    }
  }

  function step(state, move) {
    if (!state || typeof move !== 'string') return null;
    if (state.phase === 'result' && move === 'next') {
      const moves = [...state.moves, move];
      return state.day === showcaseDay ? { ...state, phase: 'summary', moves } :
        { ...state, day: state.day + 1, phase: 'choice', moves };
    }
    const choice = options(state).find(option => option.id === move);
    if (!choice) return null;
    const { patch, changes, text } = resolve(state, move);
    const overlapped = waiting(state) && move !== 'meet';
    const consequence = overlapped ? `${state.person.partner} waited and then went ahead with other plans.` : '';
    const turn = { ...choice, day: state.day, text, consequence, changes: overlapped ? [...changes, 'missed'] : changes };
    return { ...state, ...patch, promise: overlapped ? 'missed' : patch.promise ?? state.promise,
      phase: 'result', turns: [...state.turns, turn], moves: [...state.moves, move] };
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

  function promiseResult(state) {
    const { promise, person, appointment, reachedOut } = state;
    if (promise === 'kept') return { label: 'Promise kept', detail: `You met ${person.partner} on ${days[appointment]} as planned.` };
    if (promise === 'rescheduled') return { label: 'New plan kept', detail: `You and ${person.partner} agreed to ${days[appointment]} and followed through.` };
    if (promise === 'missed') return { label: 'Promise missed', detail: reachedOut ?
      `You missed ${person.partner} on ${days[appointment]} and spoke afterward about trying again.` :
      `You missed ${person.partner} on ${days[appointment]}. ${person.partner} made other plans.` };
    return { label: person.promise.task, detail: `${days[appointment]} with ${person.partner}${appointment !== person.promise.day ? ' · agreed change' : ''}` };
  }

  function view(state) {
    const { person, day, phase, appointment } = state;
    const scene = person.scenes[day];
    const previous = state.turns[day - 1];
    const setup = day === 1 && state.late ? scene.late : scene.setup;
    const choices = options(state);
    let context = '';
    if (phase === 'choice' && day === showcaseDay) {
      context = state.promise === 'missed' ? person.promise.absent ??
        `${person.partner} is busy with the other plan made after the missed meetup.` :
        `${person.partner} stops by to see what visitors try.`;
    } else if (phase === 'choice' && waiting(state)) {
      context = `You promised to ${person.promise.task.charAt(0).toLowerCase() + person.promise.task.slice(1)} today.`;
    } else if (phase === 'choice' && state.promise === 'pending' && day === person.promise.day && appointment !== day) {
      context = `${person.partner} is expecting you on ${days[appointment]}. Today’s slot is free.`;
    } else if (phase === 'choice' && previous?.changes.includes('missed')) {
      context = `${person.partner} went ahead with other plans after waiting yesterday.`;
    } else if (state.extension === 'fault' && choices.some(option => option.id === 'fix')) {
      context = person.faultClue;
    }
    return { scene, setup, context, choices, result: phase === 'result' ? state.turns.at(-1) : null,
      promise: promiseResult(state), showcase: state.showcase && { ...state.showcase, label: showcaseLabels[state.showcase.kind] } };
  }

  return { cast, days, showcaseDay, start, options, step, snapshot, restore, view };
})();
