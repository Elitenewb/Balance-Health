# BALANCE

BALANCE is a life-management game for Grade 5. Get a project ready for Saturday while following through on a promise to someone else.

## Run the game

Open `index.html` directly or start a local server from this directory.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open [the local game](http://127.0.0.1:8765/). To host the game as a static site, publish the repository root with no build command. The game uses local artwork and optional sound. Read-aloud uses an English voice installed on the device. Progress stays in the browser. Test the hosted URL on school devices because browser storage behavior can vary.

## Play and compare

Start with Jay’s co-op level or choose Ari, Sam, Mika, or Noor. Read the scene and make one decision a day. People and places have different schedules. Adding something to the project, testing whether it works, and keeping an appointment can take the same afternoon. If you agree on a new time before the appointment, the game follows the new plan.

By Friday, either check the starter and confirm your partner or sign up solo on the stated day and get the full version working. The host gives your table to the waiting list if both routes fall through. At the showcase you get one attempt. A stalled demo ends your turn at the table. The ending screen shows what happened and offers a replay or a recap of the choices that led there.

Trusted-adult support is available from Help. The recap includes a decision journal and reflection prompts.

## Classroom use

“Start with Jay. Before you choose on a day when two plans overlap, tell me which you’d give up and why.” After the showcase, ask students to explain what someone could do with their project, what happened to their promise, and which earlier decision changed either result. Try a replay with a different plan.

Before using the game in class, try it on a representative device. Watch for students who can explain their choice in advance and find a way to change what happens on a replay.

## Implementation and checks

- `content.js` holds five authored weeks, their opportunities, and the different outcomes. `engine.js` derives choices and results from a versioned choice history.
- `app.js` saves the current run, the most recent previous run per character, and sound preferences under `balance-v6`. The sound preference carries over. The new rules start with a fresh run.
- Run `node tests.js` to enumerate every weekday path, test the showcase choices and commitment outcomes, and check replay at each step.
- Update the shared asset version in `index.html` when releasing HTML, JavaScript, or CSS changes.

The low-poly WebP illustrations were created with ImageGen. The MP3s were generated locally using synthesized oscillators and shaped noise.

<details>
<summary>ImageGen prompt for the empty showcase table</summary>

> Create a landscape 4:3 game ending illustration, no text. A single empty folding presentation table and one tucked chair in an otherwise dark school showcase hall, seen from a slightly elevated front three-quarter angle. A small blank violet paper name card has been laid face down at the near corner. A sharp cool lavender overhead spotlight catches the empty tabletop. Deep navy-black backdrop and floor, restrained lavender and copper highlights, no people, no project or display equipment, no letters, numbers, signage or watermarks. Original stylized low-poly 3D, clean deliberate geometric facets, punchy studio key light and hard-edged shadows, like an indie browser game's other angular cobalt and violet 3D objects. The entire table remains in the central 75 percent so the image can crop toward square on a phone. Mood is quiet and final, suitable for a Grade 5 game. Compose as a self-contained illustration, not a UI mockup.

</details>

## Educational sources

The fictional situations draw on the school’s [Grade 5 Unit 3 planner](https://docs.google.com/document/d/1jUNZGq_29SdTq657dUeVcYxQyBqLothjtdm0cvsrLF8/edit), [Western Australia Department of Health learning activities](https://gdhr.wa.gov.au/learning-activities), and [Primary Care Alberta teaching activities](https://teachingsexualhealth.ca/teachers/type/approved-learning-activities/). The timing and outcomes are authored game mechanics.
