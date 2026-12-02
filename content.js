/* BALANCE — original fictional content. All numbers are invented game effects.
   Vector order: physical, emotional, social, cognitive. Cost = discretionary time.
   Choice: [label,cost,delta,explanation,optional tomorrow delta, tomorrow explanation,goal tags].
   Event: [id, category, title, situation, unavoidable delta, explanation, choices, support note]. */
const V=[0,0,0,0];
const EVENTS=[
['invite','opportunity','The game night','Friends are playing a favourite online game tonight. Tomorrow there is an early activity. Keep some time for the rest of the evening.',V,'',[
['Play until the group finishes',2,[-1,1,2,0],'Shared fun builds connection; a late night can reduce rest.',[-2,0,0,-1],'Less sleep may make tomorrow tiring and harder to focus.',['friends']],
['Join for one match, then leave',1,[0,1,1,0],'A time limit makes space for both connection and other plans.',null,'',['friends']],
['Make a plan to play another day',0,[0,-1,0,1],'Missing out can feel disappointing, but planning protects time tonight.',[0,1,1,0],'In this story, a friend agrees to play another day.']], 'A boundary can be friendly. Friends should respect a decision to leave.'],
['club','opportunity','A new club','A friend invites the character to try a new art club. The character has never done anything like it.',V,'',[
['Try the whole session',2,[0,2,1,1],'Trying something new can bring enjoyment, connection and learning.',null,'',['hobby','friends']],
['Visit briefly with a friend',1,[0,1,2,0],'A familiar person can make a new situation easier.',null,'',['friends']],
['Ask about next week and keep today free',0,[0,0,0,1],'Getting information now leaves room for existing plans.']], 'New experiences can be exciting and uncomfortable at the same time.'],
['team','opportunity','A team needs one more','A friendly team needs another player at lunchtime and after school. The character also wanted a quiet afternoon.',V,'',[
['Join both sessions',2,[2,1,2,0],'Movement and teamwork can feel good, but this takes most of the free time.',[-1,0,0,0],'Extra activity may leave the body needing recovery.',['friends','hobby']],
['Join just at lunchtime',1,[1,1,1,0],'A shorter session offers movement and connection while leaving time.',null,'',['friends']],
['Cheer them on and keep afternoon plans',0,[0,0,1,0],'Supporting others can strengthen connection without joining every activity.']], 'Movement can look different for different bodies and abilities.'],
['kindness','opportunity','An unexpected kindness','A classmate notices the character is sitting alone and invites them to join a group.',[0,1,1,0],'Being welcomed can feel good. This happened without the character planning it.',[
['Join their activity',1,[0,1,2,0],'Accepting an invitation can help a friendship grow.',null,'',['friends']],
['Chat briefly, then return to a favourite hobby',1,[0,2,1,0],'Enjoyment and connection can both fit into a short visit.',null,'',['hobby']],
['Thank them and arrange another time',0,[0,0,1,0],'A friendly response keeps the invitation open while respecting personal space.']], 'No one has to accept every invitation to be a good friend.'],
['lead','opportunity','A chance to lead','The teacher offers a chance to help organise a class event. The character is excited but a little nervous.',V,'',[
['Lead the whole task',2,[0,1,2,2],'Responsibility can build skills and connection.',[0,-1,0,0],'Extra responsibility may bring some pressure tomorrow.',['project']],
['Share the role with a partner',1,[0,1,1,1],'Sharing responsibility makes the task more manageable.',null,'',['project','friends']],
['Help with one small job',0,[0,1,1,0],'A smaller contribution can still be useful and meaningful.']], 'A little nervousness can be a sign that something matters.'],
['library','opportunity','A quiet discovery','The library has a new book or puzzle the character really wants to try. A friend is waiting outside.',V,'',[
['Explore together',1,[0,1,2,1],'Shared interests can build knowledge and friendships.',null,'',['friends','hobby']],
['Spend a longer time exploring alone',2,[0,2,0,2],'Enjoying time alone can help thinking and relaxation.',null,'',['hobby']],
['Borrow it for later',0,[0,0,0,1],'Making a plan protects future enjoyment without using much time now.']], 'Being alone by choice is different from feeling lonely.'],
['deadline','routine','The project deadline','A school project is due soon. The character has a good idea but still needs to organise the work.',V,'',[
['Finish a large part tonight',2,[0,-1,0,2],'Focused work can build understanding, though a long session may feel tiring.',[0,1,0,1],'Having work ready may reduce pressure tomorrow.',['project']],
['Work on one small section',1,[0,1,0,1],'A manageable step can build confidence and leave time for other needs.',null,'',['project']],
['Ask the teacher for a clearer plan',0,[0,1,0,1],'Clarifying expectations can reduce uncertainty.',null,'',['project']]], 'Asking questions is part of learning, not a sign of failure.'],
['hunger','routine','A busy afternoon','After school the character feels hungry. There is a hobby to practise and a friend to meet.',[-1,0,0,-1],'Hunger may make it harder to concentrate.',[
['Have a snack with the friend',1,[2,1,1,1],'Food gives the body energy and eating together can be enjoyable.',null,'',['friends']],
['Eat and then practise the hobby',1,[2,1,0,1],'Meeting a body need can help the character enjoy and focus on the hobby.',null,'',['hobby']],
['Have a quick snack now, keep the afternoon flexible',0,[1,0,0,1],'Even a short pause can help; more time remains for other plans.']], 'Food and water are needs, not rewards. Eating enough matters during growth.'],
['home','routine','More responsibility','A caregiver asks the character to help prepare for a family gathering. The character has other plans too.',V,'',[
['Help with the whole preparation',2,[0,1,2,1],'Contributing can build skills and family connection, but it uses time.',null,'',['friends']],
['Agree on one specific job',1,[0,1,1,1],'A clear agreement balances growing independence and responsibility.'],
['Discuss a different time to help',0,[0,0,0,1],'Negotiating a plan may help both people understand the priorities.',[0,0,1,0],'In this story, the caregiver agrees to a later time.']], 'Caregivers can set reasonable responsibilities. It is also okay to ask for help or discuss timing.'],
['screens','routine','The creative rabbit hole','The character is making a digital animation and is enjoying it so much that time is passing quickly.',V,'',[
['Keep creating for a long session',2,[-1,2,0,2],'Creative screen time can be rewarding; sitting for a long time may feel uncomfortable.',null,'',['hobby','project']],
['Set a stopping point and take a movement break',1,[1,1,0,1],'A break can support comfort and concentration without ending the hobby.',null,'',['hobby']],
['Save the work and switch to something else',0,[0,0,0,1],'Stopping at a useful point can make returning easier.']], 'Screen use is not all the same. Purpose, timing and breaks matter.'],
['morning','routine','A rushed morning','The character woke up late after a noisy night. The bag is not ready and the bus leaves soon.',[-1,0,0,-1],'The noisy night was not a choice; tiredness can affect focus.',[
['Ask a caregiver to help pack while getting ready',0,[1,1,0,1],'Sharing a task can reduce pressure and help meet basic needs.'],
['Get ready and ask the school for help with missing supplies',0,[1,0,0,1],'A backup plan can reduce worry without skipping care.'],
['Plan a calmer evening routine later',1,[1,1,0,1],'Preparing ahead may reduce tomorrow’s rush.',[0,0,0,1],'The bag is ready the next morning.']], 'Basic care is always available in the game. Real people may need support accessing it.'],
['practice','routine','Practice or pause?','The character wants to improve at an instrument. Practice is going slowly and frustration is building.',V,'',[
['Practise a smaller section with a break',1,[0,1,0,2],'Breaking a task into pieces can support learning and confidence.',null,'',['hobby']],
['Keep working on the difficult part',2,[0,-1,0,2],'Persistence may improve a skill, but frustration can grow.',null,'',['hobby']],
['Ask for a tip and return to it tomorrow',0,[0,1,0,1],'Feedback may make the next attempt easier.',[0,0,0,1],'A useful tip gives the character a clearer starting point.']], 'Resilience can mean changing a strategy, not just trying harder.'],
['sweat','body','After PE','The character notices stronger body odour after PE and feels a little self-conscious.',V,'',[
['Wash and change into a fresh shirt',1,[2,1,0,0],'Personal care can support physical comfort and confidence.'],
['Use a clean change and ask about a regular care routine',0,[1,1,0,1],'Knowing what to do next can reduce uncertainty.'],
['Use the available washroom now and pack supplies later',1,[1,1,0,1],'Planning for changing needs can make future routines easier.',[1,0,0,0],'The character has fresh supplies ready the next day.']], 'Sweating and body odour are normal. Washing and deodorant can help; nobody deserves teasing.'],
['acne','body','Picture day','A new pimple appears before class photos. The character feels unsure about being photographed.',[0,-1,0,0],'In this story the character feels self-conscious; acne itself is not a wellbeing penalty.',[
['Take the photo and focus on the memory',0,[0,1,1,0],'A photograph can be about experiences, not appearance.'],
['Use a gentle skin-care routine and take the photo',1,[1,1,0,0],'Gentle care may help comfort without needing to change how the body looks today.'],
['Ask a trusted adult about skin care and photo choices',0,[0,1,0,1],'Useful information and support may reduce worry.']], 'Acne is common during puberty. If it is painful or concerning, a trusted adult or health professional can help.'],
['period','body','A period at school','A period starts unexpectedly. The character has no supplies in their bag and wants privacy.',V,'',[
['Ask the school nurse for supplies',0,[2,1,0,1],'Access to supplies can support comfort and reassurance.'],
['Ask a trusted friend to help find supplies and an adult',0,[1,1,2,0],'A supportive friend can make it easier to ask for practical help.',null,'',['friends']],
['Tell a trusted teacher privately and make a kit later',1,[2,1,0,1],'Getting supplies now and planning ahead may reduce uncertainty.',[0,0,0,1],'The kit is ready for future needs.']], 'Menstruation is a normal body process. Supplies and privacy should be available without earning game points.'],
['voice','body','A voice surprise','The character’s voice cracks while reading aloud. A few classmates are surprised. The character wants to continue.',V,'',[
['Take a moment and continue',0,[0,1,0,1],'A brief pause and constructive thinking may help someone refocus.'],
['Ask to read a shorter part today',0,[0,1,0,1],'Adjusting a challenge can protect confidence while still participating.'],
['Practise later with a supportive friend',1,[0,1,2,1],'Supportive practice can build confidence and connection.',null,'',['friends','project']]], 'Voice changes are a normal part of puberty for many people. They do not show skill or maturity.'],
['growth','body','Growing at different speeds','Two friends are growing at different speeds. The character wonders whether their own development is normal.',V,'',[
['Look at a reliable puberty resource',1,[0,1,0,2],'Accurate information can reduce worry and improve understanding.'],
['Ask a trusted adult or health professional',0,[0,1,0,1],'Support can help answer questions about individual development.'],
['Enjoy an activity that is not about appearance',1,[0,2,1,0],'Focusing on interests can remind someone that bodies are only one part of identity.',null,'',['hobby']]], 'Puberty timing and changes vary. Comparing bodies is not a reliable way to judge health.'],
['cramps','body','A change of plan','The character has menstrual cramps before a favourite activity and feels uncomfortable.',[-1,0,0,0],'Some people experience cramps. Discomfort is not a failure or a choice.',[
['Rest and use a warm compress with adult help',1,[2,1,0,0],'Warmth and rest may ease discomfort.'],
['Ask an adult about taking part in a gentler way',0,[1,1,1,0],'Adapting an activity can protect comfort and connection.'],
['Tell a trusted adult and make a different plan',0,[1,1,0,1],'Support can help the character decide what feels manageable.']], 'Severe or worrying pain deserves help from a trusted adult and healthcare professional.'],
['friend','relationship','Two invitations','Two friends invite the character to different activities at the same time. Both sound fun.',V,'',[
['Choose one and arrange another time with the other',1,[0,1,2,0],'A clear plan can protect friendships and avoid overcommitting.',null,'',['friends']],
['See if both friends want to meet together',2,[0,1,3,0],'Combining plans can build connection, but it uses more time.',null,'',['friends']],
['Keep the afternoon free and explain why',0,[0,1,0,0],'Personal space can be useful; communicating helps others understand.']], 'Friends can have different interests and do not have to spend all their time together.'],
['message','relationship','The unread message','A friend has not replied to a message. The character worries the friend is upset, but does not know why.',[0,-1,0,0],'Uncertainty can bring worry.',[
['Ask calmly tomorrow',0,[0,1,0,1],'Checking an assumption can prevent misunderstandings.',[0,1,1,0],'The friend explains they were busy.'],
['Put the device away and enjoy another activity',1,[0,2,0,0],'Redirecting attention may reduce worry while waiting.',null,'',['hobby']],
['Talk through the worry with a trusted person',0,[0,1,1,1],'Another perspective can help separate facts from guesses.']], 'Constructive thinking does not mean pretending everything is fine; it means considering other explanations.'],
['privacy','relationship','The shared photo','Someone posts a photo of the character without permission. The character feels uncomfortable.',[0,-2,-1,0],'The other person chose to share it; the character did not cause the situation.',[
['Ask a trusted adult to help get it removed',0,[0,2,1,1],'Support can help protect privacy and reduce pressure.'],
['Ask the person to remove it, with adult backup available',0,[0,1,1,1],'A clear boundary can explain what needs to change.'],
['Step away and report the post with adult help',0,[0,2,0,1],'Taking space and getting support can help someone feel safer.']], 'Permission matters. Nobody is responsible for someone else sharing their photo without consent.'],
['borrow','relationship','The missing marker','A friend borrowed a favourite marker without asking. The character feels annoyed.',[0,-1,0,0],'A boundary was crossed; annoyance can signal a need.',[
['Ask for it back and explain the boundary',0,[0,1,1,1],'Clear communication can protect the item and the relationship.'],
['Take a short calming break, then talk',1,[0,2,1,0],'A pause may make it easier to choose respectful words.'],
['Ask an adult to help with the conversation',0,[0,1,1,1],'A trusted adult can help if talking alone feels difficult.']], 'Borrowing needs permission. Saying no respectfully is allowed.'],
['peer','relationship','Everyone is joining','A group wants the character to join an activity that sounds uncomfortable. A friend says, “Come on, everyone is doing it.”',V,'',[
['Say no and suggest a different activity',0,[0,1,1,1],'A boundary protects choice; an alternative may keep the connection.'],
['Find a friend who also wants to do something else',1,[0,1,2,0],'Supportive peers can make it easier to resist pressure.',null,'',['friends']],
['Leave the group and speak with a trusted adult',0,[0,2,0,1],'Getting help can be useful when pressure continues.']], 'No one owes participation to a group. If pressure becomes bullying, adults should help.'],
['repair','relationship','A joke went wrong','The character made a joke that hurt a friend’s feelings. The friend is quiet now.',[0,-1,-1,0],'A misunderstanding can affect both people.',[
['Apologise and listen to the friend',1,[0,1,2,1],'Taking responsibility and listening may begin repair.',null,'',['friends']],
['Ask for time to calm down, then apologise',0,[0,1,0,1],'Space can help the character choose thoughtful words.',[0,0,2,0],'The character follows through with an apology tomorrow.'],
['Ask an adult to help them talk',0,[0,1,1,1],'A neutral helper may make a difficult conversation easier.']], 'An apology does not require the other person to forgive immediately.'],
['presentation','emotion','The presentation','Tomorrow the character will speak to the class. They feel nervous because they care about doing well.',[0,-1,0,0],'Nervousness is a common response to a challenge.',[
['Practise with a friendly listener',1,[0,1,1,2],'Feedback and practice may build confidence.',null,'',['project','friends']],
['Make a short cue card and do something relaxing',1,[0,2,0,1],'A simple plan and a break may reduce pressure.',null,'',['project']],
['Ask about a smaller presentation or other support',0,[0,1,0,1],'Adjusting the task can make participation more manageable.']], 'Feeling worried is not a mistake. Different strategies suit different situations.'],
['loss','emotion','A disappointing result','The character did not make the team they hoped to join. They feel disappointed.',[0,-2,0,0],'The selection result is outside the character’s control.',[
['Talk to a trusted person and take some space',1,[0,2,1,0],'Being heard can help someone cope without rushing to feel better.'],
['Ask for feedback and plan a future attempt',1,[0,1,0,2],'Useful feedback can turn disappointment into a next step.',null,'',['hobby']],
['Try another activity for now',0,[0,1,0,0],'Choosing a different focus can help while feelings settle.']], 'Sadness can show that something matters. No one needs to feel better immediately.'],
['anger','emotion','The unfair call','During a game, a referee makes a call the character thinks is unfair. Their heart is racing.',[0,-1,0,0],'Anger can signal that something feels unfair.',[
['Pause, breathe, then ask about the rule',1,[0,2,1,1],'Calming the body may help the character explain their concern.'],
['Ask the coach to help resolve the problem',0,[0,1,1,1],'A trusted adult can help everyone understand the rule.'],
['Take a break from the game',0,[1,1,0,0],'Stepping away can give strong feelings time to settle.']], 'Feeling angry is normal. It is possible to stand up for fairness without hurting anyone.'],
['overload','emotion','Too many things','The character has several small tasks to finish and is not sure where to begin.',[0,-1,0,-1],'Many demands can make thinking and planning harder.',[
['Choose one task and finish it',1,[0,1,0,2],'A manageable step can reduce uncertainty.',null,'',['project']],
['Ask someone to help make a plan',0,[0,1,1,1],'Support can make a difficult situation easier to organise.'],
['Take a short quiet break before starting',1,[1,2,0,1],'Resting attention may make it easier to return to a task.']], 'Strong feelings can be useful signals that a plan needs to change.'],
['identity','emotion','A changing interest','The character no longer enjoys an activity that used to be their favourite. Friends still love it.',V,'',[
['Try a different hobby today',1,[0,2,0,1],'Exploring interests can help someone learn about their identity.',null,'',['hobby']],
['Tell friends and join a shorter session',1,[0,1,2,0],'Honesty and shared time can help a changing friendship.',null,'',['friends']],
['Take time to decide without making a big announcement',0,[0,1,0,1],'A little reflection can make it easier to understand changing preferences.']], 'Interests can change as people grow. Nobody has to keep liking the same things.'],
['claim','media','The miracle product','A video claims one skin product works for everyone during puberty. The creator is paid to promote it.',V,'',[
['Compare the claim with a public health resource',1,[0,1,0,2],'Independent information can help separate evidence from advertising.'],
['Ask a trusted adult or health professional',0,[0,1,0,1],'A reliable person can help the character check whether the claim is useful.'],
['Scroll past and keep using the usual care routine',0,[0,0,0,1],'Not acting on an unverified claim protects the character from pressure.']], 'A paid promotion is not proof. Bodies respond differently to products.'],
['filter','media','The perfect-looking feed','A feed is full of highly edited photos. The character starts comparing their appearance to them.',[0,-1,0,0],'Repeated comparisons may affect how someone feels.',[
['Look for clues that the images were edited',1,[0,1,0,2],'Understanding how media is made can change how we interpret it.'],
['Mute the account and explore a favourite interest',0,[0,1,0,1],'Changing what appears in a feed may reduce unwanted comparisons.',null,'',['hobby']],
['Talk with a trusted person about the messages',0,[0,1,1,1],'Another perspective can help question unrealistic expectations.']], 'Appearance does not determine worth or health. Images may be selected, posed or edited.'],
['trend','media','A popular challenge','A creator suggests everyone should spend an entire evening following a new dance trend. It looks fun, but the character has other plans.',V,'',[
['Try a short version with friends',1,[1,1,1,0],'Movement and fun can support wellbeing without taking the whole evening.',null,'',['friends','hobby']],
['Make up a different dance',2,[2,2,0,1],'Creating something can be rewarding, though it takes time.',null,'',['hobby']],
['Enjoy watching and keep the original plans',0,[0,1,0,0],'Enjoying media does not mean copying every suggestion.']], 'Peer and media influence can be positive, negative or mixed.'],
['rain','outside','Plans washed away','Heavy rain cancels an outdoor activity the character was looking forward to.',[0,-1,0,0],'Weather is outside the character’s control.',[
['Find a safe indoor way to move',1,[2,1,0,0],'Changing a plan can still provide movement and enjoyment.'],
['Invite a friend to do an indoor hobby',2,[0,2,2,0],'A new shared plan may turn disappointment into connection.',null,'',['friends','hobby']],
['Use the unexpected free time for a different priority',0,[0,1,0,1],'Flexible thinking can create an opportunity.']], 'A changed plan is not a personal failure.'],
['move','outside','A friend is moving','A close friend tells the character they will move to another country. Both feel sad.',[0,-2,-1,0],'The move is outside the character’s control. Sadness makes sense.',[
['Make a memory together',2,[0,2,2,0],'Shared time may help both friends feel connected.',null,'',['friends']],
['Plan a way to stay in touch with caregiver help',1,[0,1,1,1],'A realistic plan can protect connection across distance.',null,'',['friends']],
['Talk to a trusted person about the feelings',0,[0,1,1,0],'Support can help someone cope, even when the change cannot be stopped.']], 'Friendships can change over time. Missing someone is normal.'],
['ill','outside','An unexpected illness','The character wakes up feeling unwell. An adult helps them stay home and rest.',[-2,-1,0,0],'Illness is not evidence of poor decisions.',[
['Rest and enjoy a quiet hobby if comfortable',1,[2,1,0,0],'Recovery and enjoyable quiet activities may help.',null,'',['hobby']],
['Ask an adult to update friends and school',0,[1,1,1,1],'Support can reduce worry about missed activities.'],
['Rest and plan how to catch up later with help',0,[2,0,0,1],'A flexible plan allows recovery without needing to work while unwell.']], 'When ill, follow trusted adult and healthcare advice. Essential care never costs game time.'],
['schedule','outside','A surprise schedule change','A family appointment takes some of the afternoon. The character had planned to meet a friend.',[0,-1,0,0],'Family schedules sometimes change without the character choosing them.',[
['Let the friend know and arrange another time',0,[0,1,1,1],'Communication can protect a friendship when plans change.'],
['Bring a quiet hobby for the waiting time',1,[0,2,0,0],'A flexible activity can make waiting more enjoyable.',null,'',['hobby']],
['Ask a caregiver for help making a new plan',0,[0,1,1,1],'Sharing the problem can make it easier to organise.']], 'Children do not control every family commitment.'],
['gift','outside','A welcome surprise','A family member or caregiver unexpectedly makes time to do something the character enjoys.',[0,1,1,0],'Other people’s choices can positively influence wellbeing.',[
['Enjoy the whole afternoon together',2,[0,2,2,0],'Shared experiences may strengthen connection.',null,'',['friends']],
['Spend a short time together, then return to a goal',1,[0,1,1,1],'Enjoying a surprise and keeping a plan can both matter.',null,'',['friends']],
['Thank them and make another plan together',0,[0,1,1,0],'Expressing appreciation can support relationships.']], 'Support can come from many kinds of families and trusted people.'],
['noise','outside','A noisy night','Construction noise kept the character awake. Today they feel tired and find schoolwork difficult.',[-2,0,0,-1],'The noise was outside the character’s control; lost sleep may affect focus.',[
['Make the afternoon quieter and rest',1,[2,1,0,1],'Extra recovery time may help the body and attention.'],
['Ask the teacher to help prioritise work',0,[0,1,0,2],'A realistic learning plan can reduce pressure.'],
['Spend a short time with a supportive friend',1,[0,2,2,0],'Connection can support feelings even when tiredness remains.',null,'',['friends']]], 'Tiredness can have many causes. A trusted adult can help if sleep difficulties continue.']
];
const ACTIVITIES=[
['rest','🌙','Quiet recovery',[2,1,0,0],'Rest or quiet time may help the body recover and feelings settle.'],
['move','⚽','Move in a way you enjoy',[2,1,0,0],'Movement can help energy and mood. Adapt it to comfort and ability.','hobby'],
['connect','🫶','Connect with someone',[0,1,2,0],'Shared time and listening can build belonging.','friends'],
['focus','🧩','Work on a small task',[0,0,0,2],'A manageable task can help understanding and planning.','project'],
['create','🎨','Enjoy a hobby',[0,2,0,1],'Creative or enjoyable activities can help mood and thinking.','hobby'],
['prepare','🎒','Prepare for tomorrow',[0,0,0,1],'Organising supplies and tasks may reduce tomorrow’s pressure.','project',[0,1,0,1],'Being prepared may make the next day feel more manageable.'],
['calm','🌿','Pause and reset',[0,2,0,1],'Noticing feelings and calming the body may help someone think more clearly.'],
['care','💧','Extra personal care',[2,0,0,0],'Extra time for comfort and personal care can be helpful when needs change.']
];
const CHARACTERS=[
['ari','Ari','🎧','Ari loves making music and has a busy week ahead.',[4,5,6,5],'hobby'],
['sam','Sam','🧩','Sam has a school project and wants to feel more prepared.',[6,4,5,4],'project'],
['mika','Mika','🌱','Mika recently joined a new school and wants to make connections.',[6,5,3,6],'friends'],
['jay','Jay','🎮','Jay enjoys online games and has several different interests.',[5,6,6,4],'hobby'],
['noor','Noor','📚','Noor is learning a new skill while adjusting to a different family routine.',[5,4,5,6],'project']
];
const GOALS={hobby:['Explore a hobby','Make time for an interest on 3 different days.'],project:['Make steady progress','Take a step on a task or project on 3 different days.'],friends:['Build connections','Make time for meaningful connection on 3 different days.']};
const CATEGORIES={opportunity:['Opportunity','✨'],routine:['Everyday life','🗓️'],body:['Growing & changing','🌱'],relationship:['Relationships','💬'],emotion:['Feelings & thinking','🌊'],media:['Media & influence','📱'],outside:['Life happens','☁️'],custom:['Your deck','🃏']};
