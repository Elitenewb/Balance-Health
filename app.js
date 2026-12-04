const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const soundButton = document.querySelector('[data-action="audio"]');
const readButton = document.querySelector('#read');
const saveKey = 'balance-v9';
const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

let storageAvailable = true;
const saved = load(saveKey);
const previousEdition = saved ? null : load('balance-v8');
const restored = WeekGame.restore(saved?.current);
let sound = (saved?.sound ?? previousEdition?.sound ?? load('balance-v7')?.sound ?? load('balance-v6')?.sound ?? load('balance-v5')?.sound ?? load('balance-v4')?.sound) === true;
let clip;
const prior = new Map();
for (const person of WeekGame.cast) {
  const previous = WeekGame.restore(saved?.prior?.[person.id]);
  if (previous?.phase === 'summary' && previous.person === person) prior.set(person.id, previous);
}
let clearedCount = WeekGame.restoreProgress(saved?.clearedCount ?? previousEdition?.clearedCount);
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
    <p>Choose one action each day. Check the goal cards to see what is ready and what still needs work. A choice today can open up a new option tomorrow.</p>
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
    <p class="cast-instructions">Start with Jay. Complete the Saturday plan to unlock the next character.</p>
    <ol class="cast-grid">${WeekGame.cast.map((person, index) => {
      const locked = !WeekGame.isUnlocked(person.id, clearedCount);
      const status = locked ? `Finish ${WeekGame.cast[index - 1].name}’s Saturday plan to unlock` : index < clearedCount ? 'Week cleared' : 'Ready to play';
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
  const ready = view.checks.filter(check => check.complete).length;
  return `<aside id="project-board" class="project-board" aria-labelledby="project-title">
    <h2 id="project-title" tabindex="-1">${escapeText(run.person.goal)}</h2>
    <p class="goal-count">${ready} of ${view.checks.length} ready</p>
    <ul class="goal-steps">${view.checks.map(check => `<li class="goal-step${check.complete ? ' ready' : check.status === 'In progress' ? ' started' : ''}">
      ${art(check.art, 'goal-picture')}
      <div class="goal-info"><strong>${escapeText(check.task)}</strong>
        <span class="goal-status">${check.complete ? '<span aria-hidden="true">✓</span> ' : ''}${escapeText(check.status)}</span></div>
    </li>`).join('')}
    </ul>
  </aside>`;
}

function resultView(result) {
  return `<section class="week-result" aria-labelledby="result-title">
    <h2 id="result-title" tabindex="-1">${escapeText(result.label)}</h2>
    <p class="result-story">${escapeText(result.text)}</p>
    ${result.reopened.length ? `<p class="goal-reopened"><strong>Needs another check</strong> ${escapeText(result.reopened.join(' · '))}</p>` : ''}
  </section>
  <div class="next-row">${button(`Start ${WeekGame.days[run.day + 1]}`, 'move:next', 'primary')}</div>`;
}

function choicesView(view) {
  return `<div class="week-options" role="group" aria-label="Today’s choices">${view.choices.map(option => `<button type="button" class="week-choice" data-action="move:${option.id}">
    <span class="choice-content"><strong>${escapeText(option.label)}</strong></span>
  </button>`).join('')}</div>`;
}

function weekView() {
  const view = WeekGame.view(run);
  return `${dayRail()}
  <div class="week-layout readable">
    <section class="week-scene" aria-labelledby="scene-title">
      <header class="scene-intro">
        ${art(view.scene.art, 'scene-picture', true, view.scene.artDescription)}
        <div class="scene-heading"><p class="scene-day">${WeekGame.days[run.day]} <span>·</span> ${escapeText(run.person.name)}</p>
          <h1 id="scene-title" tabindex="-1">${escapeText(view.scene.title)}</h1></div>
        <div class="scene-words"><p>${escapeText(view.scene.setup)}</p></div>
      </header>
      <div class="scene-actions">
        ${!view.result && run.day > 1 && view.arrival.length ? `<p class="arrival-note">${escapeText(view.arrival.at(-1).text)}</p>` : ''}
        <button type="button" class="jump-to-project" data-action="project">See goals and progress</button>
        ${view.result ? resultView(view.result) : choicesView(view)}
      </div>
    </section>
    ${goalBoard(view)}
  </div>`;
}

function nextCharacterCard() {
  if (!run.outcome.won) return '';
  const next = WeekGame.cast[WeekGame.cast.indexOf(run.person) + 1];
  if (!next || !WeekGame.isUnlocked(next.id, clearedCount)) return '';
  return `<aside class="next-character" aria-label="Next character">
    ${art(next.id, 'next-character-picture', true, `Portrait of ${next.name}`)}
    ${button(`Play ${next.name}’s week`, `start:${next.id}`, 'primary')}
  </aside>`;
}

function missedPlan(outcome) {
  if (outcome.won) return '';
  return `<div class="retry-feedback">
    ${outcome.missed.length ? `<p><strong>Still needed</strong> ${escapeText(outcome.missed.join(' · '))}</p>` : ''}
    <p>${escapeText(outcome.feedback)}</p>
  </div>`;
}

function endingView() {
  const { outcome } = run;
  const { won } = outcome;
  const nextCharacter = nextCharacterCard();
  const replay = button(won ? 'Replay this week' : 'Try the week again', `start:${run.person.id}`, won ? 'secondary' : 'primary');
  const readRecap = button('See what led here', 'move:next', won && !nextCharacter ? 'primary' : 'secondary');
  return `<div class="week-ending-layout${nextCharacter ? ' has-next-character' : ''}">
  <section class="ending-screen readable ${won ? 'goal-met' : 'goal-missed'}" aria-labelledby="ending-title">
    <div class="ending-copy">
      <p class="ending-status"><strong>${escapeText(outcome.label)}</strong><span aria-hidden="true">·</span> Saturday</p>
      <h1 id="ending-title" tabindex="-1">${escapeText(outcome.title)}</h1>
      <p class="ending-story">${escapeText(run.turns.at(-1).text)}</p>
      ${missedPlan(outcome)}
    </div>
    <div class="ending-visual" aria-hidden="true">
      ${art(won ? run.person.artifact : 'empty-table', '', true)}
    </div>
    <div class="ending-actions">${readRecap + replay}</div>
  </section>${nextCharacter}</div>`;
}

function turnList(turns) {
  return `<ol class="journal-list">${turns.map(turn => `<li>
    <p class="scene-day">${WeekGame.days[turn.day]}</p><strong>${escapeText(turn.label)}</strong>
    ${turn.outside ? `<p>${escapeText(turn.outside)}</p>` : ''}
    ${turn.arrival.map(entry => `<p>${escapeText(entry.text)}</p>`).join('')}<p>${escapeText(turn.text)}</p>
  </li>`).join('')}</ol>`;
}

function recap() {
  const { person, outcome } = run;
  const earlier = prior.get(person.id);
  const outside = run.turns.find(turn => turn.outside)?.outside;
  const chain = WeekGame.connection(run).slice(0, 5);
  const nextCharacter = nextCharacterCard();
  return `<div class="week-ending-layout${nextCharacter ? ' has-next-character' : ''}">
  <section class="recap-card readable${outcome.won ? '' : ' week-lost'}">
    <div class="recap-main"><div class="recap-copy"><p class="scene-day">${escapeText(person.name)}’s week</p>
      <h1 tabindex="-1">${escapeText(outcome.label)}</h1><p>${escapeText(person.goal)}</p>
      </div>${art(person.artifact, 'recap-art', true)}</div>
    ${missedPlan(outcome)}
    ${earlier ? `<p class="previous-result">Last try · ${escapeText(earlier.outcome.label)}</p>` : ''}
    <div class="recap-turns"><h2>How things changed</h2>
      <ol class="connection-chain">${chain.map(entry=>`<li><strong>${WeekGame.areas[entry.area]}</strong><p>${escapeText(entry.text)}</p></li>`).join('')}</ol>
    </div>
    ${outside ? `<p class="recap-outside"><strong>Outside ${escapeText(person.name)}’s control</strong> ${escapeText(outside)}</p>` : ''}
    <div class="actions">${button('Replay this week', `start:${person.id}`, nextCharacter ? 'secondary' : 'primary')}${button('Choose a character', 'cast')}</div>
  </section>${nextCharacter}</div>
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
    case 'project': {
      document.querySelector('#project-title').focus({ preventScroll: true });
      document.querySelector('#project-board').scrollIntoView({ block: 'start' });
      break;
    }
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
