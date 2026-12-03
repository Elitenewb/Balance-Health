/* The original cast and illustrations carry over. Each character has a new, authored week. */
const WEEK_STORIES = {
  jay: {
    name: 'Jay', project: 'Co-op game level', artifact: 'level',
    partner: 'Mika',
    pieces: ['Start island', 'Moving bridge', 'Checkpoint', 'Two-player switch', 'Final jump', 'Finish gate'],
    scenes: [
      {
        title: 'One more round?',
        setup: 'Jay wants to get her co-op level in front of players on Saturday. Tonight, her friends invite her to game night.',
        long: ['Stay for the last round', 'Mika likes how Jay helped the team through a tricky jump and offers to test her level. The game runs late.'],
        short: ['Leave after one match and build the start island', 'Jay gets a good round with her friends and still has time to build the starting point.']
      },
      {
        title: 'Schoolwork first',
        setup: 'A school assignment takes longer than Jay thought. How much of the evening should she spend on her level?',
        push: ['Keep building until late', 'Jay gets a stretch of the route working, then notices how late it is.'],
        pace: ['Build one piece, then wind down', 'Jay makes one small piece of the level and calls it a night.'],
        tiredPace: ['Save the level for tomorrow and get some sleep', 'Jay closes the editor. After the late game, an early night gives her a chance to catch up on sleep.']
      },
      {
        title: 'Rain changes the plan',
        setup: 'A downpour cancels Jay’s park trip. She has an indoor afternoon she hadn’t planned for.',
        build: ['Use the afternoon to build the route', 'Jay opens the editor and the route gets a bit longer.'],
        offer: ['Show Mika the idea for the level', 'Mika wants to see how the two players are supposed to help each other. She offers to test it.'],
        book: ['Use the time to book a test with Mika', 'Mika and Jay pick a Saturday slot and make time to rehearse before then.']
      },
      {
        title: 'Time to check in',
        setup: 'Mika has a few minutes after school. This is Jay’s last good chance to work with her before Friday.',
        build: ['Keep the afternoon for building', 'Jay opens up the next part of the route.'],
        cancel: ['Give up the rehearsal and keep building', 'Jay tells Mika she needs the time for the level. Mika opens up her Saturday slot.'],
        offer: ['Ask if Mika would test the level', 'Mika says she’d like to try it, but they still need to pick a Saturday time.'],
        book: ['Book a test and tune one piece together', 'They pick a Saturday time, then work out a change to the route.'],
        keep: ['Rehearse with Mika and fix one piece', 'Mika shows Jay where a new player might get stuck. They make one fix and keep their test time.']
      },
      {
        title: 'The night before',
        setup: 'Jay wants to change three things at once. She has one evening left before people can play.',
        ready: 'The route runs from start to finish. Jay has one evening to decide how people will try it.',
        build: ['Use the evening on the route', 'Jay works through the next pieces in order.'],
        rehearse: ['Practise explaining the first jump', 'Jay practises giving one clear instruction before someone starts.'],
        invite: ['Ask Mika for a Saturday test slot', 'Mika finds a Saturday time. The route stays as it was.'],
        book: ['Book with Mika and make one fix', 'They agree on a time and make one quick change.'],
        partner: ['Use the rehearsal on the co-op switch', 'Jay asks Mika to watch what happens when both players reach the switch.']
      },
      {
        title: 'Saturday playtest',
        setup: 'A flashy demo clip is going around at school. At the open table, Jay can find out what people actually do when they get the controls.',
        full: ['Put the full level in players’ hands', 'Two visitors cross the islands, figure out the last jump together, and reach the finish gate.'],
        pair: ['Test the working route with Mika', 'Mika tests the first route with another player. They find the spot where one player should go first.'],
        draft: ['Show the pieces that are ready', 'A visitor looks at the draft and suggests where the next island could go.'],
        idea: ['Show the idea for the level', 'A visitor suggests starting with two islands and one jump between them.'],
        skip: ['Keep the level at home', 'The open table closes without anyone trying Jay’s level.'],
        demoFocus: 'The first player starts without needing the controls explained again.',
        pairFocus: 'The testers spot that both players reached the switch before either saw the clue.'
      },
      {
        title: 'A Sunday reset',
        setup: 'Jay’s shoulders are stiff after time at the computer. She gets up to stretch and decides how to leave things for next week.',
        break: ['Stretch and take the afternoon off', 'Jay puts the level away so she can return with fresh eyes.'],
        plan: ['Stretch, then set a time to try one jump', 'Jay puts a short session on the calendar. Next time she knows exactly where to start.']
      }
    ]
  },
  ari: {
    name: 'Ari', project: 'Three-part track', artifact: 'track',
    partner: 'Sam',
    pieces: ['Street beat', 'Bass loop', 'Melody', 'First transition', 'Quiet break', 'Ending'],
    scenes: [
      {
        title: 'The last sound on the walk',
        setup: 'Ari wants people to hear his track on Saturday. Sam invites him on a sound walk that finishes after Ari usually gets home.',
        long: ['Stay for the last stop on the sound walk', 'They find a gate that clicks in time. Sam offers to listen to the mix, but Ari gets home late.'],
        short: ['Record the street beat and head home', 'Ari brings home a beat he can start with and keeps his usual evening.']
      },
      {
        title: 'Headphones or bedtime?',
        setup: 'Ari finishes his chores just as he thinks of a good way to layer the sounds. The evening is already going fast.',
        push: ['Keep mixing into the night', 'The track starts to come together. Ari takes off his headphones well past his usual bedtime.'],
        pace: ['Mix one part and put the headphones away', 'Ari finishes a small section at a comfortable volume and winds down.'],
        tiredPace: ['Skip mixing tonight and get some sleep', 'Ari leaves the sounds for tomorrow and heads to bed early.']
      },
      {
        title: 'A closed studio',
        setup: 'A leaking pipe closes the music room. Ari can still work on the track at home or catch Sam after school.',
        build: ['Take the mix home and keep working', 'Ari uses sounds he already recorded to move the track forward.'],
        offer: ['Play Sam a clip on the way out', 'Sam hears the rhythm Ari is going for and offers to help with a listening test.'],
        book: ['Find a Saturday listening time with Sam', 'Sam and Ari save a Saturday slot and agree to rehearse once first.']
      },
      {
        title: 'Two ears or one?',
        setup: 'Ari knows the mix so well that he can’t tell where it’s confusing. Sam is free for a few minutes today.',
        build: ['Use the time to work on the mix alone', 'Ari puts the next parts in place while it’s quiet.'],
        cancel: ['Cancel the rehearsal and keep mixing', 'Ari lets Sam know he needs the time. Sam frees up his Saturday slot.'],
        offer: ['Ask Sam to help with a listening test', 'Sam is interested. They still need a time.'],
        book: ['Book with Sam and change one part', 'They agree on Saturday, and Sam helps Ari hear what to change.'],
        keep: ['Keep the rehearsal and tweak the mix together', 'Sam points out a buried sound. Ari makes a change and keeps their test booked.']
      },
      {
        title: 'Stuck in the mix',
        setup: 'Ari keeps replaying the same two seconds. He has one more evening before the listening table opens.',
        ready: 'Ari has a complete track. He can decide what will make it easiest to hear through once.',
        build: ['Move on and mix the next sections', 'Ari lets the old section sit and builds the next one.'],
        rehearse: ['Practise running the track for a new listener', 'Ari puts the headphones in place and practises getting the track started.'],
        invite: ['Call Sam and book a listening test', 'Sam can make a Saturday slot for the test.'],
        book: ['Book with Sam and fix one part', 'They agree on a time and make one change before closing the mix.'],
        partner: ['Ask Sam to watch for the first change in rhythm', 'They decide how to tell if a fresh listener can hear the beat change.']
      },
      {
        title: 'Saturday listening table',
        setup: 'Ari could show off a loud clip like the ones he’s seen online. He wants to know what people hear when the mix gets quiet, too.',
        full: ['Play the complete track', 'A visitor makes it all the way through, taps along to the ending, and asks where Ari found the beat.'],
        pair: ['Run a listening test with Sam', 'Sam sets a visitor up to hear the opening, then helps Ari find the spot where the listener loses the beat.'],
        draft: ['Play a piece of the unfinished mix', 'A visitor hears the clip and suggests leaving more space around the beat.'],
        idea: ['Describe the sounds for the track', 'A visitor suggests recording a short repeating sound to start.'],
        skip: ['Save the mix for another day', 'The listening table closes without anyone trying Ari’s mix.'],
        demoFocus: 'A first-time listener finds the play button and hears the opening on their own.',
        pairFocus: 'The listener hears the rhythm change before the melody comes in.'
      },
      {
        title: 'A quiet Sunday',
        setup: 'After a week of headphones, Ari wants some quiet. He turns the volume down and decides what to do next.',
        break: ['Put the headphones away for the afternoon', 'Ari leaves the track alone for a while and enjoys the quiet.'],
        plan: ['Set a short listening session for next week', 'Ari picks a time to listen once through at a comfortable volume.']
      }
    ]
  },
  sam: {
    name: 'Sam', project: 'Tabletop water wheel', artifact: 'exhibit',
    partner: 'Noor',
    pieces: ['Base', 'Wheel', 'Axle', 'Water chute', 'Splash guard', 'Display card'],
    scenes: [
      {
        title: 'The last machine',
        setup: 'Sam wants visitors to try his model water wheel on Saturday. Noor’s family invites him to a science hall that stays open late.',
        long: ['Stay to try the last machine with Noor', 'Noor sees Sam figuring out how a model turns and offers to test his wheel. They get home late.'],
        short: ['Leave after the first room and start the base', 'Sam gets to see a few models and comes home with time to make the base.']
      },
      {
        title: 'A crowded evening',
        setup: 'Tidying up after dinner takes longer than planned. Sam still has parts to cut for the model.',
        push: ['Keep making pieces after bedtime', 'Sam gets parts made, but puts away his tools later than he meant to.'],
        pace: ['Make one piece and put the tools away', 'Sam gets one piece ready, clears the table, and stops for the night.'],
        tiredPace: ['Put the tools away and turn in early', 'Sam leaves the parts on a tray for tomorrow and goes to bed.']
      },
      {
        title: 'The workshop is closed',
        setup: 'A broken tap closes the school workshop. Sam has supplies at home and a free afternoon he hadn’t expected.',
        build: ['Use the spare afternoon on the tabletop model', 'Sam makes the next parts with what he has at home.'],
        offer: ['Show Noor how the parts are meant to fit', 'Noor wants to try pouring the water herself. She offers to test the wheel.'],
        book: ['Arrange a test time with Noor', 'Noor and Sam book Saturday and agree to practise beforehand.']
      },
      {
        title: 'Someone new at the table',
        setup: 'Sam already knows which way the wheel goes. He wonders what someone seeing the model for the first time would do.',
        build: ['Use the afternoon to make more pieces', 'Sam fits the next parts to the model.'],
        cancel: ['Give up the rehearsal to build the model', 'Sam tells Noor he needs to build. Noor frees up her Saturday slot.'],
        offer: ['Ask Noor if she could test the wheel', 'Noor wants to try the model. They still need to find a time.'],
        book: ['Book Noor and fit one piece together', 'They agree on Saturday and work out how one piece should sit.'],
        keep: ['Rehearse and fix one part with Noor', 'Noor finds a place where a piece shifts. They secure it and keep the Saturday test.']
      },
      {
        title: 'Too many tweaks',
        setup: 'Sam has a list of things he could improve, and thinking about all of them at once is slowing him down.',
        ready: 'The wheel is ready. Sam can use the evening to practise how a visitor will use it.',
        build: ['Work through the next pieces in order', 'Sam chooses where to start and gets the model further along.'],
        rehearse: ['Practise showing where to pour', 'Sam plans one clear instruction for someone using the wheel.'],
        invite: ['Ask Noor to book a test time', 'Noor agrees to a Saturday slot. The model stays as it is.'],
        book: ['Book with Noor and fit one part', 'They pick a time and make one change together.'],
        partner: ['Ask Noor to watch where the water lands', 'Sam and Noor decide how to check what a visitor does with the cup.']
      },
      {
        title: 'Saturday exhibit',
        setup: 'Sam saw a video of a perfect water wheel. Today he gets a chance to see what happens when someone else pours.',
        full: ['Open the complete exhibit', 'A visitor follows the display, pours the water, and makes the model turn.'],
        pair: ['Test the working wheel with Noor', 'Noor has a visitor try the cup and the chute. Together they find the right spot to pour.'],
        draft: ['Show the parts of the model that fit', 'A visitor looks at the pieces and suggests how to hold the chute steady.'],
        idea: ['Explain the idea for the wheel', 'A visitor suggests starting by checking what makes the wheel turn freely.'],
        skip: ['Leave the model at home', 'The exhibit closes without anyone trying Sam’s model.'],
        demoFocus: 'A visitor spots the pouring point and gets the wheel turning on the first try.',
        pairFocus: 'The test shows exactly where a new visitor reaches for the cup.'
      },
      {
        title: 'Hands off for a bit',
        setup: 'Sam’s fingers are stiff from holding tiny parts. He shakes his hands out and thinks ahead to the next build.',
        break: ['Put the tools away for the day', 'Sam rests his hands and leaves room on the table for something else.'],
        plan: ['Set a short time to work on the wheel', 'Sam sets a short session for next week, with a break built in.']
      }
    ]
  },
  mika: {
    name: 'Mika', project: 'Puzzle for lunch', artifact: 'puzzle',
    partner: 'Jay',
    pieces: ['Puzzle board', 'First clue', 'Hidden piece', 'Working solution', 'Bonus clue', 'Puzzle pack'],
    scenes: [
      {
        title: 'An extra puzzle',
        setup: 'Mika is new at school and wants people to try her puzzle on Saturday. Jay invites her to a puzzle night with one round that runs late.',
        long: ['Stay for the group’s final puzzle', 'Jay likes the clue Mika came up with and offers to test her puzzle. Mika gets home late.'],
        short: ['Leave after one puzzle and make the board', 'Mika has fun with the group and gets home in time to start her own puzzle.']
      },
      {
        title: 'One last clue?',
        setup: 'Mika has just finished packing for tomorrow. The puzzle is on the desk and she can see what to add next.',
        push: ['Stay up and add to the puzzle', 'Mika gets more of the puzzle working before putting it away late.'],
        pace: ['Make one piece and wind down', 'Mika makes a small change and leaves the rest on the desk for tomorrow.'],
        tiredPace: ['Leave the puzzle on the desk and sleep', 'Mika puts a bookmark where she stopped and takes an early night.']
      },
      {
        title: 'A locked playground',
        setup: 'Wind has brought branches down in the yard and the playground is closed after school. Mika can work inside or reach out to Jay.',
        build: ['Use the indoor time to work on the puzzle', 'Mika moves the puzzle along with what she brought in her bag.'],
        offer: ['Show Jay the puzzle idea inside', 'Jay asks what clue a player would see first and offers to test it.'],
        book: ['Pick a testing time with Jay', 'They book Saturday and agree to do a quick rehearsal beforehand.']
      },
      {
        title: 'What does the clue mean?',
        setup: 'Mika knows the answer already. Jay could show her what the clues look like to somebody seeing them for the first time.',
        build: ['Spend the afternoon making more of the puzzle', 'Mika makes progress while she has room to lay the pieces out.'],
        cancel: ['Give up the rehearsal to make more pieces', 'Mika lets Jay know she needs the time. Jay frees up her Saturday slot.'],
        offer: ['Ask if Jay would try a clue later', 'Jay offers to test the puzzle if they can find a time.'],
        book: ['Book a test and adjust one clue together', 'They set a time. Jay’s question gives Mika a way to improve one piece.'],
        keep: ['Keep the rehearsal and fix one piece', 'Jay shows where a new player could guess wrong. Mika makes a fix and keeps their time.']
      },
      {
        title: 'Too close to the puzzle',
        setup: 'Mika has looked at the puzzle so long that every clue feels obvious to her. The open table is tomorrow.',
        ready: 'The puzzle pack is finished. Mika wants a player to know where to start without giving the answer away.',
        build: ['Use the evening on the next pieces', 'Mika picks a clear next step and moves the puzzle forward.'],
        rehearse: ['Practise giving the starting instruction', 'Mika works out how to get a player started and leave the surprise intact.'],
        invite: ['Ask Jay to book a test slot', 'Jay can make Saturday. Mika keeps the puzzle at its current size.'],
        book: ['Book Jay and make one quick change', 'They pick a time and work through one small fix.'],
        partner: ['Ask Jay to watch where a solver hesitates', 'They agree to let a new player try before they offer a hint.']
      },
      {
        title: 'Saturday puzzle table',
        setup: 'Mika has watched clips that skip straight to the answer. At the table, she gets to see how people work it out.',
        full: ['Put out the full puzzle pack', 'A visitor follows the trail, finds the hidden piece, and solves the bonus clue.'],
        pair: ['Test the working puzzle with Jay', 'Jay observes while a visitor solves the short version. They find a clue that could be clearer.'],
        draft: ['Show the unfinished puzzle', 'A visitor suggests a promising place to hide the next clue.'],
        idea: ['Talk someone through the idea', 'A visitor suggests giving players one very clear thing to look for first.'],
        skip: ['Keep the puzzle in the bag', 'The table closes without anyone trying Mika’s puzzle.'],
        demoFocus: 'The visitor gets going without asking where to begin.',
        pairFocus: 'Jay marks the clue where the visitor pauses before finding the next piece.'
      },
      {
        title: 'Room for a break',
        setup: 'Mika has been leaning over small pieces all week. She stands up, stretches, and decides what to leave for another day.',
        break: ['Take the afternoon away from the puzzle', 'Mika closes the puzzle box and gives herself time to move around.'],
        plan: ['Set a time to try one clue next week', 'Mika marks a short session to try one clue with fresh eyes.']
      }
    ]
  },
  noor: {
    name: 'Noor', project: 'Fold-out mini-comic', artifact: 'comic',
    partner: 'Ari',
    pieces: ['Opening panel', 'Cat’s discovery', 'Wrong turn', 'Return home', 'Surprise panel', 'Fold-out cover'],
    scenes: [
      {
        title: 'The last drawing game',
        setup: 'Noor wants readers to try her fold-out comic on Saturday. Ari invites her to a drawing game that might run late.',
        long: ['Stay for the drawing game’s last round', 'Ari likes the cat Noor draws and offers to help test her comic. The final round goes late.'],
        short: ['Draw one round, then start the first panel', 'Noor shares a few good drawings with the group and gets the opening of her own story started.']
      },
      {
        title: 'The page can wait',
        setup: 'A school task uses up most of Noor’s evening. There are pencils and blank panels next to the bed.',
        push: ['Keep drawing past bedtime', 'Noor puts more of the story on the page, then realises how late it is.'],
        pace: ['Draw one panel and close the sketchbook', 'Noor makes one piece of the story and leaves the rest for another evening.'],
        tiredPace: ['Close the sketchbook and get an early night', 'Noor tucks a pencil into the sketchbook so she can find her place tomorrow.']
      },
      {
        title: 'A windy change of plans',
        setup: 'Strong wind cancels the outdoor drawing group. Noor can sketch inside or see how her comic idea lands with Ari.',
        build: ['Use the indoor time on the next panels', 'Noor uses the quiet afternoon to get more of the cat’s story on paper.'],
        offer: ['Tell Ari how the fold-out story works', 'Ari wants to try unfolding it and offers to help test how it reads.'],
        book: ['Book a reading test with Ari', 'Noor and Ari pick a time on Saturday and agree to practise once before then.']
      },
      {
        title: 'Which panel comes next?',
        setup: 'Noor knows where the cat goes next. She wonders if the fold will make the next panel obvious to a new reader.',
        build: ['Keep the afternoon for drawing', 'Noor gets farther into the story while her supplies are laid out.'],
        cancel: ['Give up the rehearsal and draw', 'Noor explains that she needs time to draw. Ari frees up his Saturday slot.'],
        offer: ['Ask Ari to try reading the comic later', 'Ari is curious. They still need an exact time.'],
        book: ['Book Ari and adjust one panel together', 'They set a Saturday time and change one panel to guide readers through the fold.'],
        keep: ['Keep the rehearsal and improve one panel', 'Ari tries turning the fold. Noor makes one fix, and they keep their Saturday time.']
      },
      {
        title: 'Everything feels unfinished',
        setup: 'Noor wants to redraw the cat in every panel. She has one evening to decide where to spend her attention.',
        ready: 'The story flows all the way through. Noor wants people to see the first panel before unfolding the rest.',
        build: ['Move forward with the unfinished pieces', 'Noor leaves the earlier drawings in place and gets farther through the story.'],
        rehearse: ['Practise handing the comic to a reader', 'Noor works out how to show someone where to begin without spoiling the fold.'],
        invite: ['Ask Ari to book a reading test', 'Ari makes a Saturday slot and the comic stays at its current length.'],
        book: ['Book Ari and change one panel', 'They agree on a time and Noor changes one thing Ari points out.'],
        partner: ['Ask Ari to watch how someone opens the fold', 'They agree to let the reader turn the paper without instructions at first.']
      },
      {
        title: 'Saturday comic table',
        setup: 'A photo would show the whole comic at once. Noor can let a reader discover what happens one fold at a time.',
        full: ['Hand over the finished fold-out', 'A visitor follows the cat, opens the last fold, and laughs at the surprise.'],
        pair: ['Test the short story with Ari', 'Ari passes the working comic to a reader so Noor can see which way the reader turns the page.'],
        draft: ['Show the panels that are ready', 'A visitor suggests a way to make the next panel easier to find.'],
        idea: ['Tell someone the idea for the story', 'A visitor suggests opening with the cat spotting something unexpected.'],
        skip: ['Keep the comic in the sketchbook', 'The comic table closes without anyone reading Noor’s story.'],
        demoFocus: 'The reader starts at the opening panel and discovers the surprise at the end.',
        pairFocus: 'Ari sees which edge the reader reaches for first and points it out to Noor.'
      },
      {
        title: 'Eyes up from the page',
        setup: 'Noor’s eyes feel tired after so much close-up drawing. She looks away from the page and decides when to come back to it.',
        break: ['Put the sketchbook away for today', 'Noor takes the afternoon away from the desk and starts the next week fresh.'],
        plan: ['Set a short drawing time for next week', 'Noor marks a short session for one panel, with time to step away afterward.']
      }
    ]
  }
};
