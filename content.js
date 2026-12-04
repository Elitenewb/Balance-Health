/* Each decision names the action and records what changes in this story. */
function decision(id, label, result, { changes = {}, evidence = [], when } = {}) {
  return { id, label, result, changes, evidence, when };
}

function storyDay(title, setup, art, artDescription, choices, outside) {
  return { title, setup, art: 'decisions/' + art, artDescription, choices, outside };
}

const needs = key => facts => !facts[key];
const originalPlanOpen = (_, ready) => ready;
const originalPlanMissed = (_, ready) => !ready;

const ARIS_WEEK = {
  name: 'Ari', interest: 'Making music', artifact: 'track',
  goal: 'Play a song for Sam on Saturday',
  checks: [
    { fact: 'ready', task: 'Practise the song once', done: 'Song practised', missed: 'Ari didn’t get to practise the version he wanted to play.' },
    { fact: 'agreed', task: 'Pick a time with Sam', done: 'Time agreed with Sam', missed: 'Ari and Sam never picked a time to meet.' }
  ],
  morning: {
    fact: 'late',
    changed: [
      ['focus', 'thinking', 'After less sleep, Ari lost track of time and missed practice.', 'sleep'],
      ['feeling', 'feeling', 'Missing practice left Ari worried about Saturday.', 'focus']
    ],
    ordinary: [
      ['focus', 'thinking', 'Being rested helped Ari remember when the music room was free.', 'sleep'],
      ['feeling', 'feeling', 'Having time to practise helped Ari feel less rushed.', 'focus']
    ]
  },
  ending: { won: 'Sam wanted to hear it again.', missed: 'The song will have to wait.' },
  scenes: [
    storyDay('One more sound?',
      'Ari wants to play his song for Sam on Saturday. It’s nearly bedtime. Ari can stop with the short song he has or stay up to add a new part.',
      'ari-1', 'A small recorder and headphones beside the song on Ari’s laptop.', [
        decision('stay-up', 'Stay up and add the new part', 'Ari adds a sound he likes. He goes to bed late.', {
          changes: { late: true, longSong: true },
          evidence: [['sleep', 'body', 'Ari got less sleep after working on the song.']]
        }),
        decision('sleep', 'Save the short song and go to bed', 'Ari saves the song. He can get to the music room before school.', {
          evidence: [['sleep', 'body', 'Ari got more sleep after putting the song away.']]
        })
      ]),
    storyDay('A turn to practise',
      f => f.late
        ? 'Ari went to bed late and lost track of time this morning. He missed his turn to practise in the music room. At lunch he can pick a Saturday time with Sam or ask his teacher where else to practise.'
        : 'Ari gets to school before the bell. He can try the song in the music room now. At lunch Sam can pick a time to listen on Saturday.',
      'ari-2', 'Headphones in the music room and a clock above the door.', [
        decision('enjoy-a-sound', 'Play your favourite part for fun after school', 'Ari enjoys playing for himself. The time to talk to Sam or the teacher has passed.', {
          when: f => f.late,
          evidence: [['interest', 'feeling', 'Doing something familiar helped Ari enjoy making music again.', 'feeling']]
        }),
        decision('practise', 'Practise before the bell', 'Ari plays the song once. He knows which part to start with.', {
          when: f => !f.late, changes: { ready: true },
          evidence: [['practice', 'thinking', 'Practising helped Ari work out where to start.', 'focus']]
        }),
        decision('ask-place', 'Ask the teacher for another place to practise', 'The teacher offers a small room and a speaker for Thursday.', {
          when: f => f.late, changes: { backup: true },
          evidence: [['support', 'people', 'Ari asked for help and found another place to practise.', 'feeling']]
        }),
        decision('agree', 'Pick a Saturday time with Sam', 'Sam agrees to listen on Saturday morning.', {
          changes: { agreed: true },
          evidence: [['agreement', 'people', 'Picking a time together helped Ari know what to plan for.', 'feeling']]
        })
      ]),
    storyDay('The room is closed',
      f => f.backup
        ? 'Another class is using the music room today. Ari’s teacher offered him another room for Thursday. He can get ready for it or try more sounds at home.'
        : 'Another class is using the music room today. Ari can try more sounds at home or use the time to ask his teacher about borrowing a speaker.',
      'ari-3', 'Headphones and a large speaker on the school stage.', [
        decision('extra-sounds', 'Try a new sound at home', f => f.ready
          ? 'Ari adds a sound he likes. He changes the song, so he’ll need to try it again.'
          : 'Ari enjoys trying a new sound. The time he could use to arrange practice has passed.', {
          changes: { longSong: true, ready: false },
          evidence: [['interest', 'feeling', 'Trying a sound Ari liked made working on his song fun.']]
        }),
        decision('ask-speaker', 'Ask where you can practise the song', 'The teacher offers a small room and a speaker for Thursday.', {
          when: needs('backup'), changes: { backup: true },
          evidence: [['support', 'people', 'The teacher helped Ari find a way to practise after the room closed.']]
        }),
        decision('pack-player', 'Get the song ready for the small speaker', 'Ari saves a copy he can bring to the practice room.', {
          when: f => f.backup,
          evidence: [['plan', 'thinking', 'Having a room booked helped Ari plan what to bring.', 'support']]
        })
      ], { text: 'Another class booked the music room for Wednesday.' }),
    storyDay('One free turn',
      f => f.backup
        ? 'The teacher’s room is open. Ari can use his free time to practise there, or find Sam before Sam leaves.'
        : 'The music room is still busy. Ari could take a short break to think or talk to Sam before he leaves.',
      'ari-4', 'A speaker and its case near the school hall.', [
        decision('pause', 'Take a short break before working on the song', 'Ari has been feeling rushed. After a break he picks one part to work on next.', {
          evidence: [['pause', 'feeling', 'A short break helped Ari feel less rushed.']]
        }),
        decision('small-room', 'Play the song through the small speaker', 'Ari notices that the first sound is hard to hear. He raises it and tries the start again.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['practice', 'thinking', 'The borrowed speaker helped Ari notice which sound was too quiet.', 'support']]
        }),
        decision('agree-late', 'Ask Sam to choose a Saturday time', 'Sam can listen on Saturday morning. They agree on a time.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Talking to Sam gave Ari a clear time to aim for.']]
        }),
        decision('check-in', 'Have a chat with Sam about the song', 'Sam asks where the first sound came from. Ari enjoys telling the story.', {
          when: f => f.agreed,
          evidence: [['company', 'feeling', 'Talking with Sam helped Ari enjoy what he had made.', 'agreement']]
        })
      ]),
    storyDay('One last thing before Saturday',
      f => !f.ready && !f.agreed
        ? 'Ari still needs to practise and pick a time with Sam. The music room closes when Sam leaves. Ari has time for one thing.'
        : !f.ready ? 'Sam will come tomorrow. The music room is free again. Ari has time to try the song once before it closes.'
        : !f.agreed ? 'Ari has practised. He can catch Sam before he leaves to pick a time for tomorrow.'
        : 'Ari has practised and Sam knows when to come. Ari can choose how to start their time together.',
      'ari-5', 'Headphones and the song on a screen at home.', [
        decision('last-practice', 'Practise the short song in the music room', 'Ari plays the short song all the way through. He knows he can share it tomorrow.', {
          when: needs('ready'), changes: { ready: true, longSong: false },
          evidence: [['practice', 'thinking', 'Choosing the shorter song gave Ari time to try it all.']]
        }),
        decision('last-agreement', 'Find Sam and agree when to meet', 'They pick a time. Sam puts the meeting in his calendar.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'They both know when to meet.']]
        }),
        decision('make-space', 'Set a time to stop and leave the rest for later', 'Ari leaves himself a note about where to start next time.',
          { evidence: [['pause', 'thinking', 'Ari made a next step instead of trying to do everything at once.']] }),
        decision('welcome', 'Choose one sound to tell Sam about', 'Ari decides to tell Sam where the first beat came from.',
          { when: f => f.ready && f.agreed, evidence: [['company', 'people', 'Ari planned a way to bring Sam into the music.']] })
      ]),
    storyDay('Time to listen',
      (_, ready) => ready
        ? 'Sam comes at the time they picked. Ari has his song ready. Sam pulls up a chair.'
        : 'It’s Saturday. Ari won’t be able to play the song for Sam today. He can still choose what to do next.',
      'ari-6', 'Two chairs face the speaker before the song starts.', [
        decision('share', 'Play the song for Sam', f => f.longSong
          ? 'Sam taps the beat. He asks to hear the new sound again.' : 'Sam taps the beat and asks to hear the short song again.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Ari and Sam enjoyed listening together.', 'agreement']] }),
        decision('talk-first', 'Tell Sam where the first sound came from', 'Sam listens for that sound when Ari plays the song. Then they try making the beat with their hands.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Ari shared the story behind the sound with Sam.', 'agreement']] }),
        decision('try-again', 'Tell Sam and ask about another day', 'Ari says what happened. They can talk about another day, but the Saturday plan is over.',
          { when: originalPlanMissed, evidence: [['repair', 'people', 'Ari opened a conversation about trying again.']] }),
        decision('listen-alone', 'Keep one sound to work on later', 'Ari listens to the sound he likes and puts it aside for next time.',
          { when: originalPlanMissed, evidence: [['adapt', 'feeling', 'Ari found a small part he still wanted to come back to.']] })
      ])
  ]
};

const JAYS_WEEK = {
  name: 'Jay', interest: 'Playing games with friends', artifact: 'level',
  goal: 'Play a game with Mika on Saturday',
  checks: [
    { fact: 'ready', task: 'Get two controllers', done: 'Two controllers ready', missed: 'Jay didn’t have two controllers for the game.' },
    { fact: 'agreed', task: 'Pick a time with Mika', done: 'Time agreed with Mika', missed: 'Jay and Mika never picked a time to play.' }
  ],
  morning: {
    fact: 'late',
    changed: [
      ['focus', 'thinking', 'Waking late meant Jay had to rethink where to get a controller.', 'sleep'],
      ['feeling', 'feeling', 'Jay felt disappointed about missing the chance to borrow a controller.', 'focus']
    ],
    ordinary: [
      ['focus', 'thinking', 'Jay woke in time and remembered where to borrow a controller.', 'sleep'],
      ['feeling', 'feeling', 'Knowing where to start made Jay feel less rushed.', 'focus']
    ]
  },
  ending: { won: 'They played together.', missed: 'Jay and Mika missed their game.' },
  scenes: [
    storyDay('One more round?',
      'Jay wants to play a game with Mika on Saturday. They need two controllers. Jay can borrow one before school tomorrow. It’s almost bedtime, but her friends online want to play one more round.',
      'jay-1', 'Jay’s game on a laptop beside a clock.', [
        decision('one-more', 'Stay for one more round', 'Jay enjoys playing with her friends. She goes to bed late.', {
          changes: { late: true },
          evidence: [['sleep', 'body', 'Another round with friends meant less sleep for Jay.']]
        }),
        decision('sign-off', 'Say goodnight after this round', 'Jay says goodnight and puts the game away. She sets her alarm for the club.', {
          evidence: [['sleep', 'body', 'Putting the game away gave Jay more time to sleep.']]
        })
      ]),
    storyDay('The spare controller',
      f => f.late
        ? 'Jay wakes up tired and misses the early club time. At lunch she can ask the club teacher about a spare controller or pick a time to play with Mika.'
        : 'Jay gets to the club before school. There’s a spare controller she can borrow. At lunch she could pick a Saturday time with Mika instead.',
      'jay-2', 'Two controllers inside the club room and a clock above the door.', [
        decision('borrow', 'Borrow the spare controller', 'Jay borrows the school controller for Saturday. She has another one at home.', {
          when: f => !f.late, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Getting to the club early let Jay borrow what she needed.', 'focus']]
        }),
        decision('ask-loan', 'Ask the club teacher about a spare', 'The teacher can save a controller for Jay at the school office.', {
          when: f => f.late, changes: { backup: true },
          evidence: [['support', 'people', 'Jay asked for help after missing the club and found another way to borrow a controller.', 'feeling']]
        }),
        decision('agree', 'Pick a Saturday time with Mika', 'Mika is free after lunch on Saturday. They agree when to play.', {
          changes: { agreed: true },
          evidence: [['agreement', 'people', 'Jay and Mika agreed on a time instead of each guessing what the other wanted.', 'feeling']]
        }),
        decision('play-alone', 'Use the time to try a jump on your own', 'Jay enjoys trying the jump. The time to borrow a controller or find Mika has passed.',
          { evidence: [['interest', 'feeling', 'Playing the jump was fun for Jay.']] })
      ]),
    storyDay('Rain changes the plan',
      f => f.ready
        ? f.agreed ? 'Rain sends more people into the club room. Jay already has what she needs. She can ask what Mika wants to play or help tidy the room.'
          : 'Rain sends more people into the club room. Jay already has two controllers. She could make a plan for Saturday or help tidy the space.'
        : 'Rain sends more people into the club room. Jay can’t borrow a controller there today. The school office may be able to help.',
      'jay-3', 'Rain at the windows and one spare computer station.', [
        decision('collect', 'Collect the controller from the school office', 'The office hands Jay the controller the teacher saved.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Having a spare set aside gave Jay another way to get the controller.', 'support']]
        }),
        decision('office', 'Ask the school office to save a controller', 'The office has a controller Jay can pick up on Thursday.', {
          when: f => !f.backup && !f.ready, changes: { backup: true },
          evidence: [['support', 'people', 'Someone at school found a way to help after the club filled up.']]
        }),
        decision('plan-together', 'Use the time to pick a Saturday time with Mika', 'Jay and Mika agree to play after lunch.', {
          when: f => f.ready && !f.agreed, changes: { agreed: true },
          evidence: [['agreement', 'people', 'Having the controllers sorted gave Jay time to make the plan.','gear']]
        }),
        decision('check-in', 'Ask Mika what game she’d like to play', 'Mika says she likes games where both players get a turn.', {
          when: f => f.ready && f.agreed, evidence: [['company', 'people', 'Jay learned what Mika enjoys playing.','agreement']]
        }),
        decision('help-room', 'Help make room for the other club', 'Jay helps move a chair. Someone new thanks her for making space.',
          { evidence: [['kindness', 'people', 'Making space helped another student feel welcome.']] })
      ], { text: 'Rain closed the outdoor club. More students had to use the same school room.' }),
    storyDay('One free break',
      f => f.backup && !f.ready
        ? 'Jay can collect the controller at break. Mika is also free to talk about Saturday then. Jay can do one thing during the break.'
        : 'Jay has one free break. Mika is nearby. Jay can use the time to talk or take a break from thinking about the game.',
      'jay-4', 'A workbench and two club seats below the same clock.', [
        decision('pick-up', 'Collect the controller at break', 'Jay picks up the spare controller before the office closes.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Jay followed the plan to borrow a spare.', 'support']]
        }),
        decision('confirm', 'Find Mika and choose a Saturday time', 'They agree when to play.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Checking in helped Jay and Mika make a plan together.']]
        }),
        decision('talk', 'Talk with Mika about taking turns', 'Mika wants a chance to try the tricky jump. Jay agrees to take turns.', {
          when: f => f.agreed, evidence: [['company', 'people', 'Jay made room for what Mika wanted from the game.', 'agreement']]
        }),
        decision('take-break', 'Spend the break away from the game', 'Jay takes a walk. She comes back with a clearer idea of what she needs to do.',
          { evidence: [['pause', 'feeling', 'A walk gave Jay space when she felt rushed.']] })
      ]),
    storyDay('The last free afternoon',
      f => !f.ready && !f.agreed
        ? 'Jay still needs a controller and a time with Mika. The office closes when Mika leaves. Jay has time for one.'
        : !f.ready ? 'Mika knows when to come. Jay has time to see if the office has a spare controller before it closes.'
        : !f.agreed ? 'The controllers are ready. Jay can find Mika before she leaves to pick a time for tomorrow.'
        : 'Jay has two controllers and a time with Mika. She can get the game ready or leave it until tomorrow.',
      'jay-5', 'A game, a notebook, and a phone on the desk in the evening.', [
        decision('last-loan', 'Get the last controller from the office', 'The school office lends Jay the last spare.', {
          when: needs('ready'), changes: { ready: true },
          evidence: [['gear', 'thinking', 'Jay found a different way to get the controller she needed.']]
        }),
        decision('last-time', 'Find Mika before she leaves', 'Jay and Mika agree to play after lunch.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Talking before Mika left gave them a shared plan.']]
        }),
        decision('leave-open', 'Make a note and leave the rest of the day open', 'Jay writes down what she wants to do next. The free afternoon is over.',
          { evidence: [['pause', 'thinking', 'Writing a note helped Jay remember the next step.']] }),
        decision('set-up', 'Put both controllers beside the game', 'Jay gets both controllers ready so they can start together tomorrow.', {
          when: f => f.ready && f.agreed, evidence: [['plan', 'thinking', 'Getting things ready helped Jay think ahead.', 'gear']]
        })
      ]),
    storyDay('Saturday game time',
      (_, ready) => ready
        ? 'Mika arrives when she and Jay agreed. Jay has two controllers. They can start their game.'
        : 'It’s Saturday. Jay won’t be able to play with Mika today. She can decide what to do next.',
      'jay-6', 'Two visitors wait beside game controllers before the game starts.', [
        decision('play', 'Pick up the controllers and play', 'Jay and Mika go across the first island as a team.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Jay and Mika got to play together.', 'agreement']] }),
        decision('mika-first', 'Let Mika choose how to start', 'Mika picks the first route. They take turns leading the way.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Giving Mika a choice helped them share the game.', 'agreement']] }),
        decision('new-game-day', 'Tell Mika and ask about another day', 'Jay explains why they can’t play today. They can plan another day.',
          { when: originalPlanMissed, evidence: [['repair', 'people', 'Jay opened a conversation about another chance to play.']] }),
        decision('own-game', 'Try one part of the game on your own', 'Jay practises a jump she likes. The round with Mika will have to wait.',
          { when: originalPlanMissed, evidence: [['adapt', 'feeling', 'Jay found something she could still enjoy after the plan changed.']] })
      ])
  ]
};

const SAMS_WEEK = {
  name: 'Sam', interest: 'Making things with friends', artifact: 'exhibit',
  goal: 'Build something with Noor at Saturday maker club',
  checks: [
    { fact: 'ready', task: 'Bring safe materials to build with', done: 'Materials ready', missed: 'Sam didn’t have materials to bring to the club.' },
    { fact: 'agreed', task: 'Pick a time with Noor', done: 'Time agreed with Noor', missed: 'Sam and Noor never picked a time to meet.' }
  ],
  morning: {
    fact: 'knowsTools',
    changed: [
      ['focus', 'thinking', 'With an apron that fit and the tools pointed out, Sam could think about what to bring.', 'support'],
      ['feeling', 'feeling', 'Knowing what to do first helped Sam feel more sure.', 'focus']
    ],
    ordinary: [
      ['focus', 'thinking', 'Drawing on paper gave Sam an idea for building without reaching for tools.', 'comfort'],
      ['feeling', 'feeling', 'Having an idea helped Sam feel curious about what he could make.', 'focus']
    ]
  },
  ending: { won: 'They built something together.', missed: 'They missed their afternoon together.' },
  scenes: [
    storyDay('An apron that fits',
      'Sam wants to build with Noor at Saturday maker club. He’s grown since last term, and his apron pulls when he reaches. Before the room closes, he can ask for an apron that fits or draw his idea.',
      'sam-1', 'Sam’s hand-turned model wheel and a separate water chute.', [
        decision('ask-apron', 'Tell the teacher your apron feels tight', 'The teacher helps Sam find a spare apron and shows him which tools will be free tomorrow.', {
          changes: { knowsTools: true },
          evidence: [['comfort', 'body', 'Sam noticed his apron felt tight after he had grown.'],
            ['support', 'people', 'Telling the teacher about the apron got Sam the help he needed.', 'comfort']]
        }),
        decision('draw-idea', 'Draw your wheel idea on paper', 'Sam sketches a wheel he can build without using the tools today. The teacher leaves the spare apron by the door.',
          { evidence: [['comfort', 'body', 'Sam noticed the tight apron made it uncomfortable to reach.']] })
      ]),
    storyDay('Before the tools go away',
      f => f.knowsTools
        ? 'Sam has an apron that fits and knows which tools are free. He can collect materials now or find Noor at lunch to pick a Saturday time.'
        : 'Sam can use a spare apron any time. He still needs to find materials for his idea. At lunch he can ask the teacher where to look or pick a time with Noor.',
      'sam-2', 'Safe hand tools and a tray for the model on the bench.', [
        decision('collect-tools', 'Collect cardboard and clips for the club', 'Sam picks up materials he can use without the workshop tools.', {
          when: f => f.knowsTools, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Knowing where to look helped Sam choose materials.', 'focus']]
        }),
        decision('ask-materials', 'Ask the teacher about other materials', 'The teacher tells Sam where to get a box of cardboard and clips.', {
          when: needs('knowsTools'), changes: { backup: true },
          evidence: [['support', 'people', 'The teacher helped Sam find materials for his idea.', 'feeling']]
        }),
        decision('agree', 'Pick a time to meet Noor', 'They agree to meet at maker club after lunch on Saturday.', {
          changes: { agreed: true }, evidence: [['agreement', 'people', 'Agreeing on a time made the weekend easier to plan.','feeling']]
        })
      ]),
    storyDay('The broken tap',
      f => f.ready
        ? 'The workshop tap is broken. Sam has dry materials he can use. He can tell Noor about the change or draw a new idea to build.'
        : f.backup ? 'The workshop tap is broken. The teacher has dry materials ready. Sam can pick them up or talk with Noor about Saturday.'
        : 'The workshop tap is broken. Sam can ask about cardboard instead, or look for Noor to talk about Saturday.',
      'sam-3', 'A capped tap and a model by the other bench.', [
        decision('pick-box', 'Collect the dry materials the teacher saved', 'Sam finds a box of cardboard and clips. They can build without water.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Knowing about the box gave Sam a way to adapt after the tap broke.', 'support']]
        }),
        decision('ask-box', 'Ask about a box of dry materials', 'A teacher says they can put a box aside for Thursday.', {
          when: f => !f.backup && !f.ready, changes: { backup: true },
          evidence: [['support', 'people', 'Asking a teacher helped Sam find another way to build.']]
        }),
        decision('agree-wednesday', 'Talk with Noor and choose a Saturday time', 'Noor likes the idea of building without water. They agree when to meet.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Talking through a new idea helped Sam and Noor make a plan together.']]
        }),
        decision('suggest-idea', 'Tell Noor what you could build without water', 'Noor says a hand-turned wheel could be fun. They share ideas.',
          { when: f => f.ready && f.agreed, evidence: [['company', 'people', 'Sharing the new idea gave Noor a say in the plan.', 'gear']] }),
        decision('draw-wheel', 'Sketch something you can build without water', 'Sam draws a quick idea. It’s simpler than the first plan.',
          { evidence: [['adapt', 'thinking', 'A sketch helped Sam see what was possible without water.']] })
      ], { text: 'The school tap broke. Sam couldn’t make it work again by trying harder.' }),
    storyDay('Noor’s display boards',
      f => f.backup && !f.ready
        ? 'Noor needs help carrying boards. At the same time the teacher is handing out the box Sam asked for. Sam can do one thing during this break.'
        : 'Noor needs help carrying some boards. Sam can go with her and talk about Saturday, or use the break to think about the build.',
      'sam-4', 'A model on a workbench with display boards in the doorway.', [
        decision('collect-box', 'Pick up the box of dry materials', 'Sam collects the box from the teacher. He can bring it on Saturday.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['gear', 'thinking', 'Sam followed the new plan to use dry materials.', 'support']]
        }),
        decision('help-and-agree', 'Help Noor and choose a time to meet', 'While they carry the boards, they agree to meet at the club.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Helping with the boards gave Sam and Noor time to talk.']]
        }),
        decision('talk-roles', 'Ask Noor what she wants to build', 'They each say which part they want to work on.', {
          when: f => f.agreed, evidence: [['company', 'people', 'Asking Noor what she wanted made the plan more shared.', 'agreement']]
        }),
        decision('pause', 'Take a break and pick one small step', 'Sam sits down for a few minutes. He decides what he wants to do first next time.',
          { evidence: [['pause', 'feeling', 'The break helped the plan feel smaller.']] })
      ]),
    storyDay('One more trip',
      f => !f.ready && !f.agreed
        ? 'Sam still needs materials and a time with Noor. The school office and the art room are closing. Sam can get to one before the doors shut.'
        : !f.ready ? 'Noor knows when to come. The office has cardboard and clips if Sam gets there before it closes.'
        : !f.agreed ? 'Sam has materials. He can find Noor in the art room before she leaves.'
        : 'Sam and Noor know when to meet. The materials are ready. Sam can think of a first step or leave it for tomorrow.',
      'sam-5', 'A wheel, a dry chute and workshop materials on the table.', [
        decision('last-kit', 'Get cardboard and clips from the office', 'Sam collects enough for a simple model.', {
          when: needs('ready'), changes: { ready: true },
          evidence: [['gear', 'thinking', 'Choosing simple materials gave Sam a plan he could carry out.']]
        }),
        decision('last-agreement', 'Find Noor and choose a time', 'They agree when to meet at the club.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Sam checked the time with Noor before she left.']]
        }),
        decision('keep-sketch', 'Put the sketch away for another day', 'Sam saves the idea. The office and the art room close.',
          { evidence: [['pause', 'thinking', 'Sam kept one idea to return to instead of starting over.']] }),
        decision('first-step', 'Choose a first step you can do together', 'Sam puts the two biggest pieces on top so they can start together.', {
          when: f => f.ready && f.agreed, evidence: [['plan', 'thinking', 'Sam worked out a first step for them to share.', 'gear']]
        })
      ]),
    storyDay('Maker club',
      (_, ready) => ready
        ? 'Noor arrives when they agreed. Sam puts their materials on the table. They can decide how to start.'
        : 'It’s Saturday. Sam and Noor won’t be able to build together today. Sam can decide what to do next.',
      'sam-6', 'A visitor reaches toward the water-wheel model before anything starts.', [
        decision('build', 'Start putting the pieces together', 'Sam and Noor build a wheel they can turn by hand.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Sam and Noor made the model together.', 'agreement']] }),
        decision('choose-together', 'Ask Noor which part to try first', 'Noor starts with the base. Sam holds the pieces while she clips them together.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Taking turns gave them each a part in the build.', 'agreement']] }),
        decision('try-next-week', 'Let Noor know and suggest another day', 'Sam explains what happened. The plan for today has passed.',
          { when: originalPlanMissed, evidence: [['repair', 'people', 'Sam let Noor know what happened and suggested trying again.']] }),
        decision('idea-alone', 'Save one idea for the next club', 'Sam keeps his favourite sketch for another time.',
          { when: originalPlanMissed, evidence: [['adapt', 'thinking', 'Sam kept a small next step after the plan changed.']] })
      ])
  ]
};

const MIKAS_WEEK = {
  name: 'Mika', interest: 'Making puzzles', artifact: 'puzzle',
  goal: 'Swap puzzles with Jay on Saturday',
  checks: [
    { fact: 'ready', task: 'Have someone try the first clue', done: 'Clue checked by a reader', missed: 'Mika never got the first clue checked by someone who didn’t know the answer.' },
    { fact: 'agreed', task: 'Pick a time with Jay', done: 'Time agreed with Jay', missed: 'Mika and Jay never picked a time for the puzzle swap.' }
  ],
  morning: {
    fact: 'readerBooked',
    changed: [
      ['focus', 'thinking', 'Hearing where the reader got stuck gave Mika one word to check.', 'feedback'],
      ['feeling', 'feeling', 'Knowing what to check helped Mika feel less worried.', 'focus']
    ],
    ordinary: [
      ['focus', 'thinking', 'With no reader there, Mika tried to work out on her own what was unclear.', 'feedback'],
      ['feeling', 'feeling', 'Still having a question made Mika wonder if she’d be ready for Saturday.', 'focus']
    ]
  },
  ending: { won: 'They swapped puzzles.', missed: 'They didn’t swap puzzles.' },
  scenes: [
    storyDay('Where did the reader get stuck?',
      'Mika wants to swap puzzles with Jay on Saturday. A classmate tries Mika’s first clue and gets stuck. Mika can read the clue again on her own or ask what confused her classmate.',
      'mika-1', 'A plain clue card and closed envelopes beside a backpack.', [
        decision('quiet-clue', 'Take the clue somewhere quiet', 'Mika reads the clue on her own. The library group finishes before she can ask for another turn.',
          { evidence: [['feedback', 'people', 'Mika and the reader left without talking about the clue.']] }),
        decision('ask-where', 'Ask where the reader got stuck', 'The reader points to one word. The librarian offers Mika another turn with a new reader tomorrow.', {
          changes: { readerBooked: true },
          evidence: [['feedback', 'people', 'The reader told Mika which word was confusing.']]
        })
      ]),
    storyDay('Who can try the clue?',
      f => f.readerBooked
        ? 'A new reader can try the clue before class. Mika can use that chance or find Jay later to talk about the clue or Saturday.'
        : 'Yesterday’s reader got stuck. Mika can ask the librarian to find a new reader, or talk to Jay about the clue or Saturday.',
      'mika-2', 'A closed clue envelope and a blank card on a library table.', [
        decision('give-answer', 'Tell Jay the answer and ask for ideas', 'Jay enjoys hearing the idea. She can help with the words, but she knows the answer now.', {
          changes: { knows: true },
          evidence: [['answer', 'thinking', 'Once Jay knew the answer, her guess couldn’t show if a new player would understand the clue.']]
        }),
        decision('library-test', 'Let a library reader try the clue', 'The reader tries the wrong drawer. Mika changes one word and a new reader finds the right one.', {
          when: f => f.readerBooked, changes: { ready: true },
          evidence: [['clue', 'thinking', 'Watching a reader helped Mika see which word was confusing.', 'focus']]
        }),
        decision('ask-reader', 'Ask the librarian about another reader', 'The librarian says a student can help during Thursday’s break.', {
          when: needs('readerBooked'), changes: { backup: true },
          evidence: [['support', 'people', 'Mika shared her worry and found another chance to check the clue.', 'feeling']]
        }),
        decision('agree', 'Pick a time to swap puzzles with Jay', 'They agree to swap puzzles at lunch on Saturday.', {
          changes: { agreed: true }, evidence: [['agreement', 'people', 'Talking gave Mika and Jay a plan they could both count on.', 'feeling']]
        })
      ]),
    storyDay('Lunch is shorter',
      f => f.ready
        ? 'An assembly cuts lunch short. Mika has checked her clue. She can talk with Jay or look over the puzzle.'
        : f.knows
        ? 'An assembly cuts lunch short. Jay knows the answer. Mika can ask for a different reader, pick a Saturday time, or look over the clue.'
        : 'An assembly cuts lunch short. Mika can let Jay try the first clue, talk about Saturday, or work on the clue herself.',
      'mika-3', 'A lunch tray and a clue envelope beside an assembly room.', [
        decision('read-again', 'Read the clue quietly on your own', 'Mika thinks of a clearer word. A new reader still needs to try it.',
          { evidence: [['pause', 'thinking', 'Reading slowly helped Mika notice a word she could change.']] }),
        decision('jay-reads', 'Let Jay try the clue without a hint', 'Jay tries two drawers. Mika changes the confusing word and checks the new clue with a classmate.', {
          when: f => !f.knows && !f.ready, changes: { ready: true },
          evidence: [['clue', 'thinking', 'Watching Jay guess helped Mika notice what the clue left unclear.']]
        }),
        decision('other-reader', 'Find another reader for the clue', 'The librarian sets up a new reader for Thursday.', {
          when: f => f.knows && !f.ready && !f.backup, changes: { backup: true },
          evidence: [['support', 'people', 'A different reader offered a fresh way to check the clue.', 'answer']]
        }),
        decision('make-time', 'Talk with Jay and pick a Saturday time', 'They agree to swap puzzles at lunch on Saturday.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'They used the shorter lunch to make one shared plan.']]
        }),
        decision('ask-preference', 'Ask Jay what puzzles she likes', 'Jay tells Mika about a puzzle she enjoyed.',
          { when: f => f.ready && f.agreed, evidence: [['company', 'people', 'Mika made room for what Jay liked.', 'agreement']] }),
        decision('save-question', 'Write a question for Thursday’s reader', 'Mika writes down the part she wants the reader to try.',
          { when: f => f.knows && !f.ready && f.backup, evidence: [['plan', 'thinking', 'Mika chose what to ask the new reader.', 'support']] })
      ], { text: 'The school assembly made lunch shorter.' }),
    storyDay('A reader at break',
      f => f.backup && !f.ready
        ? 'The reader is free at break. Mika can ask the reader to try the clue, or talk with Jay about Saturday.'
        : 'Jay is free at break. Mika can talk about Saturday or take a moment to work out what help she wants.',
      'mika-4', 'A spare table with a closed puzzle box and two chairs.', [
        decision('pause', 'Take a minute and think of one question', 'Mika decides which word she wants a reader to check. Break is over.',
          { evidence: [['pause', 'thinking', 'Choosing one question made the clue easier to work on.']] }),
        decision('fresh-reader', 'Ask the new reader to try the clue', 'The reader hesitates at one word. Mika makes that word clearer and the reader finds the right place.', {
          when: f => f.backup && !f.ready, changes: { ready: true },
          evidence: [['clue', 'thinking', 'A reader who didn’t know the answer helped Mika see what to change.', 'support']]
        }),
        decision('agree-late', 'Check when Jay wants to meet', 'They pick a time on Saturday.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Asking what worked for Jay helped them agree on a time.']]
        }),
        decision('talk-about-hints', 'Ask Jay how they should give hints', 'They agree on how to ask for a hint without giving away the puzzle.',
          { when: f => f.agreed, evidence: [['company', 'people', 'They made room for each other’s ideas about hints.', 'agreement']] })
      ]),
    storyDay('One chance before the bell',
      f => !f.ready && !f.agreed
        ? 'Mika still needs a new reader and a time with Jay. The reader and Jay both leave at the bell. Mika can talk to one of them.'
        : !f.ready ? 'Jay knows when to come. The librarian found a reader who can try the clue before the bell.'
        : !f.agreed ? 'The first clue works. Mika can catch Jay before the bell to pick a time for tomorrow.'
        : 'The clue is ready. Jay knows when to come. Mika can pack the puzzle or plan a way to take turns.',
      'mika-5', 'Two closed clue envelopes and a pencil ready on the desk.', [
        decision('last-check', 'Ask the new reader to try the first clue', 'Mika changes a confusing word and checks that the clue works.', {
          when: needs('ready'), changes: { ready: true },
          evidence: [['clue', 'thinking', 'A fresh reader helped Mika notice an unclear part.']]
        }),
        decision('last-time', 'Catch Jay and pick a time', 'Jay agrees to meet at lunch tomorrow.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Mika and Jay agreed on a time before leaving.']]
        }),
        decision('leave-open', 'Keep the puzzle for later and take a break', 'Mika puts the puzzle away. The bell goes.',
          { evidence: [['adapt', 'feeling', 'Mika gave herself some space after the busy day.']] }),
        decision('take-turns', 'Pack the puzzles so you can each have a turn', 'Mika leaves the clues in order and makes room for Jay’s puzzle.',
          { when: f => f.ready && f.agreed, evidence: [['plan', 'people', 'Mika planned time for both people to play.']] })
      ]),
    storyDay('Puzzle time',
      (_, ready) => ready
        ? 'Jay comes at the time they picked. Mika has her puzzle ready. They can decide who goes first.'
        : 'It’s Saturday. Mika and Jay won’t be able to swap puzzles today. Mika can still choose what to do next.',
      'mika-6', 'A closed puzzle box and a sealed clue envelope.', [
        decision('swap', 'Give Jay the first clue', 'Jay reads the clue and finds the piece. Then she gives Mika a puzzle to try.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Mika and Jay each got to try a puzzle.', 'agreement']] }),
        decision('ask-first', 'Ask Jay which puzzle she wants to try first', 'Jay chooses. They leave time for both puzzles.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Giving Jay a choice helped them share the time.', 'agreement']] }),
        decision('ask-again', 'Tell Jay what happened and ask about next week', 'Mika explains. The swap can happen another time.',
          { when: originalPlanMissed, evidence: [['repair', 'people', 'Mika kept the conversation open after the plan changed.']] }),
        decision('keep-clue', 'Keep the clue and try it another day', 'Mika saves one clue she likes. Today’s swap is over.',
          { when: originalPlanMissed, evidence: [['adapt', 'thinking', 'Mika kept a clear next step after missing the swap.']] })
      ])
  ]
};

const NOORS_WEEK = {
  name: 'Noor', interest: 'Drawing comics', artifact: 'comic',
  goal: 'Share a comic at Saturday comic club',
  checks: [
    { fact: 'ready', task: 'Choose a comic you’re happy to share', done: 'A comic chosen', missed: 'Noor hadn’t picked a comic she felt ready to share.' },
    { fact: 'agreed', task: 'Pick a time to read with Ari', done: 'Reading time agreed with Ari', missed: 'Noor and Ari never picked a time to read together.' }
  ],
  morning: {
    fact: 'extra',
    changed: [
      ['focus', 'thinking', 'Once her cousin had left, Noor couldn’t see how a first-time reader would open the new flap.', 'support'],
      ['feeling', 'feeling', 'Missing that chance left Noor unsure about the new fold.', 'focus']
    ],
    ordinary: [
      ['focus', 'thinking', 'Watching her cousin read showed Noor how a reader found the start.', 'support'],
      ['feeling', 'feeling', 'Knowing the short comic worked helped Noor feel ready to share it.', 'focus']
    ]
  },
  ending: { won: 'Ari read her comic.', missed: 'Noor didn’t get to share her comic.' },
  scenes: [
    storyDay('A surprise on the last page',
      'Noor wants to share a comic at Saturday club. She has a short one ready to read with her cousin tonight. She could use that time to make a new ending instead.',
      'noor-1', 'A short folded comic and a blank flap on the desk.', [
        decision('add-fold', 'Use the time to draw a new ending', 'Noor makes the extra flap. Her cousin has to leave before she can see it.', {
          changes: { extra: true },
          evidence: [['support', 'people', 'Her cousin’s visit ended before Noor could ask her to read.']]
        }),
        decision('read-first', 'Try the short comic with your cousin and stop', 'Her cousin finds the start and reads the short comic. Noor is happy to share this version.', {
          changes: { ready: true },
          evidence: [['support', 'people', 'Noor asked her cousin to try reading the comic.']]
        })
      ]),
    storyDay('A reader or a meeting?',
      f => f.extra
        ? 'No one has tried the extra flap. Noor can ask a classmate to read it later this week or find Ari to pick a Saturday time.'
        : 'Noor’s cousin found the start of the comic. Noor can use today to pick a Saturday time with Ari or show her sketch to another reader.',
      'noor-2', 'Blank accordion folds on a desk between two chairs.', [
        decision('ask-classmate', 'Ask a classmate to read it later', 'A classmate offers to try the comic during a break.',
          { when: f => f.extra, changes: { backup: true }, evidence: [['support', 'people', 'Asking gave Noor another chance to see how the comic reads.', 'feeling']] }),
        decision('get-comment', 'Ask a reader what they liked about the short comic', 'The reader likes the start and asks Noor about the cat.',
          { when: f => !f.extra, evidence: [['confidence', 'feeling', 'Another reader’s question helped Noor feel good about what she had made.', 'focus']] }),
        decision('agree', 'Pick a Saturday time with Ari', 'They agree to read together at comic club.',
          { changes: { agreed: true }, evidence: [['agreement', 'people', 'Noor and Ari chose a time they both could make.', 'feeling']] })
      ]),
    storyDay('A crowded art room',
      f => f.backup && !f.ready
        ? 'The art room is crowded. Noor can take her comic to the classmate who offered to read it or spend time thinking about the new fold.'
        : 'The art room is crowded. Noor can use a quieter break to read through the comic or talk with Ari about Saturday.',
      'noor-3', 'A folded comic and pencil at a crowded art-room table.', [
        decision('new-reader', 'Ask the classmate to try the new fold', 'The classmate opens the last flap first. Noor chooses the shorter comic for Saturday.', {
          when: f => f.backup && !f.ready, changes: { ready: true, extra: false },
          evidence: [['version', 'thinking', 'Watching a reader helped Noor decide which version she wanted to share.', 'support']]
        }),
        decision('read-alone', 'Read your comic and mark a part to check', f => f.extra
          ? 'Noor marks the new fold so she can check if a reader opens it in the right order.'
          : 'Noor marks a page where a reader might lose track of the story.',
          { evidence: [['uncertainty', 'thinking', 'Noor picked one part to check instead of trying to fix everything.']] }),
        decision('make-time', 'Check that Ari can meet on Saturday', 'Ari agrees to read together at the club.',
          { when: f => !f.agreed && (!f.backup || f.ready), changes: { agreed: true },
            evidence: [['agreement', 'people', 'A quick conversation cleared up when Ari could come.']] }),
        decision('book-corner', 'Find a quiet corner for a reader', 'Noor asks about a place to read together after the art room fills up.',
          { when: f => f.agreed && (!f.backup || f.ready), changes: { backup: true }, evidence: [['support', 'people', 'Noor found a quieter place by asking for help.']] })
      ], { text: 'Wind moved an outdoor club into the art room. There was less space for everyone.' }),
    storyDay('Paper or a photo?',
      'Ari asks to photograph the comic. Noor is okay with reading together. She wants to decide who gets to see a photo.',
      'noor-4', 'A folded comic and paper on the lunch table.', [
        decision('paper-only', 'Say you’d rather read the paper copy together', 'Ari puts his phone away. They agree to read together at Saturday club.',
          { changes: { agreed: true }, evidence: [['permission', 'people', 'Noor set a boundary and Ari respected it.']] }),
        decision('ask-first', 'Ask what Ari wants to do with the photo', 'Ari says who he wanted to show. Noor says she wants to think about it first. Ari waits.',
          { evidence: [['permission', 'people', 'Ari waited for Noor to decide after she asked about the photo.']] }),
        decision('check-copy', 'Get a fresh reader for the paper copy', 'The reader opens the comic in order. Noor decides she is happy sharing the paper version.',
          { when: f => f.backup && !f.ready, changes: { ready: true },
            evidence: [['version', 'thinking', 'The fresh reader helped Noor decide what to share.', 'support']] })
      ]),
    storyDay('One thing to sort out',
      f => !f.ready && !f.agreed
        ? 'Noor still needs to pick a comic and agree when to meet Ari. There’s time to do one before the club closes.'
        : !f.ready ? 'Ari knows when to come. Noor has a little time to pick which comic to bring.'
        : !f.agreed ? 'Noor knows which comic she wants to bring. She can catch Ari before the club closes.'
        : 'Noor has chosen a comic and agreed when to meet Ari. She can get it ready or stop for today.',
      'noor-5', 'A closed comic, spare paper and a pencil before Saturday.', [
        decision('last-copy', 'Read over the short comic and choose it', 'Noor picks the paper comic she is happy for Ari to read.', {
          when: needs('ready'), changes: { ready: true, extra: false },
          evidence: [['version', 'thinking', 'Picking one version made the next step clearer.']]
        }),
        decision('last-reader', 'Pick a Saturday time to read with Ari', 'They agree on a time to read the paper copy together.', {
          when: needs('agreed'), changes: { agreed: true },
          evidence: [['agreement', 'people', 'Noor and Ari made a plan they were both comfortable with.']]
        }),
        decision('close-book', 'Put the comic down and leave it for later', 'Noor packs her drawing and takes some time away from the desk.',
          { evidence: [['pause', 'feeling', 'Time away gave Noor space after thinking about the comic.']] }),
        decision('pack-comic', 'Pack the copy you agreed to share', 'Noor puts the paper comic in her bag to bring to Ari.',
          { when: f => f.ready && f.agreed, evidence: [['plan', 'thinking', 'Packing the paper copy helped Noor follow the plan.', 'permission']] })
      ]),
    storyDay('Saturday comic club',
      (_, ready) => ready
        ? 'Ari arrives when they agreed. Noor has her paper comic. They can read together.'
        : 'It’s Saturday. Noor won’t be sharing her comic with Ari today. She can decide what to do with it now.',
      'noor-6', 'A reader holds out a hand for a closed comic.', [
        decision('pass-copy', 'Hand Ari the paper copy', 'Ari reads the short comic and asks what Noor might draw next.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Noor shared the comic in a way she was comfortable with.', 'agreement']] }),
        decision('read-together', 'Sit beside Ari and read the comic together', 'Noor and Ari read the comic together. Ari checks before reaching for the last flap.',
          { when: originalPlanOpen, evidence: [['share', 'people', 'Reading together let them share the story at their own pace.', 'agreement']] }),
        decision('make-new-time', 'Ask Ari about another day', 'Noor tells Ari what happened and asks if they could read on another day.',
          { when: originalPlanMissed, evidence: [['repair', 'people', 'Noor talked about a different way to share the comic later.']] }),
        decision('keep-private', 'Keep the comic for yourself today', 'Noor keeps the paper in her bag. She can choose when to share it another time.',
          { when: originalPlanMissed, evidence: [['adapt', 'feeling', 'Noor kept control of when to share her work.']] })
      ])
  ]
};

const WEEK_STORIES = { jay: JAYS_WEEK, ari: ARIS_WEEK, sam: SAMS_WEEK, mika: MIKAS_WEEK, noor: NOORS_WEEK };
