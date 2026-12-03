/* Opportunities belong to each scene. The engine resolves the facts they can change. */
const WEEK_STORIES = {
  jay: {
    name: 'Jay', partner: 'Mika', project: 'Co-op game level', artifact: 'level',
    starter: 'First island', extension: 'Second island',
    faultClue: 'The switch still drops the bridge before Player Two crosses.',
    promise: { day: 3, alternate: 4, task: 'Give Mika the first turn', together: 'Mika takes the second controller. The two players get across the first island, and Jay straightens out the checkpoint as they go.' },
    scenes: [
      { title: 'One more island?', setup: 'Jay has promised to playtest with Mika on Thursday. The first island is built. She could add the second tonight, but the club’s two controllers are only free before class tomorrow.', art: 'opportunity' },
      { title: 'Before the bell', setup: 'Jay can fit one thing around school today. Both controllers are free until the bell. After school, she could work at home or catch Mika before Mika’s bus.', late: 'Jay stayed up adding the second island and missed the early controller session. After school she can polish the level or catch Mika before Mika’s bus.', art: 'routine', moves: ['scope', 'early', 'move'] },
      { title: 'One lab slot', setup: 'Rain sends the other clubs indoors. Jay can take the last lab slot to try the route with two controllers, or leave while Mika is still at the gate to talk about their playtest.', art: 'outside', moves: ['lab', 'scope', 'move'] },
      { title: 'The workbench closes at four', setup: 'The lab assistant has time to help with one problem before locking up. A short playtest with Mika would fit in that same slot.', art: 'relationship', moves: ['bench', 'meet', 'scope', 'brief'] },
      { title: 'One evening left', setup: 'The open table is tomorrow. Jay has one stretch of time after school. She can work through a problem, add a little polish, or talk to Mika about their plan.', art: 'emotion', moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Hand over the controls', setup: 'Two visitors sit down at Jay’s table. “Can we both play?” one asks. Jay has to decide how much of the level to load.', art: 'level' }
    ],
    work: {
      stop: ['Close the editor and pack for the morning', 'Jay leaves the second island on paper and packs for the early controller session.'],
      late: ['Stay up and build the second island', 'Jay can walk to the second island on her own. She shuts the laptop late, with the two-player route still to try.'],
      build: ['Build the second island', 'Jay connects the second island to the route. She still needs to see what happens with two players.'],
      polish: ['Add lights to the route', 'Jay puts lights along the path. From the start, the way across looks easier to see.'],
      early: ['Try the first island with both controllers', 'Moving two characters shows where Player Two comes back at the wrong checkpoint. Jay adjusts it and both players reach the end of the first island.'],
      test: ['Run the two-player route in the lab', 'The first island works with both controllers. On the second island, Player One can hit the switch while Player Two is still on the bridge. The bridge drops.'],
      fix: ['Fix the switch and try the crossing again', 'Jay makes the switch wait for both players. They cross together on the next run.'],
      brief: ['Show someone how to start the first island', 'Jay lets a visitor pick up the controller first. Their question gives her one clear instruction to put by the controls.']
    },
    ending: {
      full: 'Both visitors cross the second bridge. One waits by the switch while the other catches up, and they reach the finish together.',
      starter: 'The two visitors work out how to cross the first island together. They ask to swap controllers and try it again.',
      starterStall: 'Player Two slips. The checkpoint puts them back at the wrong place, and they can’t reach their partner.',
      fullStall: 'The second island looks ready. Player One hits the switch and the bridge drops before Player Two gets across.',
      draft: 'A visitor follows the map with a finger and asks where the players are supposed to meet.',
      polish: 'The visitors notice the lights showing them where to go.',
      brief: 'They know which control to try first.'
    }
  },
  ari: {
    name: 'Ari', partner: 'Sam', project: 'Three-part track', artifact: 'track',
    starter: 'Opening mix', extension: 'Quiet middle',
    faultClue: 'The bass disappears on the showcase speaker during the quiet section.',
    promise: { day: 4, alternate: 3, task: 'Give Sam the first listen', together: 'Sam puts on the headphones. When Sam loses the beat, Ari drops a drum sound back in and they listen through the opening again.' },
    scenes: [
      { title: 'The sound after the beat', setup: 'Sam recorded the gate that starts Ari’s track. Ari promised him the first listen on Friday. The music room opens early tomorrow, but Ari has an idea for a quiet middle he could make tonight.', art: 'opportunity' },
      { title: 'A spare pair of headphones', setup: 'Ari has a few minutes with the headphones before class. Sam is also near the music room, and could move their Friday listen to Thursday if they talk it through now.', late: 'Ari stayed up mixing the middle and missed his turn with the headphones. Sam can still talk after class about moving their first listen.', art: 'routine', moves: ['early', 'scope', 'move'] },
      { title: 'The big speaker', setup: 'Ari has a short turn with the actual showcase speaker today. What works in headphones can sound different in the hall. Sam needs notice if they’re moving the first listen.', art: 'outside', moves: ['lab', 'move', 'scope'] },
      { title: 'Last day in the hall', setup: 'After today, the speaker gets packed for Saturday. Ari can use this time to check the mix in the hall, or fix a problem he already heard there.', art: 'relationship', moves: ['meet', 'bench', 'scope', 'brief'] },
      { title: 'Headphones at home', setup: 'The hall is locked. At home Ari can change a sound he already heard go wrong, but the only playback now is through headphones. He could also check the opening and bring just that.', art: 'emotion', moves: ['meet', 'repair', 'apology', 'trim', 'scope', 'brief'] },
      { title: 'Press play', setup: 'Two visitors pull chairs up to Ari’s table. The track will come through the hall speaker. Ari has to choose where to stop the playback.', art: 'track' }
    ],
    work: {
      stop: ['Leave the mix for the morning', 'Ari saves the opening and packs his headphones.'],
      late: ['Stay up and mix the quiet middle', 'Ari layers a low bass sound under the beat and finishes late. He has only heard it through headphones.'],
      build: ['Add the quiet middle', 'Ari makes a section where the beat drops away and the bass takes over.'],
      polish: ['Make a title card for the mix', 'Ari draws the gate from the opening sound on a card for his table.'],
      early: ['Listen through the opening', 'One drum is buried in the opening. Ari pulls it forward until the beat can be heard.'],
      test: ['Play the mix through the hall speaker', 'The opening comes through. The bass all but disappears from the middle on this speaker. Ari saves a recording of the problem.'],
      fix: ['Change the bass that vanished', 'Ari uses the recording to find the problem. He moves the bass into the centre of the mix and checks it with the single-speaker preview.'],
      trim: ['Check the opening and take the quiet middle out', 'Ari checks the opening in the single-speaker preview and makes a short file for the showcase.'],
      brief: ['Leave a note about the first sound', 'Ari writes a short note about the gate that makes the first clicking sound.']
    },
    ending: {
      full: 'The beat fills the hall, then the bass carries the quiet part. A visitor taps the rhythm all the way through.',
      starter: 'A visitor hears the gate click, follows the opening beat, and asks to hear it a second time.',
      starterStall: 'The quiet drum vanishes under the opening sounds. A visitor stops tapping because they’ve lost the beat.',
      fullStall: 'When the quiet section starts, the bass drops out on the big speaker. Someone asks if the track has stopped.',
      draft: 'A visitor hears a clip on headphones and suggests leaving a gap before the beat comes back.',
      polish: 'Someone recognises the gate from the picture on the title card.',
      brief: 'A listener points out the gate click when it comes in.'
    }
  },
  sam: {
    name: 'Sam', partner: 'Noor', project: 'Tabletop water wheel', artifact: 'exhibit',
    starter: 'Hand-turned wheel', extension: 'Water chute',
    faultClue: 'The chute leaks at the join. The seal needs a full day before it can get wet.',
    setting: { from: 4, stake: 'The new seal will still be soft at the showcase.',
      result: 'Sam seals the join, but the repair will still be soft when the table opens.',
      stalled: 'Water reaches the repaired join before it has set and drips into the tray instead of turning the wheel.' },
    promise: { day: 3, alternate: 4, task: 'Help Noor carry the display boards', tests: false,
      together: 'Sam meets Noor at the art room and they get the wide boards through the double doors together.',
      absent: 'Noor is helping the person who carried the boards when Sam missed their plan.' },
    scenes: [
      { title: 'A wheel that turns by itself', setup: 'Sam’s model wheel turns by hand. He wants water to make it move on Saturday. He’s also promised to help Noor carry display boards on Thursday, right when the workshop is open.', art: 'opportunity' },
      { title: 'Before the tools go away', setup: 'A teacher has the hand tools out before class. Sam can check the wheel now, or make time after school to work on the chute or talk to Noor about the boards.', late: 'Sam stayed up making the chute and missed the teacher’s early tool session. There’s time after school to work on the model or catch Noor before she leaves.', art: 'routine', moves: ['early', 'scope', 'move'] },
      { title: 'The only wet bench', setup: 'A broken tap leaves one wet bench working. Sam can book a short turn to pour water through the model, or use that time to make the chute or arrange Friday with Noor.', art: 'outside', moves: ['lab', 'scope', 'move'] },
      { title: 'A full day to dry', setup: 'The teacher puts the sealant on the workshop bench. “Today is the last day you can use this and get it wet on Saturday.” Noor is collecting her boards after class.', art: 'relationship', moves: ['meet', 'bench', 'scope', 'brief'] },
      { title: 'A tempting quick fix', setup: 'There’s still sealant left. If Sam uses it today, it will feel firm on the outside before the inside is ready. He could prepare a hand-turned demo instead.', art: 'emotion', moves: ['meet', 'repair', 'apology', 'trim', 'starter', 'brief'] },
      { title: 'Where should I pour?', setup: 'A visitor reaches for the cup on Sam’s table. Sam can show the wheel turning by hand or try the water chute.', art: 'exhibit' }
    ],
    work: {
      stop: ['Pack the wheel for the early tool session', 'Sam leaves the chute for another day and puts the wheel in a tray.'],
      late: ['Stay up to build the water chute', 'Sam fits the chute, but it’s too late to run water through it.'],
      build: ['Fit the water chute', 'The chute now points at the paddles. A cup of water will show whether the join is watertight.'],
      polish: ['Paint a stripe on the wheel', 'The stripe makes it easier to see a single turn of the wheel.'],
      early: ['Check that the axle turns freely', 'Sam feels the axle catch and adjusts the support. Now a visitor can spin the wheel by hand.'],
      test: ['Pour water through the chute', 'The wheel turns by hand. When Sam pours water, the join drips and hardly any water reaches the paddles.'],
      fix: ['Seal the join and leave it to set', 'Sam seals the leak and puts the model out of reach with a note to leave it dry until Saturday.'],
      trim: ['Pack the hand-turned wheel and leave the chute', 'Sam adjusts the axle so the wheel turns freely. He sets the chute aside before packing for the table.'],
      brief: ['Mark where a visitor can turn the wheel', 'Sam marks a safe place for a visitor to turn the wheel with one finger.']
    },
    ending: {
      full: 'A visitor pours water. It reaches the paddles in a steady stream and the wheel turns on its own.',
      starter: 'A visitor puts a finger on a paddle, turns the wheel, and watches the axle move with it.',
      starterStall: 'The axle catches before the wheel gets halfway around. A visitor lifts their hand and asks if pushing will break it.',
      fullStall: 'Water leaks into the tray at the join. A trickle reaches the wheel, but it stays still.',
      draft: 'A visitor looks at Sam’s drawing and points out where they thought the water would go.',
      polish: 'The painted stripe makes every turn easy to count.',
      brief: 'The visitor finds where to put a finger without having to ask.'
    }
  },
  mika: {
    name: 'Mika', partner: 'Jay', project: 'Puzzle for lunch', artifact: 'puzzle',
    starter: 'First clue', extension: 'Hidden ending',
    faultClue: 'A new solver can get stuck with two answers that both seem right.',
    promise: { day: 4, alternate: 3, task: 'Try the puzzle together with Jay',
      together: 'Jay tries two places before finding the opening piece. Mika sees why the wording is confusing and tightens the clue.',
      spoiled: 'Jay comes as promised and goes straight to the right hiding place. Jay remembers the answer Mika gave away, so this run can’t tell Mika if a new solver would find it.' },
    scenes: [
      { title: 'A clue with a secret', setup: 'Mika and Jay have promised to try the puzzle together on Friday. Mika could stay up making a hidden ending, or bring the first clue to the library group before class tomorrow.', art: 'opportunity' },
      { title: 'The first guess', setup: 'The library group can try the first clue before anyone hears the answer. Jay could also help Mika write an instruction card, but she’d need to know where the piece is hidden.', late: 'Mika missed the library group after a late night making the ending. Jay can help write an instruction card this afternoon if Mika tells her where the piece is hidden.', art: 'routine', moves: ['early', 'explain', 'scope'] },
      { title: 'A shorter lunch', setup: 'An assembly leaves time for just one puzzle trial at lunch. Mika can use it with a new solver or catch Jay to agree on a Thursday slot.', art: 'outside', moves: ['lab', 'move', 'scope'] },
      { title: 'A spare table', setup: 'A classmate who hasn’t seen the answers can try the puzzle. Mika could test the whole thing or set the ending aside and make sure the first clue works.', art: 'relationship', moves: ['meet', 'bench', 'trim', 'explain', 'brief'] },
      { title: 'Keep the surprise', setup: 'The open table is tomorrow. Mika can spend her last slot with a tester, repairing a clue she knows is misleading, or getting the puzzle ready to hand over.', art: 'emotion', moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Where do I start?', setup: 'A visitor sits down with the puzzle between them. Mika can let them try the opening or set out the whole puzzle and see where they end up.', art: 'puzzle' }
    ],
    work: {
      stop: ['Pack the first clue for the library group', 'Mika stops with one clue and puts it in an envelope for the morning.'],
      late: ['Stay up and make the hidden ending', 'Mika tucks away the last piece and puts a riddle in front of it. By then it’s late.'],
      build: ['Make the hidden ending', 'Mika gives the puzzle a surprise ending with a second riddle.'],
      polish: ['Decorate the clue envelopes', 'Mika gives the envelopes a pattern so players can tell them apart.'],
      early: ['Give the first clue to a new solver', 'A solver finds a second place the clue could point to. Mika rewrites a line, and a fresh reader finds the intended piece.'],
      test: ['Watch a new solver try the whole puzzle', 'The first clue works after a small edit. At the ending, two answers fit, and one sends the solver to the wrong envelope.'],
      fix: ['Rewrite the riddle with two answers', 'Mika tries the edited riddle on another reader. This time the reader finds the hidden ending.'],
      trim: ['Test the first clue and put the ending away', 'The classmate finds a confusing word. Mika rewrites the clue, checks it with a second solver, and packs the shorter puzzle.'],
      explain: ['Tell Jay the answer so you can write a start card', 'Jay helps make the instructions clear. She now knows exactly where the hidden piece is.', 'Jay will already know the answer at your test.'],
      brief: ['Write where a new solver should begin', 'Mika works out one clear instruction she can give without spoiling a clue.']
    },
    ending: {
      full: 'A visitor follows the opening clue, chooses the right envelope, and grins when they turn over the hidden piece.',
      starter: 'A visitor reads the first clue and reaches straight for the right piece.',
      starterStall: 'The first clue could point to two places. The visitor tries the wrong one and asks Mika for the answer.',
      fullStall: 'The solver has an answer that fits the riddle, but it leads to an empty envelope. The game stops there.',
      draft: 'Someone looks over the sketch and suggests giving a new player just one place to begin.',
      polish: 'The envelope patterns help the visitor tell the clues apart.',
      brief: 'The visitor gets started on their own using the start card.'
    }
  },
  noor: {
    name: 'Noor', partner: 'Ari', project: 'Fold-out mini-comic', artifact: 'comic',
    starter: 'Short fold', extension: 'Surprise fold', checkStarterFirst: true, stopChecksStarter: true,
    faultClue: 'Readers see the final panel too early when the last flap opens the wrong way.',
    promise: { day: 3, alternate: 4, task: 'Meet Ari to read the comic',
      together: 'Ari picks up the comic without instructions and starts from the wrong edge. Noor marks the opening. Ari tries again and reads the short story all the way through.' },
    scenes: [
      { title: 'The flap at the end', setup: 'Noor and Ari plan to read her comic together on Thursday. Tonight, Noor could add a surprise fold or read the short version with her cousin, who’s leaving early in the morning.', art: 'opportunity' },
      { title: 'Hand it over closed', setup: 'Noor’s cousin found the right edge after Noor marked it. The surprise fold is still on paper. After class, Ari could talk about moving their reading to Friday.', late: 'Noor stayed up adding the extra flap after her cousin left. She still hasn’t watched anyone open the comic. Ari can talk about moving their reading to Friday.', art: 'routine', moves: ['scope', 'move'] },
      { title: 'The art room is busy', setup: 'The windy weather has moved the outdoor club into the art room. Noor can find a reader, work on a fold or the cover, or catch Ari to talk about Friday.', art: 'outside', moves: ['lab', 'move', 'scope', 'brief'] },
      { title: 'Read or refold?', setup: 'Ari can read the comic at lunch. Noor could use that time to work with the heavy paper and try one change to the fold.', art: 'relationship', moves: ['meet', 'bench', 'scope', 'brief'] },
      { title: 'A second look', setup: 'Noor has time for one last reader or one last repair. A reader who’s already seen the surprise can’t help her find out when it appears.', art: 'emotion', moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Let the reader open it', setup: 'A visitor holds out a hand for Noor’s comic. She can hand over the shorter story or give them the version with the extra fold.', art: 'comic' }
    ],
    work: {
      stop: ['Test the short version with your cousin', 'Noor’s cousin tries the wrong edge. Noor marks the start and watches her cousin find the opening this time.'],
      late: ['Stay up adding the surprise fold', 'Noor makes the last flap. From behind the desk, she can open the whole thing in order.'],
      build: ['Make the surprise fold', 'Noor folds the last flap around the short story. She leaves the first opening in place.'],
      polish: ['Ink the cat on the cover', 'Noor gives the comic a cover with the cat peeking over the edge.'],
      early: ['Watch a reader open the short fold', 'The reader tries the wrong edge. Noor marks the starting edge and asks a new reader to try the opening. It works.'],
      test: ['Watch a reader try the extra fold', 'The opening works. The reader grabs the loose flap next and sees the surprise a panel too soon.'],
      fix: ['Refold the last flap and get a fresh read', 'Noor changes which edge opens first. A reader meets the cat before seeing the surprise.'],
      brief: ['Write a title the reader can see when it’s closed', 'Noor gives readers a title on the front without showing them the answer to the story.']
    },
    ending: {
      full: 'A visitor follows the cat through the short story, opens the extra flap, and laughs at the surprise.',
      starter: 'A visitor finds the opening, follows the cat home, and closes the little comic smiling.',
      starterStall: 'A visitor opens the back first, then flips the paper around. They can’t tell where the story starts.',
      fullStall: 'The visitor pulls the loose flap first and sees the surprise before they meet the cat.',
      draft: 'A visitor looks at the panels laid flat and points to the first picture they want to read.',
      polish: 'The visitor notices the cat on the closed cover first.',
      brief: 'The title gives the visitor a place to begin.'
    }
  }
};
