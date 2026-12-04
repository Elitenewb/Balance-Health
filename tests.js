const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['content.js', 'engine.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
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
  assert.equal(Game.step(result, choice), null);
  return step(result, 'next');
}

const start = id => Game.start(id);
const play = (id, ...moves) => moves.reduce(day, start(id));

assert.deepEqual(Array.from(Game.cast, person => person.id), ['jay', 'ari', 'sam', 'mika', 'noor']);
assert.equal(Game.isUnlocked('jay', 0), true);
assert.equal(Game.isUnlocked('ari', 0), false);
assert.equal(start('unknown'), null);
assert.equal(Game.step(start('jay'), 'next'), null);
assert.equal(Game.restore({ version: 6, character: 'jay', moves: [] }), null);
assert.equal(Game.restore({ version: 7, character: 'jay', moves: ['next'] }), null);
assert.equal(Game.restore({ version: 7, character: 'jay', moves: [['one-more']] }), null);
assert.equal(Game.restore({ version: 7, character: 'jay', moves: Array(13).fill('next') }), null);
assert.equal(Game.restoreProgress(undefined), 0);
assert.equal(Game.restoreProgress(3), 3);
assert.equal(Game.restoreProgress(6), 0);

const ariTired = play('ari', 'stay-up');
const ariRested = play('ari', 'sleep');
assert.match(Game.view(ariTired).setup, /missed his turn to practise/);
assert.match(Game.view(ariTired).setup, /pick a Saturday time with Sam or ask his teacher/);
assert.deepEqual(choices(ariTired), ['enjoy-a-sound', 'ask-place', 'agree']);
assert.deepEqual(choices(ariRested), ['practise', 'agree']);
assert.deepEqual(Array.from(ariTired.evidence, entry => entry.day), [0, 1, 1]);
const missedPlace = play('ari', 'stay-up', 'agree', 'extra-sounds');
const savedPlace = play('ari', 'stay-up', 'ask-place', 'pack-player');
assert.ok(!choices(missedPlace).includes('small-room'));
assert.ok(choices(savedPlace).includes('small-room'));
const alteredSong = play('ari', 'sleep', 'practise', 'extra-sounds');
assert.equal(alteredSong.facts.ready, false);
assert.match(alteredSong.turns.at(-1).text, /need to try it again/);

const jayLate = play('jay', 'one-more');
assert.ok(!choices(jayLate).includes('borrow'));
assert.ok(choices(jayLate).includes('ask-loan'));
const mikaTold = play('mika', 'quiet-clue', 'give-answer');
assert.ok(!choices(mikaTold).includes('jay-reads'));
assert.ok(choices(mikaTold).includes('other-reader'));
const mikaKeptSecret = play('mika', 'quiet-clue', 'agree');
assert.ok(choices(mikaKeptSecret).includes('jay-reads'));
const noorBoundary = play('noor', 'read-first', 'get-comment', 'read-alone', 'paper-only');
assert.equal(noorBoundary.facts.agreed, true);
assert.match(noorBoundary.turns.at(-1).text, /puts his phone away/);

const wins = [
  ['jay', 'sign-off', 'borrow', 'plan-together', 'talk', 'set-up', 'play'],
  ['ari', 'sleep', 'practise', 'ask-speaker', 'agree-late', 'welcome', 'share'],
  ['sam', 'ask-apron', 'collect-tools', 'agree-wednesday', 'talk-roles', 'first-step', 'build'],
  ['mika', 'ask-where', 'library-test', 'make-time', 'talk-about-hints', 'take-turns', 'swap'],
  ['noor', 'read-first', 'agree', 'read-alone', 'paper-only', 'pack-comic', 'read-together']
];
const recoveries = [
  ['jay', 'one-more', 'ask-loan', 'collect', 'confirm', 'set-up', 'mika-first'],
  ['ari', 'stay-up', 'ask-place', 'pack-player', 'small-room', 'last-agreement', 'talk-first'],
  ['sam', 'draw-idea', 'ask-materials', 'pick-box', 'help-and-agree', 'first-step', 'choose-together'],
  ['mika', 'quiet-clue', 'give-answer', 'other-reader', 'fresh-reader', 'last-time', 'ask-first'],
  ['noor', 'add-fold', 'ask-classmate', 'new-reader', 'ask-first', 'last-reader', 'pass-copy']
];
const blocked = [
  ['jay', 'one-more', 'play-alone', 'help-room', 'take-break'],
  ['ari', 'stay-up', 'ask-place', 'extra-sounds', 'pause'],
  ['sam', 'draw-idea', 'ask-materials', 'draw-wheel', 'pause'],
  ['mika', 'quiet-clue', 'give-answer', 'read-again', 'pause'],
  ['noor', 'add-fold', 'ask-classmate', 'read-alone', 'ask-first']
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
for (const route of recoveries) assert.equal(play(...route).outcome.won, true, route[0]);
for (const [index, route] of blocked.entries()) {
  const friday = play(...route);
  assert.equal(friday.day, 4);
  assert.equal(friday.outcome, null);
  assert.ok(Game.view(friday).checks.every(check => !check.complete));
  for (const move of choices(friday)) {
    const saturday = day(friday, move);
    assert.equal(saturday.outcome, null);
    assert.ok(Game.view(saturday).checks.some(check => !check.complete));
    for (const response of choices(saturday)) {
      const loss = day(saturday, response);
      assert.equal(loss.outcome.won, false);
      assert.equal(Game.unlockAfter(index, loss), index);
    }
  }
}

for (const actor of ['ari', 'mika']) {
  let first = start(actor);
  while (!first.outcome) first = day(first, choices(first)[0]);
  assert.equal(first.outcome.won, false);
}

let paths = 0;
let screens = 0;
const art = new Set();
for (const person of Game.cast) {
  assert.equal(person.scenes.length, Game.days.length);
  for (const scene of person.scenes) {
    assert.ok(scene.artDescription.trim());
    assert.ok(!art.has(scene.art), scene.art);
    art.add(scene.art);
    assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${scene.art}.webp`)));
  }

  let frontier = [start(person.id)];
  const seen = new Set();
  for (let index = 0; index < Game.days.length; index++) {
    frontier = frontier.flatMap(state => {
      const { choices: shown, setup } = Game.view(state);
      assert.ok(shown.length >= 2 && shown.length <= 3, `${person.id} ${Game.days[index]}: ${choices(state)}`);
      assert.equal(new Set(choices(state)).size, shown.length);
      assert.ok(setup.split(/\s+/).length <= 45, setup);
      seen.add(JSON.stringify([index, setup, shown.map(option => option.label)]));
      return Array.from(shown, option => {
        assert.ok(option.label.split(/\s+/).length <= 15, option.label);
        const result = step(state, option.id);
        assert.equal(result.turns.length, index + 1);
        assert.ok(result.turns.at(-1).text.trim());
        assert.equal(Game.options(result).length, 0);
        if (index < Game.goalDay) assert.equal(result.outcome, null);
        return step(result, 'next');
      });
    });
  }

  for (const run of frontier) {
    assert.equal(run.phase, 'summary');
    assert.equal(run.turns.length, 6);
    assert.equal(run.outcome.won, Game.view(run).checks.every(check => check.complete));
    assert.ok(run.turns.find(turn => turn.outside));
    run.evidence.forEach((entry, index) => {
      assert.ok(entry.parent < index);
      assert.ok(Object.hasOwn(Game.areas, entry.area));
    });
    const chain = Game.connection(run);
    assert.ok(new Set(chain.map(entry => entry.area)).size >= 3);
    chain.slice(1).forEach((entry, index) => assert.equal(run.evidence[entry.parent], chain[index]));
  }
  for (const first of choices(start(person.id))) assert.ok(frontier.some(r => r.turns[0].id === first && r.outcome.won));
  assert.ok(frontier.some(run => !run.outcome.won));
  paths += frontier.length;
  screens += seen.size;
}
assert.equal(art.size, 30);
console.log(`PASS: five weeks, ${screens} distinct decision screens, ${paths} complete runs, and replay at every step.`);
