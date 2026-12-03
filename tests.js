const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['content.js', 'engine.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8')).join('\n');
const Game = vm.runInNewContext(source + '\nWeekGame');
const start = (id = 'jay') => Game.start(id);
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

const play = (moves, id) => moves.reduce(day, start(id));
const jay = start();
assert.deepEqual(Array.from(Game.cast, person => person.id), ['jay', 'ari', 'sam', 'mika', 'noor']);
assert.equal(Game.isUnlocked('jay', 0), true);
assert.equal(Game.isUnlocked('ari', 0), false);
assert.equal(Game.start('unknown'), null);
assert.equal(Game.step(jay, 'next'), null);
assert.equal(Game.restore({ version: 5, character: 'jay', moves: [] }), null);
assert.equal(Game.restore({ version: 6, character: 'jay', moves: ['next'] }), null);
assert.equal(Game.restore({ version: 6, character: 'jay', moves: [['late']] }), null);
assert.equal(Game.restore({ version: 6, character: 'jay', moves: ['late', 'next', 'check'] }), null);
assert.equal(Game.restore({ version: 6, character: 'jay', moves: Array(13).fill('next') }), null);

const tired = day(jay, 'late');
const rested = day(jay, 'stop');
assert.match(Game.view(tired).setup, /missed the early controller session/);
assert.ok(!choices(tired).includes('check'));
assert.ok(choices(rested).includes('check'));
assert.ok(choices(tired).includes('polish'));
assert.ok(choices(rested).includes('build'));

const original = play(['late', 'polish', 'test']);
const agreed = play(['late', 'move', 'test']);
assert.equal(original.extension, 'fault');
assert.ok(choices(original).includes('meet'));
assert.ok(!choices(agreed).includes('meet'));
assert.match(Game.view(original).context, /first turn today/);
assert.match(Game.view(agreed).context, /expecting you on Friday/);
assert.match(Game.options(original).find(choice => choice.id === 'fix').stake, /overlaps/);
assert.equal(Game.options(agreed).find(choice => choice.id === 'fix').stake, undefined);
const missed = day(original, 'fix');
const lastChance = step(missed, 'apology');
assert.equal(lastChance.extension, 'ready');
assert.equal(lastChance.showcase.kind, 'lost-slot');
assert.match(lastChance.showcase.text, /gave your Saturday table to someone on the waiting list/);
assert.equal(Game.step(lastChance, 'full'), null);
const contacted = step(lastChance, 'next');
assert.equal(contacted.phase, 'summary');
assert.equal(contacted.day, Game.showcaseDay - 1);
assert.equal(contacted.promise, 'missed');
assert.equal(Game.unlockAfter(0, contacted), 0);
assert.match(Game.view(contacted).promise.detail, /spoke afterward/);
assert.ok(choices(day(agreed, 'fix')).includes('meet'));

for (const [moves, project, promise] of [
  [['late', 'move', 'test', 'fix', 'meet', 'full'], 'full-demo', 'rescheduled'],
  [['late', 'polish', 'test', 'meet', 'fix', 'full'], 'full-demo', 'kept'],
  [['late', 'polish', 'test', 'reserve', 'fix', 'full'], 'full-demo', 'missed'],
  [['stop', 'check', 'build', 'meet', 'test', 'starter'], 'starter-demo', 'kept'],
  [['late', 'polish', 'move', 'brief', 'meet', 'full'], 'stalled', 'rescheduled']
]) {
  const run = play(moves);
  assert.equal(run.showcase.kind, project);
  assert.equal(run.promise, promise);
}
const solo = play(['late', 'polish', 'test', 'reserve', 'fix']);
assert.deepEqual(choices(solo), ['full']);
assert.equal(Game.view(solo).admission.solo, true);
assert.equal(Game.view(solo).admission.paired, false);
const reserveButUnready = play(['late', 'polish', 'move', 'reserve', 'test']);
assert.equal(reserveButUnready.showcase.kind, 'lost-slot');
assert.match(reserveButUnready.showcase.text, /solo slot required a working full demo/);
assert.equal(Game.step(reserveButUnready, 'starter'), null);

const ariFriday = play(['late', 'move', 'polish', 'meet'], 'ari');
assert.ok(!choices(ariFriday).includes('test'), 'The hall speaker stays packed on Friday');
assert.ok(choices(ariFriday).includes('trim'));
assert.ok(!choices(day(ariFriday, 'trim')).includes('full'));
const samGood = play(['late', 'move', 'test', 'fix', 'meet', 'full'], 'sam');
assert.equal(samGood.showcase.kind, 'full-demo');
const samLate = play(['late', 'polish', 'test', 'meet', 'fix', 'full'], 'sam');
assert.equal(samLate.showcase.kind, 'stalled');
assert.match(samLate.showcase.text, /before it has set/);
assert.equal(day(play(['late', 'polish', 'move'], 'sam'), 'test').checked, true);
assert.equal(day(play(['late', 'polish', 'test'], 'sam'), 'meet').promise, 'kept');

const mikaSpoiled = play(['late', 'explain', 'move', 'meet'], 'mika');
assert.equal(mikaSpoiled.promise, 'rescheduled');
assert.equal(mikaSpoiled.checked, false);
assert.match(mikaSpoiled.turns.at(-1).text, /remembers the answer/);
assert.equal(day(mikaSpoiled, 'polish').showcase.kind, 'lost-slot');
assert.equal(play(['late', 'polish', 'move', 'meet'], 'mika').checked, true);
const noorUnchecked = play(['late', 'polish'], 'noor');
assert.ok(choices(noorUnchecked).includes('check'));
assert.ok(!choices(noorUnchecked).includes('test'));
assert.equal(play(['stop', 'build', 'test', 'meet', 'fix', 'full'], 'noor').showcase.kind, 'full-demo');

let cleared = 0;
const wins = [
  play(['stop', 'check', 'build', 'meet', 'test', 'starter']),
  play(['late', 'polish', 'test', 'fix', 'meet', 'full'], 'ari'),
  samGood,
  play(['late', 'explain', 'test', 'fix', 'meet', 'full'], 'mika'),
  play(['stop', 'build', 'test', 'meet', 'fix', 'full'], 'noor')
];
assert.equal(Game.restoreProgress(undefined, [wins[1], wins[3]]), 0);
assert.equal(Game.restoreProgress(undefined, [wins[0], wins[2]]), 1);
assert.equal(Game.restoreProgress(undefined, wins), 5);
assert.equal(Game.restoreProgress(3, [contacted]), 3);
assert.equal(Game.unlockAfter(0, wins[1]), 0);
for (const won of wins) {
  assert.equal(Game.isUnlocked(won.person.id, cleared), true);
  assert.equal(Game.unlockAfter(cleared, won), cleared + 1);
  cleared++;
  assert.equal(Game.unlockAfter(cleared, won), cleared);
}
const artNames = Game.cast.flatMap(person => Array.from(person.scenes, scene => scene.art));
assert.equal(new Set(artNames).size, Game.cast.length * Game.days.length);

let paths = 0;
let finished = 0;
for (const person of Game.cast) {
  assert.equal(person.scenes.length, Game.days.length);
  for (const scene of person.scenes) assert.ok(scene.artDescription.trim());
  assert.notEqual(person.promise.day, person.promise.alternate);
  assert.ok(person.promise.alternate < Game.showcaseDay);
  assert.ok(person.promise.day < Game.showcaseDay);
  assert.ok(Game.cast.some(friend => friend.name === person.partner && friend !== person));
  for (const asset of [person.id, person.artifact, ...person.scenes.map(scene => scene.art)]) {
    assert.ok(fs.existsSync(path.join(__dirname, 'assets/art', `${asset}.webp`)));
  }

  let frontier = [start(person.id)];
  for (let index = 0; index < Game.showcaseDay; index++) {
    frontier = frontier.flatMap(state => {
      const options = Game.options(state);
      assert.ok(options.length >= 2 && options.length <= 3);
      assert.equal(new Set(choices(state)).size, options.length);
      return Array.from(options, option => {
        assert.ok(option.label);
        const result = step(state, option.id);
        assert.equal(result.turns.length, index + 1);
        assert.ok(result.turns.at(-1).text);
        assert.equal(Game.options(result).length, 0);
        if (state.promise === 'missed') assert.equal(result.promise, 'missed');
        if (option.id === 'move') {
          assert.equal(result.appointment, person.promise.alternate);
          assert.equal(result.promise, 'pending');
        }
        return step(result, 'next');
      });
    });
  }

  const results = new Set();
  for (const saturday of frontier) {
    paths++;
    assert.notEqual(saturday.promise, 'pending');
    if (saturday.phase === 'summary') {
      assert.equal(saturday.day, Game.showcaseDay - 1);
      assert.equal(saturday.showcase.kind, 'lost-slot');
      assert.deepEqual(choices(saturday), []);
      assert.equal(Game.view(saturday).showcase.won, false);
      assert.equal(Game.step(saturday, 'full'), null);
      results.add('lost-slot');
      finished++;
      continue;
    }
    const { paired, solo: signedUpAlone } = Game.view(saturday).admission;
    assert.ok(paired || signedUpAlone);
    assert.ok(!choices(saturday).includes('draft'));
    assert.equal(choices(saturday).includes('starter'), paired);
    for (const choice of choices(saturday)) {
      const result = step(saturday, choice);
      const recap = step(result, 'next');
      assert.equal(recap.phase, 'summary');
      assert.equal(recap.promise, saturday.promise);
      assert.equal(recap.turns.length, Game.days.length);
      assert.equal(Game.step(recap, 'next'), null);
      assert.ok(Game.view(recap).showcase.label);
      results.add(`${recap.showcase.kind}/${recap.promise}/${recap.showcase.route}`);
      if (choice === 'full' && saturday.extension !== 'ready') {
        assert.equal(recap.showcase.kind, 'stalled');
        assert.match(recap.showcase.text, /gives the rest of your slot to the next project/);
        assert.equal(Game.step(result, 'starter'), null);
      }
      finished++;
    }
  }
  assert.ok(results.has('lost-slot'), person.id);
  assert.ok(results.has('full-demo/kept/paired') || results.has('full-demo/rescheduled/paired'), person.id);
  assert.ok(results.has('starter-demo/kept/paired'), person.id);
  assert.ok(results.has('full-demo/missed/solo'), person.id);
  assert.ok(results.has('stalled/kept/paired'), person.id);

  const scopePriority = ['late', 'build', 'polish', 'fix', 'test', 'check', 'brief', 'full', 'starter'];
  let greedy = start(person.id);
  while (greedy.phase !== 'summary') {
    const available = choices(greedy);
    greedy = day(greedy, scopePriority.find(move => available.includes(move)) ?? available[0]);
  }
  assert.equal(Game.view(greedy).showcase.won, false, person.id);

  let first = start(person.id);
  while (first.phase !== 'summary') first = day(first, choices(first)[0]);
  assert.equal(Game.view(first).showcase.won, false, person.id);
}

console.log(`PASS: five characters, ${paths} weekday paths, ${finished} complete runs, and replay after every move.`);
