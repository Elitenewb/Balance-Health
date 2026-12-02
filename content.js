/* BALANCE — authored fictional situations and qualitative game conditions. */
const DIMENSIONS = {
  "p": [
    "Physical",
    "Body and energy"
  ],
  "e": [
    "Emotional",
    "Feelings and coping"
  ],
  "s": [
    "Social",
    "Relationships and belonging"
  ],
  "c": [
    "Cognitive",
    "Thinking and learning"
  ]
};
const CUES = {
  "rested": [
    "p",
    "Fresh energy"
  ],
  "tired": [
    "p",
    "Low energy"
  ],
  "comfortable": [
    "p",
    "More comfortable"
  ],
  "sore": [
    "p",
    "Needs comfort"
  ],
  "ready": [
    "e",
    "Feels ready"
  ],
  "worried": [
    "e",
    "Feels worried"
  ],
  "curious": [
    "e",
    "Curious to try"
  ],
  "settled": [
    "e",
    "Room to breathe"
  ],
  "backed": [
    "s",
    "Feels backed up"
  ],
  "included": [
    "s",
    "Feels included"
  ],
  "disconnected": [
    "s",
    "Missing a connection"
  ],
  "boundary": [
    "s",
    "Boundary made clear"
  ],
  "clear": [
    "c",
    "Clear next step"
  ],
  "distracted": [
    "c",
    "Hard to focus"
  ],
  "learning": [
    "c",
    "A new idea"
  ]
};

const EVENTS = [
  {"id":"invite","category":"opportunity","title":"The game night","situation":"Friends are playing a favourite online game tonight. Tomorrow there is an early activity. Keep some time for the rest of the evening.","help":"A boundary can be friendly. Friends should respect a decision to leave.",
    "choices": [
      {"label":"Stay for the group’s last game","cost":2,"preview":"A longer game together. Tomorrow may feel tiring.","text":"The group has one more great round together. It runs later than {name} expected.","cues":["included"],"tomorrow":{"text":"Less sleep may make tomorrow tiring and harder to focus.","cues":["tired","distracted"]}},
      {"label":"Join for one match, then leave","cost":1,"preview":"One match together, with time left tonight.","text":"A time limit makes space for both connection and other plans.","cues":["included"]},
      {"label":"Arrange another game and keep tonight free","cost":0,"preview":"Keep tonight open. A friend might take up the plan.","text":"Missing out can feel disappointing, but planning protects time tonight.","cues":["worried"],"tomorrow":{"text":"In this story, a friend agrees to play another day.","cues":["backed","ready"]}}
    ]
  },
  {"id":"club","category":"opportunity","title":"A new club","situation":"A friend invites {name} to try a new art club. {He} has never done anything like it.","help":"New experiences can be exciting and uncomfortable at the same time.",
    "choices": [
      {"label":"Try the whole session","cost":2,"preview":"More time to experiment with art.","text":"{name} tried making prints in the art club. By the end, {he} had made one that looked like ripples in a pond.","cues":["curious","learning"],"moment":true},
      {"label":"Visit briefly with a friend","cost":1,"preview":"Go with someone you know.","text":"A familiar person can make a new situation easier.","cues":["backed"]},
      {"label":"Ask about next week and keep today free","cost":0,"preview":"Find out when you could go later.","text":"Getting information now leaves room for existing plans.","cues":["clear"]}
    ]
  },
  {"id":"team","category":"opportunity","title":"A team needs one more","situation":"A friendly team needs another player at lunchtime and after school. {name} also wanted a quiet afternoon.","help":"Movement can look different for different bodies and abilities.",
    "choices": [
      {"label":"Join both sessions","cost":2,"preview":"More time with the team. You may want extra recovery.","text":"{name} joined two friendly games and helped a teammate make a pass. Later, {he} wanted time to rest.","cues":["included","ready"],"tomorrow":{"text":"Extra activity may leave the body needing recovery.","cues":["tired"]},"moment":true},
      {"label":"Join just at lunchtime","cost":1,"preview":"Play once and keep the afternoon open.","text":"A shorter session offers movement and connection while leaving time.","cues":["rested","included"]},
      {"label":"Cheer for the team and keep the afternoon free","cost":0,"preview":"Be there for the team from the side.","text":"Supporting others can strengthen connection without joining every activity.","cues":["included"]}
    ]
  },
  {"id":"kindness","category":"opportunity","title":"An unexpected kindness","situation":"A classmate sees {name} sitting alone. The classmate invites {him} to join a group.","help":"No one has to accept every invitation to be a good friend.","opening":{"text":"Being welcomed can feel good. This happened without {name} planning it.","cues":["included"]},
    "choices": [
      {"label":"Join the group","cost":1,"preview":"Feels backed up · Feels ready","text":"Accepting an invitation can help a friendship grow.","cues":["backed","ready"]},
      {"label":"Chat briefly, then return to a favourite hobby","cost":1,"preview":"Curious to try · Feels included","text":"Enjoyment and connection can both fit into a short visit.","cues":["curious","included"]},
      {"label":"Thank the classmate and arrange another time","cost":0,"preview":"Feels included","text":"A friendly response keeps the invitation open while respecting personal space.","cues":["included"]}
    ]
  },
  {"id":"lead","category":"opportunity","title":"A chance to lead","situation":"The teacher offers a chance to help organise a class event. {name} is excited but a little nervous.","help":"A little nervousness can be a sign that something matters.",
    "choices": [
      {"label":"Lead the whole task","cost":2,"preview":"A new idea · Feels ready · Tomorrow","text":"{name} made a list of what would happen first, next and last. The class used it. The group will need to check one detail tomorrow.","cues":["learning","ready"],"tomorrow":{"text":"Extra responsibility may bring some pressure tomorrow.","cues":["worried"]},"moment":true},
      {"label":"Share the role with a partner","cost":1,"preview":"Feels backed up · Clear next step","text":"Sharing responsibility makes the task more manageable.","cues":["backed","clear"]},
      {"label":"Help with one small job","cost":0,"preview":"Feels ready","text":"A smaller contribution can still be useful and meaningful.","cues":["ready"]}
    ]
  },
  {"id":"library","category":"opportunity","title":"A quiet discovery","situation":"The library has a new book or puzzle {name} really wants to try. A friend is waiting outside.","help":"Being alone by choice is different from feeling lonely.",
    "choices": [
      {"label":"Explore together","cost":1,"preview":"Feels backed up · A new idea","text":"Shared interests can build knowledge and friendships.","cues":["backed","learning"]},
      {"label":"Spend a longer time exploring alone","cost":2,"preview":"Room to breathe · A new idea","text":"{name} spotted a clue {he} had missed. {He} took a moment to enjoy figuring it out.","cues":["settled","learning"],"moment":true},
      {"label":"Borrow it for later","cost":0,"preview":"Clear next step","text":"Making a plan protects future enjoyment without using much time now.","cues":["clear"]}
    ]
  },
  {"id":"deadline","category":"routine","title":"The project deadline","situation":"A school project is due soon. {name} has a good idea but still needs to organise the work.","help":"Asking questions is part of learning, not a sign of failure.",
    "choices": [
      {"label":"Finish a large part tonight","cost":2,"preview":"Get a bigger piece ready. It may feel like a lot tonight.","text":"Focused work can build understanding, though a long session may feel tiring.","cues":["clear","worried"],"tomorrow":{"text":"Having work ready may reduce pressure tomorrow.","cues":["ready"]}},
      {"label":"Work on one small section","cost":1,"preview":"Try a smaller step today.","text":"A manageable step can build confidence and leave time for other needs.","cues":["ready"]},
      {"label":"Ask the teacher for a clearer plan","cost":0,"preview":"Get clearer instructions without using a block.","text":"Clarifying expectations can reduce uncertainty.","cues":["learning"]}
    ]
  },
  {"id":"hunger","category":"routine","title":"A busy afternoon","situation":"After school, {name} is hungry. A snack is available. There’s also a friend to meet and a hobby to practise.","help":"Food and water are needs, not rewards. Eating enough matters during growth.","opening":{"text":"Hunger may make it harder to concentrate.","cues":["tired","distracted"]},
    "choices": [
      {"label":"Snack first, then spend time with the friend","cost":1,"preview":"More comfortable · Feels backed up","text":"Food gives the body energy and eating together can be enjoyable.","cues":["comfortable","backed"]},
      {"label":"Snack first, then practise the hobby","cost":1,"preview":"More comfortable · Curious to try","text":"Meeting a body need can help {name} enjoy and focus on the hobby.","cues":["comfortable","curious"]},
      {"label":"Have a snack and keep the afternoon open","cost":0,"preview":"More comfortable","text":"Even a short pause can help; more time remains for other plans.","cues":["comfortable"]}
    ]
  },
  {"id":"home","category":"routine","title":"More responsibility","situation":"A caregiver asks {name} to help prepare for a family gathering. {He} has other plans too.","help":"Caregivers can set reasonable responsibilities. It is also okay to ask for help or discuss timing.",
    "choices": [
      {"label":"Help with the whole preparation","cost":2,"preview":"Feels backed up · A new idea","text":"Contributing can build skills and family connection, but it uses time.","cues":["backed","learning"]},
      {"label":"Agree on one specific job","cost":1,"preview":"Clear next step","text":"A clear agreement balances growing independence and responsibility.","cues":["clear"]},
      {"label":"Discuss a different time to help","cost":0,"preview":"Boundary made clear · Tomorrow","text":"Negotiating a plan may help both people understand the priorities.","cues":["boundary"],"tomorrow":{"text":"In this story, the caregiver agrees to a later time.","cues":["included"]}}
    ]
  },
  {"id":"screens","category":"routine","title":"The creative rabbit hole","situation":"{name} is making a digital animation and is enjoying it so much that time is passing quickly.","help":"Screen use is not all the same. Purpose, timing and breaks matter.",
    "choices": [
      {"label":"Keep creating for a long session","cost":2,"preview":"Needs comfort · A new idea","text":"Creative screen time can be rewarding; sitting for a long time may feel uncomfortable.","cues":["sore","learning"]},
      {"label":"Set a stopping point and take a movement break","cost":1,"preview":"More comfortable · Clear next step","text":"A break can support comfort and concentration without ending the hobby.","cues":["comfortable","clear"]},
      {"label":"Save the work and switch to something else","cost":0,"preview":"A new idea","text":"Stopping at a useful point can make returning easier.","cues":["learning"]}
    ]
  },
  {"id":"morning","category":"routine","title":"A rushed morning","situation":"{name} woke up late after a noisy night. The bag is not ready and the bus leaves soon.","help":"Basic care is always available in the game. Real people may need support accessing it.","opening":{"text":"The noisy night was not a choice; tiredness can affect focus.","cues":["tired","distracted"]},
    "choices": [
      {"label":"Ask a caregiver to help pack while getting ready","cost":0,"preview":"Room to breathe","text":"Sharing a task can reduce pressure and help meet basic needs.","cues":["settled"]},
      {"label":"Get ready and ask the school for help with missing supplies","cost":0,"preview":"Clear next step","text":"A backup plan can reduce worry without skipping care.","cues":["clear"]},
      {"label":"Plan a calmer evening routine later","cost":1,"preview":"Room to breathe · Tomorrow","text":"Preparing ahead may reduce tomorrow’s rush.","cues":["settled"],"tomorrow":{"text":"The bag is ready the next morning.","cues":["clear"]}}
    ]
  },
  {"id":"practice","category":"routine","title":"Practice or pause?","situation":"{name} wants to improve at an instrument. Practice is going slowly and frustration is building.","help":"Resilience can mean changing a strategy, not just trying harder.",
    "choices": [
      {"label":"Practise a smaller section with a break","cost":1,"preview":"Clear next step · Room to breathe","text":"Breaking a task into pieces can support learning and confidence.","cues":["clear","settled"]},
      {"label":"Keep working on the hard part to discover a new technique","cost":2,"preview":"A new idea · Feels worried","text":"{name} finds a useful technique. After a long practice, {he} still feels frustrated.","cues":["learning","worried"]},
      {"label":"Ask for a tip and return to it tomorrow","cost":0,"preview":"Room to breathe · Tomorrow","text":"Feedback may make the next attempt easier.","cues":["settled"],"tomorrow":{"text":"A useful tip gives {name} a clearer starting point.","cues":["clear"]}}
    ]
  },
  {"id":"sweat","category":"body","title":"After PE","situation":"{name} notices stronger body odour after PE and feels a little self-conscious.","help":"Sweating and body odour are normal. Washing and deodorant can help; nobody deserves teasing.",
    "choices": [
      {"label":"Freshen up, then take extra time to get comfortable","cost":1,"preview":"Extra time to settle after washing.","text":"A quick wash and clean clothes are available. The extra time gave {name} a moment to settle.","cues":["comfortable","ready"]},
      {"label":"Freshen up and ask about a simple routine","cost":0,"preview":"Use the washroom and get a tip.","text":"Knowing what to do next can reduce uncertainty.","cues":["clear"]},
      {"label":"Freshen up now, then pack a spare shirt for tomorrow","cost":1,"preview":"Make tomorrow’s change of clothes easier.","text":"Planning for changing needs can make future routines easier.","cues":["comfortable"],"tomorrow":{"text":"{name} has fresh supplies ready the next day.","cues":["clear"]}}
    ]
  },
  {"id":"acne","category":"body","title":"Picture day","situation":"A new pimple appears before class photos. {name} feels unsure about being photographed.","help":"Acne is common during puberty. If it is painful or concerning, a trusted adult or health professional can help.","opening":{"text":"In this story {name} feels self-conscious; acne itself is not a wellbeing penalty.","cues":["worried"]},
    "choices": [
      {"label":"Take the photo and focus on the memory","cost":0,"preview":"Feels included","text":"A photograph can be about experiences, not appearance.","cues":["included"]},
      {"label":"Freshen up and take a little extra time before the photo","cost":1,"preview":"Leave more space to get comfortable","text":"Ordinary skin care is available. Taking extra time helped {name} feel more comfortable about the photo.","cues":["comfortable"]},
      {"label":"Ask a trusted adult about skin care and photo choices","cost":0,"preview":"A new idea · Room to breathe","text":"Useful information and support may reduce worry.","cues":["learning","settled"]}
    ]
  },
  {"id":"period","category":"body","title":"A period at school","situation":"{name} gets a period unexpectedly. {He} has no supplies in {his} bag and wants privacy.","help":"Menstruation is a normal body process. Supplies and privacy should be available without earning game points.",
    "choices": [
      {"label":"Ask the school nurse for supplies","cost":0,"preview":"Supplies and privacy now.","text":"Access to supplies can support comfort and reassurance.","cues":["comfortable","settled"]},
      {"label":"Ask a trusted friend to help find supplies and an adult","cost":0,"preview":"A friend comes with you for support.","text":"A supportive friend can make it easier to ask for practical help.","cues":["comfortable","backed"]},
      {"label":"Get supplies privately, then make a kit for later","cost":1,"preview":"Supplies now. Use the extra time on tomorrow’s kit.","text":"A trusted teacher helps {name} get supplies right away. Making a kit takes some extra time.","cues":["comfortable"],"tomorrow":{"text":"The kit is ready for future needs.","cues":["clear"]}}
    ]
  },
  {"id":"voice","category":"body","title":"A voice surprise","situation":"{name}’s voice cracks while reading aloud. A few classmates are surprised. {He} wants to continue.","help":"Voice changes are a normal part of puberty for many people. Voice changes say nothing about skill or maturity.",
    "choices": [
      {"label":"Take a moment and continue","cost":0,"preview":"Room to breathe","text":"A brief pause and constructive thinking may help someone refocus.","cues":["settled"]},
      {"label":"Ask to read a shorter part today","cost":0,"preview":"Clear next step","text":"Adjusting a challenge can protect confidence while still participating.","cues":["clear"]},
      {"label":"Practise later with a supportive friend","cost":1,"preview":"Feels backed up · Feels ready","text":"Supportive practice can build confidence and connection.","cues":["backed","ready"]}
    ]
  },
  {"id":"growth","category":"body","title":"Growing at different speeds","situation":"Two friends are growing at different speeds. {name} wonders if {his} body is changing at a normal pace.","help":"Puberty timing and changes vary. Comparing bodies is not a reliable way to judge health.",
    "choices": [
      {"label":"Look at a reliable puberty resource","cost":1,"preview":"A new idea · Room to breathe","text":"Accurate information can reduce worry and improve understanding.","cues":["learning","settled"]},
      {"label":"Ask a trusted adult or health professional","cost":0,"preview":"Room to breathe","text":"Support can help answer questions about individual development.","cues":["settled"]},
      {"label":"Enjoy an activity that is not about appearance","cost":1,"preview":"Curious to try","text":"Focusing on interests can remind someone that bodies are only one part of identity.","cues":["curious"]}
    ]
  },
  {"id":"cramps","category":"body","title":"A change of plan","situation":"{name} has menstrual cramps before a favourite activity and feels uncomfortable.","help":"Severe or worrying pain deserves help from a trusted adult and healthcare professional.","opening":{"text":"Some people experience cramps. Discomfort is not a failure or a choice.","cues":["sore"]},
    "choices": [
      {"label":"Ask for help with the cramps and take a quiet break","cost":1,"preview":"Care now and a longer quiet break.","text":"Warmth and ordinary care are available right away. The extra quiet time is optional.","cues":["comfortable","settled"]},
      {"label":"Ask an adult about taking part in a gentler way","cost":0,"preview":"See if there’s a gentler way to join.","text":"Adapting an activity can protect comfort and connection.","cues":["included"]},
      {"label":"Tell a trusted adult and make a different plan","cost":0,"preview":"Get help and change the plan.","text":"Support can help {name} decide what feels manageable.","cues":["clear"]}
    ]
  },
  {"id":"friend","category":"relationship","title":"Two invitations","situation":"Two friends invite {name} to different activities at the same time. Both sound fun.","help":"Friends can have different interests and can spend time apart.",
    "choices": [
      {"label":"Choose one and arrange another time with the other","cost":1,"preview":"Clear next step · Feels included","text":"A clear plan can protect friendships and avoid overcommitting.","cues":["clear","included"]},
      {"label":"See if both friends want to meet together","cost":2,"preview":"Feels backed up · Feels ready","text":"Both friends agreed to meet. The group invented a game using ideas from both invitations.","cues":["backed","ready"],"moment":true},
      {"label":"Keep the afternoon free and explain why","cost":0,"preview":"Room to breathe · Boundary made clear","text":"Personal space can be useful; communicating helps others understand.","cues":["settled","boundary"]}
    ]
  },
  {"id":"message","category":"relationship","title":"The unread message","situation":"A friend has not replied to a message. {name} worries the friend is upset, but does not know why.","help":"Constructive thinking does not mean pretending everything is fine; it means considering other explanations.","opening":{"text":"Uncertainty can bring worry.","cues":["worried"]},
    "choices": [
      {"label":"Ask calmly tomorrow","cost":0,"preview":"Clear next step · Tomorrow","text":"Checking an assumption can prevent misunderstandings.","cues":["clear"],"tomorrow":{"text":"The friend says, “I was busy.”","cues":["included","settled"]}},
      {"label":"Put the device away and enjoy another activity","cost":1,"preview":"Room to breathe","text":"Redirecting attention may reduce worry while waiting.","cues":["settled"]},
      {"label":"Talk through the worry with a trusted person","cost":0,"preview":"A new idea","text":"Another perspective can help separate facts from guesses.","cues":["learning"]}
    ]
  },
  {"id":"privacy","category":"relationship","title":"The shared photo","situation":"Someone posts a photo of {name} without permission. {He} feels uncomfortable.","help":"The person sharing a photo is responsible for asking permission first.","opening":{"text":"The other person chose to share it; {name} did not cause the situation.","cues":["worried","disconnected"]},
    "choices": [
      {"label":"Ask a trusted adult to help get it removed","cost":0,"preview":"Get adult help dealing with the post.","text":"Support can help protect privacy and reduce pressure.","cues":["boundary","settled"]},
      {"label":"Ask the person to remove it, with adult backup available","cost":0,"preview":"Name the boundary, with an adult available.","text":"A clear boundary can explain what needs to change.","cues":["boundary"]},
      {"label":"Step away and report the post with adult help","cost":0,"preview":"Step away while an adult helps you report it.","text":"Taking space and getting support can help someone feel safer.","cues":["settled"]}
    ]
  },
  {"id":"borrow","category":"relationship","title":"The missing marker","situation":"A friend borrowed a favourite marker without asking. {name} feels annoyed.","help":"Borrowing needs permission. Saying no respectfully is allowed.","opening":{"text":"A boundary was crossed; annoyance can signal a need.","cues":["worried"]},
    "choices": [
      {"label":"Ask for it back and explain the boundary","cost":0,"preview":"Boundary made clear · Clear next step","text":"Clear communication can protect the item and the relationship.","cues":["boundary","clear"]},
      {"label":"Take a short calming break, then talk","cost":1,"preview":"Room to breathe · Boundary made clear","text":"A pause may make it easier to choose respectful words.","cues":["settled","boundary"]},
      {"label":"Ask an adult to help with the conversation","cost":0,"preview":"Clear next step","text":"A trusted adult can help if talking alone feels difficult.","cues":["clear"]}
    ]
  },
  {"id":"peer","category":"relationship","title":"Everyone is joining","situation":"A group wants {name} to join an activity that sounds uncomfortable. A friend says, “Come on, everyone is doing it.”","help":"No one owes participation to a group. If pressure becomes bullying, adults should help.",
    "choices": [
      {"label":"Say no and suggest a different activity","cost":0,"preview":"Boundary made clear","text":"A boundary protects choice; an alternative may keep the connection.","cues":["boundary"]},
      {"label":"Say no and spend time with a friend who also wants to leave","cost":1,"preview":"A friend backs up the decision to leave","text":"Supportive peers can make it easier to resist pressure.","cues":["backed"]},
      {"label":"Leave the group and speak with a trusted adult","cost":0,"preview":"Room to breathe · Clear next step","text":"Getting help can be useful when pressure continues.","cues":["settled","clear"]}
    ]
  },
  {"id":"repair","category":"relationship","title":"A joke went wrong","situation":"{name} made a joke that hurt a friend’s feelings. The friend is quiet now.","help":"An apology does not require the other person to forgive immediately.","opening":{"text":"A misunderstanding can affect both people.","cues":["worried","disconnected"]},
    "choices": [
      {"label":"Apologise now and make time to listen","cost":1,"preview":"Room to breathe · Boundary made clear","text":"The friend heard the apology and asked for a little space. Listening can start to rebuild trust.","cues":["settled","boundary"]},
      {"label":"Take some space, then apologise tomorrow","cost":0,"preview":"Room to breathe · Tomorrow","text":"Space can help {name} choose thoughtful words.","cues":["settled"],"tomorrow":{"text":"{name} follows through with an apology tomorrow.","cues":["boundary"]}},
      {"label":"Ask an adult to help with the conversation","cost":0,"preview":"Clear next step","text":"A neutral helper may make a difficult conversation easier.","cues":["clear"]}
    ]
  },
  {"id":"presentation","category":"emotion","title":"The presentation","situation":"{name} will speak to the class tomorrow. {He} feels nervous and wants to do well.","help":"Feeling worried is not a mistake. Different strategies suit different situations.","opening":{"text":"Nervousness is a common response to a challenge.","cues":["worried"]},
    "choices": [
      {"label":"Practise with a friendly listener","cost":1,"preview":"Feels backed up · Feels ready","text":"Feedback and practice may build confidence.","cues":["backed","ready"]},
      {"label":"Make a short cue card and do something relaxing","cost":1,"preview":"Clear next step · Room to breathe","text":"A simple plan and a break may reduce pressure.","cues":["clear","settled"]},
      {"label":"Ask about a smaller presentation or other support","cost":0,"preview":"Clear next step","text":"Adjusting the task can make participation more manageable.","cues":["clear"]}
    ]
  },
  {"id":"loss","category":"emotion","title":"A disappointing result","situation":"{name} wanted to join the team but did not make it. {He} feels disappointed.","help":"Sadness can show that something matters. No one needs to feel better immediately.","opening":{"text":"The selection result is outside {name}’s control.","cues":["worried"]},
    "choices": [
      {"label":"Talk it through and take extra time to unwind","cost":1,"preview":"Be heard and have more quiet time.","text":"A trusted person is available. Taking some extra space helps {name} catch {his} breath.","cues":["settled","included"]},
      {"label":"Ask for feedback and plan a future attempt","cost":1,"preview":"Learn something for a future attempt.","text":"Useful feedback can turn disappointment into a next step.","cues":["clear","curious"]},
      {"label":"Try another activity for now","cost":0,"preview":"Make room for something else today.","text":"Choosing a different focus can help while feelings settle.","cues":["curious"]}
    ]
  },
  {"id":"anger","category":"emotion","title":"The unfair call","situation":"During a game, a referee makes a call {name} thinks is unfair. {His} heart is racing.","help":"Feeling angry is normal. It is possible to stand up for fairness without hurting anyone.","opening":{"text":"Anger can signal that something feels unfair.","cues":["worried"]},
    "choices": [
      {"label":"Pause, breathe, then ask about the rule","cost":1,"preview":"Room to breathe · A new idea","text":"Calming the body may help {name} explain what seems unfair.","cues":["settled","learning"]},
      {"label":"Ask the coach to help resolve the problem","cost":0,"preview":"Clear next step","text":"A trusted adult can help everyone understand the rule.","cues":["clear"]},
      {"label":"Take a break from the game","cost":0,"preview":"Room to breathe · More comfortable","text":"Stepping away can give strong feelings time to settle.","cues":["settled","comfortable"]}
    ]
  },
  {"id":"overload","category":"emotion","title":"Too many things","situation":"{name} has several small tasks to finish and is not sure where to begin.","help":"Strong feelings can be useful signals that a plan needs to change.","opening":{"text":"Many demands can make thinking and planning harder.","cues":["worried","distracted"]},
    "choices": [
      {"label":"Choose one task and finish it","cost":1,"preview":"Clear next step · Feels ready","text":"A manageable step can reduce uncertainty.","cues":["clear","ready"]},
      {"label":"Ask someone to help make a plan","cost":0,"preview":"Clear next step","text":"Support can make a difficult situation easier to organise.","cues":["clear"]},
      {"label":"Take a short quiet break before starting","cost":1,"preview":"Room to breathe","text":"Resting attention may make it easier to return to a task.","cues":["settled"]}
    ]
  },
  {"id":"identity","category":"emotion","title":"A changing interest","situation":"{name} no longer enjoys {his} favourite activity. {His} friends still love it.","help":"Interests can change as people grow. Nobody has to keep liking the same things.",
    "choices": [
      {"label":"Try a different hobby today","cost":1,"preview":"Curious to try · A new idea","text":"Trying something new can help {name} find out what {he} enjoys.","cues":["curious","learning"]},
      {"label":"Tell friends and join a shorter session","cost":1,"preview":"Stay connected and still make time for other interests","text":"Honesty and shared time can help a changing friendship.","cues":["included"]},
      {"label":"Take time to decide without making a big announcement","cost":0,"preview":"Room to breathe","text":"A little reflection can make it easier to understand changing preferences.","cues":["settled"]}
    ]
  },
  {"id":"claim","category":"media","title":"The miracle product","situation":"A video claims one skin product works for everyone during puberty. The creator is paid to promote it.","help":"A paid promotion is not proof. Bodies respond differently to products.",
    "choices": [
      {"label":"Compare the claim with a public health resource","cost":1,"preview":"Check who made the claim and what it’s based on","text":"Independent information can help separate evidence from advertising.","cues":["clear"]},
      {"label":"Ask a trusted adult or health professional","cost":0,"preview":"Room to breathe","text":"A reliable person can help {name} check whether the claim is useful.","cues":["settled"]},
      {"label":"Scroll past and keep using the usual care routine","cost":0,"preview":"Boundary made clear","text":"Not acting on an unverified claim protects {name} from pressure.","cues":["boundary"]}
    ]
  },
  {"id":"filter","category":"media","title":"The perfect-looking feed","situation":"A feed is full of highly edited photos. {name} starts comparing how {he} looks with the people in the photos.","help":"Appearance does not determine worth or health. Images may be selected, posed or edited.","opening":{"text":"Repeated comparisons may affect how someone feels.","cues":["worried"]},
    "choices": [
      {"label":"Look for clues that the images were edited","cost":1,"preview":"A new idea","text":"Understanding how media is made can change how we interpret it.","cues":["learning"]},
      {"label":"Mute the account and explore a favourite interest","cost":0,"preview":"Room to breathe","text":"Changing what appears in a feed may reduce unwanted comparisons.","cues":["settled"]},
      {"label":"Talk with a trusted person about the messages","cost":0,"preview":"Feels included · A new idea","text":"Another perspective can help question unrealistic expectations.","cues":["included","learning"]}
    ]
  },
  {"id":"trend","category":"media","title":"A popular challenge","situation":"A creator suggests everyone should spend an entire evening following a new dance trend. It looks fun, but {name} has other plans.","help":"Peer and media influence can be positive, negative or mixed.",
    "choices": [
      {"label":"Try a short version with friends","cost":1,"preview":"Feels included · Fresh energy","text":"Movement and fun can support wellbeing without taking the whole evening.","cues":["included","rested"]},
      {"label":"Make up a different dance","cost":2,"preview":"Curious to try · A new idea","text":"{name} made up a short dance. {He} enjoyed making up {his} own ending.","cues":["curious","learning"],"moment":true},
      {"label":"Enjoy watching and keep the original plans","cost":0,"preview":"Room to breathe","text":"Enjoying media does not mean copying every suggestion.","cues":["settled"]}
    ]
  },
  {"id":"rain","category":"outside","title":"Plans washed away","situation":"Heavy rain cancels an outdoor activity {name} was looking forward to.","help":"A changed plan is not a personal failure.","opening":{"text":"Weather is outside {name}’s control.","cues":["worried"]},
    "choices": [
      {"label":"Find a safe indoor way to move","cost":1,"preview":"Fresh energy · Feels ready","text":"Changing a plan can still provide movement and enjoyment.","cues":["rested","ready"]},
      {"label":"Invite a friend to do an indoor hobby","cost":2,"preview":"Feels backed up · Feels ready","text":"{name} and a friend made a tiny city from scrap paper. Building it together made the new plan more fun.","cues":["backed","ready"],"moment":true},
      {"label":"Use the unexpected free time for a different priority","cost":0,"preview":"Clear next step","text":"Flexible thinking can create an opportunity.","cues":["clear"]}
    ]
  },
  {"id":"move","category":"outside","title":"A friend is moving","situation":"{name} finds out that a close friend is moving to another country. Both friends feel sad.","help":"Friendships can change over time. Missing someone is normal.","opening":{"text":"The move is outside {name}’s control. Sadness makes sense.","cues":["worried","disconnected"]},
    "choices": [
      {"label":"Make a memory together","cost":2,"preview":"Feels included","text":"{name} and the friend drew a map of places to remember after the move. Both enjoyed the time together and still felt sad.","cues":["included"],"moment":true},
      {"label":"Plan a way to stay in touch with caregiver help","cost":1,"preview":"Clear next step · Feels included","text":"A realistic plan can protect connection across distance.","cues":["clear","included"]},
      {"label":"Talk to a trusted person about the feelings","cost":0,"preview":"Room to breathe","text":"Support can help someone cope, even when the change cannot be stopped.","cues":["settled"]}
    ]
  },
  {"id":"ill","category":"outside","title":"An unexpected illness","situation":"{name} wakes up feeling unwell. An adult helps {him} stay home and rest.","help":"When ill, follow trusted adult and healthcare advice. Essential care never costs game time.","opening":{"text":"Illness is not evidence of poor decisions.","cues":["tired","worried"]},
    "choices": [
      {"label":"Rest and enjoy a quiet hobby if comfortable","cost":1,"preview":"Room to breathe · More comfortable","text":"Recovery and enjoyable quiet activities may help.","cues":["settled","comfortable"]},
      {"label":"Ask an adult to update friends and school","cost":0,"preview":"Feels included · Room to breathe","text":"Support can reduce worry about missed activities.","cues":["included","settled"]},
      {"label":"Rest and plan how to catch up later with help","cost":0,"preview":"Clear next step · More comfortable","text":"A flexible plan allows recovery without needing to work while unwell.","cues":["clear","comfortable"]}
    ]
  },
  {"id":"schedule","category":"outside","title":"A surprise schedule change","situation":"A family appointment takes some of the afternoon. {name} had planned to meet a friend.","help":"Children do not control every family commitment.","opening":{"text":"A change in the family schedule is outside {name}’s control.","cues":["worried"]},
    "choices": [
      {"label":"Let the friend know and arrange another time","cost":0,"preview":"Feels included · Clear next step","text":"Communication can protect a friendship when plans change.","cues":["included","clear"]},
      {"label":"Bring a quiet hobby for the waiting time","cost":1,"preview":"Do something enjoyable during the wait","text":"A flexible activity can make waiting more enjoyable.","cues":["curious"]},
      {"label":"Ask a caregiver for help making a new plan","cost":0,"preview":"Clear next step","text":"Sharing the problem can make it easier to organise.","cues":["clear"]}
    ]
  },
  {"id":"gift","category":"outside","title":"A welcome surprise","situation":"A family member or caregiver unexpectedly makes time to do something {name} enjoys.","help":"Support can come from many kinds of families and trusted people.","opening":{"text":"Other people’s choices can positively influence wellbeing.","cues":["included","ready"]},
    "choices": [
      {"label":"Enjoy the whole afternoon together","cost":2,"preview":"Feels backed up","text":"{name} got to share {his} favourite hobby with a family member or caregiver. The two had time to finish something together.","cues":["backed"],"moment":true},
      {"label":"Spend a short time together, then return to a goal","cost":1,"preview":"Feels included · Clear next step","text":"Enjoying a surprise and keeping a plan can both matter.","cues":["included","clear"]},
      {"label":"Say thank you and make another plan together","cost":0,"preview":"Feels included","text":"Expressing appreciation can support relationships.","cues":["included"]}
    ]
  },
  {"id":"noise","category":"outside","title":"A noisy night","situation":"Construction noise kept {name} awake. Today {he} feels tired and finds schoolwork difficult.","help":"Tiredness can have many causes. A trusted adult can help if sleep difficulties continue.","opening":{"text":"The noise was outside {name}’s control; lost sleep may affect focus.","cues":["tired","distracted"]},
    "choices": [
      {"label":"Keep the afternoon clear for extra rest","cost":1,"preview":"Fresh energy · Room to breathe","text":"Extra recovery time may help the body and attention.","cues":["rested","settled"]},
      {"label":"Ask the teacher to help prioritise work","cost":0,"preview":"Clear next step","text":"A realistic learning plan can reduce pressure.","cues":["clear"]},
      {"label":"Spend a short time with a supportive friend","cost":1,"preview":"Feels backed up · Room to breathe","text":"Connection can support feelings even when tiredness remains.","cues":["backed","settled"]}
    ]
  }
];

const PRONOUNS = {
  he: { he: 'he', him: 'him', his: 'his' },
  she: { he: 'she', him: 'her', his: 'her' }
};

const CHARACTERS = [
  { id: 'ari', name: 'Ari', pronoun: 'he', intro: 'Turns everyday sounds into music.', opening: 'curious', artifact: 'track', project: 'A three-part track',
    stages: [
      ['Collect sounds', 'Record a few sounds', 'Record the whole sound bank', 'A sound bank takes shape.'],
      ['Make the mix', 'Test one transition', 'Try the full mix', 'The pieces sound like a track.'],
      ['Play it through', 'Edit one ending', 'Finish the track', 'Ari can play the complete track.']
    ] },
  { id: 'sam', name: 'Sam', pronoun: 'he', intro: 'Wants to show how things work.', opening: 'learning', artifact: 'exhibit', project: 'A tabletop exhibit',
    stages: [
      ['Build the model', 'Make one part', 'Build the whole model', 'The first pieces of the water wheel fit.'],
      ['Test the wheel', 'Test one part', 'Run a full test', 'The wheel turns. Sam can see what to adjust.'],
      ['Set up the exhibit', 'Make one display card', 'Set up the whole exhibit', 'The water-wheel exhibit is ready to explore.']
    ] },
  { id: 'mika', name: 'Mika', pronoun: 'she', intro: 'New at school. Loves a good puzzle.', opening: 'curious', artifact: 'puzzle', project: 'A puzzle for lunch',
    stages: [
      ['Make the pieces', 'Shape one piece', 'Make the whole set', 'The puzzle’s pattern is taking shape.'],
      ['Try the puzzle', 'Check one clue', 'Test the full puzzle', 'The puzzle fits together, with a surprise in the middle.'],
      ['Get it ready to share', 'Write a short clue', 'Finish the puzzle pack', 'Mika has a puzzle ready to take to lunch.']
    ] },
  { id: 'jay', name: 'Jay', pronoun: 'she', intro: 'Invents games to play together.', opening: 'clear', artifact: 'level', project: 'A co-op game level',
    stages: [
      ['Map the islands', 'Build one island', 'Map the whole level', 'A route now connects the islands.'],
      ['Test the route', 'Check one jump', 'Test the whole route', 'Jay worked out where two players can help each other.'],
      ['Pack the level', 'Tweak one challenge', 'Finish the level', 'The co-op route is ready for two players.']
    ] },
  { id: 'noor', name: 'Noor', pronoun: 'she', intro: 'Draws stories about small adventures.', opening: 'settled', artifact: 'comic', project: 'A fold-out mini-comic',
    stages: [
      ['Sketch the story', 'Sketch one scene', 'Sketch the whole story', 'The story of a curious cat has a beginning.'],
      ['Try the panels', 'Try one panel', 'Try the whole layout', 'The panels now read in a clear order.'],
      ['Finish the fold', 'Finish one panel', 'Finish the mini-comic', 'The little comic can unfold from start to finish.']
    ] }
];

function characterText(text, person) {
  return text.replace(/\{(name|he|him|his)\}/gi, (_, token) => {
    const word = token.toLowerCase();
    if (word === 'name') return person.name;
    const pronoun = PRONOUNS[person.pronoun][word];
    return word === token ? pronoun : pronoun[0].toUpperCase() + pronoun.slice(1);
  });
}

const CATEGORIES = {
  opportunity: 'Opportunity', routine: 'Everyday life', body: 'Growing and changing',
  relationship: 'Relationships', emotion: 'Feelings and thinking', media: 'Media and influence',
  outside: 'Life happens', custom: 'Your test deck'
};

const WEEKEND_CARDS = new Set([
  'invite', 'club', 'team', 'library',
  'home', 'screens', 'practice',
  'growth', 'cramps',
  'friend', 'message', 'privacy', 'borrow', 'peer', 'repair',
  'loss', 'anger', 'overload', 'identity',
  'claim', 'filter', 'trend',
  'rain', 'move', 'ill', 'schedule', 'gift'
]);

const ACTIVITIES = {
  recover: { label: 'Take a quiet break', preview: 'Leave room to recover', text: 'After a quiet break, {name} has more energy and time to think.', cues: ['settled'], tomorrow: { text: 'The extra rest helped {name} start the day with more energy.', cues: ['rested'] } },
  prepare: { label: 'Set up for tomorrow', preview: 'Give tomorrow a clear starting point', text: '{name} put what {he} needs within reach.', cues: [], tomorrow: { text: 'Everything is ready. It’s easier to pick up the plan.', cues: ['clear'] } },
  connect: { label: 'Spend time with a friend', preview: 'Share time and see what comes up', text: 'A friend offers to try the project with {name}.', cues: ['backed'] },
  move: { label: 'Move for fun', preview: 'Choose movement that feels comfortable', text: '{name} chose a way to move that {he} enjoys. Now {he} has more energy.', cues: ['rested', 'settled'] },
  create: { label: 'Make something for fun', preview: 'Follow an idea for a while', text: 'Trying out an idea makes {name} curious to try more.', cues: ['curious'] },
  reflect: { label: 'Slow down and think it through', preview: 'Give your thoughts some space', text: 'With a little space to think, {name} sees one useful next step.', cues: ['clear'] },
  play: { label: 'Play a quick game together', preview: 'Do something just for fun', text: 'A few good rounds give everyone a moment to laugh together.', cues: ['included', 'ready'] },
  showcase: { label: 'Bring a piece to the open table', preview: 'Show an idea or try a draft with someone', text: 'A visitor tried a piece of the project. The visitor asked a question that gave {name} a new idea.', cues: ['included', 'learning'], moment: true },
  outside: { label: 'Find a change of scene', preview: 'Take a break somewhere comfortable', text: 'A change of scene gives {name} a chance to relax.', cues: ['settled', 'comfortable'] }
};

const LEISURE = {
  opportunity: ['play', 'prepare'], routine: ['recover', 'create'], body: ['recover', 'reflect'],
  relationship: ['connect', 'outside'], emotion: ['reflect', 'move'], media: ['create', 'connect'],
  outside: ['prepare', 'outside'], custom: ['reflect', 'play']
};

const CUSTOM_PATTERNS = {
  recover: ['Take time to reset', '{name} took a moment to settle down.', 'settled'],
  connect: ['Make time with someone', 'Spending time together helped {name} feel included.', 'included'],
  prepare: ['Make a small plan', '{name} worked out one step to try.', 'clear'],
  create: ['Try a different idea', '{name} felt curious about what {he} might make.', 'curious'],
  space: ['Keep the afternoon open', '{name} left space for other plans.', null]
};

const REFLECTION = [
  'Describe a decision that affected two areas of wellbeing. How were those areas connected?',
  'What happened that {name} could not control? What did {he} do next?',
  'What would you try differently next time, and why?'
];

const SUPPORT = [
  'A teacher, school counsellor, nurse, caregiver or another trusted adult can help with safety, practical needs, information or listening.',
  'If someone cannot help, you can ask another trusted adult. You can ask privately.',
  'Meals, water, ordinary rest, toilets, washing, period supplies and medical care are available without spending spare time.'
];
