
'use strict';

const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];

const main=$('#main');
const nav=$('#navLinks');
const modal=$('#modal');
const audio=$('#audio');

const SONG_FILES=[
  'music/one-day.mp3',
  'music/golden-hour.mp3',
  'music/a-sky-full-of-stars.mp3',
  'music/here-comes-the-sun.mp3'
];

const SONG_SEARCH=[
  'https://open.spotify.com/search/Imagine%20Dragons%20One%20Day',
  'https://open.spotify.com/search/JVKE%20Golden%20Hour',
  'https://open.spotify.com/search/Coldplay%20A%20Sky%20Full%20of%20Stars',
  'https://open.spotify.com/search/The%20Beatles%20Here%20Comes%20the%20Sun'
];

let state={
  stars:[],
  opened:[],
  track:0,
  volume:.75,
  muted:false
};

let db=null;
let photoIndex=1;
let nightIndex=0;
let arcadeTimer=null;

// Local-only IndexedDB storage
function openDB(){
  return new Promise(resolve=>{
    if(!('indexedDB' in window)) return resolve();

    try{
      const req=indexedDB.open('hana-little-world',1);

      req.onupgradeneeded=()=>{
        req.result.createObjectStore('settings');
      };

      req.onsuccess=()=>{
        db=req.result;

        const get=db.transaction('settings')
          .objectStore('settings')
          .get('state');

        get.onsuccess=()=>{
          if(get.result){
            state={...state,...get.result};
          }
          resolve();
        };

        get.onerror=()=>resolve();
      };

      req.onerror=()=>resolve();

    }catch{
      resolve();
    }
  });
}

function save(){
  try{
    db?.transaction('settings','readwrite')
      .objectStore('settings')
      .put(state,'state');
  }catch{}
}

function pick(key){
  const list=C[key]||[];
  if(!list.length)return '';

  return list[Math.floor(Math.random()*list.length)];
}

function safeText(value){
  return String(value).replace(/[&<>"']/g,ch=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[ch]));
}

// Section builder
function section(id,label,kicker,title,body,classes=''){

  main.insertAdjacentHTML(
    'beforeend',
    `<section class="section ${classes}" id="${id}">
      <div class="inner">
        <div class="section-heading">
          <div class="kicker">${kicker}</div>
          <h2>${title}</h2>
          <div class="divider"></div>
        </div>
        ${body}
      </div>
    </section>`
  );

  nav.insertAdjacentHTML(
    'beforeend',
    `<a href="#${id}">${label}</a>`
  );
}

function noteBox(title,key,button,emoji='✦'){
  return `
    <article class="feature">
      <div class="emoji">${emoji}</div>
      <h3>${title}</h3>
      <p class="note-output" id="out-${key}" aria-live="polite"></p>
      <button class="btn ghost small" data-draw="${key}">
        ${button}
      </button>
    </article>
  `;
}

// Birthday
section(
  'birthday',
  'Birthday',
  'A date worth celebrating',
  'December 19',
  `
  <div class="center">
    <div class="birthday-sub">A new chapter begins</div>
    <div class="hero-date"><span>19</span>.12</div>
    <div class="birthday-sub">two thousand twenty-six</div>

    <div class="cake-wrap">
      <div class="cake">
        <div class="candles">
          ${Array.from(
            {length:5},
            (_,i)=>`
              <button class="candle"
                aria-label="Blow out candle ${i+1}">
              </button>
            `
          ).join('')}
        </div>
      </div>

      <p class="cake-note" id="cakeNote">
        Make a wish, then tap the candles one by one. 🎂
      </p>
    </div>
  </div>
  `,
  'alt center'
);

// Gallery
const captions=[
  'A little moment worth keeping',
  'A frame full of her own kind of magic',
  'Somewhere between the lights and the laughter',
  'A face that makes a day feel softer',
  'A little piece of her world',
  'Simply, Hana.'
];

section(
  'gallery',
  'Gallery',
  'A collection of little moments',
  'Her little universe',
  `
  <p class="subtle" style="text-align:center;margin:-22px 0 30px">
    Six little frames. Each one has its own kind of charm.
  </p>

  <div class="gallery-tools">
    <button class="btn ghost small" id="shufflePhotos">
      Shuffle the frames ↗
    </button>
  </div>

  <div class="gallery">
    ${[1,2,3,4,5,6].map(i=>`
      <button class="photo-card"
        style="--rot:${i%2?' -2deg':'2deg'}"
        data-photo="${i}"
        aria-label="Open photo ${i}">

        <img src="images/${i}.webp"
          loading="lazy"
          alt="Hana, photo ${i}">

        <span class="photo-caption">
          ${captions[i-1]}
        </span>

        <span class="photo-index">0${i} / 06</span>
      </button>
    `).join('')}
  </div>
  `,
  'paper'
);

// Little things
section(
  'little',
  'Little things',
  'Tiny reminders, whenever you need them',
  'A little happiness menu',
  `
  <div class="feature-grid">

    <article class="feature" style="text-align:center">
      <div class="emoji">🫙</div>
      <h3>The Happiness Jar</h3>
      <p>Pick a tiny reminder from the jar.</p>

      <button class="jar-button"
        id="jarButton"
        aria-label="Open happiness jar">
        🫙
      </button>

      <div class="note-output" id="out-jar" aria-live="polite">
        A little happiness, whenever you need it.
      </div>

      <button class="btn ghost small" data-draw="jar">
        Pick a note
      </button>
    </article>

    ${noteBox(
      'A little compliment',
      'compliment',
      'Tell me something nice',
      '✧'
    )}

    <article class="feature">
      <div class="emoji">☁️</div>
      <h3>How are you feeling?</h3>
      <p>Choose whatever feels closest. No explanation needed.</p>

      <div class="mood-row">
        ${Object.keys(C.mood).map(m=>`
          <button class="pill" data-mood="${safeText(m)}">
            ${safeText(m)}
          </button>
        `).join('')}
      </div>

      <div class="note-output" id="moodOutput" aria-live="polite"></div>
    </article>

    ${noteBox('Fortune cookie','fortune','Crack it open','🥠')}
    ${noteBox('A wish for today','wish','Make a little wish','☆')}
    ${noteBox('A gentle daily note','daily','Leave me a note','☀️')}

  </div>

  <div class="feature" style="margin-top:18px;text-align:center">
    <div class="emoji">🪞</div>
    <h3>Little things to remember</h3>
    <p>Tap a card. Keep the message.</p>

    <div class="button-row">
      ${C.cards.map((c,i)=>`
        <button class="pill memory-card" data-card="${i}">
          ${safeText(c[0])}
        </button>
      `).join('')}
    </div>

    <div class="note-output" id="memoryOutput"></div>
  </div>

  <div class="feature" style="margin-top:18px;text-align:center">
    <div class="emoji">🎈</div>
    <h3>A tiny arcade</h3>
    <p>Catch as many balloons as you can in 20 seconds.</p>

    <p id="arcadeScore" class="note-output">
      Ready when you are.
    </p>

    <div class="field" id="arcadeField">
      <button class="btn small"
        id="startArcade"
        style="position:relative;left:auto;top:auto;color:#171317">
        Start playing
      </button>
    </div>
  </div>
  `
);

// Letters
section(
  'letters',
  'Open when',
  'Little letters for different days',
  'A few words, saved for later',
  `
  <p class="subtle" style="text-align:center;margin:-20px 0 30px">
    Choose an envelope. Open it whenever the words feel right.
  </p>

  <div class="letters-grid">
    ${C.letters.map((l,i)=>`
      <button class="envelope" data-envelope="${i}">
        <span>${safeText(l[0])}</span>
      </button>
    `).join('')}
  </div>
  `,
  'alt'
);

// Night drive
section(
  'night',
  'Night drive',
  'A little ride through the night',
  'The road ahead is full of little things',
  `
  <div class="night-scene">
    <div class="city"></div>
    <div class="road"></div>

    <div class="night-content">
      <div class="kicker">Windows down · music up</div>
      <h2>A little night drive</h2>

      <p class="night-line" id="nightLine">
        ${safeText(C.night[0])}
      </p>

      <button class="btn" id="nextNight">
        Take the next turn ↗
      </button>
    </div>
  </div>
  `
);

// Star map
section(
  'map',
  'Star map',
  'A sky full of little reminders',
  'Some things deserve their own constellation',
  `
  <div class="star-map">

    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <polyline
        points="12,22 34,68 52,18 70,72 86,30"
        fill="none"
        stroke="#8298ad"
        stroke-width=".35"
        stroke-dasharray="1.5 1.5"
      />
    </svg>

    ${[[12,22],[34,68],[52,18],[70,72],[86,30]]
      .map(([x,y],i)=>`
        <button class="map-star"
          data-quality="${i}"
          style="left:${x}%;top:${y}%">
          ✦
          <small>${safeText(C.qualities[i][0])}</small>
        </button>
      `).join('')}

  </div>

  <p class="note-output"
    id="qualityOutput"
    style="text-align:center;margin-top:24px">
  </p>
  `
);

// 19 stars
section(
  'stars',
  '19 stars',
  'A tiny challenge, just for you',
  'Collect nineteen little stars',
  `
  <p class="subtle" style="text-align:center">
    Find all 19 stars to unlock one last little reminder.
  </p>

  <p id="starCount" class="note-output" style="text-align:center">
    0 / 19
  </p>

  <div class="field" id="starField"></div>

  <div id="starReveal" class="final-end"></div>

  <div style="text-align:center;margin-top:20px">
    <button class="btn ghost small" id="resetStars">
      Start again
    </button>
  </div>
  `
);

// Music room
section(
  'music',
  'Music room',
  'A song for every feeling',
  'A little soundtrack for your world',
  `
  <div class="music-panel">

    <div class="track-meta">
      <div class="album">♫</div>
      <div>
        <div class="kicker">Now playing</div>
        <h3 id="trackTitle">One Day</h3>
        <p id="trackArtist">Imagine Dragons</p>
      </div>
    </div>

    <div style="margin:25px 0 12px">
      <input class="range"
        id="seek"
        type="range"
        min="0"
        max="100"
        value="0"
        aria-label="Song progress">

      <div class="time-row">
        <span id="currentTime">0:00</span>
        <span id="duration">0:00</span>
      </div>
    </div>

    <div class="audio-controls">
      <button class="icon-btn" id="prevTrack" aria-label="Previous song">⏮</button>
      <button class="icon-btn main" id="playTrack" aria-label="Play song">▶</button>
      <button class="icon-btn" id="nextTrack" aria-label="Next song">⏭</button>

      <label class="subtle" style="margin-left:auto">
        Volume
        <input id="volume"
          type="range"
          min="0"
          max="100"
          value="75"
          style="width:85px;vertical-align:middle;accent-color:var(--rose)"
          aria-label="Volume">
      </label>
    </div>

    <div class="track-list">
      ${C.songs.map((s,i)=>`
        <button class="track-choice ${i===0?'active':''}"
          data-track="${i}">
          <span>♫ &nbsp;${safeText(s.t)}
            <small>· ${safeText(s.a)}</small>
          </span>
          <small>${i===0?'FEATURED':'PLAY'}</small>
        </button>
      `).join('')}
    </div>

    <div class="track-links">
      <a class="btn ghost small"
        id="officialTrack"
        href="${SONG_SEARCH[0]}"
        target="_blank"
        rel="noopener">
        Find this song on Spotify ↗
      </a>
    </div>

    <p class="subtle" id="audioMessage" style="margin:16px 0 0">
      Add the MP3 files to the music folder to play songs directly here.
      The Spotify link is available as an alternative.
    </p>

  </div>

  <div class="paper-card" style="margin-top:35px">
    <div class="kicker">Why this song?</div>

    <p>
      I chose this song because its message reminds me of something simple:
      I hope I can always bring a little happiness into your days,
      make you laugh when things get difficult,
      and be someone you can count on.
    </p>

    <p>
      No expectations, no big promises.
      Just genuinely wishing you happiness. 🤍
    </p>
  </div>
  `,
  'alt'
);

// Time capsule
section(
  'capsule',
  'Time capsule',
  'A note for a future day',
  'A little letter to future Hana',
  `
  <div class="paper-card">
    <div class="kicker">To be opened on December 19, 2027</div>
    <p>Some words are worth saving for another day.</p>

    <button class="btn" data-open-capsule>
      Open the time capsule ✉
    </button>
  </div>
  `,
  'paper'
);

// Secret room
section(
  'secret',
  'Secret room',
  'A tiny hidden door',
  'One last little secret',
  `
  <div class="paper-card" style="text-align:center">
    <div style="font-size:2.5rem">🔐</div>

    <p style="text-align:center">
      A little secret is waiting.
      Hint: the day and month that deserve to be remembered.
    </p>

    <input id="secretCode"
      inputmode="numeric"
      maxlength="4"
      placeholder="••••"
      aria-label="Secret code"
      style="width:120px;text-align:center;letter-spacing:.3em">

    <button class="btn small" id="unlockSecret">
      Unlock
    </button>

    <p id="secretError"
      style="text-align:center;color:#9d626d">
    </p>
  </div>
  `
);

// Final letter
section(
  'final',
  'Final letter',
  'One last thing',
  'A little message from me to you',
  `
  <div class="final-letter" id="finalLetter">
    ${C.final.split('\n').map(p=>`
      <p>${safeText(p)}</p>
    `).join('')}
  </div>

  <div class="final-end">
    Happy Birthday, Hana. 🎂🤍
  </div>

  <div style="text-align:center;margin-top:30px">
    <button class="btn ghost small" id="readAgain">
      Read it again
    </button>

    <button class="btn small" id="backBeginning">
      Back to the beginning ↑
    </button>
  </div>
  `,
  'alt'
);

// Modal helpers
function openModal(title,body,extra=''){
  modal.innerHTML=`
    <h2>${safeText(title)}</h2>
    <p>${safeText(body)}</p>
    <div class="modal-actions">
      ${extra}
      <button class="btn ghost small" data-close-modal>
        Close
      </button>
    </div>
  `;

  if(!modal.open)modal.showModal();
}

function confetti(){
  for(let i=0;i<65;i++){
    const bit=document.createElement('i');

    bit.className='confetti';

    bit.style.cssText=`
      left:${Math.random()*100}vw;
      background:${['#d29b9b','#f4eee5','#8298ad','#d8b67e'][i%4]};
      animation-delay:${Math.random()*.8}s
    `;

    document.body.append(bit);
    setTimeout(()=>bit.remove(),4500);
  }
}

function formatTime(value){
  if(!Number.isFinite(value)||value<0)return '0:00';

  return `${Math.floor(value/60)}:${String(Math.floor(value%60)).padStart(2,'0')}`;
}

// Gallery lightbox
function showPhoto(i){
  photoIndex=((i-1+6)%6)+1;

  modal.innerHTML=`
    <img src="images/${photoIndex}.webp"
      alt="Hana photo ${photoIndex}">

    <div class="modal-actions">
      <button class="btn ghost small" data-photo-step="-1">
        ← Previous
      </button>

      <button class="btn ghost small" data-photo-step="1">
        Next →
      </button>

      <button class="btn small" data-close-modal>
        Close
      </button>
    </div>
  `;

  if(!modal.open)modal.showModal();
}

modal.addEventListener('click',e=>{
  if(
    e.target===modal ||
    e.target.closest('[data-close-modal]')
  ){
    modal.close();
  }
});

// AUDIO ONLY: no YouTube video embeds
function setTrack(index,autoplay=false){

  state.track=(index+C.songs.length)%C.songs.length;

  const song=C.songs[state.track];

  audio.pause();
  audio.src=SONG_FILES[state.track];
  audio.load();

  $('#trackTitle').textContent=song.t;
  $('#trackArtist').textContent=song.a;

  $('#dockTitle').textContent=song.t;
  $('#dockArtist').textContent=song.a;

  $('#officialTrack').href=SONG_SEARCH[state.track];

  $$('[data-track]').forEach((b,i)=>{
    b.classList.toggle('active',i===state.track);
  });

  $('#audioMessage').textContent=
    `Playing ${song.t} from music/${SONG_FILES[state.track].split('/').pop()} when that file is added.`;

  save();

  if(autoplay)playAudio();
}

async function playAudio(){
  try{
    await audio.play();

    $('#playTrack').textContent='Ⅱ';
    $('#dockPlay').textContent='Ⅱ';

    $('#audioMessage').textContent='Enjoy the music. 🤍';

  }catch{
    $('#audioMessage').textContent=
      'Audio file not found yet. Add the MP3 to the music folder, or use the Spotify link below.';

    $('#playTrack').textContent='▶';
    $('#dockPlay').textContent='▶';
  }
}

function pauseAudio(){
  audio.pause();

  $('#playTrack').textContent='▶';
  $('#dockPlay').textContent='▶';
}

audio.addEventListener('play',()=>{
  $('#playTrack').textContent='Ⅱ';
  $('#dockPlay').textContent='Ⅱ';
});

audio.addEventListener('pause',()=>{
  $('#playTrack').textContent='▶';
  $('#dockPlay').textContent='▶';
});

audio.addEventListener('timeupdate',()=>{
  if(Number.isFinite(audio.duration)&&audio.duration){

    $('#seek').value=
      audio.currentTime/audio.duration*100;

    $('#currentTime').textContent=
      formatTime(audio.currentTime);

    $('#duration').textContent=
      formatTime(audio.duration);
  }
});

audio.addEventListener('ended',()=>{
  setTrack(state.track+1,true);
});

audio.addEventListener('error',()=>{
  $('#audioMessage').textContent=
    'This MP3 is not in the music folder yet. Add the file with the exact filename shown in the setup instructions.';

  pauseAudio();
});

// Music controls
$('#playTrack').addEventListener('click',()=>{
  audio.paused?playAudio():pauseAudio();
});

$('#dockPlay').addEventListener('click',()=>{
  audio.paused?playAudio():pauseAudio();
});

$('#prevTrack').addEventListener('click',()=>{
  setTrack(state.track-1,true);
});

$('#nextTrack').addEventListener('click',()=>{
  setTrack(state.track+1,true);
});

$('#dockPrev').addEventListener('click',()=>{
  setTrack(state.track-1,true);
});

$('#dockNext').addEventListener('click',()=>{
  setTrack(state.track+1,true);
});

$('#seek').addEventListener('input',e=>{
  if(Number.isFinite(audio.duration)){
    audio.currentTime=
      audio.duration*(+e.target.value/100);
  }
});

$('#volume').addEventListener('input',e=>{
  audio.volume=+e.target.value/100;
  state.volume=audio.volume;
  save();
});

$('#dockMute').addEventListener('click',()=>{
  audio.muted=!audio.muted;

  $('#dockMute').textContent=
    audio.muted?'🔇':'🔊';

  state.muted=audio.muted;
  save();
});

// Stars game
function renderStars(){

  const got=state.stars;

  $('#starCount').textContent=`${got.length} / 19`;

  $('#starField').hidden=got.length>=19;

  $('#starField').innerHTML=
    Array.from({length:19},(_,i)=>
      got.includes(i)
        ?''
        :`
          <button data-star="${i}"
            aria-label="Collect star ${i+1}"
            style="
              left:${4+(i%5)*19+(i*7)%7}%;
              top:${5+(Math.floor(i/5))*23+(i*5)%8}%
            ">
            ✦
          </button>
        `
    ).join('');

  if(got.length===19){

    $('#starReveal').innerHTML=
      C.reveal.map(s=>`<p>${safeText(s)}</p>`).join('');

    confetti();

  }else{
    $('#starReveal').textContent='';
  }
}

// Main interactions
document.addEventListener('click',e=>{

  const button=e.target.closest('button');

  if(!button)return;

  const d=button.dataset;

  if(button.id==='openWorld'){

    $('#intro').classList.add('gone');

    $('#musicDock').hidden=false;

    setTrack(0,false);

    $('#audioMessage').textContent=
      'Your little world is ready. Press play whenever you like. 🤍';
  }

  if(button.id==='menuBtn'){

    const isOpen=nav.classList.toggle('open');

    button.setAttribute('aria-expanded',String(isOpen));
  }

  if(button.id==='backTop'||button.id==='backBeginning'){

    window.scrollTo({top:0,behavior:'smooth'});

    if(button.id==='backBeginning'){
      $('#intro').classList.remove('gone');
    }
  }

  // Birthday candles
  if(button.matches('.candle')){

    button.classList.add('out');

    if($$('.candle.out').length===5){

      $('#cakeNote').textContent=
        'Wish made. May this year be gentle, bright, and full of beautiful surprises. ✨';

      confetti();
    }
  }

  // Gallery
  if(button.id==='shufflePhotos'){

    $$('.photo-card')
      .sort(()=>Math.random()-.5)
      .forEach(el=>$('.gallery').append(el));
  }

  if(d.photo)showPhoto(+d.photo);

  if(d.photoStep)showPhoto(photoIndex+(+d.photoStep));

  // Happiness jar and random notes
  if(d.draw||button.id==='jarButton'){

    const key=d.draw||'jar';

    const output=$(`#out-${key}`);

    if(output){

      output.textContent=pick(key);

      if(key==='jar'){

        $('#jarButton').animate(
          [
            {transform:'rotate(0)'},
            {transform:'rotate(-12deg)'},
            {transform:'rotate(10deg)'},
            {transform:'rotate(0)'}
          ],
          {duration:450}
        );
      }
    }
  }

  // Mood selector
  if(d.mood){

    $('#moodOutput').textContent=
      C.mood[d.mood]||'';
  }

  // Memory cards
  if(d.card){

    const card=C.cards[+d.card];

    $('#memoryOutput').textContent=card[1];

    $$('[data-card]').forEach(el=>{
      el.classList.toggle('active',el===button);
    });
  }

  // Open letters
  if(d.envelope!==undefined){

    const letter=C.letters[+d.envelope];

    openModal(letter[0],letter[1]);

    if(!state.opened.includes(+d.envelope)){
      state.opened.push(+d.envelope);
      save();
    }

    button.classList.add('opened');
  }

  // Night drive
  if(button.id==='nextNight'){

    nightIndex=(nightIndex+1)%C.night.length;

    $('#nightLine').textContent=C.night[nightIndex];

    $('#nightLine').animate(
      [
        {opacity:0,transform:'translateY(10px)'},
        {opacity:1,transform:'none'}
      ],
      {duration:550}
    );
  }

  // Star map
  if(d.quality!==undefined){

    const item=C.qualities[+d.quality];

    $('#qualityOutput').textContent=
      `${item[0]} — ${item[1]}`;
  }

  // 19 stars game
  if(d.star!==undefined){

    const index=+d.star;

    if(!state.stars.includes(index)){

      state.stars.push(index);

      save();

      renderStars();
    }
  }

  if(button.id==='resetStars'){

    state.stars=[];

    save();

    renderStars();
  }

  // Time capsule
  if(button.hasAttribute('data-open-capsule')){

    openModal(
      'A note for future Hana',
      C.capsule,
      '<button class="btn small" data-copy-capsule>Copy this letter</button>'
    );
  }

  if(button.hasAttribute('data-copy-capsule')){

    navigator.clipboard?.writeText(C.capsule)
      .then(()=>button.textContent='Copied ✓')
      .catch(()=>button.textContent='Copy unavailable');
  }

  // Secret room
  if(button.id==='unlockSecret'){

    if($('#secretCode').value==='1912'){

      openModal(
        'You found the little secret',
        C.secret
      );

    }else{

      $('#secretError').textContent=
        'Not quite. Think day, then month. 🤍';
    }
  }

  if(button.id==='startArcade')startArcade();

  // Final letter
  if(button.id==='readAgain'){

    $$('#finalLetter p').forEach(p=>{
      p.classList.remove('visible');
    });

    observeFinal();
  }
});

// Mini arcade
function startArcade(){

  const field=$('#arcadeField');

  let score=0;
  let left=20;

  $('#arcadeScore').textContent='Catch them!';

  $('#startArcade').hidden=true;

  clearInterval(arcadeTimer);

  const tick=()=>{

    field.querySelector('.balloon')?.remove();

    if(left<=0){

      clearInterval(arcadeTimer);

      $('#startArcade').hidden=false;

      $('#startArcade').textContent='Play again';

      $('#arcadeScore').textContent=
        `Time! You caught ${score} balloons. 🎈`;

      return;
    }

    left--;

    const balloon=document.createElement('button');

    balloon.className='balloon';
    balloon.textContent='🎈';

    balloon.style.cssText=`
      position:absolute;
      left:${5+Math.random()*82}%;
      top:${5+Math.random()*75}%;
      font-size:2.3rem;
      border:0;
      background:transparent
    `;

    balloon.addEventListener('click',()=>{

      score++;

      balloon.remove();

      $('#arcadeScore').textContent=
        `Caught: ${score} 🎈`;
    });

    field.append(balloon);
  };

  tick();

  arcadeTimer=setInterval(tick,1000);
}

// Final letter reveal
const observer=new IntersectionObserver(
  entries=>entries.forEach(entry=>{

    if(entry.isIntersecting){

      entry.target.classList.add('visible');

      observer.unobserve(entry.target);
    }
  }),
  {threshold:.12}
);

function observeFinal(){

  $$('#finalLetter p').forEach((p,i)=>{

    p.classList.remove('visible');

    setTimeout(()=>{
      observer.observe(p);
    },i*90);
  });
}

// Active navigation
const scrollObserver=new IntersectionObserver(
  entries=>entries.forEach(entry=>{

    if(entry.isIntersecting){

      $$('.navlinks a').forEach(a=>{
        a.classList.toggle(
          'active',
          a.hash===`#${entry.target.id}`
        );
      });
    }
  }),
  {rootMargin:'-25% 0px -60% 0px'}
);

$$('.section').forEach(s=>scrollObserver.observe(s));

// Scroll progress and back-to-top
window.addEventListener('scroll',()=>{

  const max=document.documentElement.scrollHeight-innerHeight;

  $('#progress').style.width=
    `${max>0?scrollY/max*100:0}%`;

  $('#backTop').classList.toggle(
    'show',
    scrollY>500
  );

},{passive:true});

// Close navigation after selecting a section
nav.addEventListener('click',e=>{

  if(e.target.closest('a')){

    nav.classList.remove('open');

    $('#menuBtn').setAttribute('aria-expanded','false');
  }
});

// Mobile photo swipe
modal.addEventListener('touchstart',e=>{

  modal.dataset.touchX=e.changedTouches[0].clientX;

},{passive:true});

modal.addEventListener('touchend',e=>{

  const dx=
    e.changedTouches[0].clientX-
    (+modal.dataset.touchX||0);

  if(Math.abs(dx)>65&&$('img',modal)){
    showPhoto(photoIndex+(dx<0?1:-1));
  }

},{passive:true});

// Keyboard photo navigation
window.addEventListener('keydown',e=>{

  if(modal.open&&$('img',modal)){

    if(e.key==='ArrowRight')showPhoto(photoIndex+1);

    if(e.key==='ArrowLeft')showPhoto(photoIndex-1);
  }
});

// Initialize
(async()=>{

  await openDB();

  audio.volume=state.volume??.75;
  audio.muted=!!state.muted;

  $('#volume').value=Math.round(audio.volume*100);

  renderStars();

  state.opened.forEach(i=>{
    $$('[data-envelope]')[i]?.classList.add('opened');
  });

  setTrack(state.track||0,false);

  observeFinal();

})();


