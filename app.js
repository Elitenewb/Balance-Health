const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const soundButton = document.querySelector('[data-action="audio"]');
const readButton = document.querySelector('#read');
const saveKey = 'balance-v7';
const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

let storageAvailable = true;
const saved = load(saveKey) ?? load('balance-v6');
const restored = WeekGame.restore(saved?.current);
let sound = (saved?.sound ?? load('balance-v5')?.sound ?? load('balance-v4')?.sound) === true;
let clip;
const prior = new Map();
for (const person of WeekGame.cast) {
  const previous = WeekGame.restore(saved?.prior?.[person.id]);
  if (previous?.phase === 'summary' && previous.person === person) prior.set(person.id, previous);
}
let clearedCount = WeekGame.restoreProgress(saved?.clearedCount, [restored, ...prior.values()]);
let run = restored && WeekGame.isUnlocked(restored.person.id, clearedCount) ? restored : null;
let screen = run ? 'week' : 'home';
readButton.hidden = !speech;

function load(key) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    storageAvailable = false;
  }
  try {
    return JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({
      current: run ? WeekGame.snapshot(run) : null, sound, clearedCount,
      prior: Object.fromEntries([...prior].map(([id, previous]) => [id, WeekGame.snapshot(previous)]))
    }));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

function playSound(name) {
  if (!sound) return;
  clip?.pause();
  clip = new Audio(`assets/sound/${name}.mp3`);
  clip.volume = .33;
  clip.play().catch(() => {});
}

function button(label, action, style = 'secondary') {
  return `<button type="button" class="${style}" data-action="${action}">${escapeText(label)}</button>`;
}

function art(name, className = '', eager = false, description = '') {
  return `<img class="${className}" src="assets/art/${name}.webp" alt="${escapeText(description)}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

function showDialog(title, body) {
  dialogContent.innerHTML = `<form method="dialog" class="dialog-close"><button class="secondary" aria-label="Close dialog">×</button></form>
    <h2 id="dialog-title">${escapeText(title)}</h2>${body}`;
  if (!dialog.open) dialog.showModal();
}

function readAloud() {
  if (!speech) return;
  if (speech.speaking || speech.pending) {
    speech.cancel();
    return;
  }
  const voice = speech.getVoices().find(candidate => candidate.localService && /^en\b/i.test(candidate.lang));
  if (!voice) {
    showDialog('Read aloud', '<p>A local English voice is unavailable on this device.</p>');
    return;
  }
  const target = dialog.open ? dialogContent : app.querySelector('.readable') || app;
  const utterance = new SpeechSynthesisUtterance(target.innerText);
  utterance.voice = voice;
  utterance.rate = .93;
  speech.speak(utterance);
}

function help() {
  showDialog('Help & support', `<div class="help-copy">
    <h3>How to play</h3>
    <p>To keep your Saturday table, finish one plan by Friday. Test the smaller project and meet your partner, or sign up on your own and get the full project working. You get one try at the showcase.</p>
    <h3>Talk to a trusted adult</h3>
    <p>A teacher, school counsellor, nurse, caregiver or another trusted adult can listen and help. You can ask privately and try another trusted adult if you still need help.</p>
    <p>Meals, water, rest, toilets and medical care are always available in the story.</p>
    ${run && !run.showcase && screen === 'week' ? `<details><summary>Ask in the story</summary><p>A trusted adult listens to ${escapeText(run.person.name)} and helps think through the next step. You can still make today’s choice.</p></details>` : ''}
  </div>`);
}

function home() {
  const continuation = run ? button(run.showcase ? 'See your last result' : 'Continue your week', 'resume', 'primary') : '';
  const next = WeekGame.cast[clearedCount];
  const start = next ? button(`Play ${next.name}’s week`, `start:${next.id}`, run ? 'secondary' : 'primary') :
    `<a class="${run ? 'secondary' : 'primary'}" href="#cast-title">Choose a character</a>`;
  return `<section class="home-hero readable">
    ${art('cover', 'home-image', true)}
    <div class="home-copy"><h1 tabindex="-1">Make it to<br><em>Saturday.</em></h1>
      <p>Get a working project and a plan to run it by Friday. Miss the deadline and someone else gets your table.</p>
      <div class="actions">${continuation}${start}</div>
    </div>
  </section>
  <section class="choose-cast" aria-labelledby="cast-title">
    <h2 id="cast-title">Choose a character</h2>
    <p class="cast-instructions">Start with Jay. Win each week to unlock the next character.</p>
    <ol class="cast-grid">${WeekGame.cast.map((person, index) => {
      const locked = !WeekGame.isUnlocked(person.id, clearedCount);
      const status = locked ? `Win with ${WeekGame.cast[index - 1].name} to unlock` : index < clearedCount ? 'Week won' : 'Ready to play';
      return `<li><button type="button" class="cast-card" data-action="start:${person.id}"${locked ? ' disabled' : ''}>
        ${art(person.id)}<span><strong>${person.name}</strong><small>${escapeText(person.project)}</small><small class="cast-status">${escapeText(status)}</small></span>
        <i aria-hidden="true">${locked ? '🔒' : '↗'}</i>
      </button></li>`;
    }).join('')}</ol>
  </section>`;
}

function dayRail() {
  return `<ol class="week-days" aria-label="Week progress">${WeekGame.days.map((day, index) => {
    const showcase = index === WeekGame.showcaseDay;
    return `<li ${index === run.day ? 'aria-current="step"' : ''} class="${index < run.day ? 'past-day' : ''}${showcase ? ' target-day' : ''}">
      <span class="visually-hidden">${day}${showcase ? ' showcase' : ''}</span><span aria-hidden="true">${day.slice(0, 3)}</span><i aria-hidden="true"></i>
    </li>`;
  }).join('')}</ol>`;
}

function planStep({ title, detail, done, total, visual, blocked = false }) {
  const state = done === total ? 'ready' : blocked ? 'blocked' : done > 0 ? 'started' : 'pending';
  return `<li class="plan-step ${state}">
    <div class="plan-step-art" aria-hidden="true">${visual}</div>
    <div class="plan-meter" aria-hidden="true">${Array.from({ length: total }, (_, index) =>
      `<span${index < done ? ' class="filled"' : ''}></span>`).join('')}</div>
    <strong>${escapeText(title)}</strong><span class="plan-step-detail">${escapeText(detail)}</span>
  </li>`;
}

function projectBoard({ admission }) {
  const { person, checked, extension, appointment, promise, soloReserved } = run;
  const partner = WeekGame.cast.find(character => character.name === person.partner);
  const meetingMissed = promise === 'missed';
  const signupClosed = run.day > person.soloSignupDay || (run.day === person.soloSignupDay && run.phase === 'result');
  const projectProgress = {
    absent: [0, `Add the ${person.extension.toLowerCase()}`], rough: [1, 'Needs a test'], fault: [2, 'Needs a fix'],
    setting: [2, 'Seal still drying'], ready: [3, 'Ready'], deferred: [0, 'Set aside']
  };
  const [built, workLeft] = projectProgress[extension];
  return `<aside id="project-board" class="project-board" aria-labelledby="project-title">
    <h2 id="project-title" tabindex="-1">${escapeText(person.goal)}</h2>
    <p class="board-deadline">${admission.paired || admission.solo ? 'You have a table.' : 'Finish either plan by Friday to keep your table.'}</p>
    <section class="board-route" aria-labelledby="paired-plan">
      <h3 id="paired-plan">With ${escapeText(person.partner)}</h3>
      <ul class="plan-steps">
        ${planStep({ title: person.starter, detail: checked ? 'Tested' : 'Needs a test',
          done: checked ? 2 : 1, total: 2, visual: art(person.artifact, 'plan-art-starter') })}
        ${planStep({ title: 'Partner', detail: admission.partnerReady ? 'Coming Saturday' : meetingMissed ? 'Missed' : `Meet ${WeekGame.days[appointment]}`,
          done: Number(admission.partnerReady), total: 1, visual: art(partner.id, 'plan-art-person'), blocked: meetingMissed })}
      </ul>
    </section>
    <section class="board-route" aria-labelledby="solo-plan">
      <h3 id="solo-plan">On your own</h3>
      <ul class="plan-steps">
        ${planStep({ title: person.fullProject, detail: workLeft, done: built, total: 3,
          visual: art(person.artifact, 'plan-art-full'), blocked: extension === 'setting' || extension === 'deferred' })}
        ${planStep({ title: 'Solo table', detail: soloReserved ? 'Booked' : signupClosed ? 'Sign-up closed' : `Sign up ${WeekGame.days[person.soloSignupDay]}`,
          done: Number(soloReserved), total: 1, visual: '<span class="plan-calendar"></span>', blocked: signupClosed })}
      </ul>
    </section>
  </aside>`;
}

function outcomeCard(heading, label, detail, tone) {
  return `<div class="outcome ${tone}"><h3>${heading}</h3><strong>${escapeText(label)}</strong><p>${escapeText(detail)}</p></div>`;
}

function outcomes(view) {
  return `<div class="outcomes">
    ${outcomeCard('Saturday showcase', view.showcase.label, view.showcase.text, view.showcase.kind)}
    ${outcomeCard('Promise', view.promise.label, view.promise.detail, run.promise === 'missed' ? 'missed-promise' : 'kept-promise')}
  </div>`;
}

function resultView(result) {
  return `<section class="week-result" aria-labelledby="result-title">
    <h2 id="result-title" tabindex="-1">${escapeText(result.label)}</h2>
    <p class="result-story">${escapeText(result.text)}</p>
    ${result.consequence ? `<p class="consequence">${escapeText(result.consequence)}</p>` : ''}
  </section>
  <div class="next-row">${button(`Start ${WeekGame.days[run.day + 1]} →`, 'move:next', 'primary')}</div>`;
}

function choicesView(view) {
  return `<div class="week-options" aria-label="Today’s choices">${view.choices.map(option => `<button type="button" class="week-choice" data-action="move:${option.id}">
    <span class="choice-content"><strong>${escapeText(option.label)}</strong>${option.stake ? `<small>${escapeText(option.stake)}</small>` : ''}</span>
    <i aria-hidden="true">→</i>
  </button>`).join('')}</div>`;
}

function weekView() {
  const view = WeekGame.view(run);
  return `${dayRail()}
  <div class="week-layout">
    <section class="week-scene readable" aria-labelledby="scene-title">
      <header class="scene-intro">
        ${art(view.scene.art, 'scene-picture', true, view.scene.artDescription)}
        <div class="scene-heading"><p class="scene-day">${WeekGame.days[run.day]} <span>·</span> ${escapeText(run.person.name)}</p>
          <h1 id="scene-title" tabindex="-1">${escapeText(view.scene.title)}</h1></div>
        <div class="scene-words"><p>${escapeText(view.setup)}</p>
          ${view.context ? `<p class="scene-context">${escapeText(view.context)}</p>` : ''}</div>
      </header>
      <div class="scene-actions">
        ${view.result ? resultView(view.result) : choicesView(view)}
        <button type="button" class="jump-to-project" data-action="project">See goal and progress <span aria-hidden="true">↓</span></button>
      </div>
    </section>
    ${projectBoard(view)}
  </div>`;
}

const endingScenes = {
  'full-demo': 'Full demo',
  'starter-demo': 'Smaller demo',
  stalled: 'Saturday showcase',
  'lost-slot': 'Friday deadline'
};

function nextCharacterAction(won) {
  const next = WeekGame.cast[clearedCount];
  return won && next && WeekGame.cast[clearedCount - 1]?.id === run.person.id ?
    button(`Play ${next.name}’s week →`, `start:${next.id}`, 'primary') : '';
}

function endingView() {
  const { showcase, promise } = WeekGame.view(run);
  const { kind, won } = showcase;
  const lostTable = kind === 'lost-slot';
  const nextCharacter = nextCharacterAction(won);
  const replay = button(won ? 'Play this week again' : 'Try this week again', `start:${run.person.id}`, won ? 'secondary' : 'primary');
  const readRecap = button('See what led here', 'move:next', won && !nextCharacter ? 'primary' : 'secondary');
  return `<section class="ending-screen readable ${kind}" aria-labelledby="ending-title">
    <div class="ending-copy">
      <p class="ending-status"><strong>${won ? 'Week won' : 'Week lost'}</strong><span aria-hidden="true">·</span>
        ${endingScenes[kind]}</p>
      <h1 id="ending-title" tabindex="-1">${lostTable ? 'You lost your table.' : escapeText(run.person.ending.headlines[kind])}</h1>
      <p class="ending-story">${escapeText(showcase.text)}</p>
    </div>
    <div class="ending-visual" aria-hidden="true">
      ${art(lostTable ? 'empty-table' : run.person.artifact, '', true)}
    </div>
    <div class="ending-promise"><h2>${escapeText(promise.label)}</h2><p>${escapeText(promise.detail)}</p></div>
    <div class="ending-actions">${won ? nextCharacter + readRecap + replay : replay + readRecap}</div>
  </section>`;
}

function recapPoints() {
  const weekdays = run.turns.slice(0, WeekGame.showcaseDay);
  const check = weekdays.find(turn => turn.changes.includes('checked'));
  const fix = weekdays.find(turn => turn.changes.includes('fixed'));
  const fault = weekdays.find(turn => turn.changes.includes('setting')) ?? weekdays.find(turn => turn.changes.includes('fault'));
  const built = weekdays.find(turn => turn.changes.includes('built'));
  const keptOrMissed = weekdays.find(turn => turn.changes.includes('missed') || turn.changes.includes('kept'));
  const moved = weekdays.find(turn => turn.changes.includes('moved'));
  const apology = weekdays.find(turn => turn.changes.includes('apology'));
  const reserved = weekdays.find(turn => turn.changes.includes('reserved'));
  const project = run.turns.at(-1).id === 'starter' ? check : fix ?? fault ?? check ?? built;
  return [...new Set([project, moved ?? reserved, keptOrMissed, apology].filter(Boolean))].sort((left, right) => left.day - right.day);
}

function turnList(turns) {
  return `<ol class="journal-list">${turns.map(turn => `<li>
    <p class="scene-day">${WeekGame.days[turn.day]}</p><strong>${escapeText(turn.label)}</strong>
    <p>${escapeText(turn.text)}</p>${turn.consequence ? `<p class="consequence">${escapeText(turn.consequence)}</p>` : ''}
  </li>`).join('')}</ol>`;
}

function recap() {
  const view = WeekGame.view(run);
  const { person } = run;
  const earlier = prior.get(person.id);
  const previous = earlier && WeekGame.view(earlier);
  const highlights = recapPoints();
  const nextCharacter = nextCharacterAction(view.showcase.won);
  return `<section class="recap-card readable${view.showcase.won ? '' : ' week-lost'}">
    <div class="recap-main"><div class="recap-copy"><p class="scene-day">Sunday <span>·</span> ${escapeText(person.name)}</p>
      <h1 tabindex="-1">${view.showcase.won ? 'Week won' : 'Week lost'}</h1>
      </div>${art(person.artifact, 'recap-art', true)}</div>
    ${outcomes(view)}
    ${previous ? `<p class="previous-result">Last try · ${escapeText(previous.showcase.label)} · ${escapeText(previous.promise.label)}</p>` : ''}
    ${highlights.length ? `<div class="recap-turns"><h2>What shaped Saturday</h2>${turnList(highlights)}</div>` : ''}
    <div class="actions">${nextCharacter}${button('Replay this week', `start:${person.id}`, nextCharacter ? 'secondary' : 'primary')}${button('Choose a character', 'cast')}</div>
  </section>
  <section class="review-panel" aria-label="Review the week">
    <details class="week-detail"><summary>Read the decision journal</summary>${turnList(run.turns)}</details>
    <details class="week-detail"><summary>Reflect on the week</summary><ol class="reflection-list">
      <li>Which two plans were hardest to keep at the same time?</li>
      <li>What did a test reveal that you couldn’t tell by looking at the project?</li>
      <li>What could ${escapeText(person.name)} change next time, and what would that give up?</li>
    </ol></details>
  </section>`;
}

function render(focus = '') {
  app.innerHTML = screen === 'home' ? home() : run.phase === 'summary' ? recap() : run.showcase ? endingView() : weekView();
  if (!storageAvailable) app.insertAdjacentHTML('afterbegin', '<p class="storage-message">Saving is unavailable. Keep this tab open to continue your week.</p>');
  soundButton.textContent = sound ? 'Sound on' : 'Sound off';
  soundButton.setAttribute('aria-pressed', String(sound));
  if (focus === 'result') {
    const heading = document.querySelector('#result-title');
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'nearest' });
  } else if (focus) {
    window.scrollTo(0, 0);
    app.querySelector('h1').focus({ preventScroll: true });
  }
}

function startWeek(id) {
  if (!WeekGame.isUnlocked(id, clearedCount)) return;
  const next = WeekGame.start(id);
  if (!next || (run && !run.showcase && !window.confirm('Start another week and replace this unfinished run?'))) return;
  if (run?.showcase) prior.set(run.person.id, run.phase === 'summary' ? run : WeekGame.step(run, 'next'));
  speech?.cancel();
  run = next;
  screen = 'week';
  save();
  render('page');
  playSound('turn');
}

function move(choice) {
  const next = WeekGame.step(run, choice);
  if (!next) return;
  speech?.cancel();
  run = next;
  clearedCount = WeekGame.unlockAfter(clearedCount, run);
  save();
  render(choice === 'next' || run.showcase ? 'page' : 'result');
  if (choice === 'next') {
    if (run.phase !== 'summary') playSound('turn');
  } else if (run.showcase) {
    playSound({ 'full-demo': 'finish', 'starter-demo': run.person.artifact }[run.showcase.kind] ?? 'spend');
  } else playSound('flip');
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  if (control.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
  event.preventDefault();
  const [action, value] = control.dataset.action.split(':');
  switch (action) {
    case 'home':
    case 'cast':
      speech?.cancel();
      screen = 'home';
      render('page');
      if (action === 'cast') {
        const target = document.querySelector('#cast-title');
        target.tabIndex = -1;
        target.focus();
      }
      break;
    case 'resume':
      screen = 'week';
      render('page');
      break;
    case 'start': startWeek(value); break;
    case 'move': move(value); break;
    case 'project': document.querySelector('#project-title').focus(); break;
    case 'help': help(); break;
    case 'read': readAloud(); break;
    case 'audio':
      sound = !sound;
      if (!sound) clip?.pause();
      save();
      soundButton.textContent = sound ? 'Sound on' : 'Sound off';
      soundButton.setAttribute('aria-pressed', String(sound));
      break;
  }
});

render();
