(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
    menu.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    nav.classList.toggle('open', !open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu');
  }));

  const games = [
    {id:'letter-match',title:'Letter Sound Match',category:'letters',emoji:'🔤',age:'3–4',description:'Listen for the first sound and choose a letter.',kind:'quiz',rounds:[
      {art:'🍎',prompt:'Apple begins with which letter?',answers:['A','M','S'],correct:'A'},
      {art:'🐻',prompt:'Bear begins with which letter?',answers:['D','B','T'],correct:'B'},
      {art:'☀️',prompt:'Sun begins with which letter?',answers:['S','P','C'],correct:'S'},
      {art:'🐱',prompt:'Cat begins with which letter?',answers:['K','C','R'],correct:'C'},
      {art:'🌙',prompt:'Moon begins with which letter?',answers:['N','W','M'],correct:'M'}
    ]},
    {id:'counting-garden',title:'Counting Garden',category:'math',emoji:'🌼',age:'3–4',description:'Count the bright flowers and pick the right number.',kind:'quiz',rounds:[
      {art:'🌼 🌼',prompt:'How many flowers can you see?',answers:['1','2','3'],correct:'2'},
      {art:'🍓 🍓 🍓',prompt:'How many strawberries are there?',answers:['2','3','4'],correct:'3'},
      {art:'🦋 🦋 🦋 🦋',prompt:'Count the butterflies.',answers:['3','4','5'],correct:'4'},
      {art:'⭐ ⭐ ⭐ ⭐ ⭐',prompt:'How many stars are shining?',answers:['4','5','6'],correct:'5'},
      {art:'🍎 🍎 🍎',prompt:'How many apples do you see?',answers:['1','3','5'],correct:'3'}
    ]},
    {id:'shape-spotter',title:'Shape Spotter',category:'math',emoji:'🔺',age:'3–4',description:'Find circles, squares and triangles in a playful quiz.',kind:'quiz',rounds:[
      {art:'🔴 🟦 🔺',prompt:'Which one is a circle?',answers:['🔴 Circle','🟦 Square','🔺 Triangle'],correct:'🔴 Circle'},
      {art:'🔺 🟡 🟪',prompt:'Which one has three sides?',answers:['🟡 Circle','🔺 Triangle','🟪 Square'],correct:'🔺 Triangle'},
      {art:'🟦 🔴 ⭐',prompt:'Which shape has four equal sides?',answers:['🟦 Square','🔴 Circle','⭐ Star'],correct:'🟦 Square'},
      {art:'🟠 🟩 🔷',prompt:'Which shape is round?',answers:['🔷 Diamond','🟠 Circle','🟩 Square'],correct:'🟠 Circle'},
      {art:'⭐ 🔺 🟪',prompt:'Which one is a star?',answers:['⭐ Star','🔺 Triangle','🟪 Square'],correct:'⭐ Star'}
    ]},
    {id:'color-palette',title:'Colour Discovery',category:'math',emoji:'🎨',age:'3–4',description:'Notice colours and match them to friendly objects.',kind:'quiz',rounds:[
      {art:'🍋',prompt:'What colour is a lemon?',answers:['Yellow','Blue','Purple'],correct:'Yellow'},
      {art:'🐸',prompt:'What colour is a little frog?',answers:['Pink','Green','Orange'],correct:'Green'},
      {art:'🍓',prompt:'What colour is a strawberry?',answers:['Red','Blue','Yellow'],correct:'Red'},
      {art:'☁️',prompt:'What colour are fluffy clouds?',answers:['Brown','White','Green'],correct:'White'},
      {art:'🥕',prompt:'What colour is a carrot?',answers:['Orange','Purple','Blue'],correct:'Orange'}
    ]},
    {id:'memory-match',title:'Friendly Memory Match',category:'math',emoji:'🧠',age:'5–7',description:'Turn over the cards and find all three matching pairs.',kind:'memory'},
    {id:'kindness-choices',title:'Kindness Story',category:'stories',emoji:'💛',age:'3–4',description:'Help Ellie make thoughtful choices in a tiny story.',kind:'quiz',rounds:[
      {art:'🐘 🧸',prompt:'Ellie sees a friend looking sad. What could she do?',answers:['Offer to listen','Laugh at them','Walk away'],correct:'Offer to listen'},
      {art:'🐰 🧩',prompt:'Ruby has finished the puzzle first. What is kind?',answers:['Hide the pieces','Help a friend','Take the game home'],correct:'Help a friend'},
      {art:'🦁 🍎',prompt:'Leo has an extra apple. What can he do?',answers:['Share it','Throw it away','Keep it secret'],correct:'Share it'},
      {art:'⭐ 👋',prompt:'A new friend joins the game. What should Twinkle say?',answers:['Come play with us!','Go away','Nothing ever'],correct:'Come play with us!'},
      {art:'🐘 🧹',prompt:'Ellie made a little mess. What is a helpful next step?',answers:['Tidy it up','Leave it for others','Make it bigger'],correct:'Tidy it up'}
    ]},
    {id:'story-order',title:'Story Steps',category:'stories',emoji:'📖',age:'5–7',description:'Put a cheerful little story in the right order.',kind:'quiz',rounds:[
      {art:'🌱 ☀️ 🌼',prompt:'What happens first in a flower’s story?',answers:['A seed is planted','A flower blooms','A bee visits'],correct:'A seed is planted'},
      {art:'🥚 🐣 🐥',prompt:'What comes first?',answers:['A chick hatches','An egg rests','A bird flies'],correct:'An egg rests'},
      {art:'☁️ 🌧️ 🌈',prompt:'What often comes before a rainbow?',answers:['Rain','Snowman','Leaves'],correct:'Rain'},
      {art:'🧼 🙌 ✨',prompt:'What do you do before rinsing soapy hands?',answers:['Rub them together','Put on shoes','Eat lunch'],correct:'Rub them together'},
      {art:'📚 🛏️ 🌙',prompt:'What is a cozy bedtime choice?',answers:['Read a story','Run outside','Turn on the sun'],correct:'Read a story'}
    ]},
    {id:'sound-safari',title:'Sound Safari',category:'music',emoji:'🎵',age:'3–4',description:'Match a familiar sound to a friendly animal.',kind:'quiz',rounds:[
      {art:'🐮',prompt:'Who says “moo”?',answers:['Cow','Duck','Lion'],correct:'Cow'},
      {art:'🦆',prompt:'Who says “quack”?',answers:['Sheep','Duck','Horse'],correct:'Duck'},
      {art:'🐑',prompt:'Who says “baa”?',answers:['Sheep','Cat','Frog'],correct:'Sheep'},
      {art:'🦁',prompt:'Who gives a gentle roar?',answers:['Lion','Bee','Fish'],correct:'Lion'},
      {art:'🐸',prompt:'Who says “ribbit”?',answers:['Frog','Cow','Owl'],correct:'Frog'}
    ]}
  ];

  const stateKey = 'starwaltKidsProgressV1';
  const saved = readProgress();
  const grid = document.querySelector('#game-grid');
  const search = document.querySelector('#game-search');
  const ageFilter = document.querySelector('#age-filter');
  const chips = [...document.querySelectorAll('.filter-chip')];
  const empty = document.querySelector('#empty-state');
  const note = document.querySelector('#results-note');
  const panel = document.querySelector('#play-panel');
  let activeFilter = 'all';
  let currentGame = null;
  let roundIndex = 0;
  let correctCount = 0;
  let locked = false;
  let memoryState = null;

  function readProgress() {
    try { return JSON.parse(localStorage.getItem(stateKey) || '{"completed":{},"totalStars":0}'); }
    catch { return {completed:{},totalStars:0}; }
  }
  function saveProgress() {
    try { localStorage.setItem(stateKey, JSON.stringify(saved)); }
    catch { /* Game play remains available when storage is disabled. */ }
    updateParentProgress();
  }
  function updateParentProgress() {
    const count = Object.keys(saved.completed || {}).length;
    document.querySelector('#parent-progress').textContent = count
      ? `You have finished ${count} ${count === 1 ? 'game' : 'games'} and collected ${saved.totalStars || 0} ${saved.totalStars === 1 ? 'star' : 'stars'} on this device.`
      : 'Finish a game to earn your first star!';
  }
  function filteredGames() {
    const term = search.value.trim().toLowerCase();
    return games.filter(game => {
      const text = `${game.title} ${game.description} ${game.category}`.toLowerCase();
      return (activeFilter === 'all' || game.category === activeFilter)
        && (ageFilter.value === 'all' || game.age === ageFilter.value)
        && (!term || text.includes(term));
    });
  }
  function renderGames() {
    const list = filteredGames();
    grid.innerHTML = '';
    list.forEach(game => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'game-card'; card.dataset.game = game.id;
      const done = saved.completed?.[game.id];
      card.innerHTML = `<span class="game-emoji" aria-hidden="true">${game.emoji}</span><h3>${game.title}</h3><p>${game.description}</p><span class="game-meta"><span>${game.age} years · ${game.kind === 'memory' ? 'Memory' : '5 questions'}</span><span class="stars">${done ? `★ ${done} earned` : '▶ Play'}</span></span>`;
      card.addEventListener('click', () => startGame(game));
      grid.append(card);
    });
    note.textContent = `${list.length} ${list.length === 1 ? 'activity' : 'activities'} to explore`;
    empty.hidden = list.length > 0;
  }
  chips.forEach(chip => chip.addEventListener('click', () => {
    activeFilter = chip.dataset.filter;
    chips.forEach(item => { const active = item === chip; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
    renderGames();
  }));
  document.querySelectorAll('[data-pick-category]').forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.pickCategory;
    const chip = chips.find(item => item.dataset.filter === category);
    if (chip) chip.click();
    document.querySelector('#activities').scrollIntoView({behavior: 'smooth'});
  }));
  search.addEventListener('input', renderGames);
  ageFilter.addEventListener('change', renderGames);

  function startGame(game) {
    currentGame = game; roundIndex = 0; correctCount = 0; locked = false; memoryState = null;
    panel.hidden = false; panel.innerHTML = '';
    panel.scrollIntoView({behavior: 'smooth', block: 'start'});
    if (game.kind === 'memory') renderMemory(); else renderQuestion();
  }
  function panelHeader(kicker, title, progress) {
    const head = document.createElement('div'); head.className = 'play-top';
    head.innerHTML = `<div><span class="game-kicker">${kicker}</span><h3>${title}</h3></div>`;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'play-close'; close.setAttribute('aria-label','Close game'); close.textContent = '×';
    close.addEventListener('click', () => { panel.hidden = true; currentGame = null; });
    head.append(close); panel.append(head);
    if (progress) { const bar = document.createElement('div'); bar.className = 'game-progress'; bar.setAttribute('aria-label',progress.label); bar.innerHTML = `<span style="width:${progress.value}%"></span>`; panel.append(bar); }
  }
  function renderQuestion() {
    const round = currentGame.rounds[roundIndex]; locked = false; panel.innerHTML = '';
    panelHeader(`${currentGame.age} years · Question ${roundIndex + 1} of ${currentGame.rounds.length}`, currentGame.title, {label:`Question ${roundIndex + 1} of ${currentGame.rounds.length}`,value:roundIndex/currentGame.rounds.length*100});
    const wrap = document.createElement('div'); wrap.className = 'question-card';
    wrap.innerHTML = `<div class="question-art" aria-hidden="true">${round.art}</div><p class="question-prompt">${round.prompt}</p><div class="answer-grid"></div><p class="game-feedback" aria-live="polite">Pick your answer!</p>`;
    const answers = wrap.querySelector('.answer-grid');
    round.answers.forEach(answer => {
      const option = document.createElement('button'); option.type = 'button'; option.className = 'answer-option'; option.textContent = answer;
      option.addEventListener('click', () => checkAnswer(option, answer, round.correct, wrap)); answers.append(option);
    });
    panel.append(wrap);
  }
  function checkAnswer(button, value, correct, wrap) {
    if (locked) return;
    const feedback = wrap.querySelector('.game-feedback');
    if (value === correct) {
      locked = true; correctCount++; button.classList.add('correct');
      feedback.textContent = ['Super thinking! ⭐','You got it! 🌟','Brilliant choice! ✨'][roundIndex % 3];
      const next = document.createElement('button'); next.type = 'button'; next.className = 'button primary next-button';
      next.textContent = roundIndex === currentGame.rounds.length - 1 ? 'See my stars' : 'Next question →';
      next.addEventListener('click', () => { roundIndex++; if (roundIndex < currentGame.rounds.length) renderQuestion(); else finishGame(); });
      wrap.append(next); wrap.querySelectorAll('.answer-option').forEach(item => item.disabled = true);
    } else {
      button.classList.add('try-again'); feedback.textContent = 'Nice try! Choose another answer.';
      window.setTimeout(() => button.classList.remove('try-again'), 750);
    }
  }
  function renderMemory() {
    panel.innerHTML = '';
    panelHeader('5–7 years · Find the matching pairs', currentGame.title, {label:'Memory game progress',value:memoryState ? memoryState.matched.length/6*100 : 0});
    if (!memoryState) memoryState = {cards:['🐰','🦁','⭐','🐰','🐘','🦁','⭐','🐘'],open:[],matched:[],moves:0};
    const hint = document.createElement('p'); hint.className = 'game-feedback'; hint.textContent = `${memoryState.moves} turns · ${memoryState.matched.length / 2} of 4 pairs found`;
    const board = document.createElement('div'); board.className = 'memory-board'; board.setAttribute('role','group'); board.setAttribute('aria-label','Memory cards');
    memoryState.cards.forEach((symbol,index) => {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'memory-card';
      const isOpen = memoryState.open.includes(index) || memoryState.matched.includes(index);
      card.textContent = isOpen ? symbol : '?'; card.setAttribute('aria-label',isOpen ? `Card ${index + 1}: ${symbol}` : `Hidden card ${index + 1}`);
      if (memoryState.matched.includes(index)) { card.classList.add('matched'); card.disabled = true; }
      else if (isOpen) { card.classList.add('revealed'); card.disabled = true; }
      card.addEventListener('click', () => flipMemory(index)); board.append(card);
    });
    panel.append(hint,board);
  }
  function flipMemory(index) {
    if (!memoryState || memoryState.open.length >= 2 || memoryState.open.includes(index) || memoryState.matched.includes(index)) return;
    memoryState.open.push(index);
    if (memoryState.open.length === 2) {
      memoryState.moves++;
      const [a,b] = memoryState.open;
      if (memoryState.cards[a] === memoryState.cards[b]) {
        memoryState.matched.push(a,b); memoryState.open = [];
        if (memoryState.matched.length === memoryState.cards.length) { renderMemory(); finishGame(); return; }
        renderMemory();
      } else {
        renderMemory();
        window.setTimeout(() => { if (currentGame?.kind === 'memory' && memoryState?.open.length === 2) { memoryState.open = []; renderMemory(); } }, 850);
      }
    } else renderMemory();
  }
  function finishGame() {
    const stars = Math.max(1,Math.min(3,Math.ceil(correctCount / (currentGame?.rounds?.length || 4) * 3)));
    if (currentGame.kind === 'memory') { correctCount = 4; }
    const earned = Math.max(1,Math.min(3,Math.ceil(correctCount / (currentGame.rounds?.length || 4) * 3)));
    const old = saved.completed?.[currentGame.id] || 0;
    saved.completed = saved.completed || {};
    if (earned > old) saved.totalStars = (saved.totalStars || 0) + earned - old;
    saved.completed[currentGame.id] = Math.max(old,earned);
    saveProgress();
    panel.innerHTML = '';
    panelHeader('Adventure complete!',currentGame.title,null);
    const done = document.createElement('div'); done.className = 'game-complete';
    done.innerHTML = `<div class="big-star" aria-hidden="true">${'⭐'.repeat(earned)}</div><h4>You did it!</h4><p>You earned ${earned} ${earned === 1 ? 'star' : 'stars'}. Your progress is saved on this device.</p>`;
    const again = document.createElement('button'); again.type='button'; again.className='button primary'; again.textContent='Play again'; again.addEventListener('click',()=>startGame(currentGame));
    const back = document.createElement('button'); back.type='button'; back.className='button secondary'; back.textContent='Choose another game'; back.style.marginLeft='.5rem'; back.addEventListener('click',()=>{panel.hidden=true;currentGame=null;renderGames();grid.scrollIntoView({behavior:'smooth',block:'center'});});
    done.append(again,back); panel.append(done); renderGames();
  }
  document.querySelector('#year').textContent = new Date().getFullYear();
  updateParentProgress(); renderGames();
})();
