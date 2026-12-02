/* Interface and private, device-local storage. */
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const announcement = document.querySelector('#announcement');
const saveKey = 'balance-v2';
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const cut = (value, max) => typeof value === 'string' ? value.slice(0, max) : '';
const list = value => Array.isArray(value) ? value : [];

let disk = true;
const stored = read(saveKey);
const old = read('balance-v1');
let state = Engine.restore(stored?.current);
let screen = state ? 'game' : 'home';
let selected = state?.person.id ?? null;
let mode = 'standard';
let journalA = 0;
let journalB = 1;
let sound = stored?.sound === true;
let currentSound = null;
let workshopMessage = '';
let played = stored?.played === true || Boolean(state);
let custom = list(stored?.custom).slice(0, 20).map(Engine.customCard).filter(Boolean);
const pastRuns = list(stored?.past).slice(0, 10).map(Engine.restore).filter(run => run?.phase === 'summary');

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  } catch {
    disk = false;
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({ current: state ? Engine.snapshot(state) : null,
      past: pastRuns.map(Engine.snapshot), sound, played, custom }));
    disk = true;
  } catch {
    disk = false;
  }
}

function say(message) {
  announcement.textContent = message;
}

function playSound(name) {
  if (!sound) return;
  currentSound?.pause();
  const clip = new Audio('assets/sound/' + name + '.mp3');
  clip.volume = .38;
  currentSound = clip;
  clip.play().catch(() => {});
}

const speech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
document.querySelector('#read').hidden = !speech;

function readAloud() {
  if (!speech) return;
  if (speech.speaking || speech.pending) {
    speech.cancel();
    return;
  }
  const voice = speech.getVoices().find(voice => voice.localService && /^en\b/i.test(voice.lang));
  if (!voice) {
    showDialog('Read aloud', '<p>This device has no local English voice available. You can keep playing with the on-screen text.</p>');
    return;
  }
  const target = dialog.open ? dialogContent : app.querySelector('.readable') || app;
  const message = new SpeechSynthesisUtterance(target.innerText);
  message.voice = voice;
  message.rate = .93;
  speech.speak(message);
}

function art(name, options = {}) {
  const { cls = '', eager = false, alt = '' } = options;
  return `<img class="${cls}" src="assets/art/${name}.webp" alt="${esc(alt)}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

function button(label, action, cls = 'secondary', attributes = '') {
  return `<button type="button" class="${cls}" data-action="${action}" ${attributes}>${esc(label)}</button>`;
}

function showDialog(title, body) {
  dialogContent.innerHTML = `<form method="dialog" class="dialog-close"><button class="secondary" aria-label="Close dialog">×</button></form>
    <h2 id="dialog-title">${esc(title)}</h2>${body}`;
  if (!dialog.open) dialog.showModal();
  else dialogContent.querySelector('button').focus();
}

function help() {
  const inRun = state && state.phase !== 'summary' && screen === 'game';
  const asked = inRun && state.log.some(entry => entry.kind === 'support' && entry.day === state.day);
  const card = inRun && Engine.card(state);
  showDialog('Help & support', `<div class="help-copy">
    ${card ? `<p class="notice">${esc(card.help)}</p>` : ''}
    <h3>Find a trusted adult</h3>
    ${SUPPORT.map(line => `<p>${esc(line)}</p>`).join('')}
    ${inRun ? button(asked ? 'Asked a trusted adult today' : 'Ask a trusted adult in the story', 'support', 'primary', asked ? 'disabled' : '') : ''}
    <h3>What can I do next?</h3>
    <p>Check the time left and what your character could do today. One small project step takes one block. You can end a day with time left.</p>
    <p>Short labels describe what’s happening for the fictional character. The same plan can feel different on another day.</p>
    <dl class="glossary">${Object.values(DIMENSIONS).map(([name, definition]) => `<div><dt>${name}</dt><dd>${definition}</dd></div>`).join('')}</dl>
    <p><strong>Trade-off</strong> means gaining something and giving up something else. A <strong>boundary</strong> is a limit that protects a person’s needs or choices.</p>
    </div>`);
}

function home() {
  const continuation = state ? button(state.phase === 'summary' ? 'Return to your week' : 'Continue your week', 'resume', 'secondary') : '';
  return `<section class="hero readable">
      <div class="hero-copy"><p class="kicker"><span></span> A LIFE STRATEGY GAME</p>
        <h1>Growing up is<br><em>complicated.</em></h1>
        <p>Guide a character through seven days of plans, surprises and things worth making.</p>
        <div class="actions"><a class="primary" href="#pick">Choose a character <span aria-hidden="true">↓</span></a>${continuation}</div>
      </div>
      <div class="hero-art">${art('cover', { eager: true })}</div>
    </section>
    <section class="pick-area" id="pick" aria-labelledby="pick-title">
      <div class="section-heading"><div><h2 id="pick-title">Choose your character</h2><p>Everyone has something they want to make.</p></div>
      <div class="actions compact">${button('Past journeys', 'past')}${button('Card workshop', 'workshop')}</div></div>
      <div class="character-grid">
        ${CHARACTERS.map(person => `<button type="button" class="character" data-action="select:${person.id}" aria-pressed="${selected === person.id}">
          <span class="character-art">${art(person.id)}<span class="portrait-arrow" aria-hidden="true">↗</span></span>
          <span class="character-info"><strong>${person.name}</strong><span>${person.project}</span></span>
        </button>`).join('')}
      </div>
      <div class="launch">
        <div class="modes" role="group" aria-label="Choose a week">
          ${button('Standard week', 'mode:standard', 'mode', `aria-pressed="${mode === 'standard'}"`)}
          ${button('Busy week', 'mode:challenge', 'mode', `aria-pressed="${mode === 'challenge'}"`)}
        </div>
        <p>${mode === 'challenge' ? 'Less spare time on Wednesday and Friday.' : 'Three blocks of spare time per day.'}</p>
        ${button(selected ? 'Start ' + CHARACTERS.find(person => person.id === selected).name + '’s week →' : 'Start the week →', 'start', 'primary', selected ? '' : 'disabled')}
      </div>
    </section>`;
}

function tokens(time, budget) {
  return `<div class="time" aria-label="${time} of ${budget} spare-time blocks left">
    <span class="token-row" aria-hidden="true">${Array.from({ length: budget }, (_, i) => `<i class="${i < time ? 'filled' : ''}"></i>`).join('')}</span>
    <strong>${time} ${time === 1 ? 'block' : 'blocks'} left</strong></div>`;
}

function rail() {
  return `<div class="week-rail">
    <div class="day-label"><strong>${weekdays[state.day - 1]}</strong><span>Day ${state.day} of 7</span></div>
    <ol class="days" aria-label="Week progress">${weekdays.map((day, i) =>
      `<li ${i + 1 === state.day ? 'aria-current="step"' : ''} class="${i + 1 < state.day ? 'done' : ''}">${day}</li>`).join('')}</ol>
    ${tokens(state.time, state.week.budgets[state.day - 1])}
    <a class="mobile-project" href="#project-name">${state.person.name} · ${state.person.project} <span aria-hidden="true">↓</span></a></div>`;
}

function cueChip(code) {
  const [dimension, label] = CUES[code];
  return `<span class="cue cue-${dimension}"><span aria-hidden="true"></span><strong>${esc(label)}</strong>
    <small>${DIMENSIONS[dimension][0]}</small></span>`;
}

function stageList(person, progress) {
  return `<ol class="milestones">${person.stages.map(([name], i) => {
    const current = progress[i];
    return `<li class="${current === 2 ? 'complete' : ''}"><span>${esc(name)}</span>
      <span class="steps"><span class="visually-hidden">${current} of 2 steps</span>
        <i aria-hidden="true" class="${current >= 1 ? 'on' : ''}"></i><i aria-hidden="true" class="${current === 2 ? 'on' : ''}"></i>
      </span></li>`;
  }).join('')}</ol>`;
}

function artifact(person, progress, big = false) {
  return `<div class="artifact ${big ? 'artifact-big' : ''}">
      ${art(person.artifact)}
      <div class="artifact-stages" aria-hidden="true">${progress.map(count => `<i class="piece-${count}"></i>`).join('')}</div>
    </div>`;
}

function dock() {
  const current = Object.values(state.conditions);
  const forecast = Engine.forecast(state);
  return `<aside class="dock">
    <section class="panel project-dock" aria-labelledby="project-name">
      <div class="person">${art(state.person.id, { eager: false })}<span><strong>${state.person.name}</strong><small>Weekly project</small></span></div>
      <h2 id="project-name" tabindex="-1">${state.person.project}</h2>
      ${artifact(state.person, state.progress)}${stageList(state.person, state.progress)}
      ${forecast.nextStage ? `<p class="upcoming">Coming up ${weekdays[forecast.nextStage.day - 1]} <strong>${esc(forecast.nextStage.name)}</strong></p>` : ''}
      ${state.day === forecast.openTableDay - 1 ? '<p class="upcoming"><strong>Saturday open table.</strong> Bring an idea or a draft.</p>' : ''}
    </section>
    <section class="panel conditions"><h2>What’s affecting today</h2>
      ${current.length ? current.map(condition => cueChip(condition.code)).join('') : '<p>Things are fairly steady today.</p>'}
    </section>
    ${button('Open decision journal', 'journal', 'secondary journal-button')}
  </aside>`;
}

function choice(label, cost, preview, action, disabled = false, cls = '') {
  return `<button type="button" class="choice ${cls}" data-action="${action}" ${disabled ? 'disabled' : ''}>
    <span><strong>${esc(label)}</strong><small>${esc(preview)}</small></span>
    <span class="cost">${cost === 0 ? 'Free' : cost + (cost === 1 ? ' block' : ' blocks')}</span>
  </button>`;
}

function chain(steps) {
  return `<ol class="chain" aria-label="Connection">${steps.map(step =>
    `<li><span>${esc(step)}</span></li>`).join('')}</ol>`;
}

function notice(entry, label) {
  return `<div class="notice">
    ${label ? `<span class="kicker">${esc(label)}</span>` : ''}
    <strong>${esc(entry.title)}</strong><p>${esc(entry.text)}</p>
    ${entry.chain?.length ? chain(entry.chain) : ''}
  </div>`;
}

function circumstanceNotes() {
  return state.notes.map(note => notice(note, note.kind === 'delayed' ? 'From yesterday' :
    note.kind === 'outside' ? 'Outside your control' : 'What happened')).join('');
}

function eventView() {
  const card = Engine.card(state);
  const image = card.category === 'custom' ? 'routine' : card.category;
  return `<section class="panel scene readable">
     <div class="scene-banner">
      ${art(image, { eager: true })}
      <div class="scene-copy"><p class="kicker">${esc(CATEGORIES[card.category])}</p>
        <h1 tabindex="-1">${esc(card.title)}</h1>
        ${card.category === 'custom' ? '<span class="pill">Unverified fictional practice card</span>' : ''}
        <p>${esc(card.situation.replace(/^The character/, state.person.name))}</p>
      </div>
     </div>
     <div class="scene-body">
        ${circumstanceNotes()}
        <div class="prompt"><h2>What will ${state.person.name} do?</h2>
         ${state.day === 1 ? '<p>Blocks are spare time. Basic care and support are free.</p>' : ''}</div>
        <div class="choice-list">${card.choices.map((item, i) =>
          choice(item.label, item.cost, item.preview, 'decide:' + i, item.cost > state.time)).join('')}</div>
        <div class="subactions">${button('Pass this card', 'pass', 'quiet')}${button('Help with this situation', 'help', 'quiet')}</div>
     </div>
   </section>`;
}

function feedbackView() {
  const last = state.last;
  const pending = state.pending.find(entry => entry.cause === last.id);
  return `<section class="panel scene feedback readable">
    <div class="feedback-art">${art(Engine.card(state).category === 'custom' ? 'routine' : Engine.card(state).category)}</div>
    <div class="scene-body">
      <p class="kicker">What happened</p><h1 tabindex="-1">${esc(last.title)}</h1>
      <p class="lead">${esc(last.text)}</p>
      ${last.cues.length ? `<div class="cue-row">${last.cues.map(cueChip).join('')}</div>` : ''}
      ${pending ? '<div class="notice"><strong>Watch for this tomorrow</strong><p>Some effects take time to show up.</p></div>' : ''}
      <div class="actions">${button('Plan the rest of today →', 'plan', 'primary')}${button('Help & support', 'help', 'secondary')}</div>
    </div>
  </section>`;
}

function planView() {
  const options = Engine.plans(state);
  const projectOptions = options.filter(option => option.kind === 'project');
  const leisure = options.filter(option => option.kind === 'activity');
  const link = Engine.connection(state, options.find(option => option.id === 'full'));
  const forecast = Engine.forecast(state);
  const last = state.last;
  return `<section class="panel scene readable plan">
    <div class="scene-body">
      <p class="kicker">Spare time</p><h1 tabindex="-1">What fits today?</h1>
      <p class="lead">${state.time ? 'Use your remaining blocks on plans that matter to ' + state.person.name + '.' : 'You’ve used today’s spare time. Ready to move on?'}</p>
      ${last && ['activity', 'project'].includes(last.kind) ? notice(last, 'You made time for this') : ''}
      ${link && state.time > 0 ? `<div class="notice link"><strong>Why today’s plan is different</strong>${chain(link.steps)}</div>` : ''}
      ${state.time > 0 ? `<div class="plan-grid">
        ${projectOptions.length ? `<div><h2>Work on the project</h2><div class="choice-list">${projectOptions.map(item =>
          choice(item.label, item.cost, item.preview, 'pick:' + item.id, item.cost > state.time, 'project-choice')).join('')}</div></div>` : ''}
        ${leisure.length ? `<div><h2>Do something else</h2><div class="choice-list">${leisure.map(item =>
          choice(item.label, item.cost, item.preview, 'pick:' + item.id)).join('')}</div></div>` : ''}
      </div>` : ''}
      ${forecast.tomorrow === 2 ? '<p class="upcoming"><strong>Tomorrow is busy.</strong> Two spare-time blocks.</p>' : ''}
      ${state.pending.length ? `<p class="upcoming">${state.day === 7 ? 'There’s an effect to look for after Sunday.' : 'One or more effects will show up tomorrow.'}</p>` : ''}
      <div class="actions">${button(state.day === 7 ? 'See the week →' : 'End today →', 'next', 'primary')}
        ${button('Help & support', 'help', 'secondary')}</div>
    </div>
  </section>`;
}

function entries(items) {
  return items.length ? `<ol class="entries">${items.map(entry => `<li>
    <span class="kicker">Day ${esc(entry.day)}${entry.kind === 'outside' ? ' · Outside your control' : entry.kind === 'delayed' ? ' · From yesterday' : ''}</span>
    <strong>${esc(entry.title)}</strong><p>${esc(entry.text)}</p>${entry.chain?.length ? chain(entry.chain) : ''}
  </li>`).join('')}</ol>` : '<p>Nothing to show yet.</p>';
}

function highlights(log) {
  return {
    link: log.find(entry => ['project', 'delayed', 'plan-link'].includes(entry.kind) &&
      entry.chain.some(step => step === 'Less sleep · Physical')) ||
      log.find(entry => entry.kind === 'project' && entry.chain.length >= 3) ||
      log.find(entry => ['delayed', 'plan-link'].includes(entry.kind) && entry.chain.length >= 3) ||
      log.find(entry => entry.kind === 'decision' && entry.cues.length >= 2),
    outside: log.find(entry => entry.kind === 'outside'),
    delayed: log.find(entry => entry.kind === 'delayed')
  };
}

function summary() {
  const { name, progress, routes, pending, entries: log } = Engine.report(state);
  const completed = progress.every(value => value === 2);
  const started = progress.some(Boolean);
  const { link, outside, delayed } = highlights(log);
  const outsideResponse = log.find(entry => entry.day === outside?.day && entry.kind === 'decision');
  const moments = log.filter(entry => entry.moment).slice(0, 2);
  return `<section class="summary-hero panel readable">
    <div class="summary-art">${artifact(state.person, progress, true)}</div>
    <div class="summary-copy"><p class="kicker">SUNDAY · WEEK COMPLETE</p><h1 tabindex="-1">${esc(name)}’s ${completed ? 'finished project' : started ? 'work in progress' : 'week'}</h1>
      <p class="lead">${completed ? esc(state.person.stages[2][3]) + (routes[2] === 'shared' ? ' A friend joined in for the final step.' : '') :
        started ? 'Here’s what took shape this week. There’s room to pick it up another time.' : 'The week went in other directions. Here are the plans that were available.'}</p>
      ${stageList(state.person, progress)}
    </div>
  </section>
  <section class="panel summary-actions">
    <h2>What’s your next move?</h2>
    <div class="actions">${button('Replay this exact week', 'same', 'primary')}${button('New character or week', 'new')}${button('Busy week', 'busy')}${button('Compare journeys', 'past')}${button('Card workshop', 'workshop')}</div>
  </section>
  <section class="panel journey"><h2>How the week changed</h2>
    ${moments.map(entry => notice(entry, 'A moment they made time for')).join('')}
    ${link ? `<div class="notice link"><span class="kicker">A connection</span><strong>${esc(link.title)}</strong>
      ${link.chain.length ? chain(link.chain) : `<div class="cue-row">${link.cues.map(cueChip).join('')}</div>`}<p>${esc(link.text)}</p></div>` : ''}
    ${outside ? notice(outside, 'Outside your control') : ''}
    ${outsideResponse ? notice(outsideResponse, 'How the character responded') : ''}
    ${delayed && delayed !== link ? notice(delayed, 'A delayed effect') : ''}
    ${pending.length ? `<div class="notice"><strong>Looking ahead</strong><p>${esc(pending.map(entry => entry.text).join(' '))}</p></div>` : ''}
    <details><summary>Read the full decision journal</summary>${entries(log.filter(entry => entry.kind !== 'start'))}</details>
  </section>
  <section class="panel reflection"><h2>Reflect on your strategy</h2><ol>${REFLECTION.map(question => `<li>${esc(question)}</li>`).join('')}</ol>
    <p>Use the character’s story. Try tracing one change through three connected factors.</p>
    <div class="actions">${button('Copy prompts & examples', 'copy')}${button('Save prompts & examples', 'download')}</div>
    <p id="copy-status" role="status"></p>
  </section>`;
}

function oldJournals() {
  const oldCurrent = old?.state?.version === 1 ? old.state : null;
  const reports = [...(oldCurrent ? [{ ...oldCurrent, character: oldCurrent.character?.[1],
    incomplete: oldCurrent.phase !== 'summary' }] : []), ...list(old?.reports).slice(0, 10)];
  return reports.map(report => ({
    name: cut(report?.character, 30),
    incomplete: report?.incomplete,
    entries: list(report?.log).slice(0, 120).map(entry => ({
      day: Number.isInteger(entry?.day) && entry.day >= 1 && entry.day <= 7 ? entry.day : '–',
      kind: entry?.kind === 'circumstance' ? 'outside' : '',
      title: cut(entry?.title, 150), text: cut(entry?.explanation, 320)
    }))
  })).filter(report => report.name && report.entries.length);
}

function bank() {
  return [...(state?.phase === 'summary' ? [state] : []), ...pastRuns];
}

function compareView() {
  const runs = bank();
  const left = runs[journalA];
  const right = runs[journalB];
  const oldRuns = oldJournals();
  const selector = (current, id) => `<label>Journey ${id.toUpperCase()}<select data-compare="${id}">${runs.map((run, i) =>
    `<option value="${i}" ${i === current ? 'selected' : ''}>${i + 1}. ${esc(run.person.name)} · ${run.week.mode === 'challenge' ? 'Busy' : 'Standard'}</option>`).join('')}</select></label>`;
  const matched = left && right && JSON.stringify(left.week) === JSON.stringify(right.week);
  const compareDays = left && right && left !== right ? `<div class="comparison">
    <p>${matched ? 'Same starting week. See what changed when you tried a different plan.' : 'Different weeks. Look for how each character adapted.'}</p>
    ${weekdays.map((day, i) => `<div class="compare-day"><h3>${day}</h3>${[left, right].map(run => {
      const selected = run.log.filter(entry => entry.day === i + 1 && !['opening', 'start', 'support'].includes(entry.kind));
      return `<section><h4>${esc(run.person.name)} · Week ${runs.indexOf(run) + 1}</h4><p>${esc(run.week.cards[i] === run.week.custom?.id ? run.week.custom.title : EVENTS.find(card => card.id === run.week.cards[i]).title)}</p>${entries(selected)}</section>`;
    }).join('')}</div>`).join('')}</div>` : '<p>Complete two weeks and select them here to compare plans.</p>';
  return `<section class="panel roomy"><p class="kicker">Journeys</p><h1 tabindex="-1">Compare your weeks</h1>
    ${runs.length ? `<div class="selectors">${selector(journalA, 'a')}${selector(journalB, 'b')}</div>` : ''}
    ${compareDays}
    ${left ? `<details><summary>Read ${esc(left.person.name)}’s journal</summary>${entries(left.log)}</details>` : ''}
    ${oldRuns.length ? `<h2>Earlier edition</h2><p>These journals are available here. Start a new week to use the updated game rules.</p>
      ${oldRuns.map(run => `<details><summary>${esc(run.name)} · ${run.incomplete ? 'Unfinished week' : 'Completed week'}</summary>${entries(run.entries)}</details>`).join('')}` : ''}
    <div class="actions">${button('Back to play', 'back', 'primary')}${button('Start another week', 'new')}</div>
  </section>`;
}

function workshop() {
  const options = Object.entries(CUSTOM_PATTERNS).map(([id, [label]]) => `<option value="${id}">${esc(label)}</option>`).join('');
  return `<section class="panel roomy workshop"><p class="kicker">Card workshop</p><h1 tabindex="-1">Build a situation</h1>
    <p class="lead">Make a small fictional scene. Give the character two reasonable ways to respond.</p>
    <details><summary>See a worked example</summary><p>A storm cancels a park visit. A character suddenly has a free afternoon.</p>
      <ul><li>Make time with someone · 1 block</li><li>Keep the afternoon open · Free</li></ul></details>
    <form id="workshop-form">
      <label>Card title<input name="title" maxlength="50" required></label>
      <label>Fictional situation<textarea name="situation" maxlength="180" required></textarea></label>
      <p>Use imaginary details and leave real names and health information out of the card.</p>
      ${[0, 1].map((i) => `<div class="selectors"><label>Response ${i + 1}<select name="pattern${i}">${options}</select></label>
        <label>Spare-time cost<select name="cost${i}"><option value="0">Free</option><option value="1" selected>1 block</option><option value="2">2 blocks</option></select></label></div>`).join('')}
      <button class="primary" type="submit">Save practice card</button><p id="workshop-status" role="status">${esc(workshopMessage)}</p>
    </form>
    <div class="section-heading"><h2>My test deck</h2></div><p>Unverified fictional cards. This deck stays in this browser.</p>
    ${custom.length ? custom.map(card => `<div class="notice"><strong>${esc(card.title)}</strong><p>${esc(card.situation)}</p>
      <div class="actions">${button('Test this card', 'test:' + card.id)}${button('Remove card', 'remove:' + card.id, 'quiet')}</div></div>`).join('') : '<p>Your saved practice cards will appear here.</p>'}
    ${button('Back to play', 'back')}
  </section>`;
}

function render(focus = false) {
  if (screen === 'home') app.innerHTML = home();
  else if (screen === 'past') app.innerHTML = compareView();
  else if (screen === 'workshop') app.innerHTML = workshop();
  else if (state?.phase === 'summary') app.innerHTML = summary();
  else if (state) {
    const view = { event: eventView, feedback: feedbackView, plan: planView }[state.phase];
    app.innerHTML = `${rail()}<div class="game-layout">${view()}${dock()}</div>`;
  } else {
    screen = 'home';
    app.innerHTML = home();
  }
  document.body.dataset.screen = screen;
  if (!disk && (screen === 'game' || screen === 'home')) {
    const message = document.createElement('p');
    message.className = 'storage-message';
    message.textContent = 'Saving is unavailable. Keep this tab open to continue your week.';
    app.prepend(message);
  }
  const audioButton = document.querySelector('[data-action="audio"]');
  audioButton.textContent = sound ? 'Sound on' : 'Sound off';
  audioButton.setAttribute('aria-pressed', String(sound));
  if (focus) {
    const heading = app.querySelector('h1[tabindex]') || app;
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }
}

function canReplace() {
  return !state || state.phase === 'summary' || window.confirm('Replace this unfinished week? You can continue it by choosing Cancel.');
}

function beginWeek(replacement) {
  const next = Engine.start(replacement);
  if (!next || !canReplace()) return;
  if (state?.phase === 'summary') {
    pastRuns.unshift(state);
    pastRuns.splice(10);
  }
  state = next;
  played = true;
  screen = 'game';
  save();
  render(true);
  playSound('turn');
}

function gameAction(type, value) {
  if (!state || !Engine.dispatch(state, type, value)) return;
  save();
  if (type === 'support') {
    help();
    say('The character asked a trusted adult. No blocks used.');
    return;
  }
  render(type !== 'pick');
  if (type === 'pick') {
    const target = app.querySelector('.choice:not(:disabled)') || app.querySelector('[data-action="next"]');
    target?.focus({ preventScroll: true });
    say(state.last.text + ' ' + state.time + ' blocks left.');
  }
  if (type === 'next') {
    if (state.phase === 'summary') playSound(state.progress.every(value => value === 2) ? state.person.artifact : 'finish');
    else playSound(state.notes.some(entry => entry.kind === 'delayed') ? 'reveal' : 'turn');
  } else if (type === 'pick') playSound(state.last.kind === 'project' ? 'build' : 'spend');
  else if (type === 'decide' || type === 'pass') playSound('flip');
}

function reflectionText() {
  const { link, outside, delayed } = highlights(state.log);
  const reply = state.log.find(entry => entry.day === outside?.day && entry.kind === 'decision');
  const evidence = [link, outside, reply, delayed].filter((entry, i, all) => entry && all.indexOf(entry) === i &&
    Engine.card({ ...state, day: entry.day }).category !== 'custom');
  return `BALANCE · ${state.person.name}’s fictional week\n\n` +
    REFLECTION.map((question, i) => `${i + 1}. ${question}`).join('\n\n') + '\n\nFrom the journal\n' +
    evidence.map(entry => `Day ${entry.day} — ${entry.title}. ${entry.text}`).join('\n');
}

async function copyReflection() {
  const status = document.querySelector('#copy-status');
  const text = reflectionText();
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Prompts and examples copied.';
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Prompts and examples to copy');
    status.replaceChildren('Select and copy the text below. ', field);
    field.focus();
    field.select();
  }
}

function downloadReflection() {
  const url = URL.createObjectURL(new Blob([reflectionText()], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'balance-reflection.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function action(name) {
  const [type, arg] = name.split(':');
  if (!['read', 'audio'].includes(type)) speech?.cancel();
  if (type === 'audio') {
    sound = !sound;
    if (!sound) currentSound?.pause();
    else playSound('flip');
    save();
    const toggle = document.querySelector('[data-action="audio"]');
    toggle.textContent = sound ? 'Sound on' : 'Sound off';
    toggle.setAttribute('aria-pressed', String(sound));
  } else if (type === 'read') readAloud();
  else if (type === 'help') help();
  else if (type === 'journal') showDialog('Decision journal', entries(state.log.filter(entry => entry.kind !== 'start')));
  else if (type === 'copy') copyReflection();
  else if (type === 'download') downloadReflection();
  else if (type === 'start') beginWeek(Engine.makeWeek(selected, mode, { first: !played }));
  else if (type === 'same') beginWeek(state.week);
  else if (type === 'test') {
    const card = custom.find(entry => entry.id === arg);
    if (card) beginWeek(Engine.makeWeek(state?.person.id || selected || 'ari', 'standard', { custom: card }));
  } else if (type === 'remove') {
    if (window.confirm('Remove this practice card?')) {
      custom = custom.filter(card => card.id !== arg);
      save();
      render(true);
    }
  } else if (['decide', 'pass', 'plan', 'pick', 'next', 'support'].includes(type)) {
    gameAction(type, type === 'decide' ? Number(arg) : arg);
  } else {
    if (type === 'select') {
      selected = arg;
      playSound('flip');
    }
    if (type === 'mode') mode = arg;
    if (['home', 'new', 'busy'].includes(type)) {
      screen = 'home';
      if (type !== 'home') mode = type === 'busy' ? 'challenge' : 'standard';
    }
    if (type === 'resume' || type === 'back') screen = state ? 'game' : 'home';
    if (type === 'past') {
      journalA = 0;
      journalB = bank().length > 1 ? 1 : 0;
      screen = 'past';
    }
    if (type === 'workshop') {
      screen = 'workshop';
      workshopMessage = '';
    }
    const keepFocus = ['select', 'mode'].includes(type);
    render(!keepFocus);
    if (keepFocus) app.querySelector(`[data-action="${name}"]`)?.focus({ preventScroll: true });
    if (['new', 'busy'].includes(type)) document.querySelector('#pick-title').scrollIntoView({ block: 'start' });
  }
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  event.preventDefault();
  action(target.dataset.action);
});

app.addEventListener('change', event => {
  if (!event.target.dataset.compare) return;
  const side = event.target.dataset.compare;
  if (side === 'a') journalA = Number(event.target.value);
  else journalB = Number(event.target.value);
  render();
  app.querySelector(`[data-compare="${side}"]`)?.focus({ preventScroll: true });
});

app.addEventListener('submit', event => {
  if (event.target.id !== 'workshop-form') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const id = 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const card = Engine.customCard({ id, title: form.get('title'), situation: form.get('situation'),
    choices: [0, 1].map(i => ({ pattern: form.get('pattern' + i), cost: Number(form.get('cost' + i)) })) });
  const status = document.querySelector('#workshop-status');
  if (!card) {
    status.textContent = 'Give the card a title and a situation. Pick two different responses. Keeping the afternoon open is free.';
    return;
  }
  if (custom.length >= 20) {
    status.textContent = 'Your deck has 20 cards. Remove one before adding another.';
    return;
  }
  custom.push(card);
  workshopMessage = 'Card saved. Choose “Test this card” to play it.';
  save();
  render();
  document.querySelector(`[data-action="test:${id}"]`)?.focus();
});

dialog.addEventListener('close', () => speech?.cancel());
render();
