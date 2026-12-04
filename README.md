# BALANCE

BALANCE is a life-management game for Grade 5. Make a choice each day and see how sleep, feelings, thinking, and other people can change what happens next.

## Run the game

Open `index.html` directly or start a local server from this directory.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open [the local game](http://127.0.0.1:8765/). To host the game as a static site, publish the repository root with no build command. The game uses local artwork and optional sound. Read-aloud uses an English voice installed on the device. Progress stays in the browser. Test the hosted URL on school devices because browser storage behavior can vary.

## Play and compare

Start with Jay. Each character is trying to do one thing that matters to them on Saturday. Reach their goal to unlock the next character, in the order Jay, Ari, Sam, Mika, and Noor. Each decision has an illustration of the situation before you act.

Some choices take away one chance and leave another way forward. Other changes come from outside the character’s control. By the end of Friday, the goal panel shows which parts of the Saturday plan are ready. Even when the goal is out of reach, the character can choose how to respond. The recap shows what happened and how connected factors contributed to it.

Trusted-adult support is available from Help. The recap includes a decision journal and reflection prompts.

## Classroom use

“Start with Jay. Say what each choice would do and what it might change later.” After a run, ask students to explain three linked wellbeing factors from the recap and justify one strategy they would try in the same fictional situation. For example, a late night can leave Ari tired, missing practice can make him worry, and asking a teacher can give him a different place to practise. Assess the explanation and the reason for the strategy. The fictional goal sets the stakes for play.

Pilot on school devices with Grade 5 students, including students developing English. Ask students to restate the options before they choose and explain the actual links afterward. Aim for a five-minute launch and a 10–15-minute week. Classroom comprehension and timing still need to be measured.

### What each scene practises

| Week | Monday | Tuesday | Wednesday | Thursday | Friday | Saturday |
| --- | --- | --- | --- | --- | --- | --- |
| Jay | Sleep and time with friends | Tiredness, planning, asking for help | Adapting when rain changes a shared space | Taking turns or following through | Prioritising when two things still need doing | Enjoying shared play or making another plan |
| Ari | Sleep and creative interests | Focus, worry, and finding a place to practise | Support when the usual room is unavailable | Taking a break, practising, or talking to a friend | Choosing a smaller task or confirming a time | Sharing music or adapting after a missed plan |
| Sam | Noticing body changes and seeking a comfortable fit | Using support to prepare for an activity | Finding another way to build after a tap breaks | Making space for a friend’s needs and your own | Prioritising materials or time together | Sharing responsibility or keeping a next step |
| Mika | Asking for feedback after uncertainty | Choosing how much to tell a friend | Adjusting when lunch is cut short | Asking for a fresh point of view or agreeing on a time | Checking one word or making a plan together | Taking turns or trying again another time |
| Noor | Choosing to create or ask for feedback | Confidence, uncertainty, and getting a reader | Adapting to a crowded room | Asking permission and setting a boundary | Choosing what to share or when to meet | Sharing on agreed terms or keeping work private |

## Implementation and checks

- `content.js` holds five authored weeks, their opportunities, and the different outcomes. `engine.js` derives choices and results from a versioned choice history.
- `app.js` saves the current run, character unlocks, the most recent previous run per character, and sound preferences under `balance-v8`. The redesigned stories start with new runs. Sound preferences carry forward.
- Run `node tests.js` to enumerate decision screens and complete branches, check recoveries and missed goals, replay each turn, and verify that every route has a traceable three-factor connection.
- Update the shared asset version in `index.html` when releasing HTML, JavaScript, or CSS changes.

The low-poly WebP illustrations were created with ImageGen. The MP3s were generated locally using synthesized oscillators and shaped noise.

<details>
<summary>ImageGen prompt for the empty showcase table</summary>

> Create a landscape 4:3 game ending illustration, no text. A single empty folding presentation table and one tucked chair in an otherwise dark school showcase hall, seen from a slightly elevated front three-quarter angle. A small blank violet paper name card has been laid face down at the near corner. A sharp cool lavender overhead spotlight catches the empty tabletop. Deep navy-black backdrop and floor, restrained lavender and copper highlights, no people, no project or display equipment, no letters, numbers, signage or watermarks. Original stylized low-poly 3D, clean deliberate geometric facets, punchy studio key light and hard-edged shadows, like an indie browser game's other angular cobalt and violet 3D objects. The entire table remains in the central 75 percent so the image can crop toward square on a phone. Mood is quiet and final, suitable for a Grade 5 game. Compose as a self-contained illustration, not a UI mockup.

</details>

<details>
<summary>ImageGen prompts for the decision illustrations</summary>

Each illustration uses its scene prompt below followed by this shared direction.

> Original low-poly 3D illustration for BALANCE, an illustrated school game for ages 10 to 11. Wide horizontal 3:2 framed still life or environment. Rich cobalt, amethyst, and slate accents; soft friendly school lighting with angular clean facets. Main objects large, simple and easy to recognise, grouped in the middle 72% of the image for mobile cropping. Capture the neutral situation before any choice. No printed or legible writing, logos, interface, captions, arrows, ticks, crosses, meters, highlighted options, revealed solutions, solved or failed results. Calibrated brightness so objects remain clear in a game UI.

- **Jay on Monday**. At Jay's home desk before bedtime, a laptop shows a generic floating-island platform game editor. One built island on screen, a pencil sketch of a possible second island beside it, and a simple bedside clock. Give the sketch and clock equal weight.
- **Jay on Tuesday**. The entrance to a school computer club with a pair of game controllers resting together just inside, a school bell clock above the door, and an unattended school backpack in the foreground. Quiet neutral moment, no clocks with readable numbers or indication that the door is locked.
- **Jay on Wednesday**. A school computer lab on a rainy day, rain streaks on the wide windows, several workstations being used in soft background, and exactly one empty computer station in foreground with two unplugged game controllers on the desk. No one touching anything in foreground.
- **Jay on Thursday**. A school corridor with a computer repair workbench on one side and a short two-seat game-testing setup on the other. A single wall clock above the middle of the frame ties both places together. Different spaces feel equally inviting, empty stools, no person choosing one.
- **Jay on Friday**. The same evening preparation idea seen close on a home desk. An open generic island level editor, a small paper notebook, a phone lying face down, and fading light on the desk. Two paths for the evening, both idle. The game screen shows only generic island scenery, no broken bridge or fix.
- **Jay on Saturday**. At a school showcase, two visitors' idle hands rest near two matching game controllers. The monitor behind them is on but uniformly dark purple with a plain geometric standby pattern. Show no level map, platforms, bridge, menu, interface, islands, character sprites, or in-progress play. Stage the two controllers and dark screen as the large readable focal point before anyone starts.
- **Ari on Monday**. A home music editing desk with headphones, a small audio recorder, and a window looking toward a schoolyard gate. On the laptop a generic waveform made of sound blocks without words, the currently undecided middle is simply blank space. No highlighted recommendation.
- **Ari on Tuesday**. A quiet school music-room doorway before class. One spare pair of headphones rests on a hook in a shared room. A wall clock, a backpack and two step stools nearby suggest little time to meet. No character arriving or missing the session.
- **Ari on Wednesday**. Compare two listening contexts side by side as equal objects on one auditorium stage: one set of over-ear headphones on a shelf at left, one upright large school PA speaker at right, an audio cable lying loose between them. Everything quiet and idle, no waveform or missing notes shown.
- **Ari on Thursday**. Backstage in a school hall, a large unplugged portable speaker beside an open travel case and a small unattended signup table seen toward the opposite side. No one packing or signing, both opportunities still open.
- **Ari on Friday**. Evening home setup with closed-back headphones resting in front of a music editor screen and an empty space where a big speaker might go. Quiet window and clock softly out of focus; show no changes to the track and no diagnostic graph.
- **Ari on Saturday**. School showcase listening spot, two visitor hands on the back of two chairs, the big hall speaker and an audio playback device together in frame before play. No text, sound rays, progress bar, audience reaction or playing music.
- **Sam on Monday**. A tabletop model with a small wooden paddle wheel mounted on an axle, a separate uninstalled slanted water chute, and a pair of foam display boards leaning against the wall. Model is dry and still, three parts legible, no future outcome.
- **Sam on Tuesday**. A school model workshop before class. Small hand tools sit laid out by a tray with a model paddle wheel, and a plain table reservation slip lies nearby. Hands absent and tools unused, no written text on the slip.
- **Sam on Wednesday**. Two wet workbenches in a school room. One tap is capped with a plain orange safety cap, the other bench has a dry tray and a model wheel beside a measuring cup. Make the one usable station legible; no water is being poured and nothing leaks.
- **Sam on Thursday**. Foreground a closed tube of craft sealant and a dry model water-wheel chute on a workbench. Through open double doors, wide foam display boards lean upright. A quiet clock overhead. Nothing sealed yet, no water or outcome.
- **Sam on Friday**. Close low-poly still life of a small model with a wooden paddle wheel, its slanted chute and the unopened sealant tube next to it, with a cup set aside and no hands or liquid flowing. The joint is visible but intact and untested, no drying hints drawn as arrows or text.
- **Sam on Saturday**. At a school exhibit table a visitor hand hovers above an upright cup of water without touching it. The cup and bright small model paddle wheel and chute occupy equal central space, wheel stationary. No poured water, leak or success.
- **Mika on Monday**. A craft desk with one plain clue card and two closed envelopes on the same surface. A school backpack and evening lamp hint at the two times in the story. No writing or contents showing, no hidden location indicated. Distinctly a small handmade puzzle project.
- **Mika on Tuesday**. A school library table with one closed clue envelope between two seats, a blank instruction card and pencil off to the side. No person is looking, speaking or pointing. No writing, no answer visible.
- **Mika on Wednesday**. School assembly backdrop beyond a partially open meeting room door, an empty lunch table with a closed puzzle envelope and a lunch tray, one analog clock above. Props face no particular person, no hint of outcome.
- **Mika on Thursday**. A spare quiet school table with two empty seats, a closed puzzle box with plain envelopes, and a nearby empty sign-up clipboard with blank page. Equal lighting, no clue revealed and no way to tell which option is endorsed.
- **Mika on Friday**. Evening closeup of a pencil lying between two equally placed closed envelopes, one plain clue card face down, and a small unfinished puzzle board. No differences in brightness between envelopes, no writing and no symbols indicating a location or answer.
- **Mika on Saturday**. At a school showcase table before a handmade puzzle begins, show a visitor's relaxed hands, one plain sealed clue envelope, and a simple closed purple puzzle box with a smooth unmarked snap lid. The box is completely closed with no objects visible inside. Only these three subjects, no game board, scales, icons, diagrams, clues, equations or text. The visitor is about to begin, with nothing opened and nothing being pointed to.
- **Noor on Monday**. At an evening drawing desk, a short purple folded mini-comic and a piece of blank paper precreased for an extra flap. A second empty seat and pencil nearby. No readable comic panels, no surprise image, no fold instructions.
- **Noor on Tuesday**. A small unopened accordion-fold comic lying across a school desk. Both outside edges visible and equally lit, plus two empty school chairs on opposite sides. No marks that designate a starting edge, no story panels or hands in motion.
- **Noor on Wednesday**. A busy school art room on a windy day. Through high windows, wind blows leaves outside. Foreground an empty corner of a shared craft table with a tightly folded mini-comic and a pencil. Other work spaces occupied only in distant soft focus. No panels revealed.
- **Noor on Thursday**. A school lunch table with a closed foldout comic and a sheet of heavier craft paper in the foreground, with a plain signup clipboard on a separate stand in background. No people choosing, comic closed, no symbols or text.
- **Noor on Friday**. An evening desk with a folded accordion mini-comic closed all the way, clean spare paper, and a pencil, with a second empty chair across from it. No opened panels, surprise, arrow or preferred edge.
- **Noor on Saturday**. A visitor's open hand is held just short of a closed purple foldout comic on a school showcase table. Both edges of the closed paper accessible and no panels visible. Capture the pause before the hand takes it, no clues or winner shown.

</details>

## Educational sources

The fictional situations draw on the school’s [Grade 5 Unit 3 planner](https://docs.google.com/document/d/1jUNZGq_29SdTq657dUeVcYxQyBqLothjtdm0cvsrLF8/edit), [Western Australia Department of Health learning activities](https://gdhr.wa.gov.au/learning-activities), and [Primary Care Alberta teaching activities](https://teachingsexualhealth.ca/teachers/type/approved-learning-activities/). The timing and outcomes are authored game mechanics.
