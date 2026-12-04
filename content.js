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
      ? 'The office had a controller waiting for me. Next time I’ll grab it at the first free break and leave Friday open.'
      : 'The rain filled the club room and I didn’t have a spare waiting. Next time I could borrow one before school or ask the office to save it sooner.'),
    goal('time', 'Pick a time with Mika', 'decisions/jay-4',
      'Mika still needed a time she could make. I could catch her once I’ve got the spare or while it’s safe at the office.')
  ],
  ending: { won: 'We finally got to play.', missed: 'The game can wait.' },
  scenes: [
    storyDay('jay-1', 'Bedtime at the best part',
      'I want to play with Mika on Saturday, but I’ve only got one controller. I can borrow another before school tomorrow. It’s almost bedtime, and my friends are still on. They’re asking for one more round.',
      'Jay’s game on a laptop beside a clock.', [
        decision('one-more', 'Stick around for one more round', 'That last round was worth a laugh. Then I looked at the clock. So much for getting to bed on time.', {
          changes: { late: true },
          evidence: [['sleep', 'body', 'Playing one more round left Jay with less sleep.']],
          tomorrow: [['focus', 'thinking', 'Tired and running late, Jay missed the early loan.', 'sleep'],
            ['feeling', 'feeling', 'Missing it left Jay disappointed and looking for another plan.', 'focus']]
        }),
        decision('sign-off', 'Say night to everyone and set my alarm', 'I shut the game down and set my alarm. My friends said we’d play again another time. See you in the next round, then.', {
          evidence: [['sleep', 'body', 'Stopping for the night gave Jay more time to sleep.']],
          tomorrow: [['focus', 'thinking', 'Jay woke in time and remembered where to borrow the spare.', 'sleep'],
            ['feeling', 'feeling', 'Knowing the first step made Jay feel less rushed.', 'focus']]
        })
      ]),
    storyDay('jay-2', 'The club’s still open',
      'The club teacher has a spare controller for me right now. If I don’t use my free time here, I can find Mika at lunch and see when she’s free Saturday.',
      'Two controllers inside the club room and a clock above the door.', [
        decision('borrow', 'Grab the spare before school', 'I got the spare! With the one at home, that makes two.', {
          when: f => !f.late, changes: { gear: true }, evidence: [['gear', 'thinking', 'Remembering the club time helped Jay get the controller.', 'focus']]
        }),
        decision('ask-loan', 'Ask the teacher to leave me one at the office', 'The teacher said she’d put a controller aside for me at the front office. I’ve still got a shot.', {
          when: f => f.late, changes: { loan: true, gear: 'started' }, evidence: [['loan', 'people', 'The teacher found a way to help after Jay missed the club.', 'feeling']]
        }),
        decision('try-jump', 'Give that tricky jump another go', 'I finally found a way across the island. By the time I looked up, the club was over and so was Mika’s lunch break.', {
          evidence: [['fun', 'feeling', 'Jay enjoyed discovering a new route in her game.', 'feeling']]
        }),
        decision('agree', 'Find Mika at lunch and pick a time', 'Mika said she could play after lunch on Saturday. We wrote it down before either of us could forget.', {
          changes: { time: true }, evidence: [['time', 'people', 'Talking helped Jay and Mika find a time that worked for both.', 'feeling']]
        })
      ], { routes: [route('late', f => f.late, 'I missed the club',
        'By the time I got there, the early club was over. The teacher can leave a spare at the office, Mika’s around at lunch, and the game’s free. I’ve got time for one of those.')] }),
    storyDay('jay-3', 'The rain sent everyone inside',
      'I opened the club door and nearly bumped into someone. The outdoor club is in here because of the rain. I could help clear some space or ask the office to save me a controller for Thursday.',
      'Rain at the windows and a spare computer station.', [
        decision('make-room', 'Help the other club find some space', 'Someone said thanks when I moved my stuff out of the way. By then the office had shut for the day.', {
          evidence: [['welcome', 'people', 'Making space helped a student feel welcome.']]
        }),
        decision('office', 'See if the office can hold a controller for me', 'The office said they can keep one for me until Thursday break. Now I just have to go get it.', {
          when: f => !f.loan && !f.gear, changes: { loan: true, gear: 'started' },
          evidence: [['loan', 'people', 'The office had a way to help after rain filled the club room.']]
        }),
        decision('collect', 'Go get my controller from the office', 'The spare was right there at the front desk. That’s the one the teacher saved for me.', {
          when: f => f.loan && f.gear !== true, changes: { gear: true },
          evidence: [['gear', 'thinking', 'Having a spare set aside gave Jay another way to get one.', 'loan']]
        }),
        decision('plan-together', 'Catch Mika at the door and settle on a time', 'I caught Mika by the door. We’re on for after lunch Saturday.', {
          when: f => f.gear === true && !f.time, changes: { time: true },
          evidence: [['time', 'people', 'Having the controller sorted left Jay time to find Mika.', 'gear']]
        })
      ], { outside: 'Rain moved the outdoor club into Jay’s usual room.', routes: [
        route('loan', f => f.loan, 'At least my spare is safe', 'The rain packed the club room, but my spare’s at the front office. I could go get it now or stay here and help everyone squeeze in.'),
        route('borrowed', has('gear'), 'Two controllers, barely any elbow room',
          'The rain pushed the outdoor club into our room. At least I’ve already got both controllers. I could catch Mika by the door or help clear a space.')
      ] }),
    storyDay('jay-4', 'A minute with Mika',
      'Mika’s only free this break. I could talk to her about Saturday, or I could take a walk and give myself a minute to think.',
      'A workbench and two seats below the same clock.', [
        decision('confirm', 'See what time Mika can play', 'I asked Mika about Saturday. After lunch works for both of us.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Checking in gave them a clear time.', 'feeling']]
        }),
        decision('pick-up', 'Get my spare before the office gives it away', 'I swung by the office on my way outside. The controller’s in my bag now.', {
          when: f => f.loan && f.gear !== true, changes: { gear: true }, evidence: [['gear', 'thinking', 'The Thursday loan depended on asking earlier.', 'loan']]
        }),
        decision('take-walk', 'Walk for a bit and clear my head', 'It felt good to get out of the crowded room. I wasn’t in such a rush by the time break ended.', {
          evidence: [['pause', 'feeling', 'A walk gave Jay a pause from the crowded room.', 'feeling']]
        }),
        decision('talk', 'Ask Mika how she wants to take turns', 'Mika wants a go at the tricky jump, too. We said we’d take turns leading the way.', {
          when: has('time'), changes: { sharedGame: true }, evidence: [['company', 'people', 'Jay made time for what Mika wanted to try.', 'time']]
        })
      ], { routes: [route('pickup', f => f.loan && f.gear !== true, 'One break, two stops',
        'The office can only hold my controller until the end of break. Of course this is the same break Mika’s free. I can make it to one of them.')] }),
    storyDay('jay-5', 'Before the doors shut',
      'I can make one stop before school shuts. The club might have a controller left. Mika’s still at the gate, at least until her ride gets here.',
      'A game, a notebook, and a phone on Jay’s desk.', [
        decision('leave-open', 'Write myself a note and head home', 'I wrote down what I still want to do. That’s enough for today.', {
          evidence: [['pause', 'thinking', 'Writing a note helped Jay remember an unfinished plan.']]
        }),
        decision('last-loan', 'Check the club for one last spare', 'Club practice was over, and there was still a controller free. I got to bring it home.', {
          when: needs('gear'), changes: { gear: true }, evidence: [['gear', 'thinking', 'Jay found one last chance to borrow the controller.']]
        }),
        decision('last-time', 'Find Mika before her ride comes', 'I got to the gate just in time. Mika and I picked after lunch tomorrow.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Jay used her last slot to make a plan together.']]
        }),
        decision('set-up', 'Give both controllers a test on the first island', 'They both work. I left them side by side so Mika can grab one tomorrow.', {
          when: has('gear', 'time'), changes: { tested: true }, evidence: [['test', 'thinking', 'Checking the controllers let Jay get started without rushing.', 'gear']]
        })
      ], { routes: [route('ready', has('gear', 'time'), 'Ready for Mika',
        'I’ve got two controllers and Mika knows when to come. I can give them a quick test or leave the game alone until tomorrow.')] }),
    storyDay('jay-6', 'Saturday looks different now',
      'I wanted us to play today, but I couldn’t pull the whole plan together. I can tell Mika what happened, or I can go back to that jump I’ve been working on.',
      'Two controllers wait beside the game.', [
        decision('new-game-day', 'Tell Mika what’s missing and ask about another day', 'I told Mika what I still needed to sort out. We can find another day to play.', { when: f => !has('gear', 'time')(f),
          evidence: [['repair', 'people', 'Jay kept the conversation open after the plan changed.']] }),
        decision('own-game', 'Work on my jump for a while', 'I spent some time on a jump I like. The two-player game will have to wait.', { when: f => !has('gear', 'time')(f),
          evidence: [['adapt', 'feeling', 'Jay found something she could enjoy while the plan was on hold.']] }),
        decision('play', 'Hand Mika a controller and start the game', 'We got across the first island together. I could hear Mika cheering right next to me.', {
          when: has('gear', 'time'), finishes: true, evidence: [['share', 'people', 'Jay and Mika used the plan they made to play together.', 'time']]
        }),
        decision('mika-first', 'Give Mika first pick of the route', f => f.sharedGame ? 'Mika went straight for the tricky jump we’d talked about. We took turns leading from there.'
          : 'Mika picked an easy way in. We took turns leading once we got going.', {
          when: has('gear', 'time'), finishes: true, evidence: [['share', 'people', 'Giving Mika a choice helped them share the game.', 'time']]
        }),
        decision('make-another-plan', 'Go to the shop with Mika and play another day', 'I’m glad we got to walk to the shop together. There was no time to turn on the game when we got back.', {
          when: f => has('gear', 'time')(f) && !f.tested && !f.sharedGame,
          retry: 'We had both controllers and a time. The walk took up the whole visit. If we want to play next time, we can start as soon as Mika gets here.',
          evidence: [['walk', 'people', 'Jay and Mika chose to spend their shared time another way.', 'time']]
        })
      ], { routes: [
        route('tested', has('gear', 'time', 'tested'), 'We can start right away', 'Mika’s here after lunch, right when we said. I tested both controllers yesterday and they work. We’ve got time to get straight into the game.'),
        route('shared-game', has('gear', 'time', 'sharedGame'), 'Who gets first go?', 'Mika made it after lunch. The controllers are ready and we already know what we want to play. We just have to decide who leads off.'),
        route('ready', has('gear', 'time'), 'A game or a walk?', 'Mika’s here after lunch and I’ve got both controllers. We’ve got time to play now or walk to the shop together before she heads home.')
      ] })
  ]
};

const ARIS_WEEK = {
  name: 'Ari', interest: 'Making music', artifact: 'track',
  goal: 'Play a song for Sam on Saturday',
  goals: [
    goal('practice', 'Practise the song once', 'decisions/ari-5', f => {
      if (f.changedAfterPractice) return 'I ran through the song, then changed the start. Next time I’ll settle on the version before I practise it.';
      if (f.late) return 'Staying up cost me that early turn in the music room. I could still borrow the library player or run through the song with my headphones.';
      return 'I ran out of time to practise. I could try the early music room or borrow the library player on Wednesday.';
    }),
    goal('time', 'Pick a time with Sam', 'decisions/ari-6',
      'Sam still needed to know when to come. If I catch him at lunch earlier in the week, I’ll still have time to work on the song.'),
    goal('place', 'Arrange a place to listen', 'decisions/ari-4', f => f.room || f.portable
      ? 'I had the player. Next time I could set it on the courtyard table while Sam and I still have time to listen.'
      : 'Someone else had the music room. I could ask the teacher on Tuesday or get the portable player from the library on Wednesday.')
  ],
  ending: { won: 'I hit play for Sam.', missed: 'I’ll have to play it another day.' },
  scenes: [
    storyDay('ari-1', 'The sound in my head',
      'I want Sam to hear my song on Saturday. The short version is ready to save, but I can almost hear one more sound in it. It’s nearly bedtime. I could use these last few minutes to add it or send Sam a clip.',
      'A small recorder and headphones beside Ari’s laptop.', [
        decision('stay-up', 'Stay up and see how that new sound fits', 'I like how it sounds in the song. I just didn’t think it would take that long to get it right.', {
          changes: { late: true },
          evidence: [['sleep', 'body', 'Adding a sound took some of Ari’s usual sleep time.']],
          tomorrow: [['focus', 'thinking', 'Tired, Ari lost track of time and missed the early room slot.', 'sleep'],
            ['feeling', 'feeling', 'Missing the slot left Ari worried about playing the song.', 'focus']]
        }),
        decision('invite', 'Send Sam a clip and ask if he’ll listen Saturday', 'Sam liked the clip! He said he might be free after lunch on Saturday.', {
          changes: { time: 'started', invited: true },
          evidence: [['invite', 'people', 'Ari shared a small piece of the work with Sam.']],
          tomorrow: [['feeling', 'feeling', 'Sam’s reply left Ari glad he had shared a clip.', 'invite'],
            ['focus', 'thinking', 'Knowing when Sam might be free gave Ari a time to check.', 'feeling']]
        }),
        decision('sleep', 'Save the short version and get some sleep', 'I saved it just like it was. My alarm’s set so I can get to the music room in the morning.', {
          evidence: [['sleep', 'body', 'Saving the song gave Ari more time to sleep.']],
          tomorrow: [['focus', 'thinking', 'Being rested helped Ari remember the early room slot.', 'sleep'],
            ['feeling', 'feeling', 'Knowing there was time to practise helped Ari feel less rushed.', 'focus']]
        })
      ]),
    storyDay('ari-2', 'A few minutes before the bell',
      'I could run through the song before the bell. Or I could use my free time to find Sam or ask the teacher if there’s somewhere we can listen on Saturday.',
      'Headphones at the music room door and a clock above it.', [
        decision('practise', 'Get one run-through in before the bell', 'I played the short version all the way through. Now I know just where I want the first beat to land.', {
          when: f => !f.late, changes: { practice: true }, evidence: [['practice', 'thinking', 'Getting there early gave Ari a chance to find his starting beat.', 'focus']]
        }),
        decision('work-out-beat', 'Tap out the new beat somewhere else', 'I got the beat down with my fingers. I still need to hear how it fits into the whole song on a player.', {
          when: f => f.late, changes: { practice: 'started', beat: true },
          evidence: [['beat', 'thinking', 'Ari broke the new part into something he could try on its own.', 'feeling']]
        }),
        decision('agree', 'Ask Sam what time works on Saturday', 'Sam and I found a time he can make. I can plan around it now.', {
          changes: { time: true }, evidence: [['time', 'people', 'Picking a time gave Ari something definite to plan for.', 'feeling']]
        }),
        decision('ask-place', 'Ask the teacher to save us the small room', 'The teacher put our names down for the small room and its speaker on Saturday. That’s one thing sorted.', {
          changes: { room: true, place: true }, evidence: [['room', 'people', 'Booking with the teacher gave Ari a place to play the song.', 'feeling']]
        })
      ], { routes: [
        route('late', f => f.late, 'Too late for the music room',
          'I lost track of time this morning. Someone else is in the music room already. I can still tap out the new beat, find Sam, or ask the teacher if there’s another room.'),
        route('invite', f => f.invited, 'Sam wrote back',
          'Sam thinks he can listen after lunch on Saturday. I could make sure, run through the song before the bell, or ask the teacher where we can listen.')
      ] }),
    storyDay('ari-3', 'Someone else has the room',
      'Another class has the music room today. The library’s got a player I can carry around. I could give it a try, change the sound at the start, or find Sam at lunch.',
      'Headphones and a large school speaker.', [
        decision('extra-sound', 'Hear how the song starts with a different sound', f => f.practice === true
          ? 'That new sound is staying. I’ll have to practise this version, even though I ran through the old one.'
          : 'I like that sound at the start. I still need to run through the song with it in there.', {
          changes: f => ({ practice: 'started', changedAfterPractice: f.practice === true || f.changedAfterPractice }),
          evidence: [['interest', 'feeling', 'Trying a sound Ari liked made working on his song fun.', 'feeling']]
        }),
        decision('borrow-player', 'Borrow the library player and run through my song', 'I tried the whole song on the player. The librarian said I can take it out to a courtyard table on Saturday.', {
          when: f => !f.room && !f.portable, changes: { portable: true, place: 'started', practice: true },
          evidence: [['player', 'people', 'The library lent a player when the music room was closed.'],
            ['practice', 'thinking', 'Trying the song on the player helped Ari settle on a version.', 'player']]
        }),
        decision('try-in-room', 'Run through the song in the little room', 'The teacher let me practise in the room where Sam will hear the song. Now I know how it sounds in there.', {
          when: f => f.room && f.practice !== true, changes: { practice: true },
          evidence: [['practice', 'thinking', 'Instead of waiting for the closed room, Ari tried the song in the teacher’s space.', 'room']]
        }),
        decision('lunch-time', 'Find Sam at lunch and settle the time', 'I found Sam at lunch. We’re going to listen after lunch on Saturday.', {
          when: needs('time'), changes: { time: true },
          evidence: [['time', 'people', 'Finding Sam at lunch saved a decision for later in the week.', 'feeling']]
        }),
        decision('share-origin', 'Tell Sam how I came up with the first beat', 'Sam tapped the beat while I told him where it came from. He said he wanted to hear that part again.', {
          when: has('time'), changes: { story: true }, evidence: [['interest', 'feeling', 'Talking about the beat helped Ari enjoy what he made.', 'time']]
        })
      ], { outside: 'Another class booked the music room on Wednesday.', routes: [
        route('reserved-room', f => f.room, 'Good thing I booked the little room',
          'Another class is in the main room. I could use the little room the teacher saved for me, try changing the song, or find Sam at lunch.'),
        route('new-beat', f => f.beat, 'I’ve got a beat. I need a room.',
          'I’ve got that new beat worked out, but the main room’s closed. The library player could give Sam and me somewhere else to listen. I could also catch him at lunch.')
      ] }),
    storyDay('ari-4', 'One more chance at the little room',
      'The teacher says the little room is free on Saturday now. Sam’s about to leave. I can book the room, catch him to talk about the time, or put my headphones on and practise.',
      'A speaker and its case near the school hall.', [
        decision('pause', 'Take a breather and save one sound for later', 'I saved the sound I want to come back to. A few minutes away from it helped me stop watching the clock.', {
          evidence: [['pause', 'feeling', 'A short break gave Ari room to think about the song.', 'feeling']]
        }),
        decision('confirm-room', 'Take the Saturday room while it’s free', 'Someone cancelled, so I booked the room for Sam and me before anyone else got it.', {
          when: f => !f.room && !f.portable, changes: { room: true, place: true },
          evidence: [['room', 'people', 'A change in the room list made another opening possible.']]
        }),
        decision('check-courtyard', 'See which courtyard table we can use', 'The courtyard table’s free. I found a spot on it where the player can sit.', {
          when: f => f.portable && f.place !== true, changes: { place: true },
          evidence: [['space', 'thinking', 'Checking the table helped Ari work out how to share the music.', 'player']]
        }),
        decision('sound-check', 'Pick one sound I want Sam to listen for', 'I’m keeping this version. I think I’ll tell Sam to listen for the very first beat.', {
          when: f => f.room && f.practice === true, changes: { story: true },
          evidence: [['interest', 'feeling', 'Ari picked something he was looking forward to sharing.', 'practice']]
        }),
        decision('agree-late', 'Catch Sam before he goes and pick a time', 'We found a time when neither of us will have to run off halfway through.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Asking Sam directly made their plan clearer.', 'feeling']]
        }),
        decision('headphones', 'Put on my headphones and play the whole song', 'I ran through it from start to finish. That’s the version I’m going to keep.', {
          when: needs('practice'), changes: { practice: true }, evidence: [['practice', 'thinking', 'Trying the song all the way through helped Ari settle on a version.', 'focus']]
        })
      ], { routes: [
        route('portable', has('portable'), 'Where do I put the player?',
          'I’ve got the portable player. I could see where it’ll fit out in the courtyard, practise with my headphones, or get to Sam before he leaves.'),
        route('room', has('room'), 'The teacher saved us a room',
          'At least I know where we’re listening. I’ve got time to work on the song or catch Sam on his way out.')
      ] }),
    storyDay('ari-5', 'Just this afternoon left',
      'The rooms are about to close. I’ve got one chance to work on the song or catch Sam. We’ll need somewhere we can actually hear it tomorrow.',
      'Headphones and the song on a screen at home.', [
        decision('last-practice', 'Run through the version I want Sam to hear', 'I played it from the first beat to the end. I know exactly how I want it to start now.', {
          when: needs('practice'), changes: { practice: true }, evidence: [['practice', 'thinking', 'Choosing one version freed up time to practise it.', 'focus']]
        }),
        decision('last-place', 'Find room for the player on a courtyard table', 'I checked when the table will be free and found a good spot for the player.', {
          when: f => f.portable && f.place !== true, changes: { place: true },
          evidence: [['space', 'thinking', 'Checking the table helped Ari plan how to share the song.', 'player']]
        }),
        decision('last-agreement', 'Find Sam and lock in a time', 'Sam said after lunch works for him. I know when to be ready now.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Ari used the last slot to agree on a time.', 'feeling']]
        }),
        decision('welcome', 'Pick out something I’m excited for Sam to hear', 'I’m going with the first beat. I wonder if Sam will catch it right away.', {
          when: has('time'), changes: { story: true }, evidence: [['interest', 'feeling', 'Thinking about sharing brought back some of the fun.', 'time']]
        }),
        decision('leave-open', 'Head home and give the song a rest', 'I left myself a quick note about one sound I want to try another time.', {
          evidence: [['pause', 'thinking', 'Ari kept a note rather than trying to do everything.', 'feeling']]
        })
      ], { routes: [
        route('courtyard', f => f.portable, 'A place to listen outside',
          'I’ve got the player, and the courtyard table will be free tomorrow. I can use the time I have left to practise or make sure Sam knows when to come.'),
        route('room', has('place'), 'At least the room is ready',
          'The little room is booked. I’ve got time to work on the song, go find Sam, or just call it a day.')
      ] }),
    storyDay('ari-6', 'What do I tell Sam?',
      'It’s Saturday, and the listening plan hasn’t come together. I can tell Sam what’s changed, or I can spend a bit of time making music on my own.',
      'Two chairs face a speaker before the song starts.', [
        decision('share', 'Put the song on for Sam in the little room', f => f.story
          ? 'Sam listened for the beat I’d told him about. Then he asked me to play it again.'
          : 'Sam tapped along. When it was over, he asked if I could play the beginning again.', {
          when: has('practice', 'time', 'room'), finishes: true, evidence: [['share', 'people', 'Ari and Sam used the room Ari arranged to listen together.', 'room']]
        }),
        decision('courtyard', 'Set the player on the table and listen with Sam', 'I set up the player outside. Sam dragged a chair over and stayed for the whole song.', {
          when: f => has('practice', 'time')(f) && f.portable, changes: { place: true }, finishes: true,
          evidence: [['place', 'people', 'Ari used the portable player to make a listening space with Sam.', 'player']]
        }),
        decision('try-again', 'Tell Sam where I got stuck and try for another day', 'I told Sam what I hadn’t finished. We can pick it up another day.', {
          when: f => !has('practice', 'time')(f) || (!f.room && !f.portable),
          evidence: [['repair', 'people', 'Ari kept the invitation open after the plan changed.', 'feeling']]
        }),
        decision('make-beat', 'Try a new beat and leave the finished song for later', 'I had fun trying a new beat. By the time I was done, our listening time had gone by.', {
          when: f => !(f.story && has('practice', 'time', 'place')(f)),
          retry: 'I had the song ready, and Sam and I had a time and place. Next time I can hit play on the version I practised as soon as he gets here.',
          evidence: [['adapt', 'feeling', 'Ari wanted time to explore a new sound.', 'feeling']]
        }),
        decision('tell-then-play', 'Tell Sam about the first beat before I hit play', f => f.portable
          ? 'I put the player out in the courtyard. Sam listened for the first beat, then we tapped it out together.'
          : 'Sam caught the first beat as soon as I hit play. Afterward, we tapped it out with our hands.', {
          when: f => has('practice', 'time')(f) && (f.room || f.portable), changes: { place: true }, finishes: true,
          evidence: [['share', 'people', 'Ari helped Sam hear the part he was excited to share.', 'practice']]
        })
      ], { routes: [
        route('room', has('practice', 'time', 'room'), 'Sam’s at the door', f => f.story
          ? 'Sam’s here. I’ve got a story about the first beat I want to tell him. I could start with that, or I could just put on the whole song.'
          : 'Sam’s here, the room’s ready, and I’ve practised the song. Part of me wants to hit play. Part of me wants to use the time to try a new beat.'),
        route('courtyard', has('practice', 'time', 'portable'), 'Two chairs in the courtyard',
          'Sam’s here, and the portable player will fit on the courtyard table. I’ve practised the song. I can set up now or save it for later.')
      ] })
  ]
};

const SAMS_WEEK = {
  name: 'Sam', interest: 'Making things with friends', artifact: 'exhibit',
  goal: 'Build something with Noor at Saturday maker club',
  goals: [
    goal('materials', 'Gather materials to build with', 'decisions/sam-2', f => f.kit
      ? 'The teacher saved a box for me. Next time I’ll pick it up as soon as I can.'
      : 'The broken tap stopped my water wheel. I could get some dry supplies or ask where to pick them up.'),
    goal('time', 'Pick a time with Noor', 'decisions/sam-4', f => f.ideaWithNoor
      ? 'Noor knew what we wanted to make. We still needed to pick a time. I could ask her on Tuesday or Thursday.'
      : 'Noor only had a few short breaks. If I catch her earlier, I’ll still have my last chance to test the build.'),
    goal('trial', 'Try one building step', 'decisions/sam-5', f => f.changedDesign
      ? 'I changed the design. I could test the new step or pack a practice piece so Noor and I can try it together.'
      : 'I had an idea. I needed to try one step. A small dry model would do, or I could save a practice piece for Saturday.')
  ],
  ending: { won: 'We got the wheel to turn.', missed: 'We’ll build it another day.' },
  scenes: [
    storyDay('sam-1', 'When did this apron get so small?',
      'I must’ve grown since last term. My apron pulls every time I reach. I want to build with Noor on Saturday. Before the room closes, I could ask the teacher for help, draw an idea, or see what Noor wants to make.',
      'Sam’s model wheel and a separate water chute.', [
        decision('ask-apron', 'Ask for a bigger apron and see what I can build with', 'The teacher found an apron I could actually reach in. She showed me where to get dry supplies tomorrow, too.', {
          changes: { tools: true },
          evidence: [['comfort', 'body', 'Sam noticed his apron pulled when he reached.'], ['support', 'people', 'Telling the teacher helped Sam find a better fit.', 'comfort']],
          tomorrow: [['focus', 'thinking', 'With a comfortable apron and supplies pointed out, Sam could plan what to bring.', 'support']]
        }),
        decision('draw-idea', 'Draw a wheel I could turn by hand', 'I drew a wheel I could turn without water. There’ll be a spare apron when I need one.', {
          changes: { sketch: true, trial: 'started' },
          evidence: [['comfort', 'body', 'Sam noticed it was uncomfortable to reach in his old apron.']],
          tomorrow: [['focus', 'thinking', 'Drawing on paper gave Sam a way to plan without reaching for tools.', 'comfort'],
            ['feeling', 'feeling', 'Seeing a small first step made him curious to try it.', 'focus']]
        }),
        decision('ask-noor', 'See what Noor would like to make with me', 'Noor likes the idea of making something that turns. She’ll check what time she can come.', {
          changes: { ideaWithNoor: true, time: 'started' },
          evidence: [['together', 'people', 'Asking Noor gave her a say in the plan.']],
          tomorrow: [['focus', 'thinking', 'Noor’s idea helped Sam narrow down what he wanted to build.', 'together'],
            ['feeling', 'feeling', 'Having a shared idea made Sam look forward to the club.', 'focus']]
        })
      ]),
    storyDay('sam-2', 'What can I get done before we pack up?',
      'There’s a spare apron by the door. I’ve got time to look for dry supplies, catch Noor to talk about Saturday, or work out one little piece of the build.',
      'Hand tools and a tray for the model.', [
        decision('collect-tools', 'Pick up the dry supplies the teacher pointed out', 'I took some cardboard, a few clips, and a little wooden axle to try later.', {
          when: f => f.tools, changes: { materials: true }, evidence: [['gear', 'thinking', 'Knowing where to look helped Sam find materials quickly.', 'focus']]
        }),
        decision('ask-materials', 'See if the teacher can set aside a box of supplies', 'The teacher can save me a box to pick up on Wednesday or Thursday.', {
          when: f => !f.tools, changes: { kit: true, materials: 'started' },
          evidence: [['kit', 'people', 'Asking gave Sam a way to get materials before the club.', 'focus']]
        }),
        decision('agree', 'See when Noor can meet me at the club', 'We’re meeting at maker club after lunch on Saturday.', {
          changes: { time: true }, evidence: [['time', 'people', 'Agreeing early made it easier to see when there was time for a test.', 'focus']]
        }),
        decision('paper-test', 'See if a paper axle turns the way I drew it', 'The paper axle turned when I tried it by hand. There’s one step I know I can do again with Noor.', {
          when: f => f.sketch, changes: { trial: true }, evidence: [['trial', 'thinking', 'The sketch gave Sam a first step to test.', 'focus']]
        }),
        decision('draw-step', 'Draw where the axle could go on a scrap of card', 'I’ve drawn where the axle might fit. Now I need to see if that actually works.', {
          when: f => !f.sketch, changes: { sketch: true, trial: 'started' }, evidence: [['plan', 'thinking', 'A drawing made the first step easier to picture.', 'focus']]
        })
      ], { routes: [
        route('supplies', f => f.tools, 'Cardboard, clips, and an apron that fits', 'I can grab the spare apron and get the dry supplies the teacher showed me. Noor’s free at lunch, too. I’ve only got time for one thing.'),
        route('sketch', f => f.sketch, 'Will the paper axle turn?', 'I drew a spot for the axle. I could see if it turns in paper, ask for a box of materials, or catch Noor before she leaves.'),
        route('partner', f => f.ideaWithNoor, 'Let’s make something that turns', 'Noor can check when she’s free today. I could find her, track down some materials, or draw the first bit of the thing we want to build.')
      ] }),
    storyDay('sam-3', 'So much for the water wheel',
      'The tap’s broken. I could ask the teacher to save some dry supplies for Thursday or draw a wheel I can turn by hand. There’s also Saturday to sort out with Noor if we still need a time.',
      'A capped tap and a wheel at the other bench.', [
        decision('draw-wheel', 'Redraw it as a cardboard wheel I can turn by hand', 'I worked out a smaller wheel that won’t need the tap. Now I need to try the first step on this design.', {
          changes: { sketch: true, trial: 'started', changedDesign: true },
          evidence: [['adapt', 'thinking', 'Changing the idea made a build with dry materials possible.', 'focus']]
        }),
        decision('ask-box', 'Ask to have a box of dry supplies held until Thursday', 'The teacher put a box aside for me until Thursday break.', {
          when: f => !f.materials && !f.kit, changes: { kit: true, materials: 'started' },
          evidence: [['kit', 'people', 'Asking for dry materials let Sam adapt when the tap broke.']]
        }),
        decision('pick-box', 'Go get the box with my name on it', 'I’ve got cardboard and clips. I can finally see where the axle fits.', {
          when: f => f.kit && f.materials !== true, changes: { materials: true },
          evidence: [['gear', 'thinking', 'The box Sam had reserved gave him materials even after the tap broke.', 'kit']]
        }),
        decision('dry-test', 'Try fitting the axle with the dry supplies', 'I found where the axle should go. I know which bit to start with when Noor and I build it.', {
          when: f => f.materials === true && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Trying a step with what he had helped Sam see how to adapt.', 'focus']]
        }),
        decision('agree-wednesday', 'Find Noor and agree when we’ll build', 'Noor likes the idea of a wheel that doesn’t need water. We’re meeting after lunch on Saturday.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Talking gave them both a chance to adapt the plan.', 'focus']]
        })
      ], { outside: 'The school tap broke on Wednesday.', routes: [
        route('dry', has('materials'), 'Good thing I’ve got cardboard',
          'The tap broke, but I’ve already got dry supplies. I could start a model that doesn’t need water or spend the time working out the plan with Noor.'),
        route('kit', f => f.kit, 'I’ve still got that box',
          'The tap broke, but there’s cardboard and stuff in the box I asked for. I can pick it up, draw a simpler wheel, or spend a bit of time thinking about Noor’s part.')
      ] }),
    storyDay('sam-4', 'Noor’s got her hands full',
      'Noor’s carrying display boards and has time to talk on the way. I could go with her or get some work done on the wheel. The workshop closes when break ends.',
      'A model on the bench and display boards in the doorway.', [
        decision('collect-box', 'Grab my box before the teacher puts it away', 'I got to the workshop before the teacher cleared the box away. I’ve got the dry supplies now.', {
          when: f => f.kit && f.materials !== true, changes: { materials: true }, evidence: [['gear', 'thinking', 'Sam followed up on the dry materials he had reserved.', 'kit']]
        }),
        decision('help-and-agree', 'Carry the boards with Noor and settle on a time', 'We picked a time for Saturday while we carried the boards.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Walking together gave them time to talk.', 'focus']]
        }),
        decision('talk-roles', 'See which part Noor wants to try first', 'Noor wants to fit the axle. I’m saving a practice piece for us to try together.', {
          when: has('time'), changes: { sample: true }, evidence: [['sample', 'people', 'Noor helped choose how they would start.', 'time']]
        }),
        decision('workshop-test', 'Try fitting the axle while the workshop is open', 'It turned! I laid the pieces out in order so I can show Noor what I did.', {
          when: f => (f.materials === true || f.sketch) && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Using a small test helped Sam see which step worked.', 'focus']]
        }),
        decision('pause', 'Sit for a bit and circle one idea to keep', 'I took a minute to sit down. Then I circled the bit of my drawing I still wanted to make.', {
          evidence: [['pause', 'feeling', 'A break helped the work feel more manageable.', 'focus']]
        })
      ], { routes: [route('collect', f => f.kit && f.materials !== true, 'One break for the box and the boards',
        'The teacher’s about to put my box away, and there goes Noor with her boards. I’ve got one break to pick up the supplies or go talk to her.')] }),
    storyDay('sam-5', 'One last chance before Saturday',
      'Noor’s taking down the display. I’ve got time for one more thing. The workshop might still be open if I’ve got what I need for a quick test.',
      'A wheel, a dry chute and materials on a bench.', [
        decision('last-agreement', 'Catch Noor at the display and pick a time', 'I caught Noor before she left. We’re meeting after lunch tomorrow.', {
          when: f => f.time !== true && (f.ideaWithNoor || f.kit || f.materials === true), changes: { time: true },
          evidence: [['time', 'people', 'Sam used his last available slot to agree on a time.', 'focus']]
        }),
        decision('last-kit', 'Get the spare cardboard and clips before the office shuts', 'I got my dry supplies out of the scrap box just in time.', {
          when: f => f.materials !== true && (f.kit || f.sketch), changes: { materials: true },
          evidence: [['gear', 'thinking', 'Having a dry plan helped Sam choose the supplies he needed.', 'focus']]
        }),
        decision('last-test', 'See if the axle fits before the workshop closes', 'I tried the axle and worked out how far to push it through.', {
          when: f => f.materials === true && f.trial !== true, changes: { trial: true },
          evidence: [['trial', 'thinking', 'Having the materials ready made a quick test possible.', 'gear']]
        }),
        decision('make-space', 'Put the design aside so Noor can bring a new idea', 'I put the drawing away for now. I want to hear what Noor has in mind without rushing her.', {
          when: has('materials', 'time', 'trial'), evidence: [['plan', 'people', 'Sam planned to leave room for Noor’s suggestion.', 'time']]
        }),
        decision('keep-sketch', 'Save my sketch and go home', 'I slipped the sketch into my bag as the display closed. I can come back to it later.', {
          evidence: [['pause', 'thinking', 'Sam kept one idea he could return to.', 'focus']]
        })
      ], { routes: [
        route('sample', has('materials', 'time', 'sample'), 'Save the practice piece or try it now?',
          'I’ve got my supplies and a time with Noor. I could try the first step today or save the practice piece so we can see how it works together.'),
        route('dry-sketch', f => f.sketch && !f.kit && f.materials !== true, 'A wheel that starts in the scrap box',
          'My sketch shows me which scraps to look for. I’ve got one chance to get what I need from the office before it shuts.')
      ] }),
    storyDay('sam-6', 'A build for another day',
      'I wanted to start the wheel with Noor today. That isn’t going to happen. I can still talk to her about the drawing or save one part of it to try later.',
      'A hand hovers above a cup beside the model wheel.', [
        decision('build', 'Show Noor the step I tested and build the wheel together', 'Noor and I got the axle in. Then we made a wheel we could turn with our fingers.', {
          when: has('materials', 'time', 'trial'), finishes: true,
          evidence: [['share', 'people', 'Trying the first step earlier helped Sam and Noor start together.', 'trial']]
        }),
        decision('try-together', 'Try our practice piece and get the wheel started', 'Noor tried the practice piece we’d saved. We saw where the axle should go and built a little wheel together.', {
          when: f => has('materials', 'time', 'sample')(f) && f.trial !== true,
          changes: { trial: true }, finishes: true,
          evidence: [['trial', 'thinking', 'The spare piece gave them time to test one step together.', 'sample'],
            ['share', 'people', 'Their test gave them a way to start building together.', 'trial']]
        }),
        decision('noor-starts', 'Ask Noor to take the first turn at building', f => f.trial === true
          ? 'Noor fitted the axle the way I’d tested it. Then we finished the wheel together.'
          : 'Noor tried the practice piece first. Then we put the axle in and made a little wheel.', {
          when: f => has('materials', 'time')(f) && (f.trial === true || f.sample),
          changes: { trial: true }, finishes: true,
          evidence: [['share', 'people', 'Taking turns with the first step gave both of them a part in the build.', 'time']]
        }),
        decision('show-sketch', 'Show Noor my drawing and leave the build for later', 'Noor came up with another idea for the wheel. We talked about it until the table closed.', {
          when: f => !has('materials', 'time', 'trial')(f),
          evidence: [['repair', 'people', 'Sharing the sketch gave them something to pick up next time.', 'focus']]
        }),
        decision('save-part', 'Save the bit I still want to try', 'I kept the bit of the idea I’m most curious about. Noor and I can come back to it another time.', {
          when: f => !has('materials', 'time', 'trial')(f) && !has('materials', 'time', 'sample')(f),
          evidence: [['adapt', 'thinking', 'Sam chose a small step he could take later.', 'focus']]
        })
      ], { routes: [
        route('tested', has('materials', 'time', 'trial'), 'Want to see it turn?',
          'Noor’s here right when we said. I know how the axle fits now. I can show her the first step or ask if she wants to take the lead.'),
        route('sample', has('materials', 'time', 'sample'), 'We can figure it out together',
          'Noor’s here. We can use the piece I saved to test the axle before we build, or we can spend the time talking through a new design.')
      ] })
  ]
};

const MIKAS_WEEK = {
  name: 'Mika', interest: 'Making puzzles', artifact: 'puzzle',
  goal: 'Swap puzzles with Jay on Saturday',
  goals: [
    goal('clue', 'Have a fresh reader try the first clue', 'decisions/mika-2', f => f.knows
      ? 'I’d already told Jay the answer. I could line up someone new before the short lunch or see when the librarian can find another reader.'
      : 'I need someone seeing the clue for the first time to show me where it’s confusing. I could ask for an early library test or catch Jay at lunch.'),
    goal('time', 'Pick a time with Jay', 'decisions/mika-4',
      'The assembly cut into my time with Jay. I could catch her before that and use another break for the puzzle.'),
    goal('hints', 'Agree on how to give hints', 'decisions/mika-5', f => f.hintCard
      ? 'I made a hint card. I still need to check with Jay before we use it. We could talk it over before we start the swap.'
      : 'Jay and I had a time. We never decided how to give hints. I could ask once we’ve picked a time or make a card to bring on Saturday.')
  ],
  ending: { won: 'We opened each other’s puzzles.', missed: 'I’m saving the swap for later.' },
  scenes: [
    storyDay('mika-1', 'Was my first clue too tricky?',
      'I want to swap puzzles with Jay on Saturday. But the last person who tried mine didn’t get past the first clue. I could ask where they got stuck, change it myself, or see if Jay wants to swap.',
      'A plain clue card beside two closed envelopes.', [
        decision('ask-where', 'Ask which part stopped the reader', 'They pointed straight at one word. The librarian said she could find me a new reader before school.', {
          changes: { library: true, clue: 'started' },
          evidence: [['feedback', 'people', 'Asking showed Mika what the other reader had noticed.']],
          tomorrow: [['focus', 'thinking', 'The reader’s comment gave Mika one thing to test.', 'feedback'],
            ['feeling', 'feeling', 'Having one thing to check made the puzzle feel less overwhelming.', 'focus']]
        }),
        decision('quiet-clue', 'Have another go at the wording on my own', 'I changed the word that was bothering me. I like it better this way, but somebody new still needs to try it.', {
          changes: { clue: 'started' },
          evidence: [['focus', 'thinking', 'Reading the clue slowly helped Mika spot a word to change.']],
          tomorrow: [['feeling', 'feeling', 'Finding a smaller step made Mika feel more confident.', 'focus'],
            ['reader', 'people', 'Mika felt ready to ask someone to try the change.', 'feeling']]
        }),
        decision('invite-jay', 'See if Jay’s up for a puzzle swap', 'Jay’s in! She’ll know tomorrow what time she can come.', {
          changes: { invited: true, time: 'started' },
          evidence: [['invite', 'people', 'Inviting Jay gave Mika a partner for the swap.']],
          tomorrow: [['feeling', 'feeling', 'Jay’s interest made Mika look forward to sharing.', 'invite'],
            ['focus', 'thinking', 'Thinking about a partner helped Mika see what they needed to plan.', 'feeling']]
        })
      ]),
    storyDay('mika-2', 'Do I tell Jay the trick?',
      'Jay wants to know the answer. I kind of want to tell her. If I keep it a surprise, she can still try the clue later. I could also use the time to sort out the swap.',
      'A closed clue envelope between two seats.', [
        decision('give-answer', 'Let Jay in on how the clue works', 'Jay liked the trick. Now if I show her the clue again, she’ll already know where it leads.', {
          changes: { knows: true }, evidence: [['answer', 'people', 'Sharing the trick was fun, and Jay could no longer try it as a new reader.', 'feeling']]
        }),
        decision('library-test', 'Watch the new library reader try my clue', 'They paused at one word, so I changed it and watched them try the clearer clue.', {
          when: f => f.library, changes: { clue: true },
          evidence: [['tested', 'thinking', 'A fresh reader helped Mika see which word was unclear.', 'feedback']]
        }),
        decision('arrange-reader', 'Ask if the librarian can find a reader for Thursday', 'The librarian said she can ask someone to come in at Thursday break.', {
          when: f => !f.library, changes: { reader: true, clue: 'started' },
          evidence: [['reader', 'people', 'Mika found another chance to get a fresh look at the clue.', 'feeling']]
        }),
        decision('agree', 'Find out when Jay can swap on Saturday', 'Jay can come at lunch. We’ll both bring a puzzle.', {
          changes: { time: true }, evidence: [['time', 'people', 'Agreeing on the time gave them one less thing to arrange.', 'focus']]
        }),
        decision('write-hint', 'Write a little hint and leave the answer sealed', 'I made a card with one hint. I want to check with Jay before we use it.', {
          changes: { hintCard: true, hints: 'started' },
          evidence: [['hint', 'thinking', 'Writing a small hint helped Mika keep the solution a surprise.', 'focus']]
        })
      ], { routes: [
        route('library', f => f.library, 'A reader before school', 'The new reader can try my clue before school. I can use my free time for that, to find Jay, or to write a hint.'),
        route('invite', f => f.invited, 'Jay knows when she’s free', 'Jay checked when she can come, and she still wants to hear the trick. I could tell her, pick a time with her, or get another part of my puzzle ready.')
      ] }),
    storyDay('mika-3', 'Where did lunch go?',
      'The assembly ran into lunch. Jay can try my clue if I haven’t told her the answer. I could also use what’s left of lunch to talk to her or work on the hint.',
      'A lunch tray and envelope beside an assembly room.', [
        decision('read-alone', 'Read it myself and mark one word for a reader', 'I marked the word I want someone else to try. By then the short lunch was over.', {
          when: f => !f.hintCard, evidence: [['question', 'thinking', 'Reading slowly helped Mika pick one clear question.', 'focus']]
        }),
        decision('revise-card', 'Make the hint card clearer without giving it away', 'I left just one hint on the card. It should give someone a nudge and keep the answer a surprise.', {
          when: f => f.hintCard, evidence: [['hint', 'thinking', 'Keeping one suggestion left the reader room to think.', 'hint']]
        }),
        decision('jay-reads', 'Let Jay try it before I say anything', 'Jay stopped at one word. I changed it, and this time she knew what to look for.', {
          when: f => !f.knows && f.clue !== true, changes: { clue: true },
          evidence: [['tested', 'thinking', 'Watching Jay test the clue showed Mika what needed to be clearer.', 'focus']]
        }),
        decision('other-reader', 'See if the librarian can find someone who hasn’t heard the answer', 'The librarian found a new reader for Thursday.', {
          when: f => f.knows && !f.reader && f.clue !== true, changes: { reader: true, clue: 'started' },
          evidence: [['reader', 'people', 'A different reader could still look at the puzzle with fresh eyes.', 'answer']]
        }),
        decision('make-time', 'Pick a time with Jay before lunch ends', 'Jay and I picked Saturday lunch for the swap.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'They used the shorter lunch to agree on one plan.', 'focus']]
        }),
        decision('talk-hints', 'See how much help Jay wants when she gets stuck', 'We’ll ask before giving a hint. Each of us gets a turn to say how much help we want.', {
          when: f => f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Mika and Jay agreed on how to leave each other room to think.', 'time']]
        })
      ], { outside: 'A school assembly made Wednesday lunch shorter.', routes: [
        route('spoiled', f => f.knows, 'I already told her',
          'The assembly cut lunch short. Jay knows the trick now, so I can’t find out how she’d read the clue for the first time. I can plan with her or get ready for a different reader.'),
        route('tested', has('clue'), 'The clue’s ready, even if lunch is short',
          'The assembly ate into lunch, but I’ve already checked the clue. What I need from Jay now is a plan for the swap or a chat about hints.')
      ] }),
    storyDay('mika-4', 'One quiet break before pack-up',
      'Jay’s free this break. I could talk to her about Saturday or spend a few minutes on the hint card. Tomorrow we’ll be packing up.',
      'A spare table with a closed puzzle box and two chairs.', [
        decision('fresh-reader', 'Let my Thursday reader have a go', 'The reader slowed down at one word. I made it clearer, and they found the right place.', {
          when: f => f.reader && f.clue !== true, changes: { clue: true },
          evidence: [['tested', 'thinking', 'Arranging another reader helped Mika hear how the clue sounded to someone new.', 'reader']]
        }),
        decision('agree-late', 'Catch Jay at break and settle on a time', f => f.invited
          ? 'Jay had checked her time. We picked it, and we agreed to ask before giving any hints.'
          : 'Jay and I picked a time at lunch on Saturday.', {
          when: needs('time'), changes: f => f.invited ? { time: true, hints: true } : { time: true },
          evidence: f => [
            ['time', 'people', 'Checking when Jay was free helped them make a shared plan.', 'focus'],
            ...(f.invited ? [['hints', 'people', 'Agreeing on the time gave them space to talk about hints.', 'time']] : [])
          ]
        }),
        decision('talk-about-hints', 'Decide with Jay when we’ll give a hint', 'We’ll wait until the other person asks for help.', {
          when: f => f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Each person could say how they wanted to be helped.', 'time']]
        }),
        decision('make-card', 'Write one hint we can talk about on Saturday', 'I saved one hint for us to look at before we start.', {
          when: f => !f.hintCard && f.hints !== true, changes: { hintCard: true, packedCard: true, hints: 'started' },
          evidence: [['hint', 'thinking', 'Preparing one hint gave them a concrete option to discuss.', 'focus']],
          tomorrow: [['plan', 'people', 'Jay said they could look over the card when they meet.', 'hint']]
        }),
        decision('pause', 'Give myself a few minutes away from the clues', 'It was nice to have a quiet break. Afterward it was easier to think about the puzzle one step at a time.', {
          evidence: [['pause', 'feeling', 'The break gave Mika some space after the busy lunch.', 'focus']]
        }),
        decision('prepare-clue', 'Lay out the clue and jot down a question', 'I wrote down the bit I want the next reader to notice.', {
          when: f => has('time', 'hints')(f) && (!f.reader || f.clue === true),
          evidence: [['question', 'thinking', 'Writing a question helped Mika see what still needed checking.', 'focus']]
        })
      ], { routes: [route('reader', f => f.reader && f.clue !== true, 'Both of them are free now',
        'My new reader can come at the same break Jay’s free. I can watch someone try the clue, or I can use the break to make a plan with Jay.')] }),
    storyDay('mika-5', 'The bell’s about to go',
      'I’ve got time to pack or talk to someone. If I still need fresh eyes on the clue, it’ll depend on who I asked earlier.',
      'Two closed envelopes and a pencil on the desk.', [
        decision('last-check', 'See if the library reader can try my clue now', 'I watched the library reader open my clue. The new words worked.', {
          when: f => (f.reader || f.library) && f.clue !== true, changes: { clue: true },
          evidence: f => [['tested', 'thinking', 'The library reader Mika spoke to could still try the clue.', f.reader ? 'reader' : 'feedback']]
        }),
        decision('last-time', 'Check when Jay can meet before she goes', 'Jay can make it at lunch tomorrow. That’s when we’ll swap.', {
          when: f => (f.invited || f.clue === true) && f.time !== true, changes: { time: true },
          evidence: [['time', 'people', 'Having one part ready let Mika spend the last slot finding Jay.', 'focus']]
        }),
        decision('check-hints', 'Make sure Jay and I agree about hints', f => f.hintCard
          ? 'We’ll only use the card if someone asks for a hint.'
          : 'Each of us can ask for a hint when we want one.', {
          when: f => (f.hintCard || f.clue === true) && f.time === true && f.hints !== true, changes: { hints: true },
          evidence: [['hints', 'people', 'Taking a moment to ask helped them agree on how much help to give.', 'time']]
        }),
        decision('pack-card', 'Tuck my hint card into the first envelope', 'The card’s ready to pull out and look at together on Saturday.', {
          when: f => f.hintCard && !f.packedCard && f.hints !== true, changes: { packedCard: true },
          evidence: [['pack', 'thinking', 'Putting the card where they needed it made the Saturday plan easier.', 'hint']]
        }),
        decision('take-turns', 'Pack my puzzles in the order we’ll play them', 'I packed my puzzles in order and left space for Jay’s, too.', {
          when: has('time', 'hints'), evidence: [['plan', 'people', 'Packing with both players in mind saved time for each puzzle.', 'hints']]
        }),
        decision('keep-clue', 'Save the clue I like and take a break', 'I put that clue aside for later. The school day’s done.', {
          evidence: [['pause', 'feeling', 'Putting the puzzle down gave Mika space after a busy day.', 'focus']]
        }),
        decision('keep-question', 'Leave my next reader a question in the envelope', 'I tucked a question in with the clue. It’ll be there next time someone tries it.', {
          when: f => f.clue !== true && !f.reader && !f.library && (!f.hintCard || f.packedCard),
          evidence: [['question', 'thinking', 'Mika wrote down what she still wanted to learn.', 'focus']]
        })
      ], { routes: [
        route('card', f => f.hintCard && f.hints !== true, 'What should we do with the hint card?',
          'I’ve made a hint card. I could pack it and talk about it on Saturday, catch Jay now to finish our plan, or put the puzzle down for today.'),
        route('spoiled', f => f.knows && f.clue !== true, 'I need someone who hasn’t heard the trick',
          'Jay knows the answer. If I lined up another reader or asked the librarian for help, I might still get someone new to try it.')
      ] }),
    storyDay('mika-6', 'The envelope can stay closed today',
      'I wanted to swap with Jay today, but we aren’t ready. I can tell her what happened or save the clue I still want to work on.',
      'A closed puzzle box with a sealed clue envelope.', [
        decision('swap', 'Swap with Jay and give hints the way we agreed', 'Jay tried my clue and asked for a hint, so I gave her the one we’d agreed on. Then it was my turn to try hers.', {
          when: has('clue', 'time', 'hints'), finishes: true,
          evidence: [['share', 'people', 'Agreeing on hints gave each person room to try.', 'hints']]
        }),
        decision('agree-on-card', 'Decide when to use the card, then swap puzzles', 'We agreed on when to use the card. Jay opened my clue, and we both got a go at the other person’s puzzle.', {
          when: f => has('clue', 'time', 'packedCard')(f) && f.hints !== true, finishes: true, changes: { hints: true },
          evidence: [['hints', 'people', 'The card helped them agree how much help they wanted.', 'hint']]
        }),
        decision('jay-first', 'Ask if I can try Jay’s puzzle first', 'I tried Jay’s puzzle first. Then she opened the clue I’d checked. When either of us got stuck, we used the hint plan.', {
          when: has('clue', 'time', 'hints'), finishes: true,
          evidence: [['share', 'people', 'Both players used the hint plan to help each other.', 'hints']]
        }),
        decision('ask-again', 'Talk it over with Jay and try the swap another day', 'Jay had an idea for another puzzle. We talked about it until it was time to go.', {
          when: f => !has('clue', 'time', 'hints')(f),
          evidence: [['repair', 'people', 'Talking kept a chance to do something together another time.', 'feeling']]
        }),
        decision('keep-puzzle', 'Put my puzzle away for next time', 'I slipped the envelope back into my bag. I can decide what I want to try next time.', {
          when: f => !has('clue', 'time', 'hints')(f), evidence: [['adapt', 'thinking', 'Mika kept a step she could still do later.', 'focus']]
        })
      ], { routes: [
        route('planned', has('clue', 'time', 'hints'), 'Whose puzzle goes first?',
          'Jay’s here right when we said. We know how we’ll give hints. Now we just have to pick which puzzle to start with.'),
        route('packed', has('clue', 'time', 'packedCard'), 'The hint is tucked inside',
          'Jay’s here, my clue’s been checked, and the hint card’s tucked in the envelope. We’ve got time to agree on how to use it and swap before lunch ends.')
      ] })
  ]
};

const NOORS_WEEK = {
  name: 'Noor', interest: 'Drawing comics', artifact: 'comic',
  goal: 'Share a comic at Saturday comic club',
  goals: [
    goal('version', 'Choose a comic to share', 'comic', f => f.copy === 'fold'
      ? 'I liked the new fold and still hadn’t decided if it was the copy to bring. Next time I could choose once I’ve watched someone try it.'
      : 'I was still going back and forth between copies. Picking one earlier would give me time to get it ready.'),
    goal('checked', 'Check that a reader can open it in order', 'decisions/noor-2', f => f.changedFold
      ? 'The new fold changed how it opens. I could ask someone to try it after the last change, or go back to a copy they’ve already checked.'
      : 'I know how my comic opens because I made it. I could ask someone new to try it before the art room fills up.'),
    goal('time', 'Pick a time with Ari', 'decisions/noor-3',
      'Ari still needed to know when to come. If we agree early, I can use the last bit of time to check and pack the comic.'),
    goal('permission', 'Agree how to share the comic', 'decisions/noor-4', f => f.knowsAudience
      ? 'I asked who’d see the photo. Next time we talk, I can ask to read on paper or say what I’m comfortable with if we take a photo.'
      : 'We didn’t finish talking about how to share it. I could ask about the photo or see if Ari’s happy to read the paper copy with me.')
  ],
  ending: { won: 'I shared my comic with Ari.', missed: 'I kept the comic with me today.' },
  scenes: [
    storyDay('noor-1', 'What if there’s one more fold?',
      'My cousin’s about to leave. I could ask her to try my short comic while she’s still here. I could draw the extra fold I’ve been thinking about, or ask Ari if he’ll read with me on Saturday.',
      'A folded mini-comic and a blank flap on the desk.', [
        decision('add-fold', 'Draw the surprise ending under one more fold', 'I like how the last page stays hidden. My cousin had to go before I could see how she’d open it.', {
          changes: { version: 'started', copy: 'fold', changedFold: true },
          evidence: [['reader', 'people', 'Her cousin’s visit ended while Noor was still drawing.']],
          tomorrow: [['reading', 'thinking', 'Without a first-time reader, Noor couldn’t see which part people would open first.', 'reader'],
            ['feeling', 'feeling', 'Missing that chance left Noor unsure about the new fold.', 'reading']]
        }),
        decision('read-first', 'Pick the short comic and see how my cousin opens it', 'My cousin opened it in the right order all by herself. That’s the copy I’m bringing on Saturday.', {
          changes: { version: true, checked: true, shortChecked: true, copy: 'short' },
          evidence: [['reader', 'people', 'Noor asked her cousin to read the short comic.']],
          tomorrow: [['reading', 'thinking', 'Watching her cousin showed Noor how a new reader found the start.', 'reader'],
            ['feeling', 'feeling', 'Seeing that it opened in order helped Noor feel ready to share.', 'reading']]
        }),
        decision('invite-ari', 'Ask Ari if he’ll read my comic with me on Saturday', 'Ari wants to! He’ll check when he can come. I still have to choose which copy to show him.', {
          changes: { invited: true, time: 'started', copy: 'short', version: 'started' },
          evidence: [['invite', 'people', 'Inviting Ari gave Noor a reader to plan for.']],
          tomorrow: [['feeling', 'feeling', 'Ari’s interest made Noor look forward to sharing.', 'invite'],
            ['reading', 'thinking', 'Thinking about Ari helped Noor notice which copy might be easier to open.', 'feeling']]
        })
      ]),
    storyDay('noor-2', 'Who could try opening it?',
      'Someone in my class can try the comic on Wednesday if I ask now. I could also catch Ari and pick a time, or spend these few minutes working on the comic.',
      'An unopened accordion-fold comic between two chairs.', [
        decision('ask-classmate', 'Ask someone in class to try opening it on Wednesday', 'A classmate said they could try it on Wednesday. I’ll get to see which edge they pick up first.', {
          when: needs('checked'), changes: { readerBooked: true, checked: 'started' },
          evidence: [['booking', 'people', 'Asking a classmate gave Noor another chance to see how the comic opens.', 'feeling']]
        }),
        decision('get-comment', 'Ask what stuck with the reader from the short comic', 'They asked me about the cat! I liked finding out that was the bit they remembered.', {
          when: has('checked'), evidence: [['confidence', 'feeling', 'The reader noticed a detail Noor was glad she kept.', 'reading']]
        }),
        decision('agree', 'Ask Ari what time he can come on Saturday', 'We picked after lunch at comic club.', {
          changes: { time: true }, evidence: [['time', 'people', 'Noor and Ari found a time that worked for both.', 'feeling']]
        }),
        decision('revise-fold', 'See if an extra fold can hide the last page', f => f.checked === true
          ? 'I like the new fold. My cousin tried the short copy, so I still need someone to open this one.'
          : 'The extra fold hides the last page just right. I still need to see how someone else opens it.', {
          when: f => f.copy !== 'fold',
          changes: { copy: 'fold', version: 'started', checked: false, changedFold: true },
          evidence: [['fold', 'thinking', 'Changing the fold made a new opening order for the reader.', 'reading']]
        }),
        decision('choose-short', 'Go with the shorter comic this Saturday', 'I’m keeping the one that’s simpler to open. It’s the one I feel ready to share.', {
          when: needs('version'),
          changes: f => ({ copy: 'short', version: true, checked: f.shortChecked === true }),
          evidence: [['copy', 'thinking', 'Choosing one copy gave Noor a clear next step.', 'reading']]
        })
      ], { routes: [
        route('fold', f => f.copy === 'fold', 'Will they know where to start?',
          'A classmate could give my new fold a try on Wednesday. I can ask now, go back to the short copy, or catch Ari before he goes.'),
        route('invite', f => f.invited, 'Ari knows when he’s free',
          'Ari can tell me when he’s free on Saturday. I can find him now, ask someone to try opening the comic, or decide which copy I’m bringing.')
      ] }),
    storyDay('noor-3', 'Barely enough room to unfold it',
      'An outdoor club got moved into the art room. There’s hardly room to open my comic all the way. I could catch Ari by the door or use the break to choose a copy.',
      'A closed foldout comic on a busy art room table.', [
        decision('read-alone', 'Read it myself and mark the edge I’m worried about', 'I marked the edge I want someone to try. I know where to start because I drew it. I still need to see what somebody else does.', {
          evidence: [['question', 'thinking', 'Noor picked one thing to check in a noisy room.', 'reading']]
        }),
        decision('new-reader', 'Meet my reader at the quiet end of the table', f => f.copy === 'fold'
          ? 'They tried to open the wrong fold. I added a little tab and had them try again. This time they found the start, so I’m taking this copy.'
          : 'They found the start of the short one on their own. That’s the one I’m bringing Saturday.', {
          when: f => f.readerBooked && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: [['tested', 'thinking', 'Watching another person let Noor see how to make the opening clear.', 'booking']]
        }),
        decision('make-time', 'Catch Ari by the door and settle on a time', 'Ari and I picked a time at comic club after lunch.', {
          when: needs('time'), changes: { time: true }, evidence: [['time', 'people', 'Finding a place to talk helped them make a plan in the busy room.', 'feeling']]
        }),
        decision('keep-short', 'Bring the short one and save the extra fold for later', 'I picked the short comic. I can use the extra fold in another story.', {
          when: f => f.version !== true,
          changes: f => ({ copy: 'short', version: true, checked: f.shortChecked === true }),
          evidence: [['copy', 'thinking', 'Keeping the short comic left the extra fold for another day.', 'reading']]
        }),
        decision('make-tab', 'Add a tab to show where the comic starts', 'I gave the first edge a little tab. I’ll need someone to try opening it now that I’ve changed it.', {
          when: f => f.version === true && f.checked === true,
          changes: { checked: 'started', changedFold: true },
          evidence: [['change', 'thinking', 'Adding the tab changed how a new reader would find the start.', 'reading']]
        })
      ], { outside: 'Wind moved an outdoor club into the art room.', routes: [
        route('reader', f => f.readerBooked, 'A corner of the table to ourselves',
          'The art room’s packed, but my reader can meet me at the quiet end of the table. Ari’s right by the door. I’ve got time to go to one of them.'),
        route('checked', has('checked'), 'Someone’s already opened this one',
          'The art room’s packed, but my comic’s already been checked. I could go talk to Ari. I could also add that tab I’ve been thinking about, though I’d need someone to try it again.')
      ] }),
    storyDay('noor-4', 'Does it need to be a photo?',
      'Ari asked if he could take a photo of my comic. I could ask who’d see it, suggest we read the paper copy together, or use the time to get a copy ready.',
      'A closed comic and a sheet of heavier paper.', [
        decision('paper-only', 'Ask Ari to read it with me on paper', f => f.invited && !has('time')(f)
          ? 'Ari said paper was fine. He also told me when he could come, just like he’d said he’d check.'
          : 'I asked if we could read it together without a photo. Ari said yes and put his phone away.', {
          changes: f => ({ permission: true, paper: true, ...(f.invited ? { time: true } : {}) }),
          evidence: [['permission', 'people', 'Noor said how she wanted to share, and Ari respected it.', 'feeling']]
        }),
        decision('ask-first', 'Ask who’d see the photo and what they might do with it', 'Ari said he’d show his cousin. We agreed to talk it over before he takes or sends a photo.', {
          changes: { knowsAudience: true, permission: 'started' },
          evidence: [['audience', 'thinking', 'Asking about the photo helped Noor think about where it could go.', 'feeling']],
          tomorrow: [['boundary', 'people', 'Ari waited for Noor to decide how the comic could be shared.', 'audience']]
        }),
        decision('check-copy', 'See how somebody else opens my comic', 'They found the first page. I packed the copy they’d just tried so I can bring it Saturday.', {
          when: f => (f.readerBooked || f.time === true) && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: f => [['tested', 'thinking', 'Another pair of eyes helped Noor check how the copy opens.', f.readerBooked ? 'booking' : 'time']]
        }),
        decision('choose-copy', 'Pick the copy I want to take on Saturday', 'I chose the one I like best and set the other one aside.', {
          when: needs('version'), changes: { version: true },
          evidence: [['copy', 'thinking', 'Choosing one copy gave Noor a clear plan to carry through.', 'reading']]
        }),
        decision('keep-idea', 'Save one drawing idea and put the comic down for a bit', 'I kept a sketch I liked and got away from the desk for a while.', {
          when: has('version'), evidence: [['pause', 'feeling', 'A pause gave Noor space after thinking about sharing.', 'feeling']]
        })
      ], { routes: [
        route('tested-fold', f => f.copy === 'fold' && f.checked === true, 'The fold works. What about the photo?',
          'Somebody else worked out my new fold. Now Ari wants a photo of it. I could suggest we read on paper or find out where the photo would go before I decide.'),
        route('another-reader', f => f.time === true && f.checked !== true, 'Ari can find someone to try it',
          'Ari offered to find someone who can try opening my comic before club. He asked about a photo, too. I’ve got time for a reader or a talk with him today.')
      ] }),
    storyDay('noor-5', 'What still has to happen?',
      'I’ve got time for one more thing before the club closes. I could pack my comic, catch the reader I lined up, or finish talking with Ari.',
      'A closed foldout comic, spare paper, and a pencil.', [
        decision('last-reader', 'Catch my reader, then choose the copy they check', 'They opened it in the right order. I’m going with the copy we just tried.', {
          when: f => f.readerBooked && f.checked !== true,
          changes: f => ({ checked: true, version: true, ...(f.copy === 'short' ? { shortChecked: true } : {}) }),
          evidence: [['tested', 'thinking', 'Lining up a reader earlier gave Noor a last chance to check.', 'booking']]
        }),
        decision('last-copy', 'Settle on one comic and pack it for Ari', 'I packed the one I want Ari to read. The other one can stay at home.', {
          when: f => (f.version !== true && (!f.readerBooked || f.checked === true)) ||
            (f.knowsAudience && f.permission !== true && f.time === true && f.checked === true),
          changes: { version: true, packed: true },
          evidence: [['packed', 'thinking', 'Noor got one copy ready to discuss with Ari.', 'reading']]
        }),
        decision('last-time', 'Find Ari and settle on a time to meet', 'Ari and I agreed when to meet at the club.', {
          when: f => (f.invited || f.checked === true) && f.time !== true, changes: { time: true },
          evidence: [['time', 'people', 'Knowing what still needed doing gave Noor a chance to find Ari.', 'reading']]
        }),
        decision('clear-limits', 'Tell Ari I want to keep the paper copy with me', 'We’ll read together, and the comic will stay with me afterward. Ari agreed to leave his phone out of it.', {
          when: f => f.knowsAudience && f.permission !== true, changes: { paper: true, permission: true },
          evidence: [['permission', 'people', 'The conversation helped Noor and Ari agree on a clear boundary.', 'audience']]
        }),
        decision('settle-paper', 'Show Ari the copy I checked and ask to read it on paper', 'Ari saw the copy I’m bringing. We agreed to read it together without taking a photo.', {
          when: f => has('time', 'checked')(f) && !f.knowsAudience && f.permission !== true,
          changes: { paper: true, permission: true },
          evidence: [['permission', 'people', 'Having the checked copy ready gave them a chance to agree on paper.', 'reading']]
        }),
        decision('close-book', 'Keep the comic to myself today and take a break', 'I slid the comic into my bag and spent a little time away from the desk.', {
          evidence: [['pause', 'feeling', 'Stepping away gave Noor room to think about what she wanted.', 'feeling']]
        }),
        decision('save-line', 'Pick a line I’d like to read out loud someday', 'I picked the line that still makes me laugh. I’ll save it to read another day.', {
          when: f => has('version', 'checked', 'time', 'permission')(f) ||
            (f.version === true && f.checked !== true && !f.readerBooked && !f.knowsAudience),
          evidence: [['interest', 'feeling', 'Noor held on to a part of the comic that she liked.', 'feeling']]
        })
      ], { routes: [
        route('photo', f => f.knowsAudience && f.permission !== true, 'Ari’s waiting for my answer',
          'Ari said he’ll wait. I could ask to stick with paper today or pack the copy and decide how we’ll share it when we meet.'),
        route('paper', has('paper'), 'We’re reading it on paper',
          'We’ve agreed on paper. If I still need to, I can pick a copy, meet the reader I lined up, or catch Ari about the invitation.')
      ] }),
    storyDay('noor-6', 'Maybe I’ll bring it another day',
      'I’d hoped to share the comic at club today, but the plan hasn’t come together. I can tell Ari what’s still unfinished or keep the comic for another day.',
      'A reader holds out a hand near a closed comic.', [
        decision('paper-together', 'Sit with Ari and read the paper copy together', 'Ari read along next to me. At the last fold, he checked with me before he turned it.', {
          when: has('version', 'checked', 'time', 'permission'), finishes: true,
          evidence: [['share', 'people', 'Agreeing on paper let them share the comic in a way Noor wanted.', 'permission']]
        }),
        decision('read-aloud', 'Read it to Ari and show him when to unfold each page', 'I read the first line, and Ari followed the folds as I went. He laughed when he got to the last page.', {
          when: has('version', 'checked', 'time', 'permission'), finishes: true,
          evidence: [['share', 'people', 'Noor shared the story within the boundary they agreed to.', 'permission']]
        }),
        decision('agree-and-read', 'Ask to keep it on paper, then read it with Ari', 'I told Ari I wanted the paper copy to stay with me. He agreed, and we opened it together.', {
          when: f => has('version', 'checked', 'time', 'packed')(f) && f.knowsAudience && f.permission !== true,
          changes: { permission: true, paper: true }, finishes: true,
          evidence: [['permission', 'people', 'Talking about the photo beforehand helped Noor and Ari agree on paper.', 'audience']]
        }),
        decision('keep-private', 'Keep my comic to myself today', 'I kept the comic with me. I can decide another time if I want to share it.', {
          retry: 'I had a way to share it and I decided to keep it to myself today. If I want to finish my club plan next time, Ari and I can read it the way we agreed.',
          evidence: [['choice', 'feeling', 'Noor kept control of when to share her work.', 'feeling']]
        }),
        decision('make-new-time', 'Tell Ari what’s unfinished and talk about another day', 'We talked about what might work better next time. I’m saving the comic for later.', {
          when: f => !has('version', 'checked', 'time', 'permission')(f),
          evidence: [['repair', 'people', 'Noor and Ari kept another chance open.', 'feeling']]
        })
      ], { routes: [
        route('paper', has('version', 'checked', 'time', 'permission'), 'One comic, two readers',
          'Ari’s here when we said, and we’ve agreed to stick with paper. I can read it to him, open it with him, or keep it for myself today.'),
        route('discuss', f => has('version', 'checked', 'time', 'packed')(f) && f.knowsAudience, 'My comic’s packed. It’s up to me.',
          'Ari’s here and my checked copy’s in my bag. He’s waiting to hear what I want. We can agree to read the paper copy together or leave it for another day.')
      ] })
  ]
};

const WEEK_STORIES = { jay: JAYS_WEEK, ari: ARIS_WEEK, sam: SAMS_WEEK, mika: MIKAS_WEEK, noor: NOORS_WEEK };
