# BALANCE

BALANCE is a seven-day life-management game for Grade 5. Guide one fictional character through a week of choices and get a project in front of people on Saturday.

## Run the game

Open `index.html` directly or start a local server from this directory.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open [the local game](http://127.0.0.1:8765/). To host the game as a static site, publish the repository root with no build command. The game uses local artwork and optional sound, and read-aloud uses an English voice installed on the device. Progress stays in the browser. Test the hosted URL on school devices because browser storage behavior can vary.

## Play and compare

Start with Jay’s co-op level or choose Ari, Sam, Mika or Noor. Each day offers one choice. The cards show what you gain and what could affect tomorrow’s options. The project board shows the pieces you’re ready to share and your partner’s commitment. For example, staying late at game night earns Mika’s offer, and Jay can build one fewer piece on Tuesday. Leaving after one round gives Jay time to build the first island that evening.

Saturday has two ways to meet the goal. Demo all six pieces, or test a working version with at least four pieces and a booked partner. You can also share a draft or an idea for feedback, or sit the showcase out. The Sunday decision sets a next step. The recap records the Saturday result, what shaped it, and the previous result for that character when available. Replay to try a different plan on the same week.

Trusted-adult support is always available from Help. The recap includes a decision journal and reflection prompts based on the fictional story.

## Classroom use

“Start with Jay. Try to get the full level in front of players or arrange a test with Mika. On Tuesday, see what your first choice changed.” After the week, ask students to trace how one decision helped or made a later goal harder. Have them identify something outside the character’s control and describe how they adapted. Evaluate their explanation.

Before using the game in class, try it on a representative device. Check whether students can identify Tuesday’s consequence and explain what shaped Saturday without opening the journal.

## Implementation and checks

- `content.js` holds the five authored weeks and project pieces.
- `engine.js` derives available choices and results from a versioned move history. `app.js` saves the current run, the most recent previous run per character, and sound preferences under `balance-v4`.
- Run `node tests.js` to check the content, fatigue, booking, Saturday thresholds, Sunday outcomes, and deterministic replay. It enumerates every weekday path for all five characters.
- Update the shared asset version in `index.html` when releasing HTML, JavaScript, or CSS changes.

The low-poly WebP illustrations were created with ImageGen. The MP3s were generated locally using synthesized oscillators and shaped noise.

## Educational sources

The fictional situations draw on the school’s [Grade 5 Unit 3 planner](https://docs.google.com/document/d/1jUNZGq_29SdTq657dUeVcYxQyBqLothjtdm0cvsrLF8/edit), [Western Australia Department of Health learning activities](https://gdhr.wa.gov.au/learning-activities), and [Primary Care Alberta teaching activities](https://teachingsexualhealth.ca/teachers/type/approved-learning-activities/). The timing and outcomes are authored game mechanics.
