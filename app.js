// RecallDeck — flashcards & spaced-repetition study platform (front-end, localStorage)
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('rd_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('rd_'+k,JSON.stringify(v))}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
async function hashPw(pw,salt){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}

// ---------- Built-in deck library: 12 decks x 10 cards ----------
const DECKS=[
{id:'spanish',title:'Spanish Essentials A1',cat:'Languages',img:'images/language.jpg',level:'Beginner',author:'Lucía Fernández',learners:48210,rating:4.9,desc:'The 500 most useful Spanish words and phrases, starting with greetings, food, travel and everyday verbs.',cards:[['Hello / Good morning','Hola / Buenos días'],['Thank you very much','Muchas gracias'],['Where is the station?','¿Dónde está la estación?'],['I would like water, please','Quisiera agua, por favor'],['How much does it cost?','¿Cuánto cuesta?'],['I am learning Spanish','Estoy aprendiendo español'],['See you tomorrow','Hasta mañana'],['The bill, please','La cuenta, por favor'],['I do not understand','No entiendo'],['Happy birthday!','¡Feliz cumpleaños!']]},
{id:'gre',title:'GRE Power Vocabulary',cat:'Exams',img:'images/books.jpg',level:'Advanced',author:'Dr. Hannah Cole',learners:31940,rating:4.8,desc:'High-frequency GRE words with memory hooks, synonyms and example sentences for test day.',cards:[['Abate','To become less intense — "The storm suddenly abated."'],['Candid','Truthful and straightforward; frank.'],['Diligent','Showing steady, earnest effort.'],['Ephemeral','Lasting a very short time.'],['Fortuitous','Happening by lucky chance.'],['Gregarious','Fond of company; sociable.'],['Hinder','To create difficulties; to obstruct.'],['Inevitable','Certain to happen; unavoidable.'],['Juxtapose','To place side by side for contrast.'],['Keen','Eager; sharp (of mind or sense).']]},
{id:'anatomy',title:'Human Anatomy Basics',cat:'Medicine',img:'images/science.jpg',level:'Intermediate',author:'Dr. Arif Rahman',learners:27650,rating:4.9,desc:'Bones, muscles, organs and systems — the foundation deck for nursing and medical students.',cards:[['Largest organ of the body?','The skin'],['How many bones in an adult?','206 bones'],['Which chamber pumps blood to the body?','Left ventricle'],['Longest bone in the body?','Femur (thigh bone)'],['Where is insulin produced?','Pancreas (islets of Langerhans)'],['Main muscle of breathing?','Diaphragm'],['How many pairs of ribs?','12 pairs'],['Smallest bone in the body?','Stapes (in the ear)'],['Which organ filters blood to make urine?','Kidneys'],['Part of brain controlling balance?','Cerebellum']]},
{id:'capitals',title:'World Capitals Master',cat:'Geography',img:'images/library.jpg',level:'Beginner',author:'GeoQuiz Team',learners:52180,rating:4.7,desc:'Every sovereign capital, grouped by continent with flag and river memory clues.',cards:[['Capital of Japan?','Tokyo'],['Capital of Australia?','Canberra'],['Capital of Canada?','Ottawa'],['Capital of Brazil?','Brasília'],['Capital of Egypt?','Cairo'],['Capital of Norway?','Oslo'],['Capital of Kenya?','Nairobi'],['Capital of Thailand?','Bangkok'],['Capital of Argentina?','Buenos Aires'],['Capital of Iceland?','Reykjavík']]},
{id:'chemistry',title:'Chemistry Foundations',cat:'Science',img:'images/science.jpg',level:'Intermediate',author:'Prof. Meera Nair',learners:19870,rating:4.8,desc:'Elements, bonds, acids and the periodic table — SSC, HSC and first-year university ready.',cards:[['Chemical symbol for gold?','Au'],['pH of a neutral solution?','7'],['Atomic number of carbon?','6'],['Formula for table salt?','NaCl'],['Gas plants absorb for photosynthesis?','Carbon dioxide (CO₂)'],['Most abundant element in the universe?','Hydrogen'],['H₂SO₄ is which acid?','Sulfuric acid'],['Charge of an electron?','Negative (−1)'],['Symbol for potassium?','K'],['Water is made of hydrogen and…?','Oxygen (H₂O)']]},
{id:'physics',title:'Physics Formulas Sprint',cat:'Science',img:'images/focus.jpg',level:'Intermediate',author:'Engr. Tanvir Islam',learners:22410,rating:4.8,desc:'Mechanics, electricity and waves — every formula you need, one flip at a time.',cards:[['Force = ?','F = m × a (mass × acceleration)'],['Speed of light in vacuum?','3 × 10⁸ m/s'],['Ohm’s law?','V = I × R'],['Kinetic energy = ?','½mv²'],['Acceleration due to gravity (Earth)?','9.8 m/s²'],['Unit of power?','Watt (W)'],['Pressure = ?','Force ÷ Area'],['Frequency unit?','Hertz (Hz)'],['Work done = ?','Force × distance'],['Density = ?','Mass ÷ Volume']]},
{id:'javascript',title:'JavaScript Interview Cards',cat:'Technology',img:'images/desk.jpg',level:'Advanced',author:'Sarah Kim',learners:41320,rating:4.9,desc:'Closures, promises, the event loop and the questions interviewers actually ask.',cards:[['What is a closure?','A function that remembers variables from its outer scope.'],['== vs === ?','== compares with type coercion; === compares type and value.'],['What does const prevent?','Reassignment of the binding (object contents can still change).'],['Promise states?','Pending, fulfilled, rejected.'],['What is hoisting?','Declarations are moved to the top of their scope before execution.'],['Array method to transform each item?','map()'],['What is the event loop?','It moves queued callbacks to the call stack when it is empty.'],['null vs undefined?','null = intentional empty value; undefined = not assigned.'],['Arrow function this?','It inherits this from the surrounding scope.'],['JSON.parse does what?','Converts a JSON string into a JavaScript value.']]},
{id:'history',title:'World History Turning Points',cat:'History',img:'images/notes.jpg',level:'Intermediate',author:'Oxford Study Group',learners:15980,rating:4.7,desc:'Dates, treaties and revolutions that shaped the modern world, in chronological decks.',cards:[['First World War began in which year?','1914'],['Bangladesh Liberation War victory day?','16 December 1971'],['Moon landing year?','1969 (Apollo 11)'],['Berlin Wall fell in?','1989'],['Printing press invented by?','Johannes Gutenberg (c. 1440)'],['French Revolution began?','1789'],['India and Pakistan independence year?','1947'],['First Olympic Games (ancient) held where?','Olympia, Greece'],['Roman Empire fell (West) in?','476 AD'],['United Nations founded?','1945']]},
{id:'biology',title:'Biology Cell & Life',cat:'Science',img:'images/study.jpg',level:'Beginner',author:'Dr. Arif Rahman',learners:24760,rating:4.8,desc:'Cells, genetics and ecosystems with labelled-diagram style prompts.',cards:[['Powerhouse of the cell?','Mitochondria'],['DNA shape is called?','Double helix'],['Photosynthesis equation product?','Glucose + oxygen'],['Basic unit of life?','The cell'],['Which blood cells carry oxygen?','Red blood cells'],['Gene is a segment of…?','DNA'],['Organelle where proteins are made?','Ribosome'],['Process plants use to make food?','Photosynthesis'],['Human chromosome number?','46 (23 pairs)'],['Which vitamin does sunlight help make?','Vitamin D']]},
{id:'bangla',title:'Bangla–English Daily Words',cat:'Languages',img:'images/classroom.jpg',level:'Beginner',author:'RecallDeck BD',learners:38740,rating:4.9,desc:'Everyday Bangla words with English meanings and pronunciation — perfect for spoken English practice.',cards:[['ধন্যবাদ','Thank you (dhonnobad)'],['আসসালামু আলাইকুম','Peace be upon you — greeting'],['আপনি কেমন আছেন?','How are you?'],['আমি ভালো আছি','I am well'],['বই','Book (boi)'],['পানি','Water (pani)'],['বিদ্যালয়','School (bidyaloy)'],['ভালোবাসা','Love (bhalobasha)'],['আগামীকাল','Tomorrow (agamikal)'],['শুভ সকাল','Good morning (shubho shokal)']]},
{id:'medical',title:'Medical Terminology Pro',cat:'Medicine',img:'images/student.jpg',level:'Advanced',author:'Dr. Hannah Cole',learners:13250,rating:4.8,desc:'Prefixes, suffixes and root words that unlock thousands of clinical terms.',cards:[['"Cardio-" means?','Heart'],['"-itis" means?','Inflammation'],['"Hyper-" means?','Above normal / excessive'],['"Hypo-" means?','Below normal / deficient'],['"-ectomy" means?','Surgical removal'],['"Neuro-" means?','Nerve / nervous system'],['"-algia" means?','Pain'],['"Hepato-" means?','Liver'],['"-emia" means?','Blood condition'],['"Tachy-" means?','Fast (e.g. tachycardia)']]},
{id:'math',title:'Mental Math & Algebra',cat:'Exams',img:'images/cards.jpg',level:'Intermediate',author:'MathSprint',learners:29830,rating:4.7,desc:'Squares, percentages, algebra identities and shortcuts for BCS, bank and admission tests.',cards:[['15² = ?','225'],['25% of 480 = ?','120'],['(a+b)² = ?','a² + 2ab + b²'],['√144 = ?','12'],['Next prime after 29?','31'],['7 × 8 = ?','56'],['Sum of angles in a triangle?','180°'],['0.75 as a fraction?','3/4'],['x² − 9 factorised?','(x−3)(x+3)'],['1 kilometre = ? metres','1,000 metres']]}
];
const PLANS=[
{name:'Free',price:0,per:'forever',feats:['Unlimited public decks','Spaced repetition (Again/Hard/Good/Easy)','Up to 5 personal decks','Study streaks & basic stats']},
{name:'RecallDeck Plus',price:249,per:'month',feats:['Unlimited personal decks & cards','Advanced stats & retention forecast','CSV / JSON import & export','Offline study mode','Priority support']},
{name:'Classroom',price:999,per:'month',feats:['Everything in Plus for 30 learners','Teacher dashboard & assignments','Shared class decks','Progress reports for guardians','Dedicated support']}];
const PROMOS={'RECALL20':20,'STUDENT10':10,'EID15':15};

// ---------- State helpers ----------
const user=()=>store.get('user',null);
const myDecks=()=>store.get('myDecks',[]);           // custom + saved decks
const progress=()=>store.get('progress',{});          // deckId -> {cardIdx:{ease,interval,due,reps}}
const historyLog=()=>store.get('history',[]);         // {date,reviews,correct}
const favs=()=>store.get('favs',[]);
function allDecks(){return [...DECKS,...myDecks()]}
function findDeck(id){return allDecks().find(d=>d.id===id)}
function todayStr(d=new Date()){return d.toISOString().slice(0,10)}
function dueCount(deck){const p=progress()[deck.id]||{};const t=todayStr();return deck.cards.filter((c,i)=>!p[i]||p[i].due<=t).length}
function mastery(deck){const p=progress()[deck.id]||{};if(!deck.cards.length)return 0;const m=deck.cards.filter((c,i)=>p[i]&&p[i].reps>=3&&p[i].interval>=7).length;return Math.round(m/deck.cards.length*100)}
function streak(){const days=new Set(historyLog().map(h=>h.date));let s=0;const d=new Date();if(!days.has(todayStr(d)))d.setDate(d.getDate()-1);while(days.has(todayStr(d))){s++;d.setDate(d.getDate()-1)}return s}
function totalReviews(){return historyLog().reduce((a,h)=>a+h.reviews,0)}
function retention(){const h=historyLog();const r=h.reduce((a,x)=>a+x.reviews,0),c=h.reduce((a,x)=>a+x.correct,0);return r?Math.round(c/r*100):0}

// ---------- Chrome (header/footer/theme) ----------
function chrome(active){
  const u=user();
  document.documentElement.dataset.theme=store.get('theme','light');
  const head=$('#site-header'),foot=$('#site-footer');
  if(head)head.innerHTML=`<header><div class="wrap nav">
    <a class="logo" href="index.html">Recall<span>Deck</span></a>
    <nav><a href="decks.html">Deck Library</a><a href="create.html">Create Deck</a><a href="stats.html">Stats</a><a href="pricing.html">Pricing</a><a href="about.html">About</a></nav>
    <div class="sp"></div>
    <button class="btn small" id="themeBtn" title="Toggle theme">${store.get('theme','light')==='dark'?'☀ Light':'🌙 Dark'}</button>
    ${u?`<a class="btn small gold" href="dashboard.html">👋 ${esc(u.name.split(' ')[0])}</a><button class="btn small" id="logoutBtn">Log out</button>`
       :`<a class="btn small" href="login.html">Log in</a><a class="btn small primary" href="signup.html">Sign up free</a>`}
  </div></header>`;
  if(foot)foot.innerHTML=`<footer><div class="wrap foot">
    <div><a class="logo" href="index.html">Recall<span>Deck</span></a><p class="muted">Flashcards that remember for you. Spaced repetition, beautiful decks and streaks that keep you coming back — trusted by 380,000+ learners.</p><p class="muted small">Dhaka · London · Toronto<br>hello@recalldeck.app · +880 1700-000000</p></div>
    <div><b>Study</b><a href="decks.html">Deck library</a><a href="create.html">Create a deck</a><a href="stats.html">Your stats</a><a href="pricing.html">Pricing</a></div>
    <div><b>Company</b><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="faq.html">FAQ</a><a href="dashboard.html">Dashboard</a></div>
    <div><b>Account</b><a href="login.html">Log in</a><a href="signup.html">Sign up</a><a href="forgot.html">Forgot password</a></div>
  </div><div class="wrap muted small" style="margin-top:22px">© ${new Date().getFullYear()} RecallDeck Ltd. Learn a little, remember a lot.</div></footer>`;
  const tb=$('#themeBtn');if(tb)tb.onclick=()=>{const n=store.get('theme','light')==='dark'?'light':'dark';store.set('theme',n);chrome(active);if(window.onTheme)onTheme()};
  const lo=$('#logoutBtn');if(lo)lo.onclick=()=>{store.set('user',null);toast('Logged out. See you at your next review!');setTimeout(()=>location.href='index.html',600)};
}
function deckCard(d){
  const fav=favs().includes(d.id),due=dueCount(d),m=mastery(d);
  const tagCls=d.cat==='Languages'?'blue':d.cat==='Medicine'?'coral':d.cat==='Science'?'mint':'';
  return `<article class="card"><img src="${d.img}" alt="${esc(d.title)}"><div class="pad">
    <div class="row"><span class="tag ${tagCls}">${esc(d.cat)}</span><span class="tag">${esc(d.level)}</span><div class="sp"></div>
    <button class="btn small" data-fav="${d.id}" title="Favourite">${fav?'★':'☆'}</button></div>
    <h3>${esc(d.title)}</h3><p class="muted small" style="margin:0">${esc(d.desc)}</p>
    <p class="small" style="margin:0">🃏 ${d.cards.length} cards · ⭐ ${d.rating} · 👥 ${Number(d.learners).toLocaleString()} learners<br>by ${esc(d.author)}</p>
    <div class="small"><b>${due} due today</b> · ${m}% mastered</div><div class="bar"><i style="width:${m}%"></i></div>
    <div class="row" style="margin-top:auto"><a class="btn primary small" href="study.html?id=${d.id}">▶ Study now</a><a class="btn small" href="deck.html?id=${d.id}">View deck</a></div>
  </div></article>`;
}
function bindFavs(root=document){root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{let f=favs();const id=b.dataset.fav;if(f.includes(id)){f=f.filter(x=>x!==id);toast('Removed from favourites')}else{f.push(id);toast('★ Added to favourites')}store.set('favs',f);b.textContent=f.includes(id)?'★':'☆'})}

// ---------- Pages ----------
function pageHome(){
  $('#heroStats').innerHTML=`<div class="stat"><b>${allDecks().length}</b>curated decks</div><div class="stat"><b>${allDecks().reduce((a,d)=>a+d.cards.length,0)}+</b>flashcards</div><div class="stat"><b>🔥 ${streak()}</b>day streak</div><div class="stat"><b>${totalReviews()}</b>reviews done</div>`;
  const featured=[...allDecks()].sort((a,b)=>b.learners-a.learners).slice(0,6);
  $('#featured').innerHTML=featured.map(deckCard).join('');bindFavs();
  const due=allDecks().reduce((a,d)=>a+dueCount(d),0);
  $('#dueBanner').innerHTML=due?`📚 You have <b>${due} cards due</b> across your decks today. <a href="decks.html" style="text-decoration:underline">Start reviewing →</a>`:`🎉 All caught up — no cards due right now.`;
}
function pageDecks(){
  const cats=['All',...new Set(allDecks().map(d=>d.cat))];
  $('#catFilter').innerHTML=cats.map(c=>`<option>${c}</option>`).join('');
  function render(){
    const q=$('#q').value.toLowerCase(),cat=$('#catFilter').value,sort=$('#sort').value,onlyFav=$('#onlyFav').checked;
    let list=allDecks().filter(d=>(cat==='All'||d.cat===cat)&&(!onlyFav||favs().includes(d.id))&&(d.title+' '+d.desc+' '+d.author).toLowerCase().includes(q));
    if(sort==='popular')list.sort((a,b)=>b.learners-a.learners);
    if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);
    if(sort==='cards')list.sort((a,b)=>b.cards.length-a.cards.length);
    if(sort==='due')list.sort((a,b)=>dueCount(b)-dueCount(a));
    if(sort==='az')list.sort((a,b)=>a.title.localeCompare(b.title));
    $('#deckGrid').innerHTML=list.length?list.map(deckCard).join(''):'<p class="muted">No decks match — try another search, or <a href="create.html" style="text-decoration:underline">create your own deck</a>.</p>';
    $('#count').textContent=list.length+' deck'+(list.length===1?'':'s')+' found';
    bindFavs();
  }
  ['q','catFilter','sort','onlyFav'].forEach(id=>$('#'+id).addEventListener('input',render));render();
}
function pageDeck(){
  const id=new URLSearchParams(location.search).get('id'),d=findDeck(id);
  if(!d){$('#deckMain').innerHTML='<div class="panel"><h2>Deck not found</h2><p class="muted">It may have been deleted.</p><a class="btn primary" href="decks.html">Browse decks</a></div>';return}
  document.title=d.title+' — RecallDeck';
  const p=progress()[d.id]||{};
  $('#deckMain').innerHTML=`
   <div class="two" style="align-items:start">
    <div><span class="tag">${esc(d.cat)}</span> <span class="tag blue">${esc(d.level)}</span>
     <h2 style="margin-top:12px">${esc(d.title)}</h2><p class="sub">${esc(d.desc)}</p>
     <p>🃏 <b>${d.cards.length} cards</b> · ⭐ ${d.rating} · 👥 ${Number(d.learners).toLocaleString()} learners · by <b>${esc(d.author)}</b></p>
     <p><b>${dueCount(d)} cards due today</b> · ${mastery(d)}% mastered</p><div class="bar" style="max-width:420px"><i style="width:${mastery(d)}%"></i></div>
     <div class="row" style="margin-top:22px"><a class="btn primary" href="study.html?id=${d.id}">▶ Study ${dueCount(d)} due cards</a>
     <button class="btn" id="favBtn">${favs().includes(d.id)?'★ Favourited':'☆ Favourite'}</button>
     <button class="btn gold" id="exportBtn">⬇ Export CSV</button>
     ${d.custom?`<button class="btn" id="delBtn">🗑 Delete deck</button>`:''}</div>
     <p class="muted small" style="margin-top:16px">How it works: flip each card, then grade yourself Again / Hard / Good / Easy. RecallDeck schedules the next review automatically — easy cards return in weeks, hard ones tomorrow.</p></div>
    <div class="hero-img"><img src="${d.img}" alt="${esc(d.title)}"></div>
   </div>
   <h2 style="margin-top:44px">Cards in this deck</h2>
   <div style="overflow:auto;margin-top:16px"><table><tr><th>#</th><th>Front</th><th>Back</th><th>Status</th><th>Next review</th></tr>
   ${d.cards.map((c,i)=>{const s=p[i];return `<tr><td>${i+1}</td><td>${esc(c[0])}</td><td>${esc(c[1])}</td><td>${!s?'🆕 New':s.reps>=3&&s.interval>=7?'🏆 Mastered':'📖 Learning'}</td><td>${s?s.due:'Today'}</td></tr>`}).join('')}
   </table></div>`;
  $('#favBtn').onclick=()=>{let f=favs();f=f.includes(d.id)?f.filter(x=>x!==d.id):[...f,d.id];store.set('favs',f);pageDeck();toast('Favourites updated')};
  $('#exportBtn').onclick=()=>{const csv='front,back\n'+d.cards.map(c=>`"${c[0].replace(/"/g,'""')}","${c[1].replace(/"/g,'""')}"`).join('\n');download(d.id+'.csv',csv,'text/csv');toast('Deck exported as CSV')};
  const del=$('#delBtn');if(del)del.onclick=()=>{if(confirm('Delete "'+d.title+'" permanently?')){store.set('myDecks',myDecks().filter(x=>x.id!==d.id));toast('Deck deleted');setTimeout(()=>location.href='decks.html',600)}};
}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}

// Study session with SM-2-lite scheduling
function pageStudy(){
  const id=new URLSearchParams(location.search).get('id'),d=findDeck(id);
  if(!d){$('#studyMain').innerHTML='<div class="panel"><h2>Deck not found</h2><a class="btn primary" href="decks.html">Browse decks</a></div>';return}
  document.title='Study: '+d.title+' — RecallDeck';
  const p=progress()[d.id]||{};const t=todayStr();
  let queue=d.cards.map((c,i)=>i).filter(i=>!p[i]||p[i].due<=t);
  if(!queue.length)queue=d.cards.map((c,i)=>i); // practice mode when nothing due
  let pos=0,flipped=false,done=0,correct=0;const started=Date.now();
  function render(){
    if(pos>=queue.length){
      const mins=Math.max(1,Math.round((Date.now()-started)/60000));
      $('#studyMain').innerHTML=`<div class="panel" style="text-align:center;max-width:640px;margin:30px auto">
        <div style="font-size:64px">🏆</div><h2>Session complete!</h2>
        <p class="sub" style="margin:0 auto">You reviewed <b>${done} cards</b> from <b>${esc(d.title)}</b> with <b>${done?Math.round(correct/done*100):0}% recall</b> in about ${mins} min. 🔥 Streak: <b>${streak()} day${streak()===1?'':'s'}</b>.</p>
        <div class="row" style="justify-content:center;margin-top:22px"><a class="btn primary" href="decks.html">Study another deck</a><a class="btn" href="stats.html">See your stats</a><a class="btn gold" href="deck.html?id=${d.id}">Back to deck</a></div></div>`;
      return;
    }
    const i=queue[pos],c=d.cards[i];
    $('#studyMain').innerHTML=`
     <div class="row" style="max-width:680px;margin:0 auto"><a class="btn small" href="deck.html?id=${d.id}">← ${esc(d.title)}</a><div class="sp"></div><b>Card ${pos+1} / ${queue.length}</b></div>
     <div class="bar" style="max-width:680px;margin:14px auto 0"><i style="width:${Math.round(pos/queue.length*100)}%"></i></div>
     <div class="flip-wrap"><div class="flip ${flipped?'flipped':''}" id="flipCard" role="button" aria-label="Flashcard, click to flip">
       <div class="face"><span class="tag">FRONT</span><div class="q" style="margin-top:16px">${esc(c[0])}</div><div class="hint">Click card or press Space to reveal the answer</div></div>
       <div class="face back"><span class="tag">BACK</span><div class="q" style="margin-top:16px">${esc(c[1])}</div><div class="hint">How well did you recall it? Grade below (keys 1–4)</div></div>
     </div></div>
     ${flipped?`<div class="rate">
       <button class="r-again" data-rate="1">Again<small>&lt;10 min</small></button>
       <button class="r-hard" data-rate="2">Hard<small>1 day</small></button>
       <button class="r-good" data-rate="3">Good<small>3 days</small></button>
       <button class="r-easy" data-rate="4">Easy<small>7+ days</small></button></div>`
      :`<div style="text-align:center"><button class="btn primary" id="showBtn">Show answer (Space)</button></div>`}
     <p class="muted small" style="text-align:center;margin-top:18px">Keyboard: Space = flip · 1 Again · 2 Hard · 3 Good · 4 Easy</p>`;
    $('#flipCard').onclick=()=>{flipped=!flipped;render()};
    const sb=$('#showBtn');if(sb)sb.onclick=()=>{flipped=true;render()};
    $$('[data-rate]').forEach(b=>b.onclick=()=>grade(+b.dataset.rate));
  }
  function grade(r){
    const i=queue[pos];const all=progress();all[d.id]=all[d.id]||{};
    const s=all[d.id][i]||{ease:2.5,interval:0,reps:0};
    if(r===1){s.reps=0;s.interval=0;s.ease=Math.max(1.3,s.ease-0.2)}
    else{s.reps++;s.ease=Math.max(1.3,s.ease+(r===4?0.15:r===2?-0.15:0));
      s.interval=r===2?1:r===3?(s.reps===1?3:Math.round(Math.max(3,s.interval)*s.ease)):Math.round(Math.max(7,s.interval*1.3)*s.ease);
      s.interval=Math.min(365,s.interval)}
    const due=new Date();due.setDate(due.getDate()+Math.max(1,s.interval));s.due=todayStr(due);
    all[d.id][i]=s;store.set('progress',all);
    const h=historyLog();const today=h.find(x=>x.date===todayStr());
    if(today){today.reviews++;if(r>=3)today.correct++}else h.push({date:todayStr(),reviews:1,correct:r>=3?1:0});
    store.set('history',h);
    done++;if(r>=3)correct++;
    if(r===1)queue.push(i); // see it again this session
    pos++;flipped=false;render();
  }
  document.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();flipped=!flipped;render()}
    if(flipped&&['1','2','3','4'].includes(e.key))grade(+e.key);
  };
  render();
}

function pageCreate(){
  const rows=$('#cardRows');
  function addRow(f='',b=''){const div=document.createElement('div');div.className='row';div.style.marginBottom='10px';
    div.innerHTML=`<input placeholder="Front — question / term" value="${esc(f)}" style="flex:1"><input placeholder="Back — answer / meaning" value="${esc(b)}" style="flex:1"><button class="btn small" type="button">✕</button>`;
    div.querySelector('button').onclick=()=>div.remove();rows.appendChild(div)}
  addRow('Capital of France?','Paris');addRow('Water boils at…?','100°C at sea level');addRow();addRow();addRow();
  $('#addRow').onclick=()=>addRow();
  $('#createForm').onsubmit=e=>{e.preventDefault();
    const title=$('#dTitle').value.trim(),cat=$('#dCat').value,level=$('#dLevel').value,desc=$('#dDesc').value.trim();
    const cards=[...rows.children].map(r=>{const ins=r.querySelectorAll('input');return [ins[0].value.trim(),ins[1].value.trim()]}).filter(c=>c[0]&&c[1]);
    if(title.length<3)return toast('⚠ Give your deck a title (at least 3 characters).');
    if(cards.length<3)return toast('⚠ Add at least 3 complete cards (front + back).');
    const deck={id:'my-'+Date.now(),title,cat,level,desc:desc||'A personal deck created on RecallDeck.',img:'images/notes.jpg',author:user()?user().name:'You',learners:1,rating:5.0,cards,custom:true};
    store.set('myDecks',[...myDecks(),deck]);toast('🎉 Deck "'+title+'" created with '+cards.length+' cards!');
    setTimeout(()=>location.href='deck.html?id='+deck.id,700)};
  $('#importBtn').onclick=()=>{
    const text=$('#importText').value.trim();if(!text)return toast('⚠ Paste CSV lines first (front,back per line).');
    const cards=text.split('\n').map(l=>{const i=l.indexOf(',');return i>0?[l.slice(0,i).trim(),l.slice(i+1).trim()]:null}).filter(c=>c&&c[0]&&c[1]);
    if(!cards.length)return toast('⚠ No valid "front,back" lines found.');
    cards.forEach(c=>addRow(c[0],c[1]));toast('⬆ Imported '+cards.length+' cards into the editor — review and save your deck.')};
  $('#myList').innerHTML=myDecks().length?myDecks().map(deckCard).join(''):'<p class="muted">No personal decks yet — create your first one above.</p>';
  bindFavs();
}

function pageStats(){
  const h=historyLog();const last7=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const ds=todayStr(d);const e=h.find(x=>x.date===ds);return{label:d.toLocaleDateString('en-GB',{weekday:'short'}),n:e?e.reviews:0}});
  const max=Math.max(10,...last7.map(x=>x.n));
  $('#statCards').innerHTML=`
   <div class="stat"><b>🔥 ${streak()}</b>day streak</div>
   <div class="stat"><b>${totalReviews()}</b>total reviews</div>
   <div class="stat"><b>${retention()}%</b>retention rate</div>
   <div class="stat"><b>${allDecks().reduce((a,d)=>a+dueCount(d),0)}</b>cards due today</div>
   <div class="stat"><b>${myDecks().length}</b>personal decks</div>`;
  $('#weekBars').innerHTML=last7.map(x=>`<div><b>${x.n}</b><i style="height:${Math.max(4,x.n/max*130)}px"></i><div class="small muted">${x.label}</div></div>`).join('');
  const cal=[...Array(42)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(41-i));const ds=todayStr(d);const on=h.some(x=>x.date===ds);return `<i class="${on?'on':''} ${i===41?'today':''}" title="${ds}"></i>`}).join('');
  $('#cal').innerHTML=cal;
  $('#masteryList').innerHTML=allDecks().map(d=>`<div style="margin:14px 0"><div class="row"><a href="deck.html?id=${d.id}"><b>${esc(d.title)}</b></a><div class="sp"></div><span class="small">${mastery(d)}% mastered · ${dueCount(d)} due</span></div><div class="bar"><i style="width:${mastery(d)}%"></i></div></div>`).join('');
}

function pagePricing(){
  $('#plans').innerHTML=PLANS.map((p,i)=>`<div class="card"><div class="pad">
    ${i===1?'<span class="tag coral">MOST POPULAR</span>':''}<h3>${p.name}</h3>
    <div class="price">৳${p.price}<span class="small muted"> / ${p.per}</span></div>
    <ul class="feat">${p.feats.map(f=>`<li>✓ ${f}</li>`).join('')}</ul>
    <button class="btn ${i===1?'primary':''}" data-plan="${i}" style="margin-top:auto">${p.price?'Choose '+p.name:'Start free'}</button></div></div>`).join('');
  $$('[data-plan]').forEach(b=>b.onclick=()=>openCheckout(PLANS[+b.dataset.plan]));
  const sub=store.get('subscription',null);
  if(sub)$('#currentPlan').innerHTML=`<div class="panel" style="margin-bottom:22px">✅ Your current plan: <b>${esc(sub.plan)}</b> — active since ${esc(sub.since)}${sub.method?' · paid via '+esc(sub.method):''}. <button class="btn small" id="cancelSub">Cancel plan</button></div>`;
  const c=$('#cancelSub');if(c)c.onclick=()=>{store.set('subscription',null);toast('Plan cancelled — you are back on Free.');setTimeout(()=>location.reload(),700)};
}
function openCheckout(plan){
  if(!plan.price){store.set('subscription',{plan:'Free',since:todayStr()});toast('🎉 Free plan activated — happy studying!');setTimeout(()=>location.reload(),700);return}
  let m=$('#checkoutModal');
  if(!m){m=document.createElement('div');m.id='checkoutModal';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="box"><div class="row"><h3 style="margin:0">Checkout — ${plan.name}</h3><div class="sp"></div><button class="btn small" id="closeModal">✕</button></div>
   <p class="muted">৳${plan.price} / ${plan.per}. Try promo <b>RECALL20</b> (20% off) or <b>STUDENT10</b>.</p>
   <label>Promo code</label><div class="row"><input id="promo" placeholder="RECALL20" style="flex:1"><button class="btn small gold" id="applyPromo">Apply</button></div>
   <label>Payment method</label><select id="payMethod"><option>bKash</option><option>Nagad</option><option>Card</option></select>
   <label id="payLabel">Mobile number</label><input id="payInput" placeholder="01XXXXXXXXX">
   <p style="font-size:19px;margin:18px 0 4px">Total: <b id="total">৳${plan.price}</b> <span class="muted small" id="discountNote"></span></p>
   <button class="btn primary" id="payBtn" style="width:100%">Pay & activate ${plan.name}</button></div>`;
  m.classList.add('open');let total=plan.price;
  $('#closeModal').onclick=()=>m.classList.remove('open');
  m.onclick=e=>{if(e.target===m)m.classList.remove('open')};
  $('#payMethod').onchange=e=>{$('#payLabel').textContent=e.target.value==='Card'?'Card number':'Mobile number';$('#payInput').placeholder=e.target.value==='Card'?'4242 4242 4242 4242':'01XXXXXXXXX'};
  $('#applyPromo').onclick=()=>{const code=$('#promo').value.trim().toUpperCase();const off=PROMOS[code];
    if(off){total=Math.round(plan.price*(100-off)/100);$('#total').textContent='৳'+total;$('#discountNote').textContent='('+off+'% off with '+code+')';toast('🎉 Promo applied: '+off+'% off!')}
    else toast('⚠ That promo code is not valid.')};
  $('#payBtn').onclick=()=>{const v=$('#payInput').value.trim();const method=$('#payMethod').value;
    if(method==='Card'&&v.replace(/\D/g,'').length<12)return toast('⚠ Enter a valid card number.');
    if(method!=='Card'&&!/^01\d{9}$/.test(v))return toast('⚠ Enter a valid 11-digit mobile number (01XXXXXXXXX).');
    store.set('subscription',{plan:plan.name,since:todayStr(),method,paid:total});
    m.classList.remove('open');toast('🎉 '+plan.name+' activated! Receipt sent to your email.');setTimeout(()=>location.reload(),900)};
}

// ---------- Auth ----------
function pageSignup(){
  $('#signupForm').onsubmit=async e=>{e.preventDefault();
    const name=$('#sName').value.trim(),email=$('#sEmail').value.trim().toLowerCase(),pw=$('#sPw').value,pw2=$('#sPw2').value;
    if(name.length<2)return toast('⚠ Please enter your full name.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return toast('⚠ Enter a valid email address.');
    if(pw.length<6)return toast('⚠ Password must be at least 6 characters.');
    if(pw!==pw2)return toast('⚠ Passwords do not match.');
    const users=store.get('users',{});if(users[email])return toast('⚠ An account with this email already exists — log in instead.');
    const salt=Math.random().toString(36).slice(2);users[email]={name,salt,hash:await hashPw(pw,salt),joined:todayStr()};
    store.set('users',users);store.set('user',{name,email});
    toast('🎉 Welcome to RecallDeck, '+name.split(' ')[0]+'!');setTimeout(()=>location.href='dashboard.html',700)};
}
function pageLogin(){
  $('#loginForm').onsubmit=async e=>{e.preventDefault();
    const email=$('#lEmail').value.trim().toLowerCase(),pw=$('#lPw').value;
    const u=store.get('users',{})[email];
    if(!u)return toast('⚠ No account found for this email — sign up first.');
    if(await hashPw(pw,u.salt)!==u.hash)return toast('⚠ Incorrect password. Try again or use Forgot password.');
    store.set('user',{name:u.name,email});toast('👋 Welcome back, '+u.name.split(' ')[0]+'!');setTimeout(()=>location.href='dashboard.html',700)};
}
function pageForgot(){
  $('#forgotForm').onsubmit=e=>{e.preventDefault();const email=$('#fEmail').value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return toast('⚠ Enter a valid email address.');
    if(!store.get('users',{})[email])return toast('⚠ No RecallDeck account uses that email.');
    toast('📧 Password reset link sent to '+email+' — check your inbox (valid 30 minutes).');e.target.reset()};
}
function pageDashboard(){
  const u=user();
  if(!u){$('#dashMain').innerHTML='<div class="panel" style="text-align:center"><h2>Log in to see your dashboard</h2><p class="muted">Your decks, streak and due cards live here.</p><a class="btn primary" href="login.html">Log in</a> <a class="btn" href="signup.html">Create free account</a></div>';return}
  const sub=store.get('subscription',null);
  const dueDecks=allDecks().filter(d=>dueCount(d)>0).sort((a,b)=>dueCount(b)-dueCount(a)).slice(0,4);
  $('#dashMain').innerHTML=`
   <h2>👋 ${esc(u.name)}</h2><p class="sub">${esc(u.email)} · Plan: <b>${sub?esc(sub.plan):'Free'}</b> · 🔥 ${streak()} day streak · ${totalReviews()} reviews · ${retention()}% retention</p>
   <div class="stats"><div class="stat"><b>${allDecks().reduce((a,d)=>a+dueCount(d),0)}</b>cards due today</div>
   <div class="stat"><b>${favs().length}</b>favourite decks</div><div class="stat"><b>${myDecks().length}</b>personal decks</div>
   <div class="stat"><b>${allDecks().reduce((a,d)=>a+d.cards.length,0)}</b>cards available</div></div>
   <h2 style="margin-top:38px">Due for review</h2>
   <div class="grid">${dueDecks.length?dueDecks.map(deckCard).join(''):'<p class="muted">🎉 Nothing due — explore the library for a new deck.</p>'}</div>
   <h2 style="margin-top:38px">Your personal decks</h2>
   <div class="grid">${myDecks().length?myDecks().map(deckCard).join(''):'<p class="muted">None yet. <a href="create.html" style="text-decoration:underline">Create your first deck →</a></p>'}</div>`;
  bindFavs();
}
function pageContact(){
  $('#contactForm').onsubmit=e=>{e.preventDefault();
    const name=$('#cName').value.trim(),email=$('#cEmail').value.trim(),msg=$('#cMsg').value.trim();
    if(name.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||msg.length<10)return toast('⚠ Please complete name, a valid email and a message (10+ characters).');
    const msgs=store.get('messages',[]);msgs.push({name,email,msg,at:todayStr()});store.set('messages',msgs);
    toast('📨 Message sent! We reply within one business day.');e.target.reset()};
}
function pageNewsletter(){const f=$('#newsForm');if(f)f.onsubmit=e=>{e.preventDefault();const em=$('#newsEmail').value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return toast('⚠ Enter a valid email to subscribe.');
  store.set('newsletter',em);toast('🎉 Subscribed! One study tip every Sunday.');f.reset()}}
