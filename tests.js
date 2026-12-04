const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const source = ['content.js', 'engine.js'].map(read).join('\n');
const Game = vm.runInNewContext(source + '\nWeekGame');
const choices = state => Array.from(Game.options(state), option => option.id);
const clone = value => JSON.parse(JSON.stringify(value));

function step(state, choice) {
  const next = Game.step(state, choice);
  assert.ok(next, `${state.person.id} ${Game.days[state.day]} ${state.phase}: ${choice}`);
  assert.deepEqual(Game.restore(clone(Game.snapshot(next))), next);
  return next;
}

function day(state, choice) {
  const result = step(state, choice);
  assert.equal(result.phase, 'result');
  assert.equal(result.scene, state.scene);
  assert.equal(Game.step(result, choice), null);
  return step(result, 'next');
}

const play = (id, ...moves) => moves.reduce(day, Game.start(id));
const check = (state, fact) => Game.view(state).checks.find(goal => goal.fact === fact);

assert.deepEqual(Array.from(Game.cast, person => person.id), ['jay', 'ari', 'sam', 'mika', 'noor']);
assert.deepEqual(Array.from(Game.cast, person => person.goals.length), [2, 3, 3, 3, 4]);
assert.equal(Game.isUnlocked('jay', 0), true);
assert.equal(Game.isUnlocked('ari', 0), false);
assert.equal(Game.start('unknown'), null);
assert.equal(Game.step(Game.start('jay'), 'next'), null);
assert.equal(Game.restore({ version: 7, character: 'jay', moves: [] }), null);
assert.equal(Game.restore({ version: 8, character: 'jay', moves: ['next'] }), null);
assert.equal(Game.restore({ version: 8, character: 'jay', moves: [['one-more']] }), null);
assert.equal(Game.restore({ version: 8, character: 'jay', moves: Array(13).fill('next') }), null);
assert.equal(Game.restoreProgress(undefined), 0);
assert.equal(Game.restoreProgress(3), 3);
assert.equal(Game.restoreProgress(6), 0);

const jayLate = play('jay', 'one-more');
const jayEarly = play('jay', 'sign-off');
assert.notEqual(jayLate.scene.id, jayEarly.scene.id);
assert.ok(choices(jayLate).includes('ask-loan'));
assert.ok(choices(jayEarly).includes('borrow'));
assert.deepEqual(Array.from(jayLate.arrival, entry => entry.area), ['thinking', 'feeling']);

const jayOffice = day(jayLate, 'ask-loan');
const jayClub = day(jayEarly, 'borrow');
assert.equal(check(jayOffice, 'gear').status, 'In progress');
assert.equal(check(jayClub, 'gear').status, 'Ready');
assert.ok(choices(jayOffice).includes('collect'));
assert.ok(choices(jayClub).includes('plan-together'));
assert.notEqual(jayOffice.scene.id, jayClub.scene.id);
assert.notEqual(day(jayOffice, 'make-room').scene.id, day(jayClub, 'make-room').scene.id);

const ariPractised = play('ari', 'sleep', 'practise');
const ariEdited = step(ariPractised, 'extra-sound');
assert.equal(check(ariPractised, 'practice').status, 'Ready');
assert.equal(check(ariEdited, 'practice').status, 'In progress');
assert.deepEqual(Array.from(ariEdited.turns.at(-1).reopened), ['Practise the song once']);
assert.match(ariEdited.turns.at(-1).text, /practise this version/);

const mikaTold = play('mika', 'invite-jay', 'give-answer');
const mikaKeptSecret = play('mika', 'invite-jay', 'agree');
assert.ok(!choices(mikaTold).includes('jay-reads'));
assert.ok(choices(mikaTold).includes('other-reader'));
assert.ok(choices(mikaKeptSecret).includes('jay-reads'));
assert.notEqual(mikaTold.scene.id, mikaKeptSecret.scene.id);

const noorRevised = play('noor', 'read-first', 'revise-fold');
assert.equal(check(noorRevised, 'checked').status, 'To do');
assert.equal(check(noorRevised, 'version').status, 'In progress');
assert.equal(noorRevised.turns.at(-1).reopened.length, 2);

const wins = [
  ['jay', 'sign-off', 'borrow', 'plan-together', 'talk', 'set-up', 'play'],
  ['ari', 'sleep', 'ask-place', 'try-in-room', 'agree-late', 'welcome', 'share'],
  ['sam', 'ask-apron', 'collect-tools', 'agree-wednesday', 'workshop-test', 'make-space', 'build'],
  ['mika', 'ask-where', 'library-test', 'make-time', 'talk-about-hints', 'take-turns', 'swap'],
  ['noor', 'read-first', 'agree', 'read-alone', 'paper-only', 'save-line', 'paper-together']
];
const recoveries = [
  ['jay', 'one-more', 'ask-loan', 'collect', 'confirm', 'set-up', 'mika-first'],
  ['ari', 'stay-up', 'agree', 'borrow-player', 'pause', 'welcome', 'courtyard'],
  ['sam', 'ask-noor', 'agree', 'ask-box', 'talk-roles', 'last-kit', 'try-together'],
  ['mika', 'invite-jay', 'give-answer', 'other-reader', 'agree-late', 'last-check', 'swap'],
  ['noor', 'add-fold', 'ask-classmate', 'new-reader', 'paper-only', 'last-time', 'paper-together']
];

for (const [index, [actor, ...moves]] of wins.entries()) {
  assert.equal(Game.isUnlocked(actor, index), true);
  const win = play(actor, ...moves);
  assert.equal(win.outcome.won, true, actor);
  assert.equal(Game.unlockAfter(index, win), index + 1);
  assert.equal(Game.unlockAfter(index + 1, win), index + 1);
  assert.equal(Game.step(win, 'next'), null);
}
assert.equal(Game.unlockAfter(0, play(...wins[1])), 0);
for (const recovery of recoveries) assert.equal(play(...recovery).outcome.won, true, recovery[0]);

const jaySaturday = play('jay', 'sign-off', 'borrow', 'plan-together', 'take-walk', 'leave-open');
assert.equal(jaySaturday.outcome, null);
assert.ok(Game.view(jaySaturday).checks.every(goal => goal.complete));
const jayMissed = day(jaySaturday, 'make-another-plan');
assert.equal(jayMissed.outcome.won, false);
assert.match(jayMissed.outcome.feedback, /walk/);
assert.equal(Game.restoreProgress(0, [jayMissed, play(...wins[1])]), 0);
assert.equal(Game.restoreProgress(0, [play(...wins[1]), play(...wins[0]), play(...wins[3])]), 2);
assert.equal(Game.restoreProgress(2, [jayMissed]), 2);

const saturdayBackups = [
  ['ari', 'place', 'courtyard', ...recoveries[1].slice(1, -1)],
  ['sam', 'trial', 'try-together', ...recoveries[2].slice(1, -1)],
  ['mika', 'hints', 'agree-on-card', 'invite-jay', 'agree', 'jay-reads', 'make-card', 'keep-clue'],
  ['noor', 'permission', 'agree-and-read', 'read-first', 'agree', 'read-alone', 'ask-first', 'last-copy']
];
for (const [actor, fact, finish, ...moves] of saturdayBackups) {
  const saturday = play(actor, ...moves);
  assert.equal(check(saturday, fact).complete, false);
  assert.ok(choices(saturday).includes(finish));
  const won = day(saturday, finish);
  assert.equal(check(won, fact).status, 'Ready');
  assert.equal(won.outcome.won, true);
  const other = Game.options(saturday).find(option => !option.finishes);
  const lost = day(saturday, other.id);
  assert.equal(check(lost, fact).status, 'Missed');
  assert.equal(lost.outcome.won, false);
  assert.ok(lost.outcome.feedback);
}

const targets = [[.40, .49], [.30, .39], [.22, .29], [.14, .21], [.08, .13]];
const art = new Set();
const report = [];
let previousOdds = 1;

for (const [index, person] of Game.cast.entries()) {
  assert.equal(person.scenes.length, Game.days.length);
  assert.equal(new Set(person.goals.map(goal => goal.fact)).size, person.goals.length);
  assert.equal(new Set(person.goals.map(goal => goal.art)).size, person.goals.length);
  for (const image of [person.id, person.artifact, ...person.goals.map(goal => goal.art)]) {
    assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${image}.webp`)), image);
  }

  const unseenRoutes = new Set();
  const unseenOptions = new Set();
  person.scenes.forEach((scene, dayIndex) => {
    assert.ok(scene.artDescription.trim());
    assert.ok(!art.has(scene.art), scene.art);
    art.add(scene.art);
    assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${scene.art}.webp`)), scene.art);
    assert.equal(new Set(scene.choices.map(option => option.id)).size, scene.choices.length);
    for (const option of scene.choices) unseenOptions.add(`${dayIndex}:${option.id}`);
    for (const route of scene.routes) unseenRoutes.add(`${person.id}-${dayIndex + 1}:${route.id}`);
  });
  const screens = Game.days.map(() => new Set());
  const variants = Game.days.map(() => new Set());
  const winningOpenings = new Set();
  let probability = 0;
  let wins = 0;
  let runs = 0;

  function enumerate(state, weight) {
    const view = Game.view(state);
    if (state.outcome) {
      const { outcome, turns, evidence } = state;
      runs++;
      assert.equal(state.phase, 'summary');
      assert.equal(turns.length, Game.days.length);
      assert.equal(outcome.won, view.checks.every(item => item.complete) &&
        state.scene.choices.find(option => option.id === turns.at(-1).id).finishes);
      assert.ok(turns.find(turn => turn.outside));
      assert.ok(turns.find(turn => turn.arrival.length));
      if (outcome.won) {
        wins++;
        probability += weight;
        winningOpenings.add(turns[0].id);
      } else {
        assert.ok(outcome.feedback.trim());
        assert.equal(Game.unlockAfter(index, state), index);
      }
      const chain = Game.connection(state).slice(0, 5);
      assert.ok(new Set(chain.map(entry => entry.area)).size >= 3);
      chain.slice(1).forEach((entry, parentIndex) => assert.equal(evidence[entry.parent], chain[parentIndex]));
      evidence.forEach((entry, evidenceIndex) => {
        assert.ok(entry.parent < evidenceIndex);
        assert.ok(Object.hasOwn(Game.areas, entry.area));
      });
      return;
    }
    const { scene, choices: shown } = view;
    const max = person.id === 'jay' ? 3 : 4;
    assert.ok(shown.length >= 2 && shown.length <= max, `${scene.id}: ${choices(state)}`);
    assert.ok(scene.setup.split(/\s+/).length <= 45, scene.setup);
    unseenRoutes.delete(scene.id);
    variants[state.day].add(scene.id);
    screens[state.day].add(JSON.stringify([scene.id, scene.setup, choices(state)]));
    for (const option of shown) {
      unseenOptions.delete(`${state.day}:${option.id}`);
      assert.ok(option.label.split(/\s+/).length <= 15, option.label);
      const result = step(state, option.id);
      const turn = result.turns.at(-1);
      assert.equal(turn.scene, scene.id);
      assert.ok(turn.text.trim());
      assert.equal(Game.options(result).length, 0);
      if (state.day < Game.goalDay) assert.equal(result.outcome, null);

      const notes = typeof option.evidence === 'function' ? option.evidence(state.facts) : option.evidence;
      notes.forEach(([, , , parent], noteIndex) => {
        if (parent) assert.notEqual(turn.effects[noteIndex].parent, -1, `${person.id}: ${option.id} needs ${parent}`);
      });
      const next = step(result, 'next');
      if (!next.outcome) option.tomorrow.forEach(([, , , parent], noteIndex) => {
        if (parent) assert.notEqual(next.arrival[noteIndex].parent, -1, `${person.id}: ${option.id} needs ${parent}`);
      });
      enumerate(next, weight / shown.length);
    }
  }

  const start = Game.start(person.id);
  enumerate(start, 1);
  assert.equal(unseenRoutes.size, 0, `${person.id}: ${[...unseenRoutes]}`);
  assert.equal(unseenOptions.size, 0, `${person.id}: ${[...unseenOptions]}`);
  assert.equal(winningOpenings.size, Game.options(start).length, person.id);
  assert.ok(variants.slice(1, 4).filter(ids => ids.size > 1).length >= 2);
  assert.ok(variants[4].size > 1 && variants[5].size > 1);
  const [low, high] = targets[index];
  assert.ok(probability >= low && probability <= high && probability < previousOdds,
    `${person.id} random win rate ${probability.toFixed(4)}`);
  previousOdds = probability;
  report.push({ week: person.name, screens: screens.reduce((sum, dayScreens) => sum + dayScreens.size, 0),
    runs, wins, random: (probability * 100).toFixed(1) + '%' });
}

function follow(person, pick) {
  let state = Game.start(person.id);
  while (!state.outcome) state = day(state, pick(Game.options(state), state).id);
  return state.outcome.won;
}

for (const position of [0, 1, 2, 3]) {
  const results = Game.cast.map(person => follow(person, options => options[Math.min(position, options.length - 1)]));
  assert.ok(!results.slice(3).some(Boolean), `Button ${position + 1} should miss both advanced weeks.`);
}
for (const goalIndex of [0, 1]) {
  const results = Game.cast.map(person => follow(person, (options, state) => {
    const original = Game.view(state).checks[goalIndex];
    return options.find(option => {
      const updated = Game.view(Game.step(state, option.id)).checks[goalIndex];
      return updated.status !== original.status && (updated.complete || updated.status === 'In progress');
    }) ?? options[0];
  }));
  assert.ok(results.some(won => !won), `Following only goal ${goalIndex + 1} should leave some weeks incomplete.`);
}
assert.equal(art.size, 30);

function bootGame(storage) {
  const app = { innerHTML: '', notice: '', insertAdjacentHTML(position, text) { this.notice = text; },
    querySelector() { return { focus() {} }; } };
  const sound = { textContent: '', setAttribute() {} };
  const readAloud = { hidden: false };
  const elements = {
    '#app': app, '[data-action="audio"]': sound, '#read': readAloud,
    '#cast-title': { focus() {} },
    '#result-title': { focus() {}, scrollIntoView() {} }
  };
  let click;
  const context = vm.createContext({
    localStorage: storage, window: { scrollTo() {} },
    document: { querySelector: selector => elements[selector], addEventListener: (_, listener) => { click = listener; } }
  });
  vm.runInContext(source + '\n' + read('app.js'), context);
  return { app, sound, readAloud, action: action => click({
    target: { closest: () => ({ dataset: { action } }) }, preventDefault() {}
  }) };
}

const blockedStorage = bootGame({
  getItem() { throw Error('Blocked'); }, setItem() { throw Error('Blocked'); }
});
assert.match(blockedStorage.app.notice, /Saving is unavailable/);
assert.equal(blockedStorage.readAloud.hidden, true);
blockedStorage.action('start:jay');
assert.match(blockedStorage.app.innerHTML, /<aside id="project-board"[\s\S]*?GOALS:[\s\S]*?<ul class="goal-steps">/);
assert.match(blockedStorage.app.innerHTML, /0 of 2 ready/);
blockedStorage.action('move:sign-off');
blockedStorage.action('move:next');
assert.match(blockedStorage.app.innerHTML, /assets\/art\/decisions\/jay-2\.webp/);

const migrated = bootGame({
  getItem: key => key === 'balance-v8' ? JSON.stringify({
    clearedCount: 3, sound: true, current: { character: 'sam', version: 7, moves: [] }
  }) : null
});
assert.equal(migrated.sound.textContent, 'Sound on');
assert.match(migrated.app.innerHTML, /Play Mika’s week/);
assert.doesNotMatch(migrated.app.innerHTML, /Continue your week/);

const stored = new Map();
const storage = { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) };
const castStatus = (game, id) => {
  const card = game.app.innerHTML.match(new RegExp(`class="cast-card" data-action="start:${id}"([^>]*)>`));
  assert.ok(card, `${id} appears on the character screen`);
  return card[1] === ' disabled';
};
const live = bootGame(storage);
assert.deepEqual(Array.from(Game.cast, ({ id }) => castStatus(live, id)), [false, true, true, true, true]);
live.action('start:ari');
assert.match(live.app.innerHTML, /Choose a character/);
live.action('start:jay');
for (const move of jayMissed.moves.slice(0, -1)) live.action(`move:${move}`);
assert.match(live.app.innerHTML, /class="ending-screen goal-missed"[\s\S]*class="recap-card"/);
assert.match(live.app.innerHTML, /class="retry-feedback"/);
assert.match(live.app.innerHTML, /wellbeing\/\w+\.png/);
assert.doesNotMatch(live.app.innerHTML, /Healthy, balanced week complete!/);
assert.doesNotMatch(live.app.innerHTML, /data-action="move:next"/);
const reloaded = bootGame(storage);
assert.match(reloaded.app.innerHTML, /How things changed/);
reloaded.action('cast');
assert.equal(castStatus(reloaded, 'ari'), true);
reloaded.action('start:jay');
for (const move of play(...wins[0]).moves.slice(0, -1)) reloaded.action(`move:${move}`);
assert.match(reloaded.app.innerHTML, /class="ending-screen goal-met"[\s\S]*class="recap-card"/);
assert.match(reloaded.app.innerHTML, /id="ending-success"[\s\S]*?Healthy, balanced week complete!/);
assert.match(reloaded.app.innerHTML, /Last try · Saturday plan missed/);
assert.match(reloaded.app.innerHTML, /Next character[\s\S]*Play Ari’s week/);
const afterWin = bootGame(storage);
afterWin.action('cast');
assert.equal(castStatus(afterWin, 'ari'), false);
assert.equal(castStatus(afterWin, 'sam'), true);

const legacyEnding = bootGame({
  getItem: key => key === 'balance-v9' ? JSON.stringify({ current: Game.snapshot(jayMissed) }) : null
});
assert.match(legacyEnding.app.innerHTML, /class="ending-screen goal-missed"[\s\S]*class="recap-card"/);

console.table(report);
console.log(`PASS: ${report.reduce((sum, week) => sum + week.runs, 0)} complete routes, replay at every step, goal progression, unlocks and storage fallback.`);
