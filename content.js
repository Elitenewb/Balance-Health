/* Each week gives one free slot per day to plans that can help or compete with each other. */
function decision(id, label, result, { changes = {}, evidence = [], tomorrow = [], when, finishes = false, retry } = {}) {
  return { id, label, result, changes, evidence, tomorrow, when, finishes, retry };
}

function storyDay(id, title, setup, artDescription, choices, { routes = [], outside } = {}) {
  return { title, setup, art: 'decisions/' + id, artDescription, choices, routes, outside };
}

function route(id, when, title, setup) {
  return { id, when, title, setup };
}

function goal(fact, task, art, retry) {
  return { fact, task, art, retry };
}

const needs = key => facts => facts[key] !== true;
const has = (...keys) => facts => keys.every(key => facts[key] === true);

const JAYS_WEEK = {
  name: 'Jay', interest: 'Playing games with friends', artifact: 'level',
  goal: 'Play a game with Mika on Saturday',
  goals: [
    goal('gear', 'Get two controllers', 'decisions/jay-6', f => f.loan
      ? 'The office saved a controller for Jay. Try picking it up at the first free break so Friday is open.'
      : 'Rain filled the club room, and Jay had no controller set aside. Try borrowing before school or asking for an office loan earlier.'),
    goal('time', 'Pick a time with Mika', 'decisions/jay-4',
      'Mika needed a time she could make. Try catching her while the controller is already sorted or waiting safely at the office.')
  ],
  ending: { won: 'They played together.', missed: 'The game will have to wait.' },
  scenes: [
    storyDay('jay-1', 'One more round?',
      'Jay needs two controllers to play with Mika on Saturday. She can borrow a spare before school tomorrow. It’s nearly bedtime, and her friends online want one more round.',
      'Jay’s game on a laptop beside a clock.', [
        decision('one-more', 'Stay for one more round', 'Jay enjoys a last round with her friends. She goes to bed late.', {
          changes: { late: true },
          evidence: [['sleep', 'body', 'Playing one more round left Jay with less sleep.']],
          tomorrow: [['focus', 'thinking', 'Tired and running late, Jay missed the early loan.', 'sleep'],
            ['feeling', 'feeling', 'Missing it left Jay disappointed and looking for another plan.', 'focus']]
        }),
        decision('sign-off', 'Say goodnight and set an alarm', 'Jay puts the game away. Her friends say they’ll play with her again another time.', {
          evidence: [['sleep', 'body', 'Stopping for the night gave Jay more time to sleep.']],
          tomorrow: [['focus', 'thinking', 'Jay woke in time and remembered where to borrow the spare.', 'sleep'],
            ['feeling', 'feeling', 'Knowing the first step made Jay feel less rushed.', 'focus']]
        })
      ]),
    storyDay('jay-2', 'The early club',
      'The club teacher has a spare controller. Jay can borrow it now, or use her one free slot to find Mika at lunch.',
      'Two controllers inside the club room and a clock above the door.', [
        decision('borrow', 'Borrow the controller before school', 'Jay borrows the spare. She has another controller at home.', {
          when: f => !f.late, changes: { gear: true }, evidence: [['gear', 'thinking', 'Remembering the club time helped Jay get the controller.', 'focus']]
        }),
        decision('ask-loan', 'Ask for a controller to be saved at the office', 'The teacher sets a spare aside at the front office.', {
          when: f => f.late, changes: { loan: true, gear: 'started' }, evidence: [['loan', 'people', 'The teacher found a way to help after Jay missed the club.', 'feeling']]
        }),
        decision('try-jump', 'Try the tricky jump while the game is free', 'Jay finds a route over the island. The club and Mika’s lunch break are over.', {
          evidence: [['fun', 'feeling', 'Jay enjoyed discovering a new route in her game.', 'feeling']]
        }),
        decision('agree', 'Pick a Saturday time with Mika', 'Mika can play after lunch. They write down the time.', {
          changes: { time: true }, evidence: [['time', 'people', 'Talking helped Jay and Mika find a time that worked for both.', 'feeling']]
        })
      ], { routes: [route('late', f => f.late, 'The club has closed',
        'Jay missed the early club. The teacher can save a spare at the office. Mika can plan at lunch. There’s time for one of those or a turn on the game.')] }),
    storyDay('jay-3', 'A crowded club room',
      'Rain filled the club room. Jay can ask the office to save a controller for Thursday or help make room for the outdoor club.',
      'Rain at the windows and a spare computer station.', [
        decision('make-room', 'Help make room for the other club', 'A student thanks Jay for making space. The office shuts for the day.', {
          evidence: [['welcome', 'people', 'Making space helped a student feel welcome.']]
        }),
        decision('office', 'Ask the office to save a spare', 'The office can hold a controller until Thursday break.', {
          when: f => !f.loan && !f.gear, changes: { loan: true, gear: 'started' },
          evidence: [['loan', 'people', 'The office had a way to help after rain filled the club room.']]
        }),
        decision('collect', 'Collect the controller from the office', 'The office hands Jay the controller the teacher saved.', {
          when: f => f.loan && f.gear !== true, changes: { gear: true },
          evidence: [['gear', 'thinking', 'Having a spare set aside gave Jay another way to get one.', 'loan']]
        }),
        decision('plan-together', 'Catch Mika by the door and pick a time', 'Mika can play after lunch on Saturday. They agree to meet then.', {
          when: f => f.gear === true && !f.time, changes: { time: true },
          evidence: [['time', 'people', 'Having the controller sorted left Jay time to find Mika.', 'gear']]
        })
      ], { outside: 'Rain moved the outdoor club into Jay’s usual room.', routes: [
        route('loan', f => f.loan, 'The spare is waiting', 'Rain filled the club room. The front office still has the spare Jay reserved. Jay can collect it or help the other club make space.'),
        route('borrowed', has('gear'), 'Two controllers, one crowded room',
          'Rain filled the club room. Jay already has both controllers. She can catch Mika by the door or help make space.')
      ] }),
    storyDay('jay-4', 'Mika’s free break',
      'Mika has one free break. Jay can use it to talk about Saturday or take a walk and think about what’s still needed.',
      'A workbench and two seats below the same clock.', [
        decision('confirm', 'Ask Mika when she can play', 'Jay and Mika settle on after lunch on Saturday.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Checking in gave them a clear time.', 'feeling']]
        }),
        decision('pick-up', 'Collect the spare before the office closes', 'Jay picks up the controller on her way outside.', {
          when: f => f.loan && f.gear !== true, changes: { gear: true }, evidence: [['gear', 'thinking', 'The Thursday loan depended on asking earlier.', 'loan']]
        }),
        decision('take-walk', 'Go for a walk during the break', 'Jay feels less rushed after walking. The break is over.', {
          evidence: [['pause', 'feeling', 'A walk gave Jay a pause from the crowded room.', 'feeling']]
        }),
        decision('talk', 'Talk with Mika about taking turns', 'Mika wants to try the tricky jump. Jay agrees they can take turns leading.', {
          when: has('time'), changes: { sharedGame: true }, evidence: [['company', 'people', 'Jay made time for what Mika wanted to try.', 'time']]
        })
      ], { routes: [route('pickup', f => f.loan && f.gear !== true, 'Mika or the office?',
        'The office will release Jay’s reserved spare when break ends. Mika is free during that same break. Jay has time for one stop.')] }),
    storyDay('jay-5', 'The last free afternoon',
      'Jay has time for one stop before the school closes. There may be a spare at the club. Mika is at the gate until her ride comes.',
      'A game, a notebook, and a phone on Jay’s desk.', [
        decision('leave-open', 'Leave a note for yourself and call it a day', 'Jay writes down what she wants to do next. The afternoon is over.', {
          evidence: [['pause', 'thinking', 'Writing a note helped Jay remember an unfinished plan.']]
        }),
        decision('last-loan', 'Borrow the last spare from the club', 'Club practice has ended and a controller is available. Jay brings it home.', {
          when: needs('gear'), changes: { gear: true }, evidence: [['gear', 'thinking', 'Jay found one last chance to borrow the controller.']]
        }),
        decision('last-time', 'Catch Mika at the gate', 'Jay finds Mika before her ride comes. They agree to play after lunch.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Jay used her last slot to make a plan together.']]
        }),
        decision('set-up', 'Try both controllers on the first island', 'Both work. Jay leaves them beside the game for Mika.', {
          when: has('gear', 'time'), changes: { tested: true }, evidence: [['test', 'thinking', 'Checking the controllers let Jay get started without rushing.', 'gear']]
        })
      ], { routes: [route('ready', has('gear', 'time'), 'Everything is in place',
        'Jay has both controllers and Mika knows when to come. Jay can check that both work or leave the game for tomorrow.')] }),
    storyDay('jay-6', 'Another way to spend Saturday',
      'Jay’s original plan didn’t come together. She can tell Mika what happened or spend a little time on her own game.',
      'Two controllers wait beside the game.', [
        decision('new-game-day', 'Tell Mika and ask about another day', 'Jay explains what she still needs. They can plan another game.', { when: f => !has('gear', 'time')(f),
          evidence: [['repair', 'people', 'Jay kept the conversation open after the plan changed.']] }),
        decision('own-game', 'Try a jump on your own', 'Jay works on a jump she likes. Playing together will have to wait.', { when: f => !has('gear', 'time')(f),
          evidence: [['adapt', 'feeling', 'Jay found something she could enjoy while the plan was on hold.']] }),
        decision('play', 'Pick up the controllers and play together', 'Jay and Mika cross the first island as a team.', {
          when: has('gear', 'time'), finishes: true, evidence: [['share', 'people', 'Jay and Mika used the plan they made to play together.', 'time']]
        }),
        decision('mika-first', 'Let Mika choose the first route', f => f.sharedGame ? 'Mika picks the tricky jump they talked about. They take turns leading.'
          : 'Mika picks an easy route to begin. They take turns leading.', {
          when: has('gear', 'time'), finishes: true, evidence: [['share', 'people', 'Giving Mika a choice helped them share the game.', 'time']]
        }),
        decision('make-another-plan', 'Walk to the shop together and save the game', 'They enjoy the walk. There isn’t time for the game afterward.', {
          when: f => has('gear', 'time')(f) && !f.tested && !f.sharedGame,
          retry: 'The controllers and time were ready. The walk took the slot they had set aside. Try playing when Mika arrives.',
          evidence: [['walk', 'people', 'Jay and Mika chose to spend their shared time another way.', 'time']]
        })
      ], { routes: [
        route('tested', has('gear', 'time', 'tested'), 'Straight to the game', 'Mika arrives after lunch. Both controllers worked when Jay checked them. There’s time to play together.'),
        route('shared-game', has('gear', 'time', 'sharedGame'), 'A game they chose together', 'Mika arrives after lunch. Both controllers are ready, and they have a game in mind. They can choose how to start.'),
        route('ready', has('gear', 'time'), 'How to use their time', 'Mika arrives after lunch. Jay has two controllers. They could play now or walk to the shop together before Mika has to go.')
      ] })
  ]
};

const ARIS_WEEK = {
  name: 'Ari', interest: 'Making music', artifact: 'track',
  goal: 'Play a song for Sam on Saturday',
  goals: [
    goal('practice', 'Practise the song once', 'decisions/ari-5', f => {
      if (f.changedAfterPractice) return 'The new sound meant the earlier run-through no longer counted. Try choosing the version before using a rehearsal slot.';
      if (f.late) return 'Ari missed the early room after staying up. Try borrowing the library player or making time for a headphone run-through.';
      return 'Ari ran out of time to practise. Try using the early room slot or borrowing the library player on Wednesday.';
    }),
    goal('time', 'Pick a time with Sam', 'decisions/ari-6',
      'Sam needed a time to listen. Try catching him at lunch while there is still another slot for music.'),
    goal('place', 'Arrange a place to listen', 'decisions/ari-4', f => f.room || f.portable
      ? 'Ari borrowed the player. Try setting it out at the courtyard table before their listening time runs out.'
      : 'The booked music room left Ari without a place. Try checking with the teacher on Tuesday or borrowing the portable player on Wednesday.')
  ],
  ending: { won: 'Sam wanted to hear it again.', missed: 'Sam didn’t hear the song today.' },
  scenes: [
    storyDay('ari-1', 'One more sound?',
      'Ari wants to play a song for Sam on Saturday. It’s nearly bedtime. He could keep the short version, add a sound, or use his last few minutes to invite Sam.',
      'A small recorder and headphones beside Ari’s laptop.', [
        decision('stay-up', 'Stay up and add a new sound', 'Ari adds a sound he likes. It takes longer than he thought.', {
          changes: { late: true },
          evidence: [['sleep', 'body', 'Adding a sound took some of Ari’s usual sleep time.']],
          tomorrow: [['focus', 'thinking', 'Tired, Ari lost track of time and missed the early room slot.', 'sleep'],
            ['feeling', 'feeling', 'Missing the slot left Ari worried about playing the song.', 'focus']]
        }),
        decision('invite', 'Send Sam a short clip and an invitation', 'Sam likes the sound and says he may be free after lunch on Saturday.', {
          changes: { time: 'started', invited: true },
          evidence: [['invite', 'people', 'Ari shared a small piece of the work with Sam.']],
          tomorrow: [['feeling', 'feeling', 'Sam’s reply left Ari glad he had shared a clip.', 'invite'],
            ['focus', 'thinking', 'Knowing when Sam might be free gave Ari a time to check.', 'feeling']]
        }),
        decision('sleep', 'Save the short song and go to bed', 'Ari saves the song. He sets an alarm for the music room.', {
          evidence: [['sleep', 'body', 'Saving the song gave Ari more time to sleep.']],
          tomorrow: [['focus', 'thinking', 'Being rested helped Ari remember the early room slot.', 'sleep'],
            ['feeling', 'feeling', 'Knowing there was time to practise helped Ari feel less rushed.', 'focus']]
        })
      ]),
    storyDay('ari-2', 'The early music room',
      'Ari can try the song before the bell. He could use today’s free slot to find Sam or ask the teacher about a place to listen on Saturday.',
      'Headphones at the music room door and a clock above it.', [
        decision('practise', 'Practise the song before the bell', 'Ari goes through the short song once. He knows how he wants it to start.', {
          when: f => !f.late, changes: { practice: true }, evidence: [['practice', 'thinking', 'Getting there early gave Ari a chance to find his starting beat.', 'focus']]
        }),
        decision('work-out-beat', 'Tap out the new beat away from the room', 'Ari works out the new beat. He still needs to hear the whole song through a player.', {
          when: f => f.late, changes: { practice: 'started', beat: true },
          evidence: [['beat', 'thinking', 'Ari broke the new part into something he could try on its own.', 'feeling']]
        }),
        decision('agree', 'Pick a Saturday time with Sam', 'They pick a time Sam can make.', {
          changes: { time: true }, evidence: [['time', 'people', 'Picking a time gave Ari something definite to plan for.', 'feeling']]
        }),
        decision('ask-place', 'Book the small room with the teacher', 'The teacher reserves the small room and its speaker for Saturday.', {
          changes: { room: true, place: true }, evidence: [['room', 'people', 'Booking with the teacher gave Ari a place to play the song.', 'feeling']]
        })
      ], { routes: [
        route('late', f => f.late, 'The early slot has passed',
          'Ari lost track of time this morning. The room is busy. He can work out the new beat, find Sam, or ask about another room.'),
        route('invite', f => f.invited, 'A reply from Sam',
          'Sam can probably listen after lunch on Saturday. Ari can confirm with him, practise before the bell, or ask the teacher about a place.')
      ] }),
    storyDay('ari-3', 'The music room is closed',
      'Another class is using the music room. The library has a portable player. Ari could try it, edit a sound, or catch Sam at lunch.',
      'Headphones and a large school speaker.', [
        decision('extra-sound', 'Try a different opening sound', f => f.practice === true
          ? 'Ari likes the new opening. The song has changed, so he’ll need to practise this version.'
          : 'Ari likes the new opening. He still needs to practise the changed version.', {
          changes: f => ({ practice: 'started', changedAfterPractice: f.practice === true || f.changedAfterPractice }),
          evidence: [['interest', 'feeling', 'Trying a sound Ari liked made working on his song fun.', 'feeling']]
        }),
        decision('borrow-player', 'Borrow a portable player and practise with it', 'Ari tries the whole song on the player. The librarian says he can bring it to a courtyard table on Saturday.', {
          when: f => !f.room && !f.portable, changes: { portable: true, place: 'started', practice: true },
          evidence: [['player', 'people', 'The library lent a player when the music room was closed.'],
            ['practice', 'thinking', 'Trying the song on the player helped Ari settle on a version.', 'player']]
        }),
        decision('try-in-room', 'Practise in the small room the teacher offered', 'The teacher lets Ari try the song in the same room Sam will use on Saturday.', {
          when: f => f.room && f.practice !== true, changes: { practice: true },
          evidence: [['practice', 'thinking', 'Instead of waiting for the closed room, Ari tried the song in the teacher’s space.', 'room']]
        }),
        decision('lunch-time', 'Catch Sam at lunch to choose a time', 'They agree to listen after lunch on Saturday.', {
          when: needs('time'), changes: { time: true },
          evidence: [['time', 'people', 'Finding Sam at lunch saved a decision for later in the week.', 'feeling']]
        }),
        decision('share-origin', 'Tell Sam where the first beat came from', 'Sam taps the beat while Ari tells the story. It’s a part he wants to hear again.', {
          when: has('time'), changes: { story: true }, evidence: [['interest', 'feeling', 'Talking about the beat helped Ari enjoy what he made.', 'time']]
        })
      ], { outside: 'Another class booked the music room on Wednesday.', routes: [
        route('reserved-room', f => f.room, 'A room the teacher can hold',
          'Another class took the main room. Ari can use the small room he booked or try changing the song. Sam is around at lunch.'),
        route('new-beat', f => f.beat, 'A new beat without a room',
          'Ari has the new beat. The main room has closed. A library player could give him a place to listen with Sam. Sam is around at lunch.')
      ] }),
    storyDay('ari-4', 'One free turn',
      'The teacher has a new opening for Saturday. Sam is about to leave. Ari can take the room, ask Sam about the time, or practise on headphones.',
      'A speaker and its case near the school hall.', [
        decision('pause', 'Take a break and keep one sound for later', 'Ari feels less rushed. He saves the sound he wants to return to.', {
          evidence: [['pause', 'feeling', 'A short break gave Ari room to think about the song.', 'feeling']]
        }),
        decision('confirm-room', 'Take an opening in the small Saturday room', 'The teacher had a cancellation. Ari reserves the slot for himself and Sam.', {
          when: f => !f.room && !f.portable, changes: { room: true, place: true },
          evidence: [['room', 'people', 'A change in the room list made another opening possible.']]
        }),
        decision('check-courtyard', 'Check which table you can use with Sam', 'Ari checks that the table is free and where the player can go.', {
          when: f => f.portable && f.place !== true, changes: { place: true },
          evidence: [['space', 'thinking', 'Checking the table helped Ari work out how to share the music.', 'player']]
        }),
        decision('sound-check', 'Listen for one sound to tell Sam about', 'Ari chooses the first beat. He keeps the version he has.', {
          when: f => f.room && f.practice === true, changes: { story: true },
          evidence: [['interest', 'feeling', 'Ari picked something he was looking forward to sharing.', 'practice']]
        }),
        decision('agree-late', 'Catch Sam before he leaves', 'They find a time when neither has to rush away.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Asking Sam directly made their plan clearer.', 'feeling']]
        }),
        decision('headphones', 'Practise the song through headphones', 'Ari tries the whole song in order. He keeps the version he just practised.', {
          when: needs('practice'), changes: { practice: true }, evidence: [['practice', 'thinking', 'Trying the song all the way through helped Ari settle on a version.', 'focus']]
        })
      ], { routes: [
        route('portable', has('portable'), 'A table for the portable player',
          'Ari has the portable player. He can check the place for it in the courtyard, use headphones to rehearse, or talk to Sam before he leaves.'),
        route('room', has('room'), 'The small room is booked',
          'The teacher saved the room. Ari can work on the song or catch Sam before he leaves.')
      ] }),
    storyDay('ari-5', 'One free slot left',
      'Before the rooms close, Ari can use one last slot for the song or a conversation. Tomorrow they’ll need a place to listen.',
      'Headphones and the song on a screen at home.', [
        decision('last-practice', 'Practise the version you want to play', 'Ari goes through the whole song. He knows where he wants it to start.', {
          when: needs('practice'), changes: { practice: true }, evidence: [['practice', 'thinking', 'Choosing one version freed up time to practise it.', 'focus']]
        }),
        decision('last-place', 'Find a space for the player in the courtyard', 'Ari checks when the courtyard table is free and where the player can go.', {
          when: f => f.portable && f.place !== true, changes: { place: true },
          evidence: [['space', 'thinking', 'Checking the table helped Ari plan how to share the song.', 'player']]
        }),
        decision('last-agreement', 'Find Sam and agree when to meet', 'Sam agrees to listen after lunch. Ari can plan for that time.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Ari used the last slot to agree on a time.', 'feeling']]
        }),
        decision('welcome', 'Choose a sound to tell Sam about', 'Ari picks the first beat. He looks forward to seeing if Sam notices it.', {
          when: has('time'), changes: { story: true }, evidence: [['interest', 'feeling', 'Thinking about sharing brought back some of the fun.', 'time']]
        }),
        decision('leave-open', 'Go home and leave the music for tomorrow', 'Ari leaves himself a note with one idea for another time.', {
          evidence: [['pause', 'thinking', 'Ari kept a note rather than trying to do everything.', 'feeling']]
        })
      ], { routes: [
        route('courtyard', f => f.portable, 'A courtyard spot for tomorrow',
          'Ari has the portable player. The courtyard table will be free. The last slot is a chance to practise or make sure Sam knows when to come.'),
        route('room', has('place'), 'The small room is booked',
          'The room is booked. Ari has one slot left today. He can use it for the song, to find Sam, or to head home.')
      ] }),
    storyDay('ari-6', 'A change of plans',
      'It’s Saturday. Ari can tell Sam what changed or keep some time for music on his own.',
      'Two chairs face a speaker before the song starts.', [
        decision('share', 'Play the song for Sam in the small room', f => f.story
          ? 'Sam listens for the first beat Ari told him about. He asks to hear it again.'
          : 'Sam taps along and asks to hear the start again.', {
          when: has('practice', 'time', 'room'), finishes: true, evidence: [['share', 'people', 'Ari and Sam used the room Ari arranged to listen together.', 'room']]
        }),
        decision('courtyard', 'Set out the player and listen with Sam', 'Ari sets up in the courtyard. Sam pulls up a chair and listens to the whole song.', {
          when: f => has('practice', 'time')(f) && f.portable, changes: { place: true }, finishes: true,
          evidence: [['place', 'people', 'Ari used the portable player to make a listening space with Sam.', 'player']]
        }),
        decision('try-again', 'Talk with Sam about another day', 'Ari lets Sam know what is unfinished. They can try again another day.', {
          when: f => !has('practice', 'time')(f) || (!f.room && !f.portable),
          evidence: [['repair', 'people', 'Ari kept the invitation open after the plan changed.', 'feeling']]
        }),
        decision('make-beat', 'Make up a new beat and save the song for later', 'Ari enjoys trying a beat. The listening time passes before he plays the song.', {
          when: f => !(f.story && has('practice', 'time', 'place')(f)),
          retry: 'Ari had the song, the time, and a place ready. Playing the practised version when Sam arrives will finish the plan.',
          evidence: [['adapt', 'feeling', 'Ari wanted time to explore a new sound.', 'feeling']]
        }),
        decision('tell-then-play', 'Tell Sam about the first beat, then play the song', f => f.portable
          ? 'Ari sets the player in the courtyard. Sam listens for the first beat, then they tap it out with their hands.'
          : 'Sam listens for the first beat when Ari starts the song. Then they tap it out with their hands.', {
          when: f => has('practice', 'time')(f) && (f.room || f.portable), changes: { place: true }, finishes: true,
          evidence: [['share', 'people', 'Ari helped Sam hear the part he was excited to share.', 'practice']]
        })
      ], { routes: [
        route('room', has('practice', 'time', 'room'), 'Time in the small room', f => f.story
          ? 'Sam has arrived. Ari thought of a sound to tell him about. They can talk about the first beat or listen to the whole song first.'
          : 'Sam has arrived. The room and the practised song are ready. Ari can play it or spend the slot making a new beat.'),
        route('courtyard', has('practice', 'time', 'portable'), 'The courtyard is free',
          'Sam’s here. The song is practised, and the player can go on the courtyard table. Ari can set up or save the song for later.')
      ] })
  ]
};

const SAMS_WEEK = {
  name: 'Sam', interest: 'Making things with friends', artifact: 'exhibit',
  goal: 'Build something with Noor at Saturday maker club',
  goals: [
    goal('materials', 'Gather materials to build with', 'decisions/sam-2', f => f.kit
      ? 'The box was set aside, but it still needed picking up. Try taking the first collection slot.'
      : 'The tap stopped the water plan. Try getting dry materials or finding out where you can collect them.'),
    goal('time', 'Pick a time with Noor', 'decisions/sam-4', f => f.ideaWithNoor
      ? 'Noor knew the idea. She still needed to know when to meet. Try using Tuesday or Thursday to agree on a time.'
      : 'Noor’s free breaks were short. Try catching her early, before the last chance to test the build.'),
    goal('trial', 'Try one building step', 'decisions/sam-5', f => f.changedDesign
      ? 'The design changed. Try testing the new step or packing the practice piece for a try with Noor.'
      : 'Sam had an idea, but needed time to try one step. Start with a small dry model or save a practice piece for Saturday.')
  ],
  ending: { won: 'They built something together.', missed: 'The build will have to wait.' },
  scenes: [
    storyDay('sam-1', 'An apron that fits',
      'Sam has grown since last term. His apron feels tight, and he wants to build with Noor on Saturday. Before the room closes, he can talk to the teacher, sketch, or find Noor.',
      'Sam’s model wheel and a separate water chute.', [
        decision('ask-apron', 'Ask for an apron that fits and look at the supplies', 'The teacher finds a spare apron and points out dry supplies Sam can collect tomorrow.', {
          changes: { tools: true },
          evidence: [['comfort', 'body', 'Sam noticed his apron pulled when he reached.'], ['support', 'people', 'Telling the teacher helped Sam find a better fit.', 'comfort']],
          tomorrow: [['focus', 'thinking', 'With a comfortable apron and supplies pointed out, Sam could plan what to bring.', 'support']]
        }),
        decision('draw-idea', 'Sketch a wheel that turns by hand', 'Sam draws his idea. A spare apron will be there whenever he needs one.', {
          changes: { sketch: true, trial: 'started' },
          evidence: [['comfort', 'body', 'Sam noticed it was uncomfortable to reach in his old apron.']],
          tomorrow: [['focus', 'thinking', 'Drawing on paper gave Sam a way to plan without reaching for tools.', 'comfort'],
            ['feeling', 'feeling', 'Seeing a small first step made him curious to try it.', 'focus']]
        }),
        decision('ask-noor', 'Ask what Noor would enjoy building', 'Noor wants to make something that turns. She’ll check when she can come.', {
          changes: { ideaWithNoor: true, time: 'started' },
          evidence: [['together', 'people', 'Asking Noor gave her a say in the plan.']],
          tomorrow: [['focus', 'thinking', 'Noor’s idea helped Sam narrow down what he wanted to build.', 'together'],
            ['feeling', 'feeling', 'Having a shared idea made Sam look forward to the club.', 'focus']]
        })
      ]),
    storyDay('sam-2', 'Before the tools go away',
      'There’s time to find dry materials, agree when to meet Noor, or plan a small step to test. The spare apron is by the door.',
      'Hand tools and a tray for the model.', [
        decision('collect-tools', 'Collect the dry materials the teacher showed you', 'Sam takes cardboard, clips, and a small wooden axle he can try later.', {
          when: f => f.tools, changes: { materials: true }, evidence: [['gear', 'thinking', 'Knowing where to look helped Sam find materials quickly.', 'focus']]
        }),
        decision('ask-materials', 'Ask the teacher to save a box of dry materials', 'The teacher can hold a box for Wednesday or Thursday.', {
          when: f => !f.tools, changes: { kit: true, materials: 'started' },
          evidence: [['kit', 'people', 'Asking gave Sam a way to get materials before the club.', 'focus']]
        }),
        decision('agree', 'Pick a Saturday time with Noor', 'They agree to meet at the maker club after lunch.', {
          changes: { time: true }, evidence: [['time', 'people', 'Agreeing early made it easier to see when there was time for a test.', 'focus']]
        }),
        decision('paper-test', 'Try a paper axle from the sketch', 'The axle turns well enough by hand. Sam knows one step he can repeat on Saturday.', {
          when: f => f.sketch, changes: { trial: true }, evidence: [['trial', 'thinking', 'The sketch gave Sam a first step to test.', 'focus']]
        }),
        decision('draw-step', 'Draw the first step on a scrap of card', 'Sam draws where the axle could go. It still needs a try.', {
          when: f => !f.sketch, changes: { sketch: true, trial: 'started' }, evidence: [['plan', 'thinking', 'A drawing made the first step easier to picture.', 'focus']]
        })
      ], { routes: [
        route('supplies', f => f.tools, 'The dry supplies are out', 'Sam can put on a spare apron and collect the supplies the teacher showed him. Noor is free at lunch, and there’s time for one thing.'),
        route('sketch', f => f.sketch, 'A test with paper', 'Sam’s sketch shows where the axle could go. He can try it in paper, reserve materials, or find Noor before she goes.'),
        route('partner', f => f.ideaWithNoor, 'A plan for two', 'Noor can check her Saturday time today. Sam could find her, look for materials, or sketch one step of the idea they shared.')
      ] }),
    storyDay('sam-3', 'The broken tap',
      'The tap broke. Sam can reserve dry supplies for Thursday, draw a hand-turned wheel, or ask Noor about Saturday if they haven’t made a plan.',
      'A capped tap and a wheel at the other bench.', [
        decision('draw-wheel', 'Change the plan to a hand-turned cardboard wheel', 'Sam works out a smaller wheel. He still needs to try its new first step.', {
          changes: { sketch: true, trial: 'started', changedDesign: true },
          evidence: [['adapt', 'thinking', 'Changing the idea made a build with dry materials possible.', 'focus']]
        }),
        decision('ask-box', 'Reserve a box of dry materials for Thursday', 'The teacher holds the box for Sam until Thursday break.', {
          when: f => !f.materials && !f.kit, changes: { kit: true, materials: 'started' },
          evidence: [['kit', 'people', 'Asking for dry materials let Sam adapt when the tap broke.']]
        }),
        decision('pick-box', 'Collect the box the teacher saved', 'Sam has the cardboard and clips. Now he can try fitting the axle.', {
          when: f => f.kit && f.materials !== true, changes: { materials: true },
          evidence: [['gear', 'thinking', 'The box Sam had reserved gave him materials even after the tap broke.', 'kit']]
        }),
        decision('dry-test', 'Try the first step with the dry materials', 'Sam finds where the axle should go. He knows how to start the wheel with Noor.', {
          when: f => f.materials === true && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Trying a step with what he had helped Sam see how to adapt.', 'focus']]
        }),
        decision('agree-wednesday', 'Find Noor to choose when to meet', 'Noor likes the dry build idea. They agree to meet after lunch Saturday.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Talking gave them both a chance to adapt the plan.', 'focus']]
        })
      ], { outside: 'The school tap broke on Wednesday.', routes: [
        route('dry', has('materials'), 'A dry plan already on hand',
          'The tap broke, but Sam already has dry materials. He can work on a dry model or use his slot to build on the plan with Noor.'),
        route('kit', f => f.kit, 'A box that can replace water',
          'The tap broke. The box Sam reserved has dry materials. He can collect it, draw a simpler wheel, or use the slot to think about Noor’s part in the build.')
      ] }),
    storyDay('sam-4', 'Noor’s display boards',
      'Noor is carrying boards and has time to talk on the way. Sam can go with her or work on the build. The workshop closes after this break.',
      'A model on the bench and display boards in the doorway.', [
        decision('collect-box', 'Pick up the reserved box before break ends', 'Sam collects the dry materials before the teacher puts them away.', {
          when: f => f.kit && f.materials !== true, changes: { materials: true }, evidence: [['gear', 'thinking', 'Sam followed up on the dry materials he had reserved.', 'kit']]
        }),
        decision('help-and-agree', 'Walk with Noor and agree when to meet', 'While they carry the boards, they agree on a time for Saturday.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Walking together gave them time to talk.', 'focus']]
        }),
        decision('talk-roles', 'Ask Noor which step she wants to try', 'Noor wants to fit the axle. Sam saves a practice piece so they can test it together.', {
          when: has('time'), changes: { sample: true }, evidence: [['sample', 'people', 'Noor helped choose how they would start.', 'time']]
        }),
        decision('workshop-test', 'Use the workshop to try the first step', 'The axle turns. Sam puts the pieces in order so he can show Noor.', {
          when: f => (f.materials === true || f.sketch) && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Using a small test helped Sam see which step worked.', 'focus']]
        }),
        decision('pause', 'Sit for a few minutes and keep one idea', 'Sam feels less rushed. He draws a circle around the part he wants to keep.', {
          evidence: [['pause', 'feeling', 'A break helped the work feel more manageable.', 'focus']]
        })
      ], { routes: [route('collect', f => f.kit && f.materials !== true, 'The box and the boards',
        'The teacher is putting the reserved box away as Noor carries her boards past the workshop. Picking up the box and talking to Noor compete for the same break.')] }),
    storyDay('sam-5', 'One more trip',
      'Sam has one last free slot. Noor is taking down the display. The workshop may still be open for a quick test with materials Sam already has.',
      'A wheel, a dry chute and materials on a bench.', [
        decision('last-agreement', 'Catch Noor before she leaves the display', 'Noor agrees to meet after lunch tomorrow.', {
          when: f => f.time !== true && (f.ideaWithNoor || f.kit || f.materials === true), changes: { time: true },
          evidence: [['time', 'people', 'Sam used his last available slot to agree on a time.', 'focus']]
        }),
        decision('last-kit', 'Gather the spare cardboard and clips', 'Sam gathers dry materials before the office closes.', {
          when: f => f.materials !== true && (f.kit || f.sketch), changes: { materials: true },
          evidence: [['gear', 'thinking', 'Having a dry plan helped Sam choose the supplies he needed.', 'focus']]
        }),
        decision('last-test', 'Test one step before the workshop closes', 'Sam tries fitting the axle. He sees how far it needs to go.', {
          when: f => f.materials === true && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Having the materials ready made a quick test possible.', 'gear']]
        }),
        decision('make-space', 'Leave room to try something new with Noor', 'Sam sets aside the design. It will be easier to hear Noor’s idea without rushing.', {
          when: has('materials', 'time', 'trial'), evidence: [['plan', 'people', 'Sam planned to leave room for Noor’s suggestion.', 'time']]
        }),
        decision('keep-sketch', 'Keep the sketch for later and head home', 'Sam saves the idea. The display closes for the day.', {
          evidence: [['pause', 'thinking', 'Sam kept one idea he could return to.', 'focus']]
        })
      ], { routes: [
        route('sample', has('materials', 'time', 'sample'), 'A practice piece for Saturday',
          'Sam has the materials and a time with Noor. He can use today to test a step himself or save the practice piece to try together.'),
        route('dry-sketch', f => f.sketch && !f.kit && f.materials !== true, 'Scraps for the smaller build',
          'Sam’s sketch shows what to look for in the office’s scrap box. There is one slot to gather what he needs before it closes.')
      ] }),
    storyDay('sam-6', 'Another maker club',
      'The shared build couldn’t start. Sam can show Noor the sketch or keep an idea for a different day.',
      'A hand hovers above a cup beside the model wheel.', [
        decision('build', 'Use the tested first step to build together', 'Sam and Noor fit the axle, then make a wheel they can turn by hand.', {
          when: has('materials', 'time', 'trial'), finishes: true,
          evidence: [['share', 'people', 'Trying the first step earlier helped Sam and Noor start together.', 'trial']]
        }),
        decision('try-together', 'Test the practice piece and start the wheel', 'Noor tries the piece they saved. They see where the axle goes and build a small wheel together.', {
          when: f => has('materials', 'time', 'sample')(f) && f.trial !== true,
          changes: { trial: true }, finishes: true,
          evidence: [['trial', 'thinking', 'The spare piece gave them time to test one step together.', 'sample'],
            ['share', 'people', 'Their test gave them a way to start building together.', 'trial']]
        }),
        decision('noor-starts', 'Invite Noor to lead the first step', f => f.trial === true
          ? 'Noor fits the axle using Sam’s tested step. Then they finish the wheel together.'
          : 'Noor tries the practice piece first. Then they fit the axle and make a little wheel.', {
          when: f => has('materials', 'time')(f) && (f.trial === true || f.sample),
          changes: { trial: true }, finishes: true,
          evidence: [['share', 'people', 'Taking turns with the first step gave both of them a part in the build.', 'time']]
        }),
        decision('show-sketch', 'Talk about the sketch and save the build for later', 'Noor has a new idea for the wheel. They talk until the table closes.', {
          when: f => !has('materials', 'time', 'trial')(f),
          evidence: [['repair', 'people', 'Sharing the sketch gave them something to pick up next time.', 'focus']]
        }),
        decision('save-part', 'Keep one part of the idea to try on another day', 'Sam keeps the bit he is curious about. They can return to it another time.', {
          when: f => !has('materials', 'time', 'trial')(f) && !has('materials', 'time', 'sample')(f),
          evidence: [['adapt', 'thinking', 'Sam chose a small step he could take later.', 'focus']]
        })
      ], { routes: [
        route('tested', has('materials', 'time', 'trial'), 'The first step is ready',
          'Noor arrives when they agreed. Sam can show the tested first step or ask Noor to take the lead.'),
        route('sample', has('materials', 'time', 'sample'), 'A test to do together',
          'Noor arrives. They can try the practice piece before they begin, or use their time to talk through a new design.')
      ] })
  ]
};

const MIKAS_WEEK = {
  name: 'Mika', interest: 'Making puzzles', artifact: 'puzzle',
  goal: 'Swap puzzles with Jay on Saturday',
  goals: [
    goal('clue', 'Have a fresh reader try the first clue', 'decisions/mika-2', f => f.knows
      ? 'Jay already knew the answer. Try lining up a different reader before the shortened lunch or using the librarian’s next opening.'
      : 'A fresh reader could show Mika where the clue was unclear. Try arranging an early library test or using Jay’s lunch break.'),
    goal('time', 'Pick a time with Jay', 'decisions/mika-4',
      'The assembly shortened Mika’s time with Jay. Try meeting her before lunch gets busy, so another break can go to the puzzle.'),
    goal('hints', 'Agree on how to give hints', 'decisions/mika-5', f => f.hintCard
      ? 'Mika made a hint card. They still needed to agree to use it. Try checking it with Jay before the swap starts.'
      : 'They arranged the swap but didn’t settle on hints. Try talking once the time is booked or preparing a hint card for Saturday.')
  ],
  ending: { won: 'They swapped puzzles.', missed: 'They’ll swap puzzles another time.' },
  scenes: [
    storyDay('mika-1', 'Where did the reader get stuck?',
      'Mika wants to swap puzzles with Jay on Saturday. One reader stopped at the first clue. Mika can ask what confused them, work on it alone, or invite Jay now.',
      'A plain clue card beside two closed envelopes.', [
        decision('ask-where', 'Ask the reader where they got stuck', 'The reader points to one word. The librarian offers Mika a new reader before school.', {
          changes: { library: true, clue: 'started' },
          evidence: [['feedback', 'people', 'Asking showed Mika what the other reader had noticed.']],
          tomorrow: [['focus', 'thinking', 'The reader’s comment gave Mika one thing to test.', 'feedback'],
            ['feeling', 'feeling', 'Having one thing to check made the puzzle feel less overwhelming.', 'focus']]
        }),
        decision('quiet-clue', 'Work on the tricky word on your own', 'Mika replaces a word and feels good about the change. A new reader still needs to try it.', {
          changes: { clue: 'started' },
          evidence: [['focus', 'thinking', 'Reading the clue slowly helped Mika spot a word to change.']],
          tomorrow: [['feeling', 'feeling', 'Finding a smaller step made Mika feel more confident.', 'focus'],
            ['reader', 'people', 'Mika felt ready to ask someone to try the change.', 'feeling']]
        }),
        decision('invite-jay', 'Ask Jay if she wants to swap puzzles', 'Jay says she’d like to try. She’ll know more about the time tomorrow.', {
          changes: { invited: true, time: 'started' },
          evidence: [['invite', 'people', 'Inviting Jay gave Mika a partner for the swap.']],
          tomorrow: [['feeling', 'feeling', 'Jay’s interest made Mika look forward to sharing.', 'invite'],
            ['focus', 'thinking', 'Thinking about a partner helped Mika see what they needed to plan.', 'feeling']]
        })
      ]),
    storyDay('mika-2', 'Who can try the clue?',
      'Jay wants to know the solution. Mika could tell her, leave the surprise for a test later, or use the time to arrange the swap.',
      'A closed clue envelope between two seats.', [
        decision('give-answer', 'Tell Jay how you solved the clue', 'Jay enjoys hearing the trick. She already knows the answer if she sees the clue again.', {
          changes: { knows: true }, evidence: [['answer', 'people', 'Sharing the trick was fun, and Jay could no longer try it as a new reader.', 'feeling']]
        }),
        decision('library-test', 'Let the new library reader try the clue', 'The reader hesitates over one word. Mika changes it, then checks the clearer version with the reader.', {
          when: f => f.library, changes: { clue: true },
          evidence: [['tested', 'thinking', 'A fresh reader helped Mika see which word was unclear.', 'feedback']]
        }),
        decision('arrange-reader', 'Ask the librarian for a Thursday reader', 'The librarian can ask someone to come at Thursday break.', {
          when: f => !f.library, changes: { reader: true, clue: 'started' },
          evidence: [['reader', 'people', 'Mika found another chance to get a fresh look at the clue.', 'feeling']]
        }),
        decision('agree', 'Pick a Saturday time with Jay', 'Jay can come at lunch. They agree to bring both puzzles.', {
          changes: { time: true }, evidence: [['time', 'people', 'Agreeing on the time gave them one less thing to arrange.', 'focus']]
        }),
        decision('write-hint', 'Write a small hint and keep the answer sealed', 'Mika makes a hint card. She wants to ask Jay whether to use it.', {
          changes: { hintCard: true, hints: 'started' },
          evidence: [['hint', 'thinking', 'Writing a small hint helped Mika keep the solution a surprise.', 'focus']]
        })
      ], { routes: [
        route('library', f => f.library, 'An early library reader', 'The reader is free before school. Mika can test the clue, or use her slot to talk to Jay or write a hint.'),
        route('invite', f => f.invited, 'Jay is ready to choose a time', 'Jay knows when she’s free. She also wants to hear the trick. Mika could tell her, agree on the time, or find another way to prepare.')
      ] }),
    storyDay('mika-3', 'Lunch is shorter',
      'The assembly shortened lunch. Jay can try the clue if she hasn’t heard the answer. Mika can also use the short break to talk or prepare a hint.',
      'A lunch tray and envelope beside an assembly room.', [
        decision('read-alone', 'Read the clue and mark a word to check', 'Mika marks a word she wants a reader to try. The short lunch is over.', {
          when: f => !f.hintCard, evidence: [['question', 'thinking', 'Reading slowly helped Mika pick one clear question.', 'focus']]
        }),
        decision('revise-card', 'Make the hint card easier to understand', 'Mika leaves just one hint on the card so it won’t give the answer away.', {
          when: f => f.hintCard, evidence: [['hint', 'thinking', 'Keeping one suggestion left the reader room to think.', 'hint']]
        }),
        decision('jay-reads', 'Watch Jay try the clue without a hint', 'Jay hesitates at one word. Mika changes it and Jay understands what to look for.', {
          when: f => !f.knows && f.clue !== true, changes: { clue: true },
          evidence: [['tested', 'thinking', 'Watching Jay test the clue showed Mika what needed to be clearer.', 'focus']]
        }),
        decision('other-reader', 'Ask the librarian for a fresh reader', 'The librarian arranges a new reader for Thursday.', {
          when: f => f.knows && !f.reader && f.clue !== true, changes: { reader: true, clue: 'started' },
          evidence: [['reader', 'people', 'A different reader could still look at the puzzle with fresh eyes.', 'answer']]
        }),
        decision('make-time', 'Use the short break to pick a time with Jay', 'They agree to swap puzzles at lunch on Saturday.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'They used the shorter lunch to agree on one plan.', 'focus']]
        }),
        decision('talk-hints', 'Ask how much of a hint Jay would like', 'They agree to ask before giving a hint and take turns choosing how much help to get.', {
          when: f => f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Mika and Jay agreed on how to leave each other room to think.', 'time']]
        })
      ], { outside: 'A school assembly made Wednesday lunch shorter.', routes: [
        route('spoiled', f => f.knows, 'Jay already knows the answer',
          'The assembly shortened lunch. Jay knows the trick, so she can’t test the clue. Mika can make a plan with Jay or use the time to prepare for a different reader.'),
        route('tested', has('clue'), 'The clue is already checked',
          'The assembly shortened lunch. Mika’s clue has been checked, so her time with Jay can go to planning the swap or talking about hints.')
      ] }),
    storyDay('mika-4', 'A free break with Jay',
      'Jay is free at break. Mika can talk to her about Saturday or spend time on her hint card. It’s the last quiet break before pack-up day.',
      'A spare table with a closed puzzle box and two chairs.', [
        decision('fresh-reader', 'Let the Thursday reader try the clue', 'A new reader slows down at one word. Mika makes it clearer and the reader finds the right place.', {
          when: f => f.reader && f.clue !== true, changes: { clue: true },
          evidence: [['tested', 'thinking', 'Arranging another reader helped Mika hear how the clue sounded to someone new.', 'reader']]
        }),
        decision('agree-late', 'Catch Jay and agree when to meet', f => f.invited
          ? 'Jay has checked her time. They also agree to ask before giving hints.'
          : 'Jay and Mika pick a time at lunch on Saturday.', {
          when: needs('time'), changes: f => f.invited ? { time: true, hints: true } : { time: true },
          evidence: f => [
            ['time', 'people', 'Checking when Jay was free helped them make a shared plan.', 'focus'],
            ...(f.invited ? [['hints', 'people', 'Agreeing on the time gave them space to talk about hints.', 'time']] : [])
          ]
        }),
        decision('talk-about-hints', 'Agree with Jay on when to give a hint', 'They agree to offer a hint only when the other person asks.', {
          when: f => f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Each person could say how they wanted to be helped.', 'time']]
        }),
        decision('make-card', 'Make a hint card to agree on later', 'Mika saves one hint they can look over before starting.', {
          when: f => !f.hintCard && f.hints !== true, changes: { hintCard: true, packedCard: true, hints: 'started' },
          evidence: [['hint', 'thinking', 'Preparing one hint gave them a concrete option to discuss.', 'focus']],
          tomorrow: [['plan', 'people', 'Jay said they could look over the card when they meet.', 'hint']]
        }),
        decision('pause', 'Take a few minutes away from the puzzle', 'Mika has a quiet break. It’s easier to think about one step at a time afterward.', {
          evidence: [['pause', 'feeling', 'The break gave Mika some space after the busy lunch.', 'focus']]
        }),
        decision('prepare-clue', 'Set out the clue and write down one question', 'Mika writes down what she wants the next reader to notice.', {
          when: f => has('time', 'hints')(f) && (!f.reader || f.clue === true),
          evidence: [['question', 'thinking', 'Writing a question helped Mika see what still needed checking.', 'focus']]
        })
      ], { routes: [route('reader', f => f.reader && f.clue !== true, 'Jay or the new reader?',
        'The fresh reader can come at the same break Jay is free. Mika has time to try the clue or make a plan with Jay.')] }),
    storyDay('mika-5', 'One chance before the bell',
      'Mika has one slot to pack or talk. The next chance for a fresh reader will depend on whom she arranged earlier.',
      'Two closed envelopes and a pencil on the desk.', [
        decision('last-check', 'Catch a reader from the library', 'Mika watches a reader from the library try the clue and checks that the new wording works.', {
          when: f => (f.reader || f.library) && f.clue !== true, changes: { clue: true },
          evidence: f => [['tested', 'thinking', 'The library reader Mika spoke to could still try the clue.', f.reader ? 'reader' : 'feedback']]
        }),
        decision('last-time', 'Check Jay’s time before she leaves', 'Jay can meet for the swap at Saturday lunch.', {
          when: f => (f.invited || f.clue === true) && f.time !== true, changes: { time: true },
          evidence: [['time', 'people', 'Having one part ready let Mika spend the last slot finding Jay.', 'focus']]
        }),
        decision('check-hints', 'Check with Jay how to give hints', f => f.hintCard
          ? 'They agree to use the card only if someone asks for a hint.'
          : 'They agree to let each person ask when they want a hint.', {
          when: f => (f.hintCard || f.clue === true) && f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Taking a moment to ask helped them agree on how much help to give.', 'time']]
        }),
        decision('pack-card', 'Put the hint card in the first envelope', 'The card is ready for them to look at together on Saturday.', {
          when: f => f.hintCard && !f.packedCard && f.hints !== true, changes: { packedCard: true },
          evidence: [['pack', 'thinking', 'Putting the card where they needed it made the Saturday plan easier.', 'hint']]
        }),
        decision('take-turns', 'Pack the puzzles in the order you’ll play', 'Mika leaves space for Jay’s puzzle too.', {
          when: has('time', 'hints'), evidence: [['plan', 'people', 'Packing with both players in mind saved time for each puzzle.', 'hints']]
        }),
        decision('keep-clue', 'Put the clue aside and take a break', 'Mika keeps a clue she likes. The school day is over.', {
          evidence: [['pause', 'feeling', 'Putting the puzzle down gave Mika space after a busy day.', 'focus']]
        }),
        decision('keep-question', 'Write a question to ask the next reader', 'Mika leaves a question in the envelope for the next time someone can try it.', {
          when: f => f.clue !== true && !f.reader && !f.library && (!f.hintCard || f.packedCard),
          evidence: [['question', 'thinking', 'Mika wrote down what she still wanted to learn.', 'focus']]
        })
      ], { routes: [
        route('card', f => f.hintCard && f.hints !== true, 'The hint card needs a plan',
          'Mika has a hint card. She can pack it to discuss on Saturday, use her last slot to finish the plan with Jay, or put the puzzle aside.'),
        route('spoiled', f => f.knows && f.clue !== true, 'Still waiting for fresh eyes',
          'Jay knows the answer. Mika can still get a fresh look if she lined up a reader or spoke to the librarian earlier.')
      ] }),
    storyDay('mika-6', 'A puzzle for another day',
      'The swap isn’t ready to start. Mika can tell Jay what happened or keep a clue she wants to work on another time.',
      'A closed puzzle box with a sealed clue envelope.', [
        decision('swap', 'Swap puzzles using the hint plan', 'Jay tries Mika’s clue. When she asks, Mika gives her the hint they agreed on, then tries Jay’s puzzle.', {
          when: has('clue', 'time', 'hints'), finishes: true,
          evidence: [['share', 'people', 'Agreeing on hints gave each person room to try.', 'hints']]
        }),
        decision('agree-on-card', 'Agree how to use the card, then swap', 'They agree when to use the card. Jay opens the clue and they each get to try the other puzzle.', {
          when: f => has('clue', 'time', 'packedCard')(f) && f.hints !== true, finishes: true, changes: { hints: true },
          evidence: [['hints', 'people', 'The card helped them agree how much help they wanted.', 'hint']]
        }),
        decision('jay-first', 'Offer to try Jay’s puzzle first', 'Mika tries Jay’s puzzle, then Jay opens the clue Mika checked. They use their hint plan when either gets stuck.', {
          when: has('clue', 'time', 'hints'), finishes: true,
          evidence: [['share', 'people', 'Both players used the hint plan to help each other.', 'hints']]
        }),
        decision('ask-again', 'Talk with Jay and save the swap for later', 'Jay has another puzzle idea. They talk until it’s time to go.', {
          when: f => !has('clue', 'time', 'hints')(f),
          evidence: [['repair', 'people', 'Talking kept a chance to do something together another time.', 'feeling']]
        }),
        decision('keep-puzzle', 'Keep the puzzle for another day', 'Mika puts the envelope away. She can decide what to try next time.', {
          when: f => !has('clue', 'time', 'hints')(f), evidence: [['adapt', 'thinking', 'Mika kept a step she could still do later.', 'focus']]
        })
      ], { routes: [
        route('planned', has('clue', 'time', 'hints'), 'The two puzzles are ready',
          'Jay arrives at the agreed time. They can start with either puzzle and use the hint plan they chose.'),
        route('packed', has('clue', 'time', 'packedCard'), 'A hint card in the envelope',
          'The clue was tested and Jay has arrived. They can agree how to use the card in the envelope, then swap before lunch ends.')
      ] })
  ]
};

const NOORS_WEEK = {
  name: 'Noor', interest: 'Drawing comics', artifact: 'comic',
  goal: 'Share a comic at Saturday comic club',
  goals: [
    goal('version', 'Choose a comic to share', 'comic', f => f.copy === 'fold'
      ? 'The new fold was an idea Noor liked, but she hadn’t chosen it yet. Try picking the version after a reader has tried it.'
      : 'Noor kept both comics open as options. Try choosing one copy while there’s still time to follow through.'),
    goal('checked', 'Check that a reader can open it in order', 'decisions/noor-2', f => f.changedFold
      ? 'The new fold changed how the comic opens. Try testing after the last change, or return to a version someone already checked.'
      : 'Reading the comic herself didn’t show how a new reader would open it. Try asking a reader before the art room gets busy.'),
    goal('time', 'Pick a time with Ari', 'decisions/noor-3',
      'Ari had to know when to meet at the club. Try agreeing early so the last club slot can go to checking and packing the comic.'),
    goal('permission', 'Agree how to share the comic', 'decisions/noor-4', f => f.knowsAudience
      ? 'Noor asked who would see a photo. She can use the next chance to agree on the paper copy or set a clear limit for the photo.'
      : 'Noor and Ari didn’t finish agreeing on how to share. Try asking about the photo, or agree to read the paper copy together.')
  ],
  ending: { won: 'Ari read her comic.', missed: 'The comic stayed with Noor today.' },
  scenes: [
    storyDay('noor-1', 'A surprise on the last page',
      'Noor can try her short comic with her cousin, add a new fold, or use her last drawing slot to ask Ari about Saturday. Her cousin leaves soon.',
      'A folded mini-comic and a blank flap on the desk.', [
        decision('add-fold', 'Draw a new ending with an extra fold', 'Noor likes the surprise. Her cousin leaves before trying the new fold.', {
          changes: { version: 'started', copy: 'fold', changedFold: true },
          evidence: [['reader', 'people', 'Her cousin’s visit ended while Noor was still drawing.']],
          tomorrow: [['reading', 'thinking', 'Without a first-time reader, Noor couldn’t see which part people would open first.', 'reader'],
            ['feeling', 'feeling', 'Missing that chance left Noor unsure about the new fold.', 'reading']]
        }),
        decision('read-first', 'Choose the short comic and try it with your cousin', 'Her cousin opens it in order. Noor chooses that copy for Saturday.', {
          changes: { version: true, checked: true, shortChecked: true, copy: 'short' },
          evidence: [['reader', 'people', 'Noor asked her cousin to read the short comic.']],
          tomorrow: [['reading', 'thinking', 'Watching her cousin showed Noor how a new reader found the start.', 'reader'],
            ['feeling', 'feeling', 'Seeing that it opened in order helped Noor feel ready to share.', 'reading']]
        }),
        decision('invite-ari', 'Invite Ari to read with you on Saturday', 'Ari says he’d like to read and will check when he’s free. Noor has both copies to think about.', {
          changes: { invited: true, time: 'started', copy: 'short', version: 'started' },
          evidence: [['invite', 'people', 'Inviting Ari gave Noor a reader to plan for.']],
          tomorrow: [['feeling', 'feeling', 'Ari’s interest made Noor look forward to sharing.', 'invite'],
            ['reading', 'thinking', 'Thinking about Ari helped Noor notice which copy might be easier to open.', 'feeling']]
        })
      ]),
    storyDay('noor-2', 'A reader or a meeting?',
      'A classmate can check the comic on Wednesday if Noor asks now. Noor could also find Ari to pick a time or use the slot to work on her comic.',
      'An unopened accordion-fold comic between two chairs.', [
        decision('ask-classmate', 'Arrange a check with a new reader', 'A classmate offers to try opening the comic on Wednesday.', {
          when: needs('checked'), changes: { readerBooked: true, checked: 'started' },
          evidence: [['booking', 'people', 'Asking a classmate gave Noor another chance to see how the comic opens.', 'feeling']]
        }),
        decision('get-comment', 'Ask what the reader remembers about the short comic', 'The reader asks about a cat in the story. Noor likes hearing what stood out.', {
          when: has('checked'), evidence: [['confidence', 'feeling', 'The reader noticed a detail Noor was glad she kept.', 'reading']]
        }),
        decision('agree', 'Pick a Saturday time with Ari', 'They agree to meet at comic club after lunch.', {
          changes: { time: true }, evidence: [['time', 'people', 'Noor and Ari found a time that worked for both.', 'feeling']]
        }),
        decision('revise-fold', 'Try an extra fold for the last page', f => f.checked === true
          ? 'Noor likes the new fold. Her cousin tested the short copy. This one needs its own check.'
          : 'Noor likes how the new fold hides the last page. She still needs someone else to try opening it.', {
          when: f => f.copy !== 'fold',
          changes: { copy: 'fold', version: 'started', checked: false, changedFold: true },
          evidence: [['fold', 'thinking', 'Changing the fold made a new opening order for the reader.', 'reading']]
        }),
        decision('choose-short', 'Choose the short comic for Saturday', 'Noor keeps the simpler opening. It’s the copy she feels good about sharing.', {
          when: needs('version'),
          changes: f => ({ copy: 'short', version: true, checked: f.shortChecked === true }),
          evidence: [['copy', 'thinking', 'Choosing one copy gave Noor a clear next step.', 'reading']]
        })
      ], { routes: [
        route('fold', f => f.copy === 'fold', 'A new fold with fresh eyes',
          'A classmate can test the extra fold on Wednesday. Noor can arrange that now, go back to the short comic, or find Ari before he leaves.'),
        route('invite', f => f.invited, 'Ari has checked his time',
          'Ari can tell Noor when he’s free. She can meet him now, arrange a reader, or decide which comic she wants to bring.')
      ] }),
    storyDay('noor-3', 'A crowded art room',
      'An outdoor club moved inside. There’s little space to unfold a comic. Noor can find Ari by the door or use the break to choose a copy.',
      'A closed foldout comic on a busy art room table.', [
        decision('read-alone', 'Read the comic yourself and mark the tricky edge', 'Noor finds the edge she wants a reader to try. She still needs to see someone else open it.', {
          evidence: [['question', 'thinking', 'Noor picked one thing to check in a noisy room.', 'reading']]
        }),
        decision('new-reader', 'Meet the reader at the quiet end of the room', f => f.copy === 'fold'
          ? 'The reader starts at the wrong fold. Noor adds a tab, checks it with the reader, and chooses this comic.'
          : 'The reader finds the start of the short comic. Noor selects that one for Saturday.', {
          when: f => f.readerBooked && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: [['tested', 'thinking', 'Watching another person let Noor see how to make the opening clear.', 'booking']]
        }),
        decision('make-time', 'Find Ari by the door to pick a time', 'They settle on a time at comic club after lunch.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Finding a place to talk helped them make a plan in the busy room.', 'feeling']]
        }),
        decision('keep-short', 'Pick the short comic and leave the extra fold', 'Noor decides to share the short copy and keeps the extra fold for another story.', {
          when: f => f.version !== true,
          changes: f => ({ copy: 'short', version: true, checked: f.shortChecked === true }),
          evidence: [['copy', 'thinking', 'Keeping the short comic left the extra fold for another day.', 'reading']]
        }),
        decision('make-tab', 'Add a small tab to make the start easier to find', 'Noor has a new tab. The opening needs trying again on the changed copy.', {
          when: f => f.version === true && f.checked === true,
          changes: { checked: 'started', changedFold: true },
          evidence: [['change', 'thinking', 'Adding the tab changed how a new reader would find the start.', 'reading']]
        })
      ], { outside: 'Wind moved an outdoor club into the art room.', routes: [
        route('reader', f => f.readerBooked, 'A space at the end of the table',
          'The art room is crowded. The reader Noor arranged can meet at the quiet end. Ari is by the door. Noor can use her break in one place.'),
        route('checked', has('checked'), 'The short copy already works',
          'The room is crowded, but the comic was checked earlier. Noor can talk to Ari or use the slot to try a new tab, which will need another reader.')
      ] }),
    storyDay('noor-4', 'Paper or a photo?',
      'Ari wants to photograph the comic. Noor can suggest paper, ask who would see it, or spend her slot getting a copy ready.',
      'A closed comic and a sheet of heavier paper.', [
        decision('paper-only', 'Agree to read the paper copy together', f => f.invited && !has('time')(f)
          ? 'Ari agrees they can read without a photo. He tells Noor the time he checked after her invitation.'
          : 'Noor suggests reading together without taking a photo. Ari agrees and puts his phone away.', {
          changes: f => ({ permission: true, paper: true, ...(f.invited ? { time: true } : {}) }),
          evidence: [['permission', 'people', 'Noor said how she wanted to share, and Ari respected it.', 'feeling']]
        }),
        decision('ask-first', 'Ask who would see a photo and what they could do with it', 'Ari says he’d show his cousin. They agree to talk before taking or sending anything.', {
          changes: { knowsAudience: true, permission: 'started' },
          evidence: [['audience', 'thinking', 'Asking about the photo helped Noor think about where it could go.', 'feeling']],
          tomorrow: [['boundary', 'people', 'Ari waited for Noor to decide how the comic could be shared.', 'audience']]
        }),
        decision('check-copy', 'Meet a reader to try opening the comic', 'The reader finds the start. Noor packs the same copy to share Saturday.', {
          when: f => (f.readerBooked || f.time === true) && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: f => [['tested', 'thinking', 'Another pair of eyes helped Noor check how the copy opens.', f.readerBooked ? 'booking' : 'time']]
        }),
        decision('choose-copy', 'Put one comic aside for Saturday', 'Noor chooses the copy she likes and keeps the other for later.', {
          when: needs('version'), changes: { version: true },
          evidence: [['copy', 'thinking', 'Choosing one copy gave Noor a clear plan to carry through.', 'reading']]
        }),
        decision('keep-idea', 'Put the comic down and keep one drawing idea', 'Noor saves a sketch. She has some time away from the comic.', {
          when: has('version'), evidence: [['pause', 'feeling', 'A pause gave Noor space after thinking about sharing.', 'feeling']]
        })
      ], { routes: [
        route('tested-fold', f => f.copy === 'fold' && f.checked === true, 'A photo of the new fold?',
          'The new fold works. Ari wants to photograph it. Noor can suggest paper or find out where the photo would go before making up her mind.'),
        route('another-reader', f => f.time === true && f.checked !== true, 'A reader Ari knows',
          'Ari offers to find someone to try the copy before club. He also asks about taking a photo. Noor has time for a reader check or a conversation today.')
      ] }),
    storyDay('noor-5', 'One thing before the club closes',
      'Noor has one last slot. She can pack, catch a reader she arranged, or follow through on a conversation Ari is expecting.',
      'A closed foldout comic, spare paper, and a pencil.', [
        decision('last-reader', 'Catch the reader and choose the checked copy', 'The reader opens the comic in order. Noor chooses the copy they just tried.', {
          when: f => f.readerBooked && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: [['tested', 'thinking', 'Lining up a reader earlier gave Noor a last chance to check.', 'booking']]
        }),
        decision('last-copy', 'Pack the comic you’ve chosen or choose now', 'Noor packs the copy she wants Ari to read. She leaves the other at home.', {
          when: f => (f.version !== true && (!f.readerBooked || f.checked === true)) ||
            (f.knowsAudience && f.permission !== true && f.time === true && f.checked === true),
          changes: { version: true, packed: true },
          evidence: [['packed', 'thinking', 'Noor got one copy ready to discuss with Ari.', 'reading']]
        }),
        decision('last-time', 'Find Ari to agree when you can meet', 'They agree when to meet at the club.', {
          when: f => (f.invited || f.checked === true) && f.time !== true, changes: { time: true },
          evidence: [['time', 'people', 'Knowing what still needed doing gave Noor a chance to find Ari.', 'reading']]
        }),
        decision('clear-limits', 'Agree that the paper copy stays with you', 'They agree to read together and leave the copy with Noor afterward. Ari won’t take a photo.', {
          when: f => f.knowsAudience && f.permission !== true, changes: { paper: true, permission: true },
          evidence: [['permission', 'people', 'The conversation helped Noor and Ari agree on a clear boundary.', 'audience']]
        }),
        decision('settle-paper', 'Catch Ari and agree to read the checked copy', 'Ari sees the copy Noor is bringing. They agree to read it together without a photo.', {
          when: f => has('time', 'checked')(f) && !f.knowsAudience && f.permission !== true,
          changes: { paper: true, permission: true },
          evidence: [['permission', 'people', 'Having the checked copy ready gave them a chance to agree on paper.', 'reading']]
        }),
        decision('close-book', 'Keep the comic for yourself for today', 'Noor puts the drawing away. She has some time away from the desk.', {
          evidence: [['pause', 'feeling', 'Stepping away gave Noor room to think about what she wanted.', 'feeling']]
        }),
        decision('save-line', 'Pick a line from the story to read aloud', 'Noor picks a line that makes her laugh. She saves it to read another day.', {
          when: f => has('version', 'checked', 'time', 'permission')(f) ||
            (f.version === true && f.checked !== true && !f.readerBooked && !f.knowsAudience),
          evidence: [['interest', 'feeling', 'Noor held on to a part of the comic that she liked.', 'feeling']]
        })
      ], { routes: [
        route('photo', f => f.knowsAudience && f.permission !== true, 'A decision about the photo',
          'Ari will wait for an answer. Noor can settle on paper today or pack the copy to agree how to share when they meet.'),
        route('paper', has('paper'), 'The paper plan',
          'They’ve agreed to read the paper copy. Noor can use the last slot to settle which copy, check it with an arranged reader, or catch Ari if she invited him.')
      ] }),
    storyDay('noor-6', 'Keeping a comic for later',
      'The original club plan hasn’t come together. Noor can tell Ari what is still unfinished or keep the comic for a different day.',
      'A reader holds out a hand near a closed comic.', [
        decision('paper-together', 'Read the paper copy together', 'Ari reads alongside Noor. He checks before turning the last fold.', {
          when: has('version', 'checked', 'time', 'permission'), finishes: true,
          evidence: [['share', 'people', 'Agreeing on paper let them share the comic in a way Noor wanted.', 'permission']]
        }),
        decision('read-aloud', 'Read the comic to Ari and show him the folds', 'Noor reads the first line. Ari follows the folds and laughs at the last page.', {
          when: has('version', 'checked', 'time', 'permission'), finishes: true,
          evidence: [['share', 'people', 'Noor shared the story within the boundary they agreed to.', 'permission']]
        }),
        decision('agree-and-read', 'Agree on paper only, then read together', 'Noor decides the paper copy stays with her. Ari agrees. They read it together.', {
          when: f => has('version', 'checked', 'time', 'packed')(f) && f.knowsAudience && f.permission !== true,
          changes: { permission: true, paper: true }, finishes: true,
          evidence: [['permission', 'people', 'Talking about the photo beforehand helped Noor and Ari agree on paper.', 'audience']]
        }),
        decision('keep-private', 'Keep the comic for yourself today', 'Noor keeps the comic with her. She can decide another time if she wants to share.', {
          retry: 'Noor had prepared a way to share. She chose to keep her copy private today. To complete the club plan, try reading on the terms they agreed to.',
          evidence: [['choice', 'feeling', 'Noor kept control of when to share her work.', 'feeling']]
        }),
        decision('make-new-time', 'Talk to Ari about trying on another day', 'They talk about what to do differently next time and save the comic for later.', {
          when: f => !has('version', 'checked', 'time', 'permission')(f),
          evidence: [['repair', 'people', 'Noor and Ari kept another chance open.', 'feeling']]
        })
      ], { routes: [
        route('paper', has('version', 'checked', 'time', 'permission'), 'The paper copy is ready',
          'Ari arrives at the agreed time. They’ve agreed on paper. Noor can read aloud, read alongside Ari, or save the comic for herself.'),
        route('discuss', f => has('version', 'checked', 'time', 'packed')(f) && f.knowsAudience, 'Ari is ready to listen',
          'The checked copy is packed and Ari is here. He’s waiting for Noor’s decision. They can agree to read together on paper or leave the comic for another day.')
      ] })
  ]
};

const WEEK_STORIES = { jay: JAYS_WEEK, ari: ARIS_WEEK, sam: SAMS_WEEK, mika: MIKAS_WEEK, noor: NOORS_WEEK };
