/* Pure game state and rules. No DOM or storage. */
const Engine=(()=>{
 const names=['Physical','Emotional','Social','Cognitive'];
 const clamp=x=>Math.max(0,Math.min(10,x));
 const clone=x=>JSON.parse(JSON.stringify(x));
 function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function deck(all,first=false,custom=false,rng=Math.random){
   const cats=shuffle(['opportunity','routine','body','relationship','emotion','media','outside'],rng);
   if(first){cats.splice(cats.indexOf('opportunity'),1);cats.unshift('opportunity')}
   let cards=cats.map(c=>shuffle(all.filter(e=>e[1]===c),rng)[0]);
   if(first)cards[0]=all.find(e=>e[0]==='invite');
   if(custom){let extra=shuffle(all.filter(e=>e[1]==='custom'),rng);if(extra.length)cards[cards[3][1]==='outside'?4:3]=extra[0]}
   return clone(cards);
 }
 function change(s,delta){let actual=s.stats.map((n,i)=>clamp(n+(delta[i]>0&&n>=7?Math.min(1,delta[i]):delta[i]))-n);s.stats=s.stats.map((n,i)=>n+actual[i]);return actual}
 function log(s,kind,title,explanation,delta=V){const entry={day:s.day,kind,title,explanation,delta:[...delta]};s.log.push(entry);return entry}
 function effect(s,kind,title,explanation,delta){return log(s,kind,title,explanation,change(s,delta))}
 function goal(s,tags){if((tags||[]).includes(s.goal)&&!s.goalDays.includes(s.day))s.goalDays.push(s.day)}
 function queue(s,delta,explanation,title){if(delta)s.pending.push({delta,explanation,title})}
 function begin(s){s.phase='event';s.used=[];s.supportSeen=false;s.budget=s.mode==='challenge'&&[3,5].includes(s.day)?2:3;s.time=s.budget;s.dayNotes=[];
   if(s.day>1){let settle=s.stats.map(n=>n>7?-2:n>3?-1:0);if(settle.some(Boolean))s.dayNotes.push(effect(s,'settle','A new day','Ordinary daily demands use some of yesterday’s support. Wellbeing naturally changes.',settle));
   for(const p of s.pending)s.dayNotes.push(effect(s,'chain',p.title,p.explanation,p.delta));s.pending=[];
   // One crossover per day, selected from the most strained area. No stacking spiral.
   let idx=s.stats.indexOf(Math.min(...s.stats));if(s.stats[idx]<=3){let links=[ [0,0,0,-1], [0,0,0,-1], [0,-1,0,0], [0,-1,0,0] ];let why=['Low energy may make it harder to concentrate.','Strong feelings may make it harder to concentrate.','Feeling disconnected may affect mood.','Difficulty concentrating may bring frustration.'];let dest=[3,3,1,1][idx];s.dayNotes.push(effect(s,'chain',names[idx]+' → '+names[dest],why[idx],links[idx]));}}
   let e=s.deck[s.day-1];if(e[4].some(Boolean)||e[5])s.dayNotes.push(effect(s,'circumstance',e[2],e[5],e[4]));
 }
 function startExact(char,mode,cards){let s={version:1,character:clone(char),mode,goal:char[4+1],goalDays:[],stats:[...char[4]],deck:clone(cards),day:1,phase:'event',time:0,budget:0,used:[],pending:[],log:[],dayNotes:[],last:null,supportSeen:false,reflection:['','','']};begin(s);return s}
 function start(char,mode,all,first,custom,rng){return startExact(char,mode,deck(all,first,custom,rng))}
 function choose(s,i){if(s.phase!=='event')return false;let e=s.deck[s.day-1],c=e[6][i];if(!c||c[1]>s.time)return false;s.time-=c[1];s.last=effect(s,'decision',c[0],c[3],c[2]);queue(s,c[4],c[5],e[2]);goal(s,c[6]);s.last.tomorrow=c[5]||'';s.phase='feedback';return true}
 function pass(s){if(s.phase!=='event')return false;let e=s.deck[s.day-1]; // Leave the unavoidable event in history; no extra effect for passing.
   s.last=log(s,'pass','Card passed','You can choose not to explore this situation. No extra effect.');s.phase='feedback';return true}
 function plan(s){if(s.phase!=='feedback')return false;s.phase='plan';return true}
 function activity(s,id){if(s.phase!=='plan'||s.time<1||s.used.includes(id))return false;let a=ACTIVITIES.find(a=>a[0]===id);if(!a)return false;s.time--;s.used.push(id);s.last=effect(s,'activity',a[2],a[4],a[3]);goal(s,[a[5]]);queue(s,a[6],a[7],a[2]);s.last.tomorrow=a[7]||'';return true}
 function support(s){if(s.supportSeen)return;s.supportSeen=true;log(s,'support','Explored support','A trusted adult can help with practical needs, safety, information or listening. No time cost.');}
 function next(s){if(s.phase!=='plan')return false;if(s.day===7){s.phase='summary';return true}s.day++;begin(s);s.last=null;return true}
 function report(s){return {character:s.character[1],mode:s.mode,goal:s.goal,goalDays:s.goalDays.length,stats:[...s.stats],log:clone(s.log),pending:clone(s.pending),reflection:[...s.reflection]}}
 return {names,clamp,shuffle,deck,start,startExact,choose,pass,plan,activity,support,next,report};
})();
