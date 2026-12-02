# BALANCE — Growing up is complicated
Grade 5 · Who We Are · Week 4: Everything Is Connected

## Launch

This is a complete static browser application, not a quiz. Open `index.html` in a browser after extracting the folder (or serve the folder locally). For Cloudflare Pages, use direct upload of the folder or ZIP; `index.html`, `style.css`, `content.js`, `engine.js` and `app.js` must sit at the site root. No build command, environment variables, backend, account, third-party libraries or external requests are required by the application. If using a Git-connected project, choose no framework, no build step, and the directory containing `index.html` as the output. A standalone HTML version is also supplied separately for testing or offline use. Local file storage behavior varies by browser; prefer a hosted URL for class.

**Before class:** open the deployed URL on a representative student device, complete Day 1, verify that refresh keeps progress and that the card creator works. Check the school’s local device policies. Share the single URL on your normal class platform. Do not require accounts or student names. Optional read-aloud requires a device-local English speech voice; availability differs by device. No actual student playtest or deployment was performed here.

## Teacher launch (maximum five minutes)

> Today you are playing a strategy game, not taking a quiz. You will guide a fictional young person through seven days. You will have chances to do things you enjoy, unexpected challenges, and choices about how to spend your time.
>
> There are four indicators: physical means your body and energy; emotional means feelings and coping; social means relationships and belonging; cognitive means thinking and learning. These are imaginary game bars, not real measurements of health.
>
> Pick any character. Start a standard week. Every day, read the situation and choose a response. Some choices cost time. Then choose activities with the time you have left, or end the day. Basic care is included; you can ask for help without earning anything. Watch how choices influence more than one area, and look for effects that show up tomorrow.
>
> There is no perfect way to live and no perfect score. Sometimes things happen that the character cannot control. You can pass a card or use Help & strategy. After you finish, try another character or the busy week, replay the same week with a new strategy, or invent a card and test it. You do not need to ask me what to do next. If a real concern comes up, you can talk privately to a trusted adult.
>
> In the last five minutes, complete the three short reflection questions about your fictional character. Copy them to our usual class space or save the text file.

### 60-minute lesson

| Time | Student experience | Teacher |
| --- | --- | --- |
| 0–5 | Launch, open link, select character | Model only first decision if needed |
| 5–20 | First week, standard mode | Individual assessments |
| 20–35 | Second week, new character or same-week experiment | Individual assessments |
| 35–55 | Busy week, compare journeys, design and test a card, or further gameplay | Individual assessments |
| 55–60 | Complete three-question reflection, copy or save | Give a closing cue |

Pacing is an estimate, not measured with Grade 5 students. Students may finish a run faster; the extension menu is available immediately. If someone has difficulty, have them read the Quick Start, use the help panel, or ask a nearby peer about a control (each student plays individually). If devices fail, students can write a fictional event with two reasonable choices and explain how each might affect two dimensions.

### Individual reflection

1. Describe a decision that influenced two or more areas of wellbeing. Explain the connection.
2. Describe something outside the character’s control. How did the character respond?
3. What would you try differently in another week, and why?

The in-game decision journal supports this reflection; it is not a grading instrument. No points, health values, game achievements, or character difficulties should be used as evidence of a student's personal wellbeing or academic grade. Evaluate the explanation if needed, not the outcome. Do not require personal disclosure. Follow normal school safeguarding procedures for any actual concerns.

## Game rules and design rationale

- Seven turns, one per simulated day. The first-ever run uses the game-night event on day 1; the remaining six event categories are shuffled. Later runs shuffle all seven categories and draw a random card from each. The categories are opportunity, everyday life, growing & changing, relationships, feelings & thinking, media & influence, and life happens. Positive and difficult events are mixed. Custom mode replaces one non-outside event with a random local custom card. No repeats in a run.
- Five characters have different starting circumstances and one voluntary mission: make progress on a project, explore a hobby, or build connections on at least three different days. Missions are deliberately modest, not clinical measures. A choice or activity with the matching tag advances the mission once per day. A busy week has two discretionary time tokens on days 3 and 5; all other days have three.
- Each day opens with any ordinary daily changes, queued effects, at most one cross-dimension effect, and any unavoidable event effect. Then the player selects one event decision (cost 0–2 tokens). A pass has no additional effect. The current situation's practical guidance and adult support are always accessible for no tokens. After feedback, spend remaining tokens on distinct activities, one each, or finish the day. Ordinary meals, basic hygiene, sleep and essential care are not purchases.
- Indicators use invented 0–10 values. Displayed pips and labels (needs attention, steady, supported) are not health scores. All values are bounded. Positive changes to a value already at 7 or higher are limited to +1 per effect. Beginning on day 2, routine demands decrease values by 1 when above 3, or 2 when above 7. This prevents permanent full bars while avoiding a forced decline in a struggling area. It is a game balancing rule, not a biological model.
- Delayed effects apply the following morning and are announced when selected. If the lowest indicator is at or below 3 after delayed effects, a possible chain reaction affects one connected area by −1 (physical or emotional → cognitive; social or cognitive → emotional). Only one such cross-effect per day; ties resolve in vector order. Day 7's queued effects are described in the closing summary rather than applied beyond the playable week.
- Each event outcome has a short explanation. Effects are authored as possible fictional outcomes, not guaranteed real-world consequences. There is no numerical victory threshold, leader board, punitive failure or permanent lockout. The weekly mission, distinct activities, decision history and observed connections give players goals without treating wellbeing as performance.
- The cost mechanic creates opportunity costs, while different starting states and delayed effects make some options more useful in particular circumstances. Some safety or help-seeking options are intentionally free and strong: making help scarce for the sake of balance would teach the wrong lesson. A player can choose mostly free actions; there is no score to exploit, and more expensive decisions sometimes provide unique experiences or benefits. The design does not claim all options are mathematically equally strong. Random outcomes are kept simple; replaying the exact same week allows a controlled comparison of different decisions.
- Extension: local card creator (two decisions, time cost, preset effect vectors, explanation and advice). No sharing, import/export or server moderation. Use only fictional details. Custom content is not medically validated and must not be treated as health advice. The app escapes custom text and stores it on the local browser only. No shared public decks. Teacher may disable creator by removing its buttons if desired.

## File layout and Codex handoff

- `index.html` — semantic shell, help dialog, script order.
- `style.css` — responsive visual identity, reduced-motion support and focus styles.
- `content.js` — 38 complete events, 114 authored decisions, eight activities, five characters, goal and category definitions. All health content is editable here. Original fictional scenarios and simulation rules, not reproductions of the worksheets.
- `engine.js` — pure state engine, no storage or DOM.
- `app.js` — UI, local storage, event handlers, optional device-local read aloud, text reflection export, journal and local card creator.
- `tests.js` — standalone Node tests of engine invariants (`node tests.js`). Exclude README and tests from published files if desired.

### Data shape

The deck is a readable array of tuples. `V = [0,0,0,0]`. Effect order is always `[physical, emotional, social, cognitive]`. Cost is integer 0–2; effects are small integers. `null` indicates no delayed effect.

```js
// Event
[id, category, title, situation, unavoidableDelta, unavoidableExplanation,
  [ [choiceLabel, cost, immediateDelta, explanation, tomorrowDeltaOrNull,
      tomorrowExplanation, optionalGoalTags], ... ], supportNote]
// Activity
[id, emoji, title, delta, explanation, optionalGoalTag, optionalTomorrowDelta,
 optionalTomorrowExplanation]
// Character
[id, name, emoji, fictionalSituation, initialStats, goalTag]
```

State includes version, character, mode, goal, goalDays, stats, deck, day, phase (`event`, `feedback`, `plan`, `summary`), time/budget, used activity IDs, pending delayed effects, journal log, dayNotes, last feedback, supportSeen, and three reflection strings. `Engine.start` shuffles content; `Engine.startExact` keeps an exact deck for replay. `choose`, `pass`, `plan`, `activity`, `support`, `next`, and `report` implement the state machine. Calls in the wrong phase, repeat activities, or unaffordable choices are rejected. The UI persists the current state, up to 10 completed journeys and up to 20 local custom cards under `balance-v1` (localStorage). It gracefully continues in memory when storage is unavailable.

### Acceptance checklist

- A new player can select a character and reach day 1 without registration.
- A week progresses from event to feedback to activity planning to day end, seven times, then summary.
- An activity cannot be purchased twice on the same day; tokens never go negative; indicators stay in range. Support and passing cost zero.
- Delayed effects appear once the following morning. Exact replay uses identical event order and starting conditions.
- Busy-week budget is reduced only on days 3 and 5. Standard decks include every category. Custom decks retain a life-happens event.
- The summary includes concrete examples and an individual text reflection, with new/replay/compare/create choices.
- App contains no external network dependencies. Use readable text and labels as well as icons and color. All interactive elements are keyboard accessible; reduced motion preference is respected. No reliance on voice support.
- Before deployment, test actual browser localStorage, clipboard/download, and local voice on school devices. The browser harness tested UI in a rendered page with mocked storage because direct navigation was blocked by the environment; real origin storage was not independently tested.

## Content foundation and source map

The unit planner's Week 4 driving question is how one change can affect several areas of wellbeing. Its carry-forward evidence is an annotated chain with at least three factors plus a justified strategy. The game emphasizes Connection, Responsibility and Change; it is not a comprehensive reproductive biology review.

- [Grade 5 Unit 3 planner](https://docs.google.com/document/d/1jUNZGq_29SdTq657dUeVcYxQyBqLothjtdm0cvsrLF8/edit): Week 4 and the KUD alignment.
- [WA Health — Taking care of your body during puberty](https://drive.google.com/file/d/1JSu_mSK3GKvpD0b5ecyd5Lz4Jt2pABr6/view): everyday care, hygiene, sleep, movement, food and water; cards `sweat`, `acne`, `period`, `hunger`, `morning`, `noise`, personal-care activities.
- [WA Health — Managing emotions](https://drive.google.com/file/d/1Wg5AXMAAUwegx8EyCNh_1AV5OFiQCa_z/view): emotional intensity, body cues, calming, constructive thinking and solving problems; `anger`, `presentation`, `overload`, `message`, `borrow`.
- [WA Health — Responding to challenging situations](https://drive.google.com/file/d/1RJ40n9Ke6xY3hRpEltCjvTVfPALBPMlN/view): realistic optimism, setbacks, resilience and uncontrollable circumstances; `loss`, `rain`, `ill`, `schedule`, `practice`.
- [WA Health — Changes in relationships](https://drive.google.com/file/d/1eX-APuk4wNhx-NiKkZs_vBrHa9h5Toe6/view): positive and difficult relationship changes, naming feelings, calming and talking with others; `move`, `kindness`, `friend`, `identity`, `repair`, `gift`, `home`.
- [WA Health — Peer influence](https://drive.google.com/file/d/10RS9V-CH7--WDi2-if6vNgo59Ko-FtT2/view): belonging, positive influence, refusal, negotiation; `invite`, `peer`, `trend`, `team`.
- [WA Health — Messages about body image](https://drive.google.com/file/d/1H27uStSHPtvF5uN70IVG2u6VVtCCT6On/view): media influence and differences in development; `filter`, `claim`, `growth`, `acne`. No weight, appearance targets, calorie tracking or dieting instructions were used.
- [WA Health — Understanding consent (non-intimate)](https://drive.google.com/file/d/1eUhEAVok1-lsL5jkPfIQfobAFfmh6vA6/view): asking, giving and denying permission; trusted-adult support; `privacy`, `borrow`, `peer`.
- Primary Care Alberta, Teaching Sexual Health, *Staying Healthy in Puberty* (2025), pp. 2–3: personal-care guidance including skin care, period products, warmth for cramps, and trusted adults. *Advice Corner*, pp. 2–3, and *Puberty Changes and Reproduction*, pp. 2–3: social, emotional and physical changes; *Dear Chen Letter Writing*, p. 2 and p. 4: normalisation and help-seeking. These supplied resources informed original fictional scenarios; the game does not reproduce or modify their worksheets.

The original event stories, labels, effect numbers, logic, narrative outcomes, and graphics are design decisions, not government-supplied content. Keep the health explanations separate from the mechanics; never interpret effect sizes as evidence-based clinical quantities.
