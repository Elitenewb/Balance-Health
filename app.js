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
let mode = 'standard';
let journalA = 0;
let journalB = 1;
let sound = stored?.sound === true;
let currentSound = null;
let workshopMessage = '';
let custom = list(stored?.custom).slice(0, 20).map(Engine.customCard).filter(Boolean);
const pastRuns = list(stored?.past).slice(0, 10).map(Engine.restore).filter(run => run?.phase === 'summary');
const finishedRuns = [state, ...pastRuns].filter(run => run?.phase === 'summary');
let starterFinished = stored?.starterFinished === true || finishedRuns.some(run => run.week.mode === 'starter');
let standardFinished = stored?.standardFinished === true ||
  finishedRuns.some(run => run.week.version >= 3 && run.week.mode === 'standard' && !run.week.custom);
let selected = starterFinished ? state?.person.id ?? 'jay' : 'jay';
const blocks = count => count + (count === 1 ? ' block' : ' blocks');
const projectSteps = progress => progress.reduce((sum, value) => sum + value, 0);
const roughCues = new Set(['tired', 'distracted', 'sore', 'worried', 'disconnected']);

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
      past: pastRuns.map(Engine.snapshot), sound, starterFinished, standardFinished, custom }));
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
        <div class="actions"><a class="primary" href="#pick">${starterFinished ? 'Choose a character' : 'Meet Jay'} <span aria-hidden="true">↓</span></a>${continuation}</div>
      </div>
      <div class="hero-art">${art('cover', { eager: true })}</div>
    </section>
    <section class="pick-area" id="pick" aria-labelledby="pick-title">
      <div class="section-heading"><div><h2 id="pick-title">${starterFinished ? 'Choose your character' : 'Start with Jay'}</h2>
        <p>${starterFinished ? 'Try another project or take Jay through a new week.' : 'Build a co-op level. Finish Jay’s guided week to unlock four more characters.'}</p></div>
      <div class="actions compact">${state || bank().length || oldJournals().length ? button('Past journeys', 'past') : ''}
        ${starterFinished || custom.length ? button('Card workshop', 'workshop') : ''}</div></div>
      <div class="character-grid">
        ${[...CHARACTERS].sort((a, b) => Number(b.id === 'jay') - Number(a.id === 'jay')).map(person => {
          const locked = !starterFinished && person.id !== 'jay';
          return `<button type="button" class="character" data-action="select:${person.id}" aria-pressed="${selected === person.id}"
            ${locked ? 'disabled' : ''}>
            <span class="character-art">${art(person.id)}<span class="portrait-arrow" aria-hidden="true">${locked ? '🔒' : '↗'}</span></span>
            <span class="character-info"><strong>${person.name}</strong><span>${person.project}</span>
              ${locked ? '<span class="character-status">Locked</span>' : ''}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="launch">
        ${starterFinished ? `<div class="modes" role="group" aria-label="Choose a week">
          ${button('Standard week', 'mode:standard', 'mode', `aria-pressed="${mode === 'standard'}"`)}
          ${button(standardFinished ? 'Busy week' : 'Busy week · Locked', 'mode:challenge', 'mode',
            `aria-pressed="${mode === 'challenge'}" ${standardFinished ? '' : 'disabled'}`)}
        </div>
        <p>${mode === 'challenge' ? 'Two blocks on Wednesday and Friday.' : standardFinished ? 'Three spare-time blocks a day.' : 'Finish a standard week to unlock Busy Week.'}</p>` : ''}
        ${button(starterFinished ? 'Start ' + CHARACTERS.find(person => person.id === selected).name + '’s week →' : 'Play Jay’s guided week →', 'start', 'primary')}
      </div>
    </section>`;
}

function tokens(time, budget) {
  return `<div class="time" aria-label="${time} of ${budget} spare-time blocks left">
    <span class="token-row" aria-hidden="true">${Array.from({ length: budget }, (_, i) => `<i class="${i < time ? 'filled' : ''}"></i>`).join('')}</span>
    <strong>${blocks(time)} left</strong></div>`;
}

function rail() {
  return `<div class="week-rail">
    <div class="day-label"><strong>${weekdays[state.day - 1]}</strong><span>Day ${state.day} of 7</span></div>
    <ol class="days" aria-label="Week progress">${weekdays.map((day, i) =>
      `<li ${i + 1 === state.day ? 'aria-current="step"' : ''} class="${i + 1 < state.day ? 'done' : ''}">${day}</li>`).join('')}</ol>
    ${tokens(state.time, state.week.budgets[state.day - 1])}
    <a class="mobile-project" href="#project-name">${state.person.name}’s project <span>${projectSteps(state.progress)} / 6 steps ↓</span></a></div>`;
}

function phaseRail() {
  return `<ol class="phase-rail" aria-label="Today’s steps">${[
    ['event', 'Choose a response'], ['feedback', 'See what changed'], ['plan', 'Use your blocks']
  ].map(([phase, label], i) => `<li ${state.phase === phase ? 'aria-current="step"' : ''}>
    <span aria-hidden="true">${i + 1}</span>${label}</li>`).join('')}</ol>`;
}

function cueChip(code) {
  const [dimension, label] = CUES[code];
  return `<span class="cue cue-${dimension}${roughCues.has(code) ? ' cue-challenge' : ''}"><span aria-hidden="true"></span><strong>${esc(label)}</strong>
    <small>${DIMENSIONS[dimension][0]}</small></span>`;
}

function stageList(person, progress, day) {
  const activeStage = progress.findIndex(value => value < 2);
  return `<ol class="milestones">${person.stages.map(([name], i) => {
    const current = progress[i];
    const active = day && i === activeStage && day >= Engine.stageDays[i];
    return `<li class="${current === 2 ? 'complete' : active ? 'active' : ''}" ${active ? 'aria-current="step"' : ''}>
      <span>${current === 2 ? '<span class="stage-check" aria-hidden="true">✓ </span>' : ''}${esc(name)}</span>
      <span class="steps"><span class="visually-hidden">${current} of 2 steps</span>
        <i aria-hidden="true" class="${current >= 1 ? 'on' : ''}"></i><i aria-hidden="true" class="${current === 2 ? 'on' : ''}"></i>
      </span></li>`;
  }).join('')}</ol>`;
}

function artifact(person, progress, big = false, revealed = -1) {
  return `<div class="artifact ${big ? 'artifact-big' : ''}">
      ${art(person.artifact)}
      <div class="artifact-stages" aria-hidden="true">${progress.map((count, i) =>
        `<i class="piece-${count}${i === revealed ? ' just-revealed' : ''}"></i>`).join('')}</div>
    </div>`;
}

function dock() {
  const current = Object.values(state.conditions);
  const forecast = Engine.forecast(state);
  const guided = state.week.mode === 'starter';
  return `<aside class="dock">
    <section class="panel project-dock" aria-labelledby="project-name">
      <div class="person">${art(state.person.id, { eager: false })}<span><strong>${state.person.name}</strong><small>Weekly project</small></span></div>
      <h2 id="project-name" tabindex="-1">${state.person.project}</h2>
      ${artifact(state.person, state.progress, false, state.last?.stage)}
      <div class="project-meter"><span>Project progress</span><strong>${projectSteps(state.progress)} / 6 steps</strong></div>
      ${stageList(state.person, state.progress, state.day)}
      ${state.day < forecast.openTableDay ? `<p class="upcoming"><strong>Saturday</strong> · ${guided ? 'Playtest the level' : 'Share at the open table'}</p>` : ''}
    </section>
    ${!guided || state.day > 1 ? `<section class="panel conditions"><h2>What’s affecting today</h2>
      ${current.length ? current.map(condition => cueChip(condition.code)).join('') : '<p>Things are fairly steady today.</p>'}
    </section>` : ''}
    ${button('Open decision journal', 'journal', 'secondary journal-button')}
  </aside>`;
}

function choice(item, action, cls = '', detail = '') {
  const disabled = item.cost > state.time;
  return `<button type="button" class="choice ${cls}" data-action="${action}" ${disabled ? 'disabled' : ''}>
    <span><strong>${esc(item.label)}</strong><small>${esc(detail || item.preview)}</small></span>
    <span class="choice-meta"><span class="cost">${item.cost === 0 ? 'Free' : blocks(item.cost)}</span>
      <small>${disabled ? 'Needs more time' : blocks(state.time - item.cost) + ' left'}</small></span>
  </button>`;
}

function chain(steps) {
  return `<ol class="chain" aria-label="Connection">${steps.map(step =>
    `<li><span>${esc(step)}</span></li>`).join('')}</ol>`;
}

function cueRow(codes) {
  return codes.length ? `<div class="cue-row">${codes.map(cueChip).join('')}</div>` : '';
}

function dayNotes() {
  const delayed = state.notes.filter(note => note.kind === 'delayed');
  return delayed.length ? `<section class="carryover" aria-label="From yesterday">${delayed.map(note =>
    `<div class="carryover-item ${note.cues.some(code => roughCues.has(code)) ? 'has-challenge' : ''}">
      <span class="kicker">From yesterday</span><strong>${esc(note.title)}</strong>
      <p>${esc(note.text)}</p>${cueRow(note.cues)}</div>`).join('')}</section>` : '';
}

function eventView() {
  const card = Engine.card(state);
  const image = card.category === 'custom' ? 'routine' : card.category;
  const firstDay = state.week.mode === 'starter' && state.day === 1;
  return `<section class="panel scene readable">
     <div class="scene-banner">
      ${art(image, { eager: true })}
      <div class="scene-copy"><p class="kicker">${esc(CATEGORIES[card.category])}</p>
        <h1 tabindex="-1">${esc(card.title)}</h1>
        ${card.category === 'custom' ? '<span class="pill">Unverified fictional practice card</span>' : ''}
        <p>${esc(card.situation)}</p>
      </div>
     </div>
     <div class="scene-body">
        ${firstDay ? '<p class="mission"><strong>Jay’s goal</strong> Build all 3 parts and playtest the level on Saturday.</p>' : ''}
        ${dayNotes()}
        ${card.opening ? `<p class="scene-context">${card.category === 'outside' ? '<strong>Outside your control</strong> ' : ''}
          ${esc(card.opening.text)}</p>` : ''}
        <div class="decision-zone">
          <div class="prompt"><h2>What will ${state.person.name} do?</h2>
            ${firstDay ? '<p>Blocks are spare time. Save 2 to map the whole level today.</p>' : ''}</div>
          <div class="choice-list">${card.choices.map((item, i) => choice(item, 'decide:' + i)).join('')}</div>
          <div class="subactions">${button('Skip this situation', 'pass', 'quiet')}${button('Get help', 'help', 'quiet')}</div>
        </div>
     </div>
   </section>`;
}

function projectFit(options) {
  const full = options.find(option => option.id === 'full');
  if (!state.time && options.some(option => option.kind === 'project')) {
    return `<p class="fit blocked"><strong>No project time left today.</strong>
      ${state.day < 7 ? 'The stage will be here tomorrow.' : ''}</p>`;
  }
  if (!full) return '';
  const link = Engine.connection(state, full);
  const reason = full.reason && CUES[full.reason.code][1];
  const title = full.cost > state.time
    ? 'Only one project step fits today'
    : full.cost === 1 ? 'Two project steps fit in 1 block' : 'Two project steps take 2 blocks';
  return `<div class="fit ${full.cost > state.time ? 'blocked' : full.cost === 1 ? 'boost' : ''}">
    <strong>${title}</strong>${full.cost > state.time ? '<p>The full session needs 2 blocks. A small step takes 1.</p>' :
      reason ? `<p>${esc(reason)} · ${esc(full.preview)}</p>` : ''}
    ${link ? `<details><summary>See the connection</summary>${chain(link.steps)}</details>` : ''}
    </div>`;
}

function tomorrowEffect(entry) {
  const pending = state.pending.find(effect => effect.cause === entry.id);
  if (!pending) return '';
  const challenging = pending.cues.some(code => roughCues.has(code));
  const known = pending.cues.includes('tired') && pending.cues.includes('distracted');
  return `<div class="tomorrow-effect ${challenging ? 'has-challenge' : ''}">
    <span class="kicker">${state.day === 7 ? 'After Sunday' : 'Tomorrow'}</span>
    <strong>${esc(known ? 'Less sleep → low energy → harder to focus' : pending.text)}</strong>
    </div>`;
}

function feedbackView() {
  const last = state.last;
  const options = Engine.plans(state);
  return `<section class="panel scene feedback readable">
    <div class="scene-body">
      <p class="kicker">Your choice</p><h1 tabindex="-1">${esc(last.title)}</h1>
      <div class="result-box">
        <div class="result-heading"><h2>What changed</h2><span>${last.cost ? '−' + blocks(last.cost) : 'No blocks used'} · ${blocks(state.time)} left</span></div>
        <p>${esc(last.text)}</p>
        ${cueRow(last.cues)}
      </div>
      ${tomorrowEffect(last)}
      ${projectFit(options)}
      <div class="actions">${button(state.time ? 'Use your remaining blocks →' : 'Wrap up today →', 'plan', 'primary')}</div>
    </div>
  </section>`;
}

function planFeedback(last) {
  if (last.kind === 'project') {
    const finished = state.progress.every(value => value === 2);
    return `<div class="build-feedback" tabindex="-1">
      ${artifact(state.person, state.progress, false, last.stage)}
      <div><p class="kicker">+${last.steps} project ${last.steps === 1 ? 'step' : 'steps'}</p>
        <strong>${finished ? 'Project complete!' : last.stageComplete ? esc(state.person.stages[last.stage][0]) + ' ✓' : 'New piece revealed'}</strong>
        <p>${esc(last.text)}</p>
      </div>
    </div>`;
  }
  return `<div class="result-box activity-feedback" tabindex="-1">
    <div class="result-heading"><h2>${esc(last.title)}</h2><span>−${blocks(last.cost)}</span></div>
    <p>${esc(last.text)}</p>${cueRow(last.cues)}
  </div>${tomorrowEffect(last)}`;
}

function planView() {
  const options = Engine.plans(state);
  const projectOptions = options.filter(option => option.kind === 'project');
  const leisure = options.filter(option => option.kind === 'activity');
  const forecast = Engine.forecast(state);
  const last = state.last;
  const share = leisure.find(option => option.id === 'showcase');
  const standard = state.week.mode !== 'starter';
  const nextDay = state.day === 7 ? 'See how the week went →' : 'Start ' + weekdays[state.day] + ' →';
  return `<section class="panel scene readable plan">
    <div class="scene-body">
      <p class="kicker">Today’s plan</p><h1 tabindex="-1">${state.time ? `You have ${blocks(state.time)} left` : 'Today’s blocks are used'}</h1>
      ${last && ['activity', 'project'].includes(last.kind) ? planFeedback(last) : ''}
      ${state.day === forecast.openTableDay && !state.used.includes('showcase') ? `<p class="mission open-table">
        <strong>Open table · Today only</strong> ${share && state.time ? 'Leave 1 block to get feedback on what you bring.' : 'The open table needs 1 block.'}</p>` : ''}
      ${state.time > 0 ? `<div class="plan-grid">
        ${projectOptions.length ? `<section class="plan-section build-zone"><h2>${esc(state.person.stages[projectOptions[0].stage][0])}</h2>
          ${projectFit(projectOptions)}
          <div class="choice-list">${projectOptions.map(item =>
            choice(item, 'pick:' + item.id, 'project-choice', item.steps === 1 && state.progress[item.stage] === 0
              ? '+1 step · Reveal part of the picture'
              : `+${item.steps} ${item.steps === 1 ? 'step' : 'steps'} · Finish this part of the picture`)).join('')}</div></section>` :
          !state.progress.every(value => value === 2) ? `<p class="project-pause">${state.worked ? 'One project session a day. Pick it up tomorrow.' :
            forecast.nextStage ? esc(forecast.nextStage.name) + ' opens ' + weekdays[forecast.nextStage.day - 1] + '.' : ''}</p>` : ''}
        ${leisure.length ? `<section class="plan-section activity-zone"><h2>${standard ? 'Other ways to use a block' : 'What else fits?'}</h2>
          <div class="choice-list">${leisure.map(item =>
          choice(item, 'pick:' + item.id, item.id === 'showcase' ? 'showcase-choice' : '')).join('')}</div></section>` : ''}
      </div>` : ''}
      <div class="day-end">
        <div>${state.day === 7 ? '<strong>Sunday showcase</strong>' : '<strong>Ready to move on?</strong>'}
        ${forecast.tomorrow === 2 ? '<p>Tomorrow is busy. You’ll have 2 blocks.</p>' :
          state.time > 0 ? '<p>You can leave spare time open.</p>' : ''}</div>
        ${button(nextDay, 'next', !state.time || state.day === 7 && !projectOptions.length ? 'primary' : 'secondary')}
      </div>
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
  const { name, progress, entries: log } = Engine.report(state);
  const score = projectSteps(progress);
  const completed = score === 6;
  const guided = state.week.mode === 'starter';
  const { link, outside, delayed } = highlights(log);
  const share = log.find(entry => entry.share);
  const missed = !share && score > 0;
  const challenge = log.find(entry => entry.kind === 'delayed' && entry.cues.some(code => roughCues.has(code)));
  const savedTime = log.find(entry => entry.kind === 'project' && entry.steps === 2 && entry.cost === 1);
  const turningPoint = challenge || savedTime || delayed || outside || link;
  const turningLabel = challenge ? 'A trade-off' : savedTime ? 'What helped' : delayed ? 'From one day to the next' :
    outside ? 'Outside your control' : 'What shaped the plan';
  const turningTitle = turningPoint?.kind === 'project' ? 'Two steps in one block' : turningPoint?.title;
  const turningDay = turningPoint?.kind === 'delayed'
    ? weekdays[log[turningPoint.cause - 1].day - 1] + ' → ' + weekdays[turningPoint.day - 1]
    : weekdays[turningPoint?.day - 1];
  const turningText = turningPoint?.kind === 'project'
    ? `${turningPoint.chain[0] === 'Starting point' ? name + '’s starting strengths' : '“' + turningPoint.chain[0] + '”'} helped ${name} fit a full project session into one block.`
    : turningPoint?.text;

  return `<div class="readable">
    <section class="summary-hero panel ${completed ? 'is-finished' : ''}">
      <div class="summary-art">${artifact(state.person, progress, true)}</div>
      <div class="summary-copy"><p class="kicker">Sunday showcase</p>
        <h1 tabindex="-1">${completed ? 'Project complete!' : score ? 'A draft takes shape' : 'Week wrapped!'}</h1>
        <div class="summary-score"><strong>${score}<span> / 6</span></strong><div>project steps<p>${esc(name)} · ${esc(state.person.project)}</p></div></div>
        ${stageList(state.person, progress)}
      </div>
    </section>
    <section class="week-recap" aria-label="How the week changed">
      <article class="recap-card ${share?.share === 'finished' ? 'recap-win' : missed ? 'recap-challenge' : ''}">
        <span class="kicker">Saturday open table</span>
        <h2>${share ? { finished: guided ? 'Level playtested!' : 'Finished project shared!', draft: 'Draft tested', idea: 'Idea pitched' }[share.share] : 'Open table missed'}</h2>
        <p>${share ? esc(share.text) : 'The open table was a one-day chance to get feedback.'}</p>
      </article>
      ${turningPoint ? `<article class="recap-card ${challenge ? 'recap-challenge' : savedTime ? 'recap-win' : ''}">
        <span class="kicker">${turningLabel} · ${turningDay}</span>
        <h2>${esc(turningTitle)}</h2><p>${esc(turningText)}</p>
        ${turningPoint.kind === 'delayed' ? cueRow(turningPoint.cues) : ''}
      </article>` : ''}
    </section>
    <section class="panel summary-actions">
      <div><h2>${guided ? 'Four characters unlocked' : !starterFinished ? 'Try Jay’s guided week' :
        state.week.mode === 'standard' && !state.week.custom && standardFinished ? 'Busy Week available' : 'Play another week'}</h2>
      <p>${guided ? 'Pick a new project and make more choices about how to spend your time.' :
        !starterFinished ? 'Finish Jay’s week to unlock the full roster.' :
        state.week.mode === 'standard' && !state.week.custom && standardFinished ? 'Try the same kind of week with fewer blocks on two days.' : ''}</p></div>
      <div class="actions">${button(guided ? 'Choose your next character →' : !starterFinished ? 'Play Jay’s guided week →' :
        state.week.mode === 'standard' && !state.week.custom && standardFinished ? 'Try Busy Week →' : 'Choose a character →',
        !starterFinished ? 'start' : !guided && state.week.mode === 'standard' && !state.week.custom && standardFinished ? 'busy' : 'new', 'primary')}
        ${button('Replay this exact week', 'same')}</div>
    </section>
  </div>
  <section class="week-details" aria-label="Review the week">
    <details><summary>Read the decision journal</summary>${entries(log.filter(entry => entry.kind !== 'start'))}</details>
    <details class="reflection"><summary>Reflect on your strategy</summary><ol>${REFLECTION.map(question =>
      `<li>${esc(characterText(question, state.person))}</li>`).join('')}</ol>
      <div class="actions">${button('Copy prompts & examples', 'copy')}${button('Save prompts & examples', 'download')}</div>
      <p id="copy-status" role="status"></p></details>
    <div class="actions">${button('Compare journeys', 'past')}${starterFinished || custom.length ? button('Card workshop', 'workshop') : ''}</div>
  </section>`;
}

const legacyJournalCopy = new Map([
  ['Cheer them on and keep afternoon plans', 'Cheer for the team and keep afternoon plans'],
  ['Join their activity', 'Join the group'],
  ['Thank them and arrange another time', 'Thank the classmate and arrange another time'],
  ['The friend explains they were busy.', 'The friend says, “I was busy.”'],
  ['Ask an adult to help them talk', 'Ask an adult to help with the conversation'],
  ['Calming the body may help the character explain their concern.', 'A moment to calm down can make it easier to explain the problem.'],
  ['Exploring interests can help someone learn about their identity.', 'Trying new activities can help people discover what matters to them.'],
  ['Family schedules sometimes change without the character choosing them.', 'A change in the family schedule is outside the character’s control.'],
  ['Thank them and make another plan together', 'Say thank you and make another plan together']
]);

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
      title: cut(legacyJournalCopy.get(entry?.title) ?? entry?.title, 150),
      text: cut(legacyJournalCopy.get(entry?.explanation) ?? entry?.explanation, 320)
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
    }).join('')}</div>`).join('')}</div>` : '<p>Complete two weeks and select both here to compare plans.</p>';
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
    app.innerHTML = `${rail()}<div class="game-layout"><div class="game-main">${phaseRail()}${view()}</div>${dock()}</div>`;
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
  selected = starterFinished ? state.person.id : 'jay';
  screen = 'game';
  save();
  render(true);
  playSound('turn');
}

function gameAction(type, value) {
  if (!state || !Engine.dispatch(state, type, value)) return;
  if (state.phase === 'summary') {
    if (state.week.mode === 'starter') starterFinished = true;
    if (state.week.version >= 3 && state.week.mode === 'standard' && !state.week.custom) standardFinished = true;
  }
  save();
  if (type === 'support') {
    help();
    say('The character asked a trusted adult. No blocks used.');
    return;
  }
  render(type !== 'pick');
  if (type === 'pick') {
    const feedback = app.querySelector('.build-feedback, .activity-feedback');
    feedback?.focus({ preventScroll: true });
    feedback?.scrollIntoView({ block: 'nearest' });
    say(state.last.text + ' ' + blocks(state.time) + ' left.');
  }
  if (type === 'next') {
    if (state.phase === 'summary') playSound(state.progress.every(value => value === 2) ? state.person.artifact : 'finish');
    else playSound(state.notes.some(entry => entry.kind === 'delayed') ? 'reveal' : 'turn');
  } else if (type === 'pick') playSound(state.last.share === 'finished' ? state.person.artifact : state.last.kind === 'project' ? 'build' : 'spend');
  else if (type === 'decide' || type === 'pass') playSound('flip');
}

function reflectionText() {
  const { link, outside, delayed } = highlights(state.log);
  const reply = state.log.find(entry => entry.day === outside?.day && entry.kind === 'decision');
  const evidence = [link, outside, reply, delayed].filter((entry, i, all) => entry && all.indexOf(entry) === i &&
    Engine.card({ ...state, day: entry.day }).category !== 'custom');
  return `BALANCE · ${state.person.name}’s fictional week\n\n` +
    REFLECTION.map((question, i) => `${i + 1}. ${characterText(question, state.person)}`).join('\n\n') + '\n\nFrom the journal\n' +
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
  else if (type === 'start') beginWeek(starterFinished
    ? Engine.makeWeek(selected, standardFinished ? mode : 'standard')
    : Engine.makeWeek('jay', 'starter'));
  else if (type === 'same') beginWeek(state.week);
  else if (type === 'test') {
    const card = custom.find(entry => entry.id === arg);
    if (card) beginWeek(Engine.makeWeek(starterFinished ? state?.person.id || selected : 'jay', 'standard', { custom: card }));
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
