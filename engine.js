/* Pure rules. The browser stores a week definition and an action history. */
const Engine = (() => {
  const days = 7;
  const stageDays = [1, 3, 5];
  const openTableDay = 6;
  const starterDeck = ['invite', 'deadline', 'rain', 'message', 'overload', 'trend', 'growth'];
  const categories = Object.keys(CATEGORIES).filter(category => category !== 'custom');
  const lookup = Object.fromEntries(EVENTS.map(event => [event.id, event]));
  const has = (object, key) => Object.hasOwn(object, key);
  const clone = value => JSON.parse(JSON.stringify(value));

  function shuffle(items, random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function cleanText(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function customCard(data) {
    if (!data || !/^custom-[a-z0-9-]{1,50}$/.test(data.id) ||
        !Array.isArray(data.choices) || data.choices.length !== 2) return null;
    const title = cleanText(data.title, 50);
    const situation = cleanText(data.situation, 180);
    const choices = data.choices.map(choice => ({
      pattern: choice?.pattern, cost: choice?.cost
    }));
    if (!title || !situation || choices[0].pattern === choices[1].pattern ||
        choices.some(choice => !has(CUSTOM_PATTERNS, choice.pattern) ||
        !Number.isInteger(choice.cost) || choice.cost < 0 || choice.cost > 2) ||
        (choices.some(choice => choice.pattern === 'space' && choice.cost !== 0))) return null;
    return { id: data.id, title, situation, choices };
  }

  function describeOutcome(outcome, person) {
    const result = { ...outcome, text: characterText(outcome.text, person) };
    if (outcome.tomorrow) {
      result.tomorrow = { ...outcome.tomorrow, text: characterText(outcome.tomorrow.text, person) };
    }
    return result;
  }

  function customEvent(data, person) {
    return {
      id: data.id, category: 'custom', title: data.title, situation: data.situation,
      help: 'This local practice card uses fictional details. The character can seek support at any time.',
      choices: data.choices.map(choice => {
        const [label, text, cue] = CUSTOM_PATTERNS[choice.pattern];
        return { label, text: characterText(text, person), cost: choice.cost,
          preview: cue ? CUES[cue][1] : 'Save time for another plan', cues: cue ? [cue] : [] };
      })
    };
  }

  function makeWeek(character, mode = 'standard', { first = false, custom = null, random = Math.random } = {}) {
    const person = CHARACTERS.find(entry => entry.id === character);
    if (mode === 'starter') {
      return character === 'jay' ? { version: 3, character, mode, starting: [], cards: [...starterDeck],
        custom: null, budgets: Array(days).fill(3) } : null;
    }
    if (!person || !['standard', 'challenge'].includes(mode)) return null;
    const order = shuffle(categories, random);
    if (first) {
      order.splice(order.indexOf('opportunity'), 1);
      order.unshift('opportunity');
    }
    const cards = order.map((category, index) => {
      const eligible = EVENTS.filter(event => event.category === category && (index < 5 || WEEKEND_CARDS.has(event.id)));
      return shuffle(eligible, random)[0].id;
    });
    if (first) cards[0] = 'invite';
    const alternate = customCard(custom);
    if (alternate) {
      const slot = cards.findIndex((id, index) => index >= 1 && !['outside', 'body'].includes(lookup[id].category));
      cards[slot] = alternate.id;
    }
    return {
      version: 3, character, mode, starting: [person.opening], cards, custom: alternate,
      budgets: [3, 3, mode === 'challenge' ? 2 : 3, 3, mode === 'challenge' ? 2 : 3, 3, 3]
    };
  }

  function validateWeek(week) {
    if (!week || ![2, 3].includes(week.version) ||
        !['standard', 'challenge', 'starter'].includes(week.mode) ||
        !CHARACTERS.some(person => person.id === week.character) ||
        !Array.isArray(week.cards) || week.cards.length !== days || new Set(week.cards).size !== days ||
        !Array.isArray(week.budgets) || week.budgets.length !== days ||
        !Array.isArray(week.starting) || week.starting.length > 4 ||
        week.starting.some(code => !has(CUES, code))) return null;
    const custom = customCard(week.custom);
    if (week.mode === 'starter' && (week.version !== 3 || week.character !== 'jay' ||
        week.starting.length || week.custom != null || week.cards.some((id, i) => id !== starterDeck[i]))) return null;
    if (week.budgets.some((budget, i) => budget !== (week.mode === 'challenge' && [2, 4].includes(i) ? 2 : 3)) ||
        week.cards.some(id => !has(lookup, id) && id !== custom?.id) ||
        !week.cards.some(id => lookup[id]?.category === 'outside')) return null;
    return { version: week.version, character: week.character, mode: week.mode, starting: [...week.starting],
      cards: [...week.cards], custom, budgets: [...week.budgets] };
  }

  function card(state) {
    const id = state.week.cards[state.day - 1];
    if (id === state.week.custom?.id) return customEvent(state.week.custom, state.person);
    const event = lookup[id];
    const firstDay = state.week.mode === 'starter' && state.day === 1;
    const situation = firstDay
      ? '{name}’s friends invite {him} to game night. {He} also needs time to map {his} own game level.'
      : event.situation;
    const choices = firstDay ? event.choices.slice(0, 2) : event.choices;
    return { ...event, situation: characterText(situation, state.person),
      ...(event.opening && { opening: describeOutcome(event.opening, state.person) }),
      choices: choices.map(choice => describeOutcome(choice, state.person)) };
  }

  function record(state, kind, title, detail, cues = [], cause = null, chain = []) {
    const entry = { id: state.log.length + 1, day: state.day, kind, title, text: detail, cues, cause, chain };
    state.log.push(entry);
    for (const code of cues) {
      state.conditions[CUES[code][0]] = { code, expires: state.day + 1, source: entry.id };
    }
    return entry;
  }

  function begin(state) {
    state.phase = 'event';
    state.time = state.week.budgets[state.day - 1];
    state.used = [];
    state.worked = false;
    state.last = null;
    state.notes = [];
    for (const dimension of Object.keys(state.conditions)) {
      if (state.conditions[dimension].expires < state.day) delete state.conditions[dimension];
    }
    const queued = state.pending;
    state.pending = [];
    for (const effect of queued) {
      const origin = state.log[effect.cause - 1];
      state.notes.push(record(state, 'delayed', origin.title, effect.text, effect.cues, origin.id, effect.chain));
    }
    const current = card(state);
    if (current.opening) {
      state.notes.push(record(state, current.category === 'outside' ? 'outside' : 'opening', current.title,
        current.opening.text, current.opening.cues));
    }
  }

  function start(week) {
    const definition = validateWeek(week);
    if (!definition) return null;
    const state = { week: definition, person: CHARACTERS.find(person => person.id === definition.character),
      day: 1, conditions: {}, progress: [0, 0, 0], routes: [], pending: [], moves: [], log: [], last: null };
    if (definition.starting.length) record(state, 'start', 'Starting point', state.person.intro, definition.starting);
    begin(state);
    return state;
  }

  function forecast(state) {
    const schedule = stageDays.map((day, i) => ({ day, name: state.person.stages[i][0] }));
    return { tomorrow: state.day < days ? state.week.budgets[state.day] : null, openTableDay,
      nextStage: schedule.find(item => item.day > state.day), schedule };
  }

  const active = (state, code) => {
    const entry = state.conditions[CUES[code][0]];
    return entry?.code === code ? entry : null;
  };

  const evidenceLabel = code => CUES[code][1] + ' · ' + DIMENSIONS[CUES[code][0]][0];

  function shareLevel(progress) {
    return progress.every(value => value === 2) ? 'finished' : progress.some(Boolean) ? 'draft' : 'idea';
  }

  function plans(state) {
    if (!['plan', 'feedback'].includes(state.phase)) return [];
    const stage = state.progress.findIndex(progress => progress < 2);
    const scene = card(state);
    const options = [];
    if (!state.worked && stage >= 0 && state.day >= stageDays[stage]) {
      const [, small, full] = state.person.stages[stage];
      const remaining = 2 - state.progress[stage];
      const distracted = active(state, 'distracted') || active(state, 'tired');
      const backing = active(state, 'backed');
      const confidence = active(state, 'ready') || active(state, 'curious');
      const clear = active(state, 'clear') || active(state, 'learning');
      const energy = active(state, 'rested');
      const support = stage === 0 ? !distracted && (clear || energy)
        : stage === 1 ? backing || (!distracted && (clear || energy))
        : backing || (!active(state, 'worried') && confidence);
      options.push({ id: 'small', kind: 'project', stage, label: small, cost: 1, steps: 1,
        preview: 'Make one step on the project', route: 'small' });
      if (remaining === 2) {
        const shared = support && support === backing;
        const reason = support || (stage !== 2 && distracted) || (stage === 2 && active(state, 'worried'));
        let preview = 'Complete both steps today';
        if (support) preview = shared ? 'Invite a friend to try both steps with you' : 'Ready to do both steps in one block';
        if (!support && reason) preview = stage === 2 ? 'Leave room to take it at your pace' : 'Allow extra time to get into the task';
        options.push({ id: 'full', kind: 'project', stage,
          label: shared ? (stage === 1 ? 'Try it with a friend' : 'Finish it with a friend') : full,
          cost: support ? 1 : 2, steps: 2, preview, reason, route: shared ? 'shared' : support ? 'ready' : 'solo' });
      }
    }
    let activities = LEISURE[scene.category];
    if (scene.id === 'ill') activities = ['recover', 'prepare'];
    if (scene.id === 'rain') activities = ['prepare', 'create'];
    if (state.week.mode === 'starter' && state.day <= 2) {
      activities = state.day === 1 ? ['prepare'] : ['recover', 'prepare'];
    }
    if (state.day === openTableDay) activities = [activities[0], 'showcase'];
    for (const id of activities) {
      if (state.used.includes(id)) continue;
      const activity = { ...describeOutcome(ACTIVITIES[id], state.person), id, kind: 'activity', cost: 1 };
      if (id === 'showcase') {
        activity.share = shareLevel(state.progress);
        if (state.week.version >= 3) {
          const fromHome = scene.id === 'ill';
          if (activity.share === 'finished') {
            activity.label = fromHome ? 'Send the finished project to the open table' :
              state.week.mode === 'starter' ? 'Playtest Jay’s finished level' : 'Show the finished project';
            activity.preview = 'See how someone uses the whole project';
            activity.text = state.week.mode === 'starter' ? 'Two visitors played the whole level and helped each other get past the tricky jump.' :
              'A visitor tried the whole project and pointed out a favourite part.';
          } else if (activity.share === 'draft') {
            activity.label = fromHome ? 'Send a draft to the open table' : 'Bring the draft to the open table';
            activity.preview = 'Get feedback on the part that’s ready';
            activity.text = 'A visitor tried the part that was ready and suggested what to build next.';
          } else {
            activity.label = fromHome ? 'Send an idea to the open table' : 'Pitch an idea at the open table';
            activity.preview = 'Get a suggestion for a first step';
            activity.text = 'A visitor listened to the idea and suggested a first step.';
          }
        } else if (scene.id === 'ill') {
          activity.label = 'Send a draft to the open table';
          activity.preview = 'Share an idea from home if ready';
          activity.text = characterText('A visitor looked at the draft and sent back a question. The question gave {name} a new idea.', state.person);
        }
      }
      options.push(activity);
    }
    return options;
  }

  function connection(state, option) {
    const reason = option?.reason;
    if (!reason) return null;
    const entry = state.log[reason.source - 1];
    const source = entry.cause ? state.log[entry.cause - 1] : entry;
    const helps = option.cost === 1;
    const project = state.person.stages[option.stage][0];
    let steps;
    if (['tired', 'distracted'].includes(reason.code) && entry.cues.includes('tired')) {
      steps = [...(source.title === EVENTS[0].choices[0].label ? ['Less sleep · Physical'] : []),
        evidenceLabel('tired'), evidenceLabel('distracted'), 'Leave more time to get started'];
    } else if (reason.code === 'backed') {
      steps = [evidenceLabel('backed'), evidenceLabel('ready'), 'Work together in one block'];
    } else if (reason.code === 'rested') {
      steps = [evidenceLabel('rested'), 'Easier to focus · Cognitive', 'Two steps fit in one block'];
    } else if (['clear', 'learning'].includes(reason.code)) {
      steps = [evidenceLabel(reason.code), 'Less uncertainty · Emotional', 'Two steps fit in one block'];
    } else {
      steps = [evidenceLabel(reason.code), helps ? 'Easier to get started · Cognitive' : 'Give the project more time',
        helps ? 'Two steps fit in one block' : 'A longer project session'];
    }
    return { source: source.id, steps: [source.title, ...steps], title: project,
      text: helps ? `${state.person.name} had a way to do both steps in one block.`
        : `${state.person.name} could take one small step or leave two blocks for the longer version.` };
  }

  function notePlanConnection(state) {
    const link = state.time && connection(state, plans(state).find(plan => plan.id === 'full'));
    if (!link) return;
    if (state.log.some(entry => entry.kind === 'plan-link' && entry.day === state.day &&
        entry.cause === link.source && entry.title === link.title)) return;
    record(state, 'plan-link', link.title, link.text, [], link.source, link.steps);
  }

  function applyOutcome(state, kind, label, outcome) {
    const entry = record(state, kind, label, outcome.text, outcome.cues);
    entry.cost = outcome.cost;
    if (outcome.share) entry.share = outcome.share;
    if (outcome.moment) entry.moment = true;
    if (outcome.tomorrow) {
      const codes = outcome.tomorrow.cues;
      const path = codes.includes('tired') && codes.includes('distracted')
        ? ['Less sleep · Physical', evidenceLabel('tired'), evidenceLabel('distracted')]
        : codes.includes('backed') && codes.includes('ready')
          ? [evidenceLabel('backed'), evidenceLabel('ready')] : [];
      state.pending.push({ ...outcome.tomorrow, cause: entry.id,
        chain: path.length ? [label, ...path] : [] });
    }
    state.last = entry;
    return entry;
  }

  function dispatch(state, type, value) {
    if (type === 'decide' && state.phase === 'event') {
      const choice = card(state).choices[value];
      if (!Number.isInteger(value) || !choice || choice.cost > state.time) return false;
      state.time -= choice.cost;
      applyOutcome(state, 'decision', choice.label, choice);
      state.phase = 'feedback';
    } else if (type === 'pass' && state.phase === 'event') {
      state.last = record(state, 'decision', 'Passed the card', `${state.person.name} moved on to the rest of the day.`);
      state.last.cost = 0;
      state.phase = 'feedback';
    } else if (type === 'plan' && state.phase === 'feedback') {
      state.phase = 'plan';
      notePlanConnection(state);
    } else if (type === 'pick' && state.phase === 'plan') {
      const option = plans(state).find(plan => plan.id === value);
      if (!option || option.cost > state.time) return false;
      state.time -= option.cost;
      if (option.kind === 'activity') {
        state.used.push(option.id);
        applyOutcome(state, 'activity', option.label, option);
        notePlanConnection(state);
      } else {
        const full = plans(state).find(plan => plan.id === 'full');
        const link = connection(state, full);
        const { stage, route, steps } = option;
        state.worked = true;
        state.progress[stage] += steps;
        state.routes[stage] = route;
        let detail = state.progress[stage] === 2 ? state.person.stages[stage][3] : 'One piece of this stage is ready.';
        if (route === 'shared') detail += ' A friend helped with this step.';
        state.last = record(state, 'project', option.label, detail, [], link?.source, link?.steps);
        Object.assign(state.last, { stage, steps, cost: option.cost, stageComplete: state.progress[stage] === 2 });
      }
    } else if (type === 'support' && state.phase !== 'summary' &&
        !state.log.some(entry => entry.kind === 'support' && entry.day === state.day)) {
      record(state, 'support', 'Asked a trusted adult', `The adult listened and helped ${state.person.name} decide what to do next.`);
    } else if (type === 'next' && state.phase === 'plan') {
      if (state.day === days) state.phase = 'summary';
      else {
        state.day++;
        begin(state);
      }
    } else return false;
    state.moves.push(value === undefined ? [type] : [type, value]);
    return true;
  }

  function restore(saved) {
    if (!saved || !Array.isArray(saved.moves) || saved.moves.length > 75) return null;
    const state = start(saved.week);
    if (!state) return null;
    for (const move of saved.moves) {
      if (!Array.isArray(move) || move.length > 2 || !dispatch(state, ...move)) return null;
    }
    return state;
  }

  function snapshot(state) {
    return clone({ week: state.week, moves: state.moves });
  }

  function report(state) {
    return { name: state.person.name, project: state.person.project, progress: [...state.progress],
      routes: [...state.routes], mode: state.week.mode, entries: [...state.log],
      pending: [...state.pending], deck: [...state.week.cards] };
  }

  return { days, stageDays, makeWeek, start, card, forecast, plans, connection, dispatch, restore,
    snapshot, report, customCard, evidenceLabel };
})();
