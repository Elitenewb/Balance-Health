const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const soundButton = document.querySelector('[data-action="audio"]');
const readButton = document.querySelector('#read');
const saveKey = 'balance-v4';
const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

let storageAvailable = true;
const saved = load();
let run = WeekGame.restore(saved?.current);
let screen = run ? 'week' : 'home';
let sound = saved?.sound === true;
let clip;
const prior = new Map();
for (const person of WeekGame.cast) {
  const previous = WeekGame.restore(saved?.prior?.[person.id]);
  if (previous?.phase === 'summary' && previous.person === person) prior.set(person.id, previous);
}
readButton.hidden = !speech;

function load() {
  let raw;
  try {
    raw = localStorage.getItem(saveKey);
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
      current: run ? WeekGame.snapshot(run) : null, sound,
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

function art(name, className = '', eager = false) {
  return `<img class="${className}" src="assets/art/${name}.webp" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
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
    <p>Make one choice each day. On Saturday, demo all ${WeekGame.fullSize} pieces or test ${WeekGame.testSize} pieces with a booked partner. Check the project board to see what’s still needed.</p>
    <h3>Talk to a trusted adult</h3>
    <p>A teacher, school counsellor, nurse, caregiver or another trusted adult can listen and help. You can ask privately, and you can try another trusted adult if you still need help.</p>
    <p>Meals, water, rest, toilets and medical care are always available in the story.</p>
    ${run && run.phase !== 'summary' && screen === 'week' ? `<details><summary>Ask in the story</summary><p>A trusted adult listens to ${escapeText(run.person.name)} and helps think through the next step. You can still make today’s choice.</p></details>` : ''}
  </div>`);
}

function home() {
  const continuation = run ? button(run.phase === 'summary' ? 'See your last result' : 'Continue your week', 'resume', 'primary') : '';
  return `<section class="home-hero readable">
    ${art('cover', 'home-image', true)}
    <div class="home-copy"><h1 tabindex="-1">Make it to<br><em>Saturday.</em></h1>
      <p>Make one choice a day. See what’s ready when people show up to try your project.</p>
      <div class="actions">${continuation}${button('Play Jay’s week', 'start:jay', run ? 'secondary' : 'primary')}</div>
    </div>
  </section>
  <section class="choose-cast" aria-labelledby="cast-title">
    <h2 id="cast-title">Choose a character</h2>
    <div class="cast-grid">${WeekGame.cast.map(person => `<button type="button" class="cast-card" data-action="start:${person.id}">
      ${art(person.id)}<span><strong>${person.name}</strong><small>${escapeText(person.project)}</small></span><i aria-hidden="true">↗</i>
    </button>`).join('')}</div>
  </section>`;
}

function dayRail() {
  return `<ol class="week-days" aria-label="Week progress">${WeekGame.days.map((day, index) =>
    `<li ${index === run.day ? 'aria-current="step"' : ''} class="${index < run.day ? 'past-day' : ''}${index === WeekGame.showcaseDay ? ' target-day' : ''}">
      <span class="visually-hidden">${day}${index === WeekGame.showcaseDay ? ' showcase' : ''}</span><span aria-hidden="true">${day.slice(0, 3)}</span><i aria-hidden="true"></i>
    </li>`).join('')}</ol>`;
}

function effects(items) {
  return items.length ? `<ul class="week-effects">${items.map(item =>
    `<li class="effect-${item.tone}">${escapeText(item.text)}</li>`).join('')}</ul>` : '';
}

function projectArt(person, count, revealedFrom = count) {
  return `<div class="piece-picture" aria-hidden="true" style="--project-image: url('assets/art/${person.artifact}.webp')">
    ${person.pieces.map((_, index) => `<span class="picture-piece${index < count ? ' built' : ''}${index >= revealedFrom && index < count ? ' just-built' : ''}"></span>`).join('')}
  </div>`;
}

const morePieces = count => `${count} more ${count === 1 ? 'piece' : 'pieces'}`;

function routeText(ready) {
  const { person, pieces, partner } = run;
  const fullGap = WeekGame.fullSize - pieces;
  const pairGap = Math.max(0, WeekGame.testSize - pieces);
  const needsPartner = partner !== WeekGame.partner.booked;
  const full = ready.full ? 'Ready' : morePieces(fullGap);
  const pair = ready.pair ? 'Ready' : [pairGap && morePieces(pairGap), needsPartner && `book ${person.partner}`].filter(Boolean).join(' + ');
  const partnerText = partner === WeekGame.partner.booked ? `Booked with ${person.partner}` :
    partner === WeekGame.partner.offered ? `${person.partner} offered to test` : '';
  return { full, pair, partnerText, fullGap, pairGap, needsPartner };
}

function projectBoard(view) {
  const { person, pieces } = run;
  const { full, pair, partnerText } = routeText(view.routes);
  const result = view.result;
  return `<aside id="project-board" class="project-board" aria-labelledby="project-title">
    <div class="board-head">${art(person.id)}<div><p>${escapeText(person.name)}’s project</p><h2 id="project-title" tabindex="-1">${escapeText(person.project)}</h2></div></div>
    ${projectArt(person, pieces, result?.from ?? pieces)}
    <div class="board-count"><span>Ready to try</span><strong>${pieces} / ${WeekGame.fullSize} pieces</strong></div>
    <ol class="piece-list">${person.pieces.map((piece, index) => `<li class="${index < pieces ? 'built' : ''}">
      <span class="piece-dot" aria-hidden="true">${index < pieces ? '✓' : ''}</span>${escapeText(piece)}<span class="visually-hidden">${index < pieces ? ', built' : ', still to build'}</span>
    </li>`).join('')}</ol>
    <section class="board-goal" aria-labelledby="board-goal-title"><h3 id="board-goal-title">Saturday goals</h3>
      <dl><div><dt>Full demo</dt><dd class="${view.routes.full ? 'ready' : ''}">${escapeText(full)}</dd></div>
        <div><dt>Partner test</dt><dd class="${view.routes.pair ? 'ready' : ''}">${escapeText(pair)}</dd></div></dl>
      ${partnerText ? `<p class="booking">${escapeText(partnerText)}</p>` : ''}
    </section>
  </aside>`;
}

function endingClass(id) {
  return { full: 'full-demo', pair: 'partner-test' }[id] ?? 'missed-goal';
}

function showcaseVisual(ending) {
  const { person, pieces } = run;
  if (ending === 'skip' || ending === 'idea') return '';
  return `<div class="showcase-visual ${endingClass(ending)}">${projectArt(person, pieces)}</div>`;
}

function gapNotice(ready) {
  const { fullGap, pairGap, needsPartner } = routeText(ready);
  const pairNeeds = [pairGap && morePieces(pairGap), needsPartner && `a booking with ${run.person.partner}`].filter(Boolean).join(' and ');
  const needs = [!ready.full && `full demo needed ${morePieces(fullGap)}`, !ready.pair && `partner test needed ${pairNeeds}`].filter(Boolean);
  if (!needs.length) return '';
  const text = `The ${needs.join('. The ')}.`;
  return `<p class="showcase-gap">${escapeText(text)}</p>`;
}

function resultView(view) {
  const { result } = view;
  const day = run.day;
  const pieces = run.person.pieces.slice(result.from, result.to);
  const next = day === WeekGame.days.length - 1 ? 'See your week' : `Start ${WeekGame.days[day + 1]}`;
  return `<section class="week-result${result.ending ? ` showcase-result ${endingClass(result.ending)}` : ''}" aria-labelledby="result-title">
    <div class="result-copy">
      ${result.ending ? `<p class="chosen-action">${escapeText(result.label)}</p>` : ''}
      <h2 id="result-title" tabindex="-1">${escapeText(result.ending ? view.ending : result.label)}</h2>
      <p>${escapeText(result.detail)}</p>
      ${effects(result.ending ? [] : result.effects)}
      ${pieces.length ? `<p class="piece-reveal"><span>Built</span> ${escapeText(pieces.join(' · '))}</p>` : ''}
    </div>
    ${result.ending ? showcaseVisual(result.ending) : ''}
  </section>
  <div class="next-row">${button(`${next} →`, 'move:next', 'primary')}</div>`;
}

function choicesView(view) {
  return `${run.day === WeekGame.showcaseDay ? gapNotice(view.routes) : ''}
    <div class="week-options" aria-label="Today’s choices">${view.choices.map(option => `<button type="button" class="week-choice" data-action="move:${option.id}">
      <span class="choice-content"><strong>${escapeText(option.label)}</strong>${option.effects.length ? `<span class="choice-effects">${option.effects.map(effect =>
        `<span class="effect-${effect.tone}">${escapeText(effect.text)}</span>`).join('')}</span>` : ''}</span>
      <i aria-hidden="true">→</i>
    </button>`).join('')}</div>`;
}

function weekView() {
  const view = WeekGame.view(run);
  const setup = run.day === 6 ? `${view.ending}. ${view.setup}` : view.setup;
  const sceneArt = run.day === WeekGame.showcaseDay ? run.person.artifact : view.theme;
  return `${dayRail()}
  <div class="week-layout">
    <section class="week-scene readable" aria-labelledby="scene-title">
      <header class="scene-intro">
        ${art(sceneArt, 'scene-picture', true)}
        <div class="scene-words"><p class="scene-day">${WeekGame.days[run.day]} <span>·</span> ${escapeText(run.person.name)}</p>
          <h1 id="scene-title" tabindex="-1">${escapeText(view.title)}</h1><p>${escapeText(setup)}</p></div>
      </header>
      <div class="scene-actions">
        <button type="button" class="jump-to-project" data-action="project">Saturday goals · ${run.pieces}/${WeekGame.fullSize} pieces <span aria-hidden="true">↓</span></button>
        ${view.carryover ? `<p class="carry-note effect-${view.carryover.tone}"><strong>${escapeText(view.carryover.label)}</strong> ${escapeText(view.carryover.detail)}</p>` : ''}
        ${view.result ? resultView(view) : choicesView(view)}
      </div>
    </section>
    ${projectBoard(view)}
  </div>`;
}

function recapPoints() {
  const weekdays = run.turns.slice(0, WeekGame.showcaseDay);
  const late = weekdays.find(turn => turn.tiredToday);
  const threshold = run.ending === 'pair' ? WeekGame.testSize : WeekGame.fullSize;
  const made = weekdays.find(turn => turn.from < threshold && turn.to >= threshold) ??
    weekdays.filter(turn => turn.added).at(-1);
  const booked = weekdays.filter(turn => turn.partnerBefore !== WeekGame.partner.booked &&
    turn.commitment === WeekGame.partner.booked).at(-1);
  const builder = made && { ...made, explanation: `You went from ${made.from} to ${made.to} pieces.` };
  const test = booked && { ...booked, explanation: `${run.person.partner} agreed to a Saturday slot.` };
  const sleep = late && { ...late, label: late.reason,
    explanation: `On ${WeekGame.days[late.day]}, being tired meant one fewer piece fit.` };
  if (run.ending === 'pair') return [sleep ?? (made !== booked ? builder : null), test].filter(Boolean);
  return [sleep, builder ?? test].filter(Boolean);
}

function journal() {
  return `<details class="week-detail"><summary>Read the decision journal</summary><ol class="journal-list">${run.turns.map(turn => {
    const scene = run.person.scenes[turn.day];
    return `<li><p class="scene-day">${WeekGame.days[turn.day]} · ${escapeText(scene.title)}</p><strong>${escapeText(turn.label)}</strong>
      <p>${escapeText(turn.detail)}</p>${turn.tiredToday ? `<p>From yesterday · ${escapeText(turn.reason)} meant one fewer piece fit.</p>` : ''}${effects(turn.effects)}</li>`;
  }).join('')}</ol></details>`;
}

function recap() {
  const view = WeekGame.view(run);
  const { person, pieces, ending } = run;
  const earlier = prior.get(person.id);
  const won = ending === 'full' || ending === 'pair';
  const highlights = recapPoints();
  return `<section class="recap-card readable ${endingClass(ending)}">
    <div class="recap-main"><div class="recap-copy"><p class="scene-day">Saturday result <span>·</span> ${escapeText(person.name)}</p>
      <h1 tabindex="-1">${escapeText(view.ending)}</h1><p>${escapeText(view.showcase.detail)}</p>
      <p class="recap-count">${pieces} / ${WeekGame.fullSize} pieces at the deadline</p>
      ${won ? '' : gapNotice(view.routes)}
      ${earlier ? `<p class="previous-result">Last try · ${escapeText(WeekGame.view(earlier).ending)} · ${earlier.pieces}/${WeekGame.fullSize} pieces</p>` : ''}
      </div>${projectArt(person, pieces)}</div>
    ${highlights.length ? `<div class="recap-turns"><h2>What shaped Saturday</h2><ol>${highlights.map(point =>
      `<li><strong>${escapeText(point.label)}</strong><p>${escapeText(point.explanation)}</p></li>`).join('')}</ol></div>` : ''}
    <div class="recap-sunday"><h2>Next for ${escapeText(person.name)}</h2><p>${escapeText(run.turns.at(-1).detail)}</p></div>
    <div class="actions">${button('Replay this week', `start:${person.id}`, 'primary')}${button('Choose a character', 'cast')}</div>
  </section>
  <section class="review-panel" aria-label="Review the week">
    ${journal()}
    <details class="week-detail"><summary>Reflect on the week</summary><ol class="reflection-list">
      <li>Pick a choice and trace how it affected two areas of wellbeing. What changed next?</li>
      <li>What happened that ${escapeText(person.name)} could not control? How did the plan change?</li>
      <li>Which choice would you change on a replay, and why?</li>
    </ol></details>
  </section>`;
}

function render(focus = '') {
  app.innerHTML = screen === 'home' ? home() : run.phase === 'summary' ? recap() : weekView();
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
  const next = WeekGame.start(id);
  if (!next || (run && run.phase !== 'summary' && !window.confirm('Start another week and replace this unfinished run?'))) return;
  if (run?.phase === 'summary') prior.set(run.person.id, run);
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
  save();
  render(choice === 'next' ? 'page' : 'result');
  const result = run.turns.at(-1);
  if (choice === 'next') playSound(run.phase === 'summary' ? 'finish' : 'turn');
  else if (result.ending === 'full' || result.ending === 'pair') playSound(run.person.artifact);
  else playSound(result.added ? 'build' : 'flip');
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
