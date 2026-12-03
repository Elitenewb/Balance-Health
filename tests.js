const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['content.js', 'engine.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
const WeekGame = vm.runInNewContext(source + '\nWeekGame');

const start = (id = 'jay') => WeekGame.start(id);
const choices = state => Array.from(WeekGame.view(state).choices, choice => choice.id);
const effects = option => Array.from(option.effects, effect => effect.text);
const clone = value => JSON.parse(JSON.stringify(value));

function step(state, action) {
  const next = WeekGame.step(state, action);
  assert.ok(next, `${state.person.id}, day ${state.day + 1}: ${action}`);
  assert.deepEqual(WeekGame.restore(clone(WeekGame.snapshot(next))), next);
  return next;
}

function day(state, choice) {
  const result = step(state, choice);
  assert.equal(result.phase, 'result');
  assert.equal(WeekGame.step(result, choice), null);
  return step(result, 'next');
}

function play(state, moves) {
  return moves.reduce(day, state);
}

const jay = start();
assert.deepEqual(choices(jay), ['long', 'short']);
assert.equal(WeekGame.step(jay, 'next'), null);
assert.equal(WeekGame.start('unavailable'), null);
assert.equal(WeekGame.restore({ version: 3, character: 'jay', moves: [] }), null);
assert.equal(WeekGame.restore({ version: 4, character: 'jay', moves: ['next'] }), null);
assert.equal(WeekGame.restore({ version: 4, character: 'jay', moves: Array(15).fill('next') }), null);
assert.equal(WeekGame.restore({ version: 4, character: 'jay', moves: [['long']] }), null);
assert.deepEqual(effects(WeekGame.options(jay)[0]), ['Mika offers to test', 'Build 1 fewer piece Tuesday']);

const tired = day(jay, 'long');
const fresh = day(jay, 'short');
assert.equal(tired.pieces, 0);
assert.equal(tired.partner, WeekGame.partner.offered);
assert.equal(fresh.pieces, 1);
assert.equal(fresh.partner, WeekGame.partner.none);
assert.equal(WeekGame.view(tired).carryover.detail, 'Build 1 piece today instead of 2.');
assert.equal(WeekGame.options(tired)[0].added, 1);
assert.equal(WeekGame.options(fresh)[0].added, 2);
assert.equal(WeekGame.options(tired)[1].added, 0);
assert.equal(WeekGame.options(fresh)[1].added, 1);
assert.equal(WeekGame.view(fresh).carryover, null);
const tiredWednesday = day(tired, 'push');
const freshWednesday = day(tired, 'pace');
assert.equal(WeekGame.options(tiredWednesday)[0].added, 1);
assert.equal(WeekGame.options(freshWednesday)[0].added, 2);
assert.equal(day(tiredWednesday, 'build').tired, false);
assert.equal(WeekGame.view(freshWednesday).carryover.label, 'Early night yesterday');

const bookedThursday = day(freshWednesday, 'friend');
assert.equal(bookedThursday.partner, WeekGame.partner.booked);
const cancel = WeekGame.options(bookedThursday).find(option => option.id === 'build');
assert.ok(effects(cancel).includes('Saturday booking released'));
assert.equal(day(bookedThursday, 'build').partner, WeekGame.partner.offered);
assert.equal(day(bookedThursday, 'friend').partner, WeekGame.partner.booked);

const routes = [
  ['short', 'push', 'build', 'build', 'build', 'full', 6],
  ['short', 'pace', 'build', 'friend', 'friend', 'pair', 5],
  ['short', 'pace', 'friend', 'friend', 'friend', 'draft', 3],
  ['long', 'pace', 'build', 'build', 'build', 'full', 6],
  ['long', 'pace', 'build', 'friend', 'build', 'pair', 5],
  ['long', 'push', 'friend', 'friend', 'friend', 'draft', 2]
];

let weekdayPaths = 0;
let finishedRuns = 0;
for (const person of WeekGame.cast) {
  assert.equal(person.scenes.length, WeekGame.days.length);
  assert.equal(new Set(person.pieces).size, WeekGame.fullSize);
  assert.ok(WeekGame.cast.some(friend => friend.name === person.partner && friend !== person));
  assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${person.artifact}.webp`)));
  assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${person.id}.webp`)));
  for (const [monday, tuesday, wednesday, thursday, friday, expected, count] of routes) {
    const saturday = play(start(person.id), [monday, tuesday, wednesday, thursday, friday]);
    assert.equal(saturday.pieces, count);
    assert.ok(choices(saturday).includes(expected));
    if (expected === 'pair') assert.ok(!choices(saturday).includes('full'));
    if (expected === 'draft') assert.deepEqual(choices(saturday), ['draft', 'skip']);
  }

  let frontier = [start(person.id)];
  for (let index = 0; index < WeekGame.showcaseDay; index++) {
    frontier = frontier.flatMap(state => {
      const options = WeekGame.options(state);
      assert.equal(options.length, 2);
      return Array.from(options, option => {
        assert.ok(option.label && option.detail);
        const result = step(state, option.id);
        const { result: entry, choices: remaining } = WeekGame.view(result);
        assert.equal(remaining.length, 0);
        assert.equal(entry.to - entry.from, option.added);
        assert.equal(result.partner, option.commitment);
        assert.ok(result.pieces >= state.pieces && result.pieces <= WeekGame.fullSize);
        assert.deepEqual(entry.effects, option.effects);
        return step(result, 'next');
      });
    });
  }

  for (const saturday of frontier) {
    weekdayPaths++;
    const available = choices(saturday);
    assert.ok(available.length >= 2 && available.length <= 3);
    assert.equal(available.includes('full'), saturday.pieces === 6);
    assert.equal(available.includes('pair'), saturday.pieces >= 4 && saturday.partner === WeekGame.partner.booked);
    assert.ok(!saturday.tired);
    if (saturday.pieces === 0) assert.deepEqual(available, ['idea', 'skip']);
    for (const selected of available) {
      const sunday = day(saturday, selected);
      assert.equal(sunday.ending, selected);
      assert.deepEqual(choices(sunday), ['break', 'plan']);
      for (const after of choices(sunday)) {
        const ended = day(sunday, after);
        assert.equal(ended.phase, 'summary');
        assert.equal(ended.ending, selected);
        assert.equal(ended.pieces, saturday.pieces);
        assert.equal(WeekGame.view(ended).ending, WeekGame.endings[selected]);
        assert.equal(WeekGame.step(ended, 'next'), null);
        assert.equal(ended.turns.length, 7);
        finishedRuns++;
      }
    }
  }
}

const rehearsed = play(jay, ['short', 'push', 'build', 'build', 'build']);
assert.match(WeekGame.view(step(rehearsed, 'full')).result.detail, /without needing the controls explained/);
const partnerRehearsal = play(jay, ['short', 'pace', 'friend', 'friend', 'friend']);
assert.equal(partnerRehearsal.pieces, 3);
assert.ok(!choices(partnerRehearsal).includes('pair'));
const partnerReady = play(jay, ['short', 'push', 'friend', 'friend', 'friend']);
assert.equal(partnerReady.pieces, 4);
assert.match(WeekGame.view(step(partnerReady, 'pair')).result.detail, /before either saw the clue/);

console.log(`PASS: five characters, ${weekdayPaths} weekday paths and ${finishedRuns} complete runs with replay checks after each move.`);
