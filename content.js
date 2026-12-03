/* Opportunities belong to each scene. The engine resolves the facts they can change. */
const WEEK_STORIES = {
  jay: {
    name: 'Jay', partner: 'Mika', project: 'Co-op game level', artifact: 'level',
    goal: 'Let visitors try your game on Saturday', fullProject: 'Both islands',
    starter: 'First island', extension: 'Second island',
    faultClue: 'The switch still drops the bridge before Player Two crosses.',
    promise: { day: 3, alternate: 4, task: 'Give Mika the first turn', together: 'Mika takes the second controller. The two players get across the first island, and Jay straightens out the checkpoint as they go.' },
    scenes: [
      { title: 'One more island?', setup: 'Jay has built the first island in her game. Mika’s coming to test it on Thursday. If Jay stays up building a second island tonight, she’ll miss her chance to test with two controllers before class tomorrow.', art: 'decisions/jay-1', artDescription: "A game editor, a sketch of a second island, and a clock on Jay’s desk." },
      { title: 'Before the bell', setup: 'Jay can fit one thing around school today. Both controllers are free until the bell. After school, she could work at home or catch Mika before Mika’s bus.', late: 'Jay stayed up adding the second island and missed the early controller session. After school she can polish the level or catch Mika before Mika’s bus.', art: 'decisions/jay-2', artDescription: "Two game controllers inside the club room, with a school clock above the door.", moves: ['scope', 'early', 'move'] },
      { title: 'One lab slot', setup: 'Rain sends the other clubs indoors. Jay can take the last lab slot to try the route with two controllers, or leave while Mika is still at the gate to talk about their playtest.', art: 'decisions/jay-3', artDescription: "Rain at the windows and one free computer station with two controllers.", moves: ['lab', 'scope', 'move'] },
      { title: 'The workbench closes at four', setup: 'The lab assistant has time to help with one problem. It’s also your last chance to sign up for a solo table. Both overlap with the time you promised Mika.', art: 'decisions/jay-4', artDescription: "A workbench and a two-seat playtest station beneath the same clock.", moves: ['bench', 'meet', 'reserve', 'scope', 'brief'] },
      { title: 'One evening left', setup: 'The open table is tomorrow. Jay has one stretch of time after school. She can work through a problem, add a little polish, or talk to Mika about their plan.', art: 'decisions/jay-5', artDescription: "A game editor, notebook, and phone on the desk in the evening.", moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Hand over the controls', setup: 'Two visitors sit down at Jay’s table. “Can we both play?” one asks. Jay has to decide how much of the level to load.', art: 'decisions/jay-6', artDescription: "Two visitors wait beside game controllers before the level starts." }
    ],
    work: {
      stop: ['Stop for tonight so you can test tomorrow', 'Jay leaves the second island on paper and packs for the early controller session.'],
      late: ['Stay up and build the second island', 'Jay can walk to the second island on her own. She shuts the laptop late, with the two-player route still to try.'],
      build: ['Build the second island', 'Jay connects the second island to the route. She still needs to see what happens with two players.'],
      polish: ['Add lights to the route', 'Jay puts lights along the path. From the start, the way across looks easier to see.'],
      early: ['Try the first island with both controllers', 'Moving two characters shows where Player Two comes back at the wrong checkpoint. Jay adjusts it and both players reach the end of the first island.'],
      test: ['Run the two-player route in the lab', 'The first island works with both controllers. On the second island, Player One can hit the switch while Player Two is still on the bridge. The bridge drops.'],
      fix: ['Fix the switch and try the crossing again', 'Jay makes the switch wait for both players. They cross together on the next run.'],
      brief: ['Show someone how to start the first island', 'Jay lets a visitor pick up the controller first. Their question gives her one clear instruction to put by the controls.']
    },
    ending: {
      headlines: { 'full-demo': 'They made it across.', 'starter-demo': 'One island was enough.', stalled: 'The bridge dropped.' },
      full: 'Both visitors cross the second bridge. One waits by the switch while the other catches up, and they reach the finish together.',
      starter: 'The two visitors work out how to cross the first island together. They ask to swap controllers and try it again.',
      fullStall: 'The second island looks ready. Player One hits the switch and the bridge drops before Player Two gets across.',
      polish: 'The visitors notice the lights showing them where to go.',
      brief: 'They know which control to try first.'
    }
  },
  ari: {
    name: 'Ari', partner: 'Sam', project: 'Three-part track', artifact: 'track',
    goal: 'Play your track on Saturday', fullProject: 'Full track',
    starter: 'Opening mix', extension: 'Quiet middle',
    faultClue: 'The bass disappears on the showcase speaker during the quiet section.',
    promise: { day: 4, alternate: 3, task: 'Give Sam the first listen', together: 'Sam puts on the headphones. When Sam loses the beat, Ari drops a drum sound back in and they listen through the opening again.' },
    scenes: [
      { title: 'The sound after the beat', setup: 'Ari has a short track and has promised Sam the first listen on Friday. He could add a quiet section tonight. If he stays up mixing it, he’ll miss his early turn in the music room.', art: 'decisions/ari-1', artDescription: "A recorder sits by Ari’s mix, with a gate visible through the window." },
      { title: 'A spare pair of headphones', setup: 'Ari has a few minutes with the headphones before class. Sam is also near the music room, and could move their Friday listen to Thursday if they talk it through now.', late: 'Ari stayed up mixing the middle and missed his turn with the headphones. Sam can still talk after class about moving their first listen.', art: 'decisions/ari-2', artDescription: "Headphones wait in the school music room beneath a wall clock.", moves: ['early', 'scope', 'move'] },
      { title: 'The big speaker', setup: 'Ari has a short turn with the actual showcase speaker today. What works in headphones can sound different in the hall. Sam needs notice if they’re moving the first listen.', art: 'decisions/ari-3', artDescription: "Headphones and the hall’s large speaker sit on the same stage.", moves: ['lab', 'move', 'scope'] },
      { title: 'Last day in the hall', setup: 'The speaker is being packed for Saturday. Ari can use this slot to work on the mix in the hall or go to the desk and reserve a solo table.', art: 'decisions/ari-4', artDescription: "The hall speaker is beside its carry case, near the signup desk.", moves: ['reserve', 'meet', 'bench', 'scope', 'brief'] },
      { title: 'Headphones at home', setup: 'The hall is locked. At home Ari can change a sound he already heard go wrong, but the only playback now is through headphones. He could also check the opening and bring just that.', art: 'decisions/ari-5', artDescription: "At home, the mix is open and only headphones are available.", moves: ['meet', 'repair', 'apology', 'trim', 'scope', 'brief'] },
      { title: 'Press play', setup: 'Two visitors pull chairs up to Ari’s table. The track will come through the hall speaker. Ari has to choose where to stop the playback.', art: 'decisions/ari-6', artDescription: "Two chairs face the speaker before Ari’s track starts." }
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
      headlines: { 'full-demo': 'The beat carried.', 'starter-demo': 'They asked for another listen.', stalled: 'Then the bass vanished.' },
      full: 'The beat fills the hall, then the bass carries the quiet part. A visitor taps the rhythm all the way through.',
      starter: 'A visitor hears the gate click, follows the opening beat, and asks to hear it a second time.',
      fullStall: 'When the quiet section starts, the bass drops out on the big speaker. Someone asks if the track has stopped.',
      polish: 'Someone recognises the gate from the picture on the title card.',
      brief: 'A listener points out the gate click when it comes in.'
    }
  },
  sam: {
    name: 'Sam', partner: 'Noor', project: 'Tabletop water wheel', artifact: 'exhibit',
    goal: 'Show your wheel on Saturday', fullProject: 'Water-powered wheel',
    starter: 'Hand-turned wheel', extension: 'Water chute',
    faultClue: 'The chute leaks at the join. The seal needs a full day before it can get wet.',
    setting: { from: 4, stake: 'The new seal will still be soft at the showcase.',
      result: 'Sam seals the join, but the repair will still be soft when the table opens.',
      stalled: 'Water reaches the repaired join before it has set and drips into the tray instead of turning the wheel.' },
    promise: { day: 3, alternate: 4, task: 'Help Noor carry the display boards', tests: false,
      together: 'Sam meets Noor at the art room and they get the wide boards through the double doors together.' },
    scenes: [
      { title: 'A wheel that turns by itself', setup: 'Sam can turn his model wheel by hand. He could build a chute tonight to let water turn it, but staying up would cost him his turn with the school tools before class. He’s promised to help Noor carry her display boards on Thursday.', art: 'decisions/sam-1', artDescription: "Sam’s hand-turned wheel, a separate water chute, and display boards." },
      { title: 'Before the tools go away', setup: 'A teacher has the hand tools out before class. Sam can check the wheel, work on the chute, or go to the desk to reserve a solo table with space for water.', late: 'Sam missed the early tool session. He can work on the model, catch Noor to move their meetup, or reserve a solo table with space for water.', art: 'decisions/sam-2', artDescription: "Hand tools, Sam’s wheel, and a blank table slip wait on the bench.", moves: ['early', 'scope', 'reserve', 'move'] },
      { title: 'The only wet bench', setup: 'A broken tap leaves one wet bench working. Sam can book a short turn to pour water through the model, or use that time to make the chute or arrange Friday with Noor.', art: 'decisions/sam-3', artDescription: "A capped tap leaves only one bench available for the water test.", moves: ['lab', 'scope', 'move'] },
      { title: 'A full day to dry', setup: 'The teacher puts the sealant on the workshop bench. “Today is the last day you can use this and get it wet on Saturday.” Noor is collecting her boards after class.', art: 'decisions/sam-4', artDescription: "An unopened tube of sealant sits by the wheel, with display boards in the doorway.", moves: ['meet', 'bench', 'scope', 'brief'] },
      { title: 'A tempting quick fix', setup: 'There’s still sealant left. If Sam uses it today, it will feel firm on the outside before the inside is ready. He could prepare a hand-turned demo instead.', art: 'decisions/sam-5', artDescription: "A paddle wheel, dry chute joint, sealant, and a cup set out before the choice.", moves: ['meet', 'repair', 'apology', 'trim', 'starter', 'brief'] },
      { title: 'Where should I pour?', setup: 'A visitor reaches for the cup on Sam’s table. Sam can show the wheel turning by hand or try the water chute.', art: 'decisions/sam-6', artDescription: "A visitor reaches toward the cup beside the dry water-wheel model." }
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
      headlines: { 'full-demo': 'The wheel turned.', 'starter-demo': 'They got it spinning.', stalled: 'The wheel stayed still.' },
      full: 'A visitor pours water. It reaches the paddles in a steady stream and the wheel turns on its own.',
      starter: 'A visitor puts a finger on a paddle, turns the wheel, and watches the axle move with it.',
      fullStall: 'Water leaks into the tray at the join. A trickle reaches the wheel, but it stays still.',
      polish: 'The painted stripe makes every turn easy to count.',
      brief: 'The visitor finds where to put a finger without having to ask.'
    }
  },
  mika: {
    name: 'Mika', partner: 'Jay', project: 'Puzzle for lunch', artifact: 'puzzle',
    goal: 'Share your puzzle on Saturday', fullProject: 'Whole puzzle',
    starter: 'First clue', extension: 'Hidden ending',
    faultClue: 'A new solver can get stuck with two answers that both seem right.',
    promise: { day: 4, alternate: 3, task: 'Try the puzzle together with Jay',
      together: 'Jay tries two places before finding the opening piece. Mika sees why the wording is confusing and tightens the clue.',
      spoiled: 'Jay comes as promised and goes straight to the right hiding place. Jay remembers the answer Mika gave away, so this run can’t tell Mika if a new solver would find it.' },
    scenes: [
      { title: 'A clue with a secret', setup: 'Mika has one clue ready and has promised to try the puzzle with Jay on Friday. Tonight she can stay up making a hidden ending, or stop now and take the first clue to the library group before class.', art: 'decisions/mika-1', artDescription: "A plain clue card and closed envelopes sit beside a backpack." },
      { title: 'The first guess', setup: 'The library group can try the first clue before anyone hears the answer. Jay could also help Mika write an instruction card, but she’d need to know where the piece is hidden.', late: 'Mika missed the library group after a late night making the ending. Jay can help write an instruction card this afternoon if Mika tells her where the piece is hidden.', art: 'decisions/mika-2', artDescription: "A closed clue envelope and a blank instruction card on a library table.", moves: ['early', 'explain', 'scope'] },
      { title: 'A shorter lunch', setup: 'An assembly leaves time for just one plan at lunch. Mika can catch Jay to agree on a Thursday slot or give the puzzle to a new solver.', art: 'decisions/mika-3', artDescription: "A lunch tray and clue envelope wait outside an assembly room.", moves: ['move', 'lab', 'scope'] },
      { title: 'A spare table', setup: 'Mika can put her name down to run a whole puzzle by herself. A classmate is also free for a test, and this could be Mika’s last chance to change a clue.', art: 'decisions/mika-4', artDescription: "A spare puzzle table sits near a blank signup clipboard.", moves: ['meet', 'bench', 'reserve', 'trim', 'explain', 'brief'] },
      { title: 'Keep the surprise', setup: 'The open table is tomorrow. Mika can spend her last slot with a tester, repairing a clue she knows is misleading, or getting the puzzle ready to hand over.', art: 'decisions/mika-5', artDescription: "Two closed clue envelopes and a pencil on the desk the night before the showcase.", moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Where do I start?', setup: 'A visitor sits down with the puzzle between them. Mika can let them try the opening or set out the whole puzzle and see where they end up.', art: 'decisions/mika-6', artDescription: "A visitor sits in front of a sealed clue envelope and a closed puzzle box." }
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
      headlines: { 'full-demo': 'They found the hidden piece.', 'starter-demo': 'The first clue clicked.', stalled: 'They opened an empty envelope.' },
      full: 'A visitor follows the opening clue, chooses the right envelope, and grins when they turn over the hidden piece.',
      starter: 'A visitor reads the first clue and reaches straight for the right piece.',
      fullStall: 'The solver has an answer that fits the riddle, but it leads to an empty envelope. The game stops there.',
      polish: 'The envelope patterns help the visitor tell the clues apart.',
      brief: 'The visitor gets started on their own using the start card.'
    }
  },
  noor: {
    name: 'Noor', partner: 'Ari', project: 'Fold-out mini-comic', artifact: 'comic',
    goal: 'Share your comic on Saturday', fullProject: 'Whole comic',
    starter: 'Short fold', extension: 'Surprise fold', checkStarterFirst: true, stopChecksStarter: true,
    faultClue: 'Readers see the final panel too early when the last flap opens the wrong way.',
    promise: { day: 3, alternate: 4, task: 'Meet Ari to read the comic',
      together: 'Ari picks up the comic without instructions and starts from the wrong edge. Noor marks the opening. Ari tries again and reads the short story all the way through.' },
    scenes: [
      { title: 'The flap at the end', setup: 'Noor has made a short fold-out comic. She and Ari plan to read it together on Thursday. Tonight she could add a surprise flap or watch her cousin try the short version. Her cousin is leaving early tomorrow.', art: 'decisions/noor-1', artDescription: "A short closed comic and a piece of paper creased for another fold." },
      { title: 'Hand it over closed', setup: 'Noor’s cousin found the right edge after Noor marked it. The surprise fold is still on paper. After class, Ari could talk about moving their reading to Friday.', late: 'Noor stayed up adding the extra flap after her cousin left. She still hasn’t watched anyone open the comic. Ari can talk about moving their reading to Friday.', art: 'decisions/noor-2', artDescription: "Blank accordion folds sit between two chairs, with both outer edges visible.", moves: ['scope', 'move'] },
      { title: 'The art room is busy', setup: 'The windy weather has moved the outdoor club into the art room. Noor can find a reader, work on a fold or the cover, or catch Ari to talk about Friday.', art: 'decisions/noor-3', artDescription: "An empty corner of the crowded art room holds a folded comic.", moves: ['lab', 'move', 'scope', 'brief'] },
      { title: 'Read or refold?', setup: 'Ari can read the comic at lunch. Noor could use that time to try one change to the fold, or sign up to run a table of her own.', art: 'decisions/noor-4', artDescription: "A folded comic, heavy paper, and a signup clipboard near the lunch table.", moves: ['meet', 'bench', 'reserve', 'scope', 'brief'] },
      { title: 'A second look', setup: 'Noor has time for one last reader or one last repair. A reader who’s already seen the surprise can’t help her find out when it appears.', art: 'decisions/noor-5', artDescription: "A folded comic and spare paper wait for the last reader or repair.", moves: ['meet', 'bench', 'apology', 'scope', 'brief'] },
      { title: 'Let the reader open it', setup: 'A visitor holds out a hand for Noor’s comic. She can hand over the shorter story or give them the version with the extra fold.', art: 'decisions/noor-6', artDescription: "A visitor holds out a hand for the closed comic." }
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
      headlines: { 'full-demo': 'The last fold got a laugh.', 'starter-demo': 'They read it to the end.', stalled: 'They opened the ending first.' },
      full: 'A visitor follows the cat through the short story, opens the extra flap, and laughs at the surprise.',
      starter: 'A visitor finds the opening, follows the cat home, and closes the little comic smiling.',
      fullStall: 'The visitor pulls the loose flap first and sees the surprise before they meet the cat.',
      polish: 'The visitor notices the cat on the closed cover first.',
      brief: 'The title gives the visitor a place to begin.'
    }
  }
};
