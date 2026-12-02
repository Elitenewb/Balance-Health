# BALANCE

*Growing up is complicated.*

BALANCE is a seven-day life-management game for Grade 5. Pick a fictional character, fit a project around the rest of their life, and see how today’s choices and circumstances affect tomorrow.

## Run the game

Open `index.html` directly or start a local server from this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open [the local game](http://127.0.0.1:8765/). For Cloudflare Pages, publish the repository root with no build command and use the resulting site URL for the class. The five runtime files and `assets/` must be at the site root. The game uses no accounts or third-party requests. Sounds are off by default. Read-aloud uses a device-local English voice when one is available. Progress stays in the browser. Local file storage behaviour can vary, so test the hosted URL before class.

## Play and compare

New players start with Jay’s guided week. Monday introduces two responses with different time costs and gives Jay a visible goal: build a co-op level for Saturday’s playtest. Later days add more options and show how decisions carry forward. Finishing the guided week unlocks the four other characters. Finishing a standard week unlocks Busy Week.

Each week features one situation per day across seven themes. You can respond or pass. A response can change what is happening right now or create an effect for tomorrow. Three blocks of spare time are available on an ordinary day. Busy Week has two blocks on Wednesday and Friday. Meals, water, basic care, safety and trusted-adult support are available without spending any blocks.

Each project has six steps across three stages. Stages open on Monday, Wednesday and Friday and remain available as the week goes on. A small project session reveals one step of the picture. A full session reveals two steps, and a clear plan, extra energy, confidence or an available collaborator can make it fit into a single block when the stage calls for it. Saturday’s open table costs one block and gives different feedback on an idea, a draft or a finished project. You can spend spare time on leisure and leave time unused. The Sunday showcase puts project progress, Saturday’s result and a key effect up front. The decision journal and reflection are available below.

The exact replay repeats the original character, starting conditions, event order and time budgets. After another run, Compare Journeys puts decisions and consequences side by side. The optional Card Workshop saves fictional cards locally and supports testing one selected card during a week. Reflection copy and download include prompts and examples from the authored game world. They exclude free-text practice cards and collect no personal answers.

## Classroom use

Give students up to five minutes to launch. “Start with Jay and see if you can get their level to the Saturday playtest. Look at how many blocks each choice leaves you and watch what changes tomorrow. Help is always available.” Then let students play independently. Suggest trying a different strategy with the same week, choosing another character, exploring Busy Week or testing a practice card as they finish. Finish with one three-factor chain from the character’s journal and an explanation of a strategy. Evaluate the explanation. Project progress and wellbeing conditions are fictional.

The target is a first decision within 2–3 minutes and a 10–15 minute week. Before classroom rollout, try the hosted URL on a representative school device. Observe time to the first choice, week duration and requests for help. Give students a visible choice between starting another week, exploring an extension and stopping. Use the journal to check whether they can explain a chain and justify a strategy. Pacing, independence and voluntary replay still need a Grade 5 pilot.

## Implementation and checks

- `content.js` holds all 38 scenarios, the five projects, condition labels, activities and language for support and reflection.
- `engine.js` contains the pure rules. Each run stores a versioned week definition and action history. The engine restores by validating and replaying the history, including version 2 weeks. The browser saves the current run, up to ten prior runs, twenty workshop cards, unlocks and the sound setting under `balance-v2`. A blocked store falls back to memory. Existing `balance-v1` journals are available under Earlier Edition and the original key remains intact.
- `app.js`, `index.html` and `style.css` render the experience. Custom text is rendered as text, and safe response patterns supply effects and explanations. User-authored cards stay on the device. No analytics are included.
- When changing the HTML, JavaScript or CSS for a release, update the shared asset version in `index.html` so cached files stay in sync.
- Run `node tests.js` for deck, budget, support, pass, sequencing, save, replay, workshop and Saturday opportunity checks across 1,750 strategy simulations. Simulation measures the range of mechanical outcomes and does not measure student engagement.

The 18 compressed WebP illustrations in `assets/art/` were made with built-in ImageGen. The shared prompt called for sharply faceted low-poly 3D, graphite midnight, cobalt, acid chartreuse and lilac under hard studio lighting, with no lettering. Subjects were the isometric school campus, five students with their project objects, five project-object still lifes, and seven scene still lifes for opportunities, routines, care, conversation, thinking, media and rain. The 11 MP3s in `assets/sound/` were generated locally with synthesised oscillators and shaped noise. They include six interface cues and five character-project motifs.

## Educational sources

The authoritative product brief is `BALANCE-CODEX-KNOWLEDGE-BASE.md`. Core sources include the school’s [Grade 5 Unit 3 planner](https://docs.google.com/document/d/1jUNZGq_29SdTq657dUeVcYxQyBqLothjtdm0cvsrLF8/edit), [Western Australia Department of Health learning activities](https://gdhr.wa.gov.au/learning-activities) and [Primary Care Alberta teaching activities](https://teachingsexualhealth.ca/teachers/type/approved-learning-activities/). The original fictional situations apply their educational ideas. Game timing and outcomes are authored mechanics.
