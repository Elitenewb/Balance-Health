const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({ assert, console });
const source = ['content.js', 'engine.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');

vm.runInContext(source + `
const act = (state, command, value) => assert.equal(Engine.dispatch(state, command, value), true);
const seeded = seed => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
const total = state => state.progress.reduce((sum, steps) => sum + steps, 0);
const category = id => EVENTS.find(event => event.id === id)?.category;
const unresolvedCopy = /\\b(they|their|them|theirs|themself|themselves)\\b|\\{\\w+\\}/i;
assert.equal(EVENTS.length, 38);
assert.equal(new Set(EVENTS.map(card => card.id)).size, EVENTS.length);
for (const card of EVENTS) {
  assert.ok(CATEGORIES[card.category] && card.title && card.situation && card.help);
  assert.ok(card.choices.length >= 2 && card.choices.length <= 4);
  for (const choice of card.choices) {
    assert.ok(choice.label && choice.preview && choice.text);
    assert.ok([0, 1, 2].includes(choice.cost));
  }
  for (const effect of [card.opening, ...card.choices, ...card.choices.map(choice => choice.tomorrow)].filter(Boolean)) {
    assert.ok(effect.text);
    const dimensions = effect.cues.map(cue => CUES[cue][0]);
    assert.equal(new Set(dimensions).size, dimensions.length);
  }
}
const expectedPronouns = {
  ari: ['He', 'him', 'his'], sam: ['He', 'him', 'his'], mika: ['She', 'her', 'her'],
  jay: ['She', 'her', 'her'], noor: ['She', 'her', 'her']
};
for (const person of CHARACTERS) {
  const [subject, object, possessive] = expectedPronouns[person.id];
  assert.equal(characterText('{He} heard a friend call {him} about {his} project.', person),
    subject + ' heard a friend call ' + object + ' about ' + possessive + ' project.');
  for (const event of EVENTS) {
    const rendered = Engine.card({ person, day: 1, week: { mode: 'standard', cards: [event.id] } });
    assert.doesNotMatch(JSON.stringify(rendered), unresolvedCopy, person.name + ' · ' + event.id);
  }
  assert.doesNotMatch(REFLECTION.map(question => characterText(question, person)).join(' '), unresolvedCopy);
}
for (const id of ['hunger', 'sweat', 'period', 'cramps', 'ill', 'privacy', 'peer']) {
  assert.ok(EVENTS.find(card => card.id === id).choices.some(choice => choice.cost === 0));
}

const template = Engine.makeWeek('ari', 'standard', { first: true, random: seeded(11) });
assert.equal(template.cards[0], 'invite');
assert.equal(new Set(template.cards.map(category)).size, 7);
assert.deepEqual(Engine.start(template).week, template);
assert.notDeepEqual(Engine.makeWeek('ari', 'standard', { random: seeded(17) }).cards, template.cards);
const secondCard = EVENTS.find(card => card.category === category(template.cards[1]) && !card.opening);
if (secondCard) template.cards[1] = secondCard.id;
const late = Engine.start(template);
const short = Engine.start(template);
act(late, 'decide', 0);
act(short, 'decide', 1);
assert.equal(late.time, 1);
assert.equal(short.time, 2);
assert.equal(Engine.dispatch(late, 'decide', 1), false);
assert.equal(late.pending.length, 1);
act(late, 'plan');
assert.equal(Engine.dispatch(late, 'pick', 'full'), false);
act(late, 'pick', 'prepare');
assert.equal(late.time, 0);
assert.equal(Engine.dispatch(late, 'pick', 'prepare'), false);
act(late, 'support');
assert.equal(late.time, 0);
assert.equal(Engine.dispatch(late, 'support'), false);
act(late, 'next');
let delay = late.log.find(entry => entry.kind === 'delayed');
assert.deepEqual(delay.cues, ['tired', 'distracted']);
assert.ok(delay.chain.includes('Less sleep · Physical'));
assert.equal(late.log[delay.cause - 1].kind, 'decision');
assert.deepEqual(Engine.restore(Engine.snapshot(late)), late);
act(short, 'plan');
act(short, 'pick', 'prepare');
act(short, 'next');
act(short, 'pass');
act(short, 'plan');
act(late, 'pass');
act(late, 'plan');
assert.equal(Engine.plans(short).find(plan => plan.id === 'full').cost, 1);
assert.equal(Engine.plans(late).find(plan => plan.id === 'full').cost, 2);
assert.ok(Engine.connection(late, Engine.plans(late).find(plan => plan.id === 'full')).steps.includes('Hard to focus · Cognitive'));
act(late, 'pick', 'small');
assert.equal(Engine.plans(late).some(plan => plan.kind === 'project'), false);
assert.deepEqual(Engine.restore(Engine.snapshot(late)), late);
assert.equal(Engine.restore({ week: template, moves: [['pick', 'full']] }), null);
const legacyWeek = { ...template, version: 2 };
const legacyRun = Engine.restore({ week: legacyWeek, moves: [['decide', 1], ['plan'], ['pick', 'small']] });
assert.deepEqual(Engine.snapshot(legacyRun).week, legacyWeek);
assert.equal(total(legacyRun), 1);

const guidedWeek = Engine.makeWeek('jay', 'starter');
assert.equal(Engine.makeWeek('ari', 'starter'), null);
assert.equal(Engine.start({ ...guidedWeek, version: 2 }), null);
const guided = Engine.start(guidedWeek);
const guidedLate = Engine.start(guidedWeek);
assert.equal(Engine.card(guided).choices.length, 2);
assert.equal(Engine.card(guided).situation,
  'Jay’s friends invite her to game night. She also needs time to map her own game level.');
assert.equal(Engine.dispatch(guided, 'decide', 2), false);
act(guidedLate, 'decide', 0);
act(guidedLate, 'plan');
assert.equal(Engine.dispatch(guidedLate, 'pick', 'full'), false);
assert.deepEqual(Engine.plans(guidedLate).map(option => option.id), ['small', 'full', 'prepare']);
act(guidedLate, 'pick', 'small');
assert.deepEqual(guidedLate.progress, [1, 0, 0]);
act(guidedLate, 'next');
assert.deepEqual(guidedLate.notes[0].cues, ['tired', 'distracted']);
act(guided, 'decide', 1);
assert.equal(Engine.plans(guided).find(option => option.id === 'full').cost, 2);
assert.equal(Engine.dispatch(guided, 'pick', 'full'), false);
act(guided, 'plan');
act(guided, 'pick', 'full');
assert.equal(guided.last.stageComplete, true);
assert.equal(guided.last.steps, 2);
act(guided, 'next');
for (let day = 2; day <= 7; day++) {
  act(guided, 'pass');
  act(guided, 'plan');
  const full = Engine.plans(guided).find(option => option.id === 'full');
  if (full) act(guided, 'pick', 'full');
  if (day === 6) {
    assert.match(Engine.plans(guided).find(option => option.id === 'showcase').label, /Playtest/);
    act(guided, 'pick', 'showcase');
    assert.equal(guided.last.share, 'finished');
    assert.equal(Engine.dispatch(guided, 'pick', 'showcase'), false);
  }
  act(guided, 'next');
}
assert.equal(total(guided), 6);
assert.deepEqual(Engine.restore(Engine.snapshot(guided)), guided);
assert.deepEqual(Engine.start(guided.week).week, guidedWeek);

for (const share of ['draft', 'idea', null]) {
  const run = Engine.start(guidedWeek);
  for (let day = 1; day <= 7; day++) {
    act(run, 'pass');
    act(run, 'plan');
    if (day === 1 && share === 'draft') act(run, 'pick', 'small');
    if (day === 6 && share) {
      act(run, 'pick', 'showcase');
      assert.equal(run.last.share, share);
    }
    if (day === 7) assert.equal(Engine.dispatch(run, 'pick', 'showcase'), false);
    act(run, 'next');
  }
  assert.equal(run.log.find(entry => entry.share)?.share ?? null, share);
  assert.deepEqual(Engine.restore(Engine.snapshot(run)), run);
}

const sample = { id: 'custom-example', title: '<em>A fictional card</em>', situation: 'Plans change for {name} after school.',
  choices: [{ pattern: 'prepare', cost: 1 }, { pattern: 'space', cost: 0 }] };
assert.ok(Engine.customCard(sample));
assert.equal(Engine.customCard({ ...sample, choices: [{ pattern: 'space', cost: 1 }, { pattern: 'prepare', cost: 1 }] }), null);
const workshop = Engine.makeWeek('sam', 'challenge', { first: true, custom: sample, random: seeded(19) });
assert.ok(workshop.cards.includes(sample.id));
assert.equal(workshop.cards[0], 'invite');
assert.ok(workshop.cards.some(id => category(id) === 'outside'));
assert.ok(workshop.cards.some(id => category(id) === 'body'));
assert.deepEqual(workshop.budgets, [3, 3, 2, 3, 2, 3, 3]);
const passing = Engine.start(workshop);
const practice = Engine.card({ ...passing, day: workshop.cards.indexOf(sample.id) + 1 });
assert.equal(practice.situation, sample.situation);
assert.equal(practice.choices[0].text, 'Sam worked out one step to try.');
for (let day = 1; day <= Engine.days; day++) {
  assert.equal(passing.day, day);
  const before = passing.time;
  act(passing, 'support');
  act(passing, 'pass');
  assert.equal(passing.time, before);
  act(passing, 'plan');
  assert.equal(Engine.plans(passing).some(plan => plan.id === 'showcase'), day === 6);
  act(passing, 'next');
}
assert.equal(passing.phase, 'summary');
assert.equal(total(passing), 0);
assert.ok(passing.log.some(entry => entry.kind === 'outside'));
assert.deepEqual(Engine.restore(Engine.snapshot(passing)), passing);
assert.deepEqual(Engine.start(passing.week).week, workshop);
assert.equal(Engine.dispatch(passing, 'next'), false);

const priorities = {
  project: ['full', 'small', 'prepare'],
  rest: ['recover', 'outside', 'small', 'full'],
  social: ['connect', 'play', 'full', 'small'],
  cheapest: ['full', 'small'],
  repeated: ['prepare', 'small', 'full'],
  adaptive: ['reflect', 'create', 'full', 'small'],
  varied: []
};

for (const [style, priority] of Object.entries(priorities)) {
  let completed = 0;
  let linked = 0;
  let collabs = 0;
  let moments = 0;
  const shapes = new Set();
  for (let i = 0; i < 250; i++) {
    const random = seeded(101 + i);
    const character = CHARACTERS[i % CHARACTERS.length].id;
    const mode = i % 2 ? 'standard' : 'challenge';
    const state = Engine.start(Engine.makeWeek(character, mode, { first: i % 9 === 0, random }));
    assert.ok(state.week.cards.slice(5).every(id => WEEKEND_CARDS.has(id)));
    while (state.phase !== 'summary') {
      const event = Engine.card(state);
      const weights = choice => {
        if (style === 'project') return 3 - choice.cost + (choice.cues.includes('clear') ? 5 : 0);
        if (style === 'adaptive') return 2 - choice.cost + (choice.cues.some(cue => !state.conditions[CUES[cue][0]]) ? 2 : 0);
        if (style === 'social') return 5 * choice.cues.filter(cue => ['backed', 'included'].includes(cue)).length - choice.cost;
        if (style === 'rest') return choice.cues.filter(cue => ['rested', 'comfortable', 'settled'].includes(cue)).length * 5 - choice.cost - (choice.tomorrow?.cues.includes('tired') ? 6 : 0);
        if (style === 'varied') return random();
        return -choice.cost;
      };
      const answers = event.choices.map((choice, index) => ({ index, cost: choice.cost, weight: weights(choice) }))
        .filter(choice => choice.cost <= state.time).sort((a, b) => b.weight - a.weight);
      act(state, 'decide', answers[0].index);
      act(state, 'plan');
      while (state.time > 0) {
        const options = Engine.plans(state).filter(plan => plan.cost <= state.time);
        if (!options.length) break;
        const option = style === 'varied' ? options[Math.floor(random() * options.length)]
          : priority.map(id => options.find(plan => plan.id === id)).find(Boolean);
        if (!option) break;
        act(state, 'pick', option.id);
      }
      assert.ok(state.time >= 0);
      assert.ok(state.progress.every(steps => steps >= 0 && steps <= 2));
      act(state, 'next');
    }
    assert.deepEqual(Engine.restore(Engine.snapshot(state)), state);
    assert.doesNotMatch(JSON.stringify(state.log), unresolvedCopy);
    completed += total(state) === 6;
    linked += state.log.some(entry => entry.chain.length >= 3);
    collabs += state.routes.includes('shared');
    moments += state.log.some(entry => entry.moment);
    shapes.add(state.progress.join('') + ':' + state.routes.join(','));
  }
  console.log(style.padEnd(9), 'projects finished:', completed + '/250,', 'shared routes:', collabs + '/250,',
    'visible chains:', linked + '/250,', 'special moments:', moments + '/250,', 'project patterns:', shapes.size);
}
console.log('PASS: 1,750 strategy runs plus content, recovery, save, replay, workshop and support checks.');
`, context);
