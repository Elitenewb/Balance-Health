/* A run is rebuilt from its character and moves. Previews and results use the same rules. */
const WeekGame = (() => {
  const version = 4;
  const fullSize = 6;
  const testSize = 4;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const themes = ['opportunity', 'routine', 'outside', 'relationship', 'emotion', 'media', 'body'];
  const showcaseDay = 5;
  const partner = { none: 0, offered: 1, booked: 2 };
  const cast = Object.entries(WEEK_STORIES).map(([id, story]) => ({ id, ...story }));
  const endings = {
    full: 'Full demo completed', pair: 'Partner test completed',
    draft: 'Saturday goal missed', idea: 'Saturday goal missed', skip: 'Saturday goal missed'
  };

  function start(id) {
    const person = cast.find(character => character.id === id);
    return person ? { person, day: 0, phase: 'choice', pieces: 0, partner: partner.none,
      tired: false, focus: null, ending: null, turns: [], moves: [] } : null;
  }

  function routes(state) {
    return { full: state.pieces === fullSize, pair: state.pieces >= testSize && state.partner === partner.booked };
  }

  function options(state) {
    if (state.phase !== 'choice') return [];
    const { day, person, pieces, tired, focus } = state;
    const status = state.partner;
    const scene = person.scenes[day];
    const booked = status === partner.booked;
    const hasOffer = status >= partner.offered;
    const advancePartner = Math.min(partner.booked, status + 1);
    const energyCost = Number(tired);
    const make = (id, copy = id, changes = {}) => {
      const [label, detail] = scene[copy];
      const { gain = 0, commitment = status, tiredTomorrow = false, rehearsal = focus, ending = null } = changes;
      const added = Math.min(gain, fullSize - pieces);
      const effects = [];
      if (added) effects.push({ text: `+${added} ${added === 1 ? 'piece' : 'pieces'}`, tone: 'build' });
      if (commitment > status) effects.push({
        text: commitment === partner.booked ? `${person.partner} booked for Saturday` : `${person.partner} offers to test`, tone: 'pair'
      });
      if (commitment < status) effects.push({ text: 'Saturday booking released', tone: 'cost' });
      if (tiredTomorrow) effects.push({ text: `Build 1 fewer piece ${days[day + 1]}`, tone: 'cost' });
      if (day === 1 && id === 'pace') effects.push({ text: 'Full build available Wednesday', tone: 'build' });
      if (rehearsal !== focus) effects.push({ text: rehearsal === 'full' ? 'Practise the full demo' : 'Pick a focus for the test', tone: 'pair' });
      if (ending) effects.push({
        text: ending === 'full' ? 'Meet the full demo goal' : ending === 'pair' ? 'Meet the partner test goal' : endings[ending],
        tone: ending === 'full' || ending === 'pair' ? 'build' : 'cost'
      });
      return { id, label, detail, effects, added, commitment, tiredTomorrow, rehearsal, ending };
    };

    switch (day) {
      case 0:
        return [make('long', 'long', { commitment: partner.offered, tiredTomorrow: true }), make('short', 'short', { gain: 1 })];
      case 1:
        return [make('push', 'push', { gain: 2 - energyCost, tiredTomorrow: true }),
          make('pace', tired ? 'tiredPace' : 'pace', { gain: 1 - energyCost })];
      case 2:
        return [make('build', 'build', { gain: 2 - energyCost }),
          make('friend', hasOffer ? 'book' : 'offer', { commitment: advancePartner })];
      case 3:
        return [make('friend', booked ? 'keep' : hasOffer ? 'book' : 'offer', { gain: Number(hasOffer), commitment: advancePartner }),
          make('build', booked ? 'cancel' : 'build', { gain: 2, commitment: Math.min(status, partner.offered) })];
      case 4:
        return [make('build', pieces === fullSize ? 'rehearse' : 'build',
          pieces === fullSize ? { rehearsal: 'full' } : { gain: 2 }),
          make('friend', booked ? 'partner' : hasOffer ? 'book' : 'invite', booked ? { rehearsal: 'pair' }
            : { gain: Number(hasOffer), commitment: partner.booked })];
      case showcaseDay: {
        const ready = routes(state);
        const choices = [];
        if (ready.full) {
          const full = make('full', 'full', { ending: 'full' });
          if (focus === 'full') full.detail += ' ' + scene.demoFocus;
          choices.push(full);
        }
        if (ready.pair) {
          const pair = make('pair', 'pair', { ending: 'pair' });
          if (focus === 'pair') pair.detail += ' ' + scene.pairFocus;
          choices.push(pair);
        }
        if (!ready.full || !ready.pair) {
          const preview = pieces ? 'draft' : 'idea';
          choices.push(make(preview, preview, { ending: preview }));
        }
        return [...choices, make('skip', 'skip', { ending: 'skip' })];
      }
      case 6:
        return [make('break'), make('plan')];
      default:
        return [];
    }
  }

  function step(state, move) {
    if (!state || typeof move !== 'string') return null;
    if (state.phase === 'result' && move === 'next') {
      const moves = [...state.moves, move];
      if (state.day === days.length - 1) return { ...state, moves, phase: 'summary' };
      return { ...state, moves, day: state.day + 1, phase: 'choice', tired: state.turns.at(-1).tiredTomorrow };
    }
    const decision = options(state).find(option => option.id === move);
    if (!decision) return null;
    const entry = { ...decision, day: state.day, from: state.pieces,
      to: state.pieces + decision.added, partnerBefore: state.partner,
      tiredToday: state.tired, reason: state.tired ? state.turns.at(-1).label : '' };
    return { ...state, phase: 'result', pieces: entry.to, partner: entry.commitment, focus: entry.rehearsal,
      ending: entry.ending ?? state.ending, turns: [...state.turns, entry], moves: [...state.moves, move] };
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

  function view(state) {
    const current = state.person.scenes[state.day];
    const previous = state.turns[state.day - 1];
    const rested = state.day === 2 && previous?.id === 'pace';
    const carryover = state.tired ? {
      label: state.day === 1 ? 'Late night yesterday' : 'Worked late yesterday',
      detail: 'Build 1 piece today instead of 2.',
      tone: 'cost'
    } : rested ? { label: 'Early night yesterday', detail: 'Build 2 pieces today if you choose to work.', tone: 'build' } : null;

    const earlyReady = state.phase === 'result' ? state.turns.at(-1).from === fullSize : state.pieces === fullSize;
    return {
      title: current.title, setup: earlyReady && current.ready ? current.ready : current.setup,
      theme: themes[state.day], carryover, choices: options(state), routes: routes(state),
      result: state.phase === 'result' ? state.turns.at(-1) : null,
      showcase: state.turns[showcaseDay], ending: endings[state.ending]
    };
  }

  return { cast, days, themes, fullSize, testSize, showcaseDay, partner, endings, start, options, routes, step, snapshot, restore, view };
})();
