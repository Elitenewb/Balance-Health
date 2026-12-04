const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const soundButton = document.querySelector('[data-action="audio"]');
const readButton = document.querySelector('#read');
const saveKey = 'balance-v8';
const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

let storageAvailable = true;
const saved = load(saveKey);
const restored = WeekGame.restore(saved?.current);
let sound = (saved?.sound ?? load('balance-v7')?.sound ?? load('balance-v6')?.sound ?? load('balance-v5')?.sound ?? load('balance-v4')?.sound) === true;
let clip;
const prior = new Map();
for (const person of WeekGame.cast) {
  const previous = WeekGame.restore(saved?.prior?.[person.id]);
  if (previous?.phase === 'summary' && previous.person === person) prior.set(person.id, previous);
}
let clearedCount = WeekGame.restoreProgress(saved?.clearedCount);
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
    <p>Choose one action each day. The goal panel shows what is ready for Saturday. Earlier choices can change what you can do later.</p>
    <details><summary>Four parts of wellbeing</summary><ul>
      <li>Physical means how your body feels.</li><li>Cognitive means thinking and learning.</li>
      <li>Emotional means feelings and how you deal with them.</li><li>Social means how you get along with people.</li>
    </ul></details>
    <h3>Talk to a trusted adult</h3>
    <p>A teacher, school counsellor, nurse, caregiver or another trusted adult can listen and help. You can ask privately and try another trusted adult if you still need help.</p>
    <p>Meals, water, rest, toilets and medical care are always available in the story.</p>
    ${run && !run.outcome && screen === 'week' ? `<details><summary>Ask in the story</summary><p>A trusted adult listens to ${escapeText(run.person.name)}. They ask what changed today and which choices are still possible.</p></details>` : ''}
  </div>`);
}

function home() {
  const continuation = run ? button(run.outcome ? 'See your last result' : 'Continue your week', 'resume', 'primary') : '';
  const next = WeekGame.cast[clearedCount];
  const start = next ? button(`Play ${next.name}’s week`, `start:${next.id}`, run ? 'secondary' : 'primary') :
    `<a class="${run ? 'secondary' : 'primary'}" href="#cast-title">Choose a character</a>`;
  return `<section class="home-hero readable">
    ${art('cover', 'home-image', true)}
    <div class="home-copy"><h1 tabindex="-1">Make it to<br><em>Saturday.</em></h1>
      <p>Make one choice each day. See how sleep, feelings, thinking, and friends change what you can do next.</p>
      <div class="actions">${continuation}${start}</div>
    </div>
  </section>
  <section class="choose-cast" aria-labelledby="cast-title">
    <h2 id="cast-title">Choose a character</h2>
    <p class="cast-instructions">Start with Jay. Reach each goal to unlock the next character.</p>
    <ol class="cast-grid">${WeekGame.cast.map((person, index) => {
      const locked = !WeekGame.isUnlocked(person.id, clearedCount);
      const status = locked ? `Reach ${WeekGame.cast[index - 1].name}’s goal to unlock` : index < clearedCount ? 'Goal reached' : 'Ready to play';
      return `<li><button type="button" class="cast-card" data-action="start:${person.id}"${locked ? ' disabled' : ''}>
        ${art(person.id)}<span><strong>${person.name}</strong><small>${escapeText(person.interest)}</small><small class="cast-status">${escapeText(status)}</small></span>
        <i aria-hidden="true">${locked ? '🔒' : '↗'}</i>
      </button></li>`;
    }).join('')}</ol>
  </section>`;
}

function dayRail() {
  return `<ol class="week-days" aria-label="Week progress">${WeekGame.days.map((day, index) => {
    const target = index === WeekGame.goalDay;
    return `<li ${index === run.day ? 'aria-current="step"' : ''} class="${index < run.day ? 'past-day' : ''}${target ? ' target-day' : ''}">
      <span class="visually-hidden">${day}${target ? ' goal day' : ''}</span><span aria-hidden="true">${day.slice(0, 3)}</span><i aria-hidden="true"></i>
    </li>`;
  }).join('')}</ol>`;
}

function goalBoard(view) {
  return `<aside id="project-board" class="project-board" aria-labelledby="project-title">
    <h2 id="project-title" tabindex="-1">${escapeText(run.person.goal)}</h2>
    ${run.day < WeekGame.goalDay && !view.ready ? '<p class="board-deadline">Get both things ready by Friday.</p>' : ''}
    <ul class="goal-steps">
      ${view.checks.map(check => `<li class="goal-step${check.complete ? ' ready' : ''}">
        <span class="goal-mark" aria-hidden="true">${check.complete ? '✓' : ''}</span>
        <span><span class="visually-hidden">${check.complete ? 'Ready. ' : 'Still to do. '}</span>${escapeText(check.complete ? check.done : check.task)}</span>
      </li>`).join('')}
    </ul>
  </aside>`;
}

function resultView(result) {
  return `<section class="week-result" aria-labelledby="result-title">
    <h2 id="result-title" tabindex="-1">${escapeText(result.label)}</h2>
    <p class="result-story">${escapeText(result.text)}</p>
  </section>
  <div class="next-row">${button(`Start ${WeekGame.days[run.day + 1]} →`, 'move:next', 'primary')}</div>`;
}

function choicesView(view) {
  return `<div class="week-options" aria-label="Today’s choices">${view.choices.map(option => `<button type="button" class="week-choice" data-action="move:${option.id}">
    <span class="choice-content"><strong>${escapeText(option.label)}</strong></span>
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
        <div class="scene-words"><p>${escapeText(view.setup)}</p></div>
      </header>
      <div class="scene-actions">
        ${view.result ? resultView(view.result) : choicesView(view)}
        <button type="button" class="jump-to-project" data-action="project">See goal and progress <span aria-hidden="true">↓</span></button>
      </div>
    </section>
    ${goalBoard(view)}
  </div>`;
}

function nextCharacterAction(won) {
  const next = WeekGame.cast[clearedCount];
  return won && next && WeekGame.cast[clearedCount - 1]?.id === run.person.id ?
    button(`Play ${next.name}’s week →`, `start:${next.id}`, 'primary') : '';
}

function endingView() {
  const { outcome } = run;
  const { won } = outcome;
  const nextCharacter = nextCharacterAction(won);
  const replay = button('Try the week again', `start:${run.person.id}`);
  const readRecap = button('See what led here', 'move:next', 'primary');
  return `<section class="ending-screen readable ${won ? 'goal-met' : 'goal-missed'}" aria-labelledby="ending-title">
    <div class="ending-copy">
      <p class="ending-status"><strong>${escapeText(outcome.label)}</strong><span aria-hidden="true">·</span> Saturday</p>
      <h1 id="ending-title" tabindex="-1">${escapeText(outcome.title)}</h1>
      ${outcome.reason ? `<p class="ending-story">${escapeText(outcome.reason)}</p>` : ''}
      <p class="ending-story">${escapeText(run.turns.at(-1).text)}</p>
    </div>
    <div class="ending-visual" aria-hidden="true">
      ${art(won ? run.person.artifact : 'empty-table', '', true)}
    </div>
    <div class="ending-actions">${readRecap + nextCharacter + replay}</div>
  </section>`;
}

function turnList(turns) {
  return `<ol class="journal-list">${turns.map(turn => `<li>
    <p class="scene-day">${WeekGame.days[turn.day]}</p><strong>${escapeText(turn.label)}</strong>
    ${turn.outside ? `<p>${escapeText(turn.outside)}</p>` : ''}<p>${escapeText(turn.text)}</p>
  </li>`).join('')}</ol>`;
}

function recap() {
  const { person, outcome } = run;
  const earlier = prior.get(person.id);
  const outside = run.turns.find(turn => turn.outside)?.outside;
  const chain = WeekGame.connection(run).slice(0, 5);
  const nextCharacter = nextCharacterAction(outcome.won);
  return `<section class="recap-card readable${outcome.won ? '' : ' week-lost'}">
    <div class="recap-main"><div class="recap-copy"><p class="scene-day">${escapeText(person.name)}’s week</p>
      <h1 tabindex="-1">${escapeText(outcome.label)}</h1><p>${escapeText(person.goal)}</p>
      </div>${art(person.artifact, 'recap-art', true)}</div>
    ${outcome.reason ? `<p>${escapeText(outcome.reason)}</p>` : ''}
    ${earlier ? `<p class="previous-result">Last try · ${escapeText(earlier.outcome.label)}</p>` : ''}
    <div class="recap-turns"><h2>How things changed</h2>
      <ol class="connection-chain">${chain.map(entry=>`<li><strong>${WeekGame.areas[entry.area]}</strong><p>${escapeText(entry.text)}</p></li>`).join('')}</ol>
    </div>
    ${outside ? `<p class="recap-outside"><strong>Outside ${escapeText(person.name)}’s control</strong> ${escapeText(outside)}</p>` : ''}
    <div class="actions">${nextCharacter}${button('Replay this week', `start:${person.id}`, nextCharacter ? 'secondary' : 'primary')}${button('Choose a character', 'cast')}</div>
  </section>
  <section class="review-panel" aria-label="Review the week">
    <details class="week-detail"><summary>Read the decision journal</summary>${turnList(run.turns)}</details>
    <details class="week-detail"><summary>Explain the links</summary><p class="reflection-prompt">How did the first change lead to the next two? What could ${escapeText(person.name)} try next time, and why?</p>
      <p>Try “Because ___, ___ changed. That made ___ easier or harder. Next time, ${escapeText(person.name)} could ___ because ___.”</p></details>
  </section>`;
}

function render(focus = '') {
  app.innerHTML = screen === 'home' ? home() : run.phase === 'summary' ? recap() : run.outcome ? endingView() : weekView();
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
  if (!next || (run && !run.outcome && !window.confirm('Start another week and replace this unfinished run?'))) return;
  if (run?.outcome) prior.set(run.person.id, run.phase === 'summary' ? run : WeekGame.step(run, 'next'));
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
  render(choice === 'next' || run.outcome ? 'page' : 'result');
  if (choice === 'next') {
    if (run.phase !== 'summary') playSound('turn');
  } else if (run.outcome) {
    playSound(run.outcome.won ? 'finish' : 'spend');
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
