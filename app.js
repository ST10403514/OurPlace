// ─────────────────────────────────────────────
//  OUR PLACE — app.js
//  STEP 1: Paste your Firebase config below
//  Get it from: console.firebase.google.com
//  → Your project → Project settings → Your apps → Firebase SDK snippet
// ─────────────────────────────────────────────

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDjemxNtdfMXpmDdIZTCU8MTjmfc1IJEf4",
  authDomain: "ourplace-8d89e.firebaseapp.com",
  databaseURL: "https://ourplace-8d89e-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "ourplace-8d89e",
  storageBucket: "ourplace-8d89e.firebasestorage.app",
  messagingSenderId: "715302059442",
  appId: "1:715302059442:web:2c4cd256cd6203f3a1f8ab"
};

// ─── State ───────────────────────────────────
let ME = '';
let db = null;
let map = null, myPin = null, theirPin = null;
let firebaseReady = false;

const PARTNER = name => name === 'Matt' ? 'Jessi' : 'Matt';

// ─── Firebase init ───────────────────────────
function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey === 'PASTE_YOUR_API_KEY_HERE') {
      document.getElementById('setup-warning').style.display = 'block';
      setSyncBar('⚠️ Firebase not configured — read SETUP.md', 'err');
      return false;
    }
    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.database();
    firebaseReady = true;
    setSyncBar('🟢 Live', 'live');
    return true;
  } catch(e) {
    setSyncBar('⚠️ Firebase error: ' + e.message, 'err');
    return false;
  }
}

function setSyncBar(msg, cls) {
  const el = document.getElementById('sync-bar');
  el.textContent = msg;
  el.className = 'sync-bar' + (cls ? ' ' + cls : '');
}

// ─── Avatars ─────────────────────────────────
const AVATARS = ['🌸','🌿','💙','🌙','✨','🦋','🌻','🍃','🌊','🐚',
                 '🌺','🍀','🦄','🐾','🌈','🍁','🌷','💫','🔥','❄️',
                 '🎯','🎸','🐉','🌴','🪐'];

const DEFAULT_AV = { Matt:'🌿', Jessi:'🌷' };

function getMyAv() { return localStorage.getItem('op_av_' + ME) || DEFAULT_AV[ME]; }
function getTheirAv() { return localStorage.getItem('op_av_' + PARTNER(ME)) || DEFAULT_AV[PARTNER(ME)]; }

function applyAvatars() {
  const myAv = getMyAv();
  const theirAv = getTheirAv();
  document.getElementById('hdr-av').textContent = myAv;
  document.getElementById('hero-emoji').textContent = myAv;
  document.getElementById('partner-av').textContent = theirAv;
  document.getElementById('who-av-matt').textContent = localStorage.getItem('op_av_Matt') || '🌿';
  document.getElementById('who-av-jessi').textContent = localStorage.getItem('op_av_Jessi') || '🌷';
}

function openAv() {
  const grid = document.getElementById('av-grid');
  const cur = getMyAv();
  grid.innerHTML = '';
  AVATARS.forEach(av => {
    const b = document.createElement('button');
    b.className = 'av-opt' + (cur === av ? ' sel' : '');
    b.textContent = av;
    b.onclick = () => pickAv(av);
    grid.appendChild(b);
  });
  document.getElementById('av-ov').classList.add('open');
}

function pickAv(av) {
  localStorage.setItem('op_av_' + ME, av);
  applyAvatars();
  // sync avatar to Firebase so partner sees it
  if (firebaseReady) db.ref('users/' + ME + '/avatar').set(av);
  document.getElementById('av-ov').classList.remove('open');
}

// ─── Moods ───────────────────────────────────
const MOOD_CATEGORIES = [
  {
    label: '☀️ Feeling good',
    moods: [
      {e:'😊',l:'Happy'},{e:'🥰',l:'Loved'},{e:'😌',l:'Calm'},{e:'✨',l:'Excited'},
      {e:'🥳',l:'Celebrating'},{e:'😍',l:'Obsessed'},{e:'🔥',l:'Motivated'},{e:'🌸',l:'Grateful'},
      {e:'🤗',l:'Cosy'},{e:'🌟',l:'Glowing'},{e:'💃',l:'Energetic'},{e:'😎',l:'Confident'},
      {e:'🫶',l:'Affectionate'},{e:'🌈',l:'Optimistic'},{e:'🎉',l:'Joyful'},{e:'💪',l:'Strong'},
    ]
  },
  {
    label: '🫧 In between',
    moods: [
      {e:'🤭',l:'Playful'},{e:'🤔',l:'Thoughtful'},{e:'😶',l:'Meh'},{e:'☁️',l:'Cloudy'},
      {e:'🥺',l:'Soft'},{e:'😏',l:'Cheeky'},{e:'🤓',l:'Nerdy'},{e:'🫠',l:'Melting'},
      {e:'🙃',l:'Silly'},{e:'😤',l:'Stubborn'},{e:'🤌',l:'Chef\'s kiss'},{e:'💭',l:'Daydreaming'},
      {e:'🫡',l:'Determined'},{e:'🧘',l:'Zen'},{e:'🦋',l:'Fluttery'},{e:'🌙',l:'Dreamy'},
    ]
  },
  {
    label: '🌧️ Not my best',
    moods: [
      {e:'😴',l:'Tired'},{e:'😔',l:'Sad'},{e:'😰',l:'Anxious'},{e:'🤒',l:'Unwell'},
      {e:'😤',l:'Frustrated'},{e:'🌊',l:'Overwhelmed'},{e:'😞',l:'Disappointed'},{e:'😩',l:'Drained'},
      {e:'🥱',l:'Bored'},{e:'😣',l:'Stressed'},{e:'💔',l:'Heartachy'},{e:'🫥',l:'Detached'},
      {e:'😬',l:'Nervous'},{e:'🤯',l:'Frazzled'},{e:'😿',l:'Teary'},{e:'🪫',l:'Running low'},
    ]
  },
  {
    label: '💕 About us',
    moods: [
      {e:'💌',l:'Missing you'},{e:'🫂',l:'Need a hug'},{e:'💋',l:'Kissy'},{e:'👫',l:'Together'},
      {e:'🥂',l:'Fancy'},{e:'🌹',l:'Romantic'},{e:'💑',l:'Close'},{e:'🎁',l:'Spoil me'},
      {e:'🛋️',l:'Stay in'},{e:'🌍',l:'Adventurous'},{e:'📸',l:'Make memories'},{e:'🌅',l:'Golden hour'},
    ]
  },
];

function openMood() {
  const grid = document.getElementById('mood-grid');
  const cur = localStorage.getItem('op_mood_' + ME) || '';
  document.getElementById('mood-sub').textContent = 'let ' + PARTNER(ME) + ' know your vibe today';
  grid.innerHTML = '';
  MOOD_CATEGORIES.forEach(cat => {
    // Category heading
    const heading = document.createElement('div');
    heading.className = 'mood-cat-head';
    heading.textContent = cat.label;
    grid.appendChild(heading);
    // Mood row
    const row = document.createElement('div');
    row.className = 'mood-cat-grid';
    cat.moods.forEach(m => {
      const b = document.createElement('button');
      b.className = 'mood-opt' + (cur === m.l ? ' sel' : '');
      b.innerHTML = `<span class="me">${m.e}</span><span class="ml">${m.l}</span>`;
      b.onclick = () => pickMood(m);
      row.appendChild(b);
    });
    grid.appendChild(row);
  });
  document.getElementById('mood-ov').classList.add('open');
}

function pickMood(m) {
  localStorage.setItem('op_mood_' + ME, m.l);
  localStorage.setItem('op_mood_e_' + ME, m.e);
  document.getElementById('mood-my-emoji').textContent = m.e;
  document.getElementById('mood-my-label').textContent = m.l;
  document.getElementById('mood-ov').classList.remove('open');
  if (firebaseReady) {
    db.ref('users/' + ME + '/mood').set({ emoji: m.e, label: m.l });
  }
}

function updateTheirMood(emoji, label) {
  const p = PARTNER(ME);
  document.getElementById('mood-their-emoji').textContent = emoji || '—';
  document.getElementById('mood-their-label').textContent = emoji ? (p + ' feels ' + label) : (p + "'s mood");
}

// ─── Overlays ────────────────────────────────
function closeOv(id, e) {
  if (e.target === document.getElementById(id))
    document.getElementById(id).classList.remove('open');
}

// ─── Navigation ──────────────────────────────
function go(tab) {
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('on'));
  document.getElementById(tab).classList.add('on');
  document.getElementById('t-' + tab).classList.add('on');
  if (tab === 'location') initMap();
  if (tab === 'messages') scrollDown();
  if (tab === 'dates') renderDateIdeas();
  if (tab === 'memories') renderMemories();
}

// ─── Map & Location ──────────────────────────
const pinIcon = (color) => L.divIcon({
  html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25)"></div>`,
  iconSize:[16,16], iconAnchor:[8,8], className:''
});

function initMap() {
  if (map) return;
  map = L.map('map', { zoomControl:false }).setView([-29.86, 31.02], 12);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution:'© OpenStreetMap © CARTO', maxZoom:19
  }).addTo(map);
  L.control.zoom({ position:'topright' }).addTo(map);
}

function shareLocation() {
  if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
  document.getElementById('me-addr').textContent = 'Finding you…';
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude, lng = pos.coords.longitude;
    const now = new Date();
    const timeStr = now.toLocaleString('en-GB',{
      day:'numeric', month:'short', year:'numeric',
      hour:'2-digit', minute:'2-digit'
    });

    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
      .then(r => r.json())
      .then(d => {
        const a = d.address;
        const addr = [a.road, a.suburb, a.city||a.town||a.village].filter(Boolean).slice(0,2).join(', ')
          || d.display_name.split(',').slice(0,2).join(',').trim();
        pushLocation(lat, lng, addr, timeStr);
      })
      .catch(() => pushLocation(lat, lng, `${lat.toFixed(4)}, ${lng.toFixed(4)}`, timeStr));
  }, () => {
    document.getElementById('me-addr').textContent = 'Permission denied — check settings';
  }, { enableHighAccuracy:true, timeout:12000 });
}

function pushLocation(lat, lng, addr, timeStr) {
  document.getElementById('me-addr').textContent = addr;
  document.getElementById('me-time').textContent = 'Updated ' + timeStr;

  if (!map) initMap();
  const color = ME === 'Matt' ? '#81c784' : '#f48fb1';
  if (myPin) myPin.setLatLng([lat, lng]);
  else myPin = L.marker([lat, lng], { icon:pinIcon(color) }).addTo(map).bindPopup(ME);
  map.setView([lat, lng], 15);

  if (firebaseReady) {
    db.ref('users/' + ME + '/location').set({ lat, lng, addr, time:'Updated '+timeStr });
  }
}

function renderTheirLocation(data) {
  if (!data) return;
  document.getElementById('them-addr').textContent = data.addr || '—';
  document.getElementById('them-time').textContent = data.time || '';

  if (!map) return;
  const color = PARTNER(ME) === 'Matt' ? '#81c784' : '#f48fb1';
  if (theirPin) theirPin.setLatLng([data.lat, data.lng]);
  else theirPin = L.marker([data.lat, data.lng], { icon:pinIcon(color) }).addTo(map).bindPopup(PARTNER(ME));

  // calc distance
  const myLocRaw = db ? null : null; // fetched live below
  calcDistance(data.lat, data.lng);
}

let myLatLng = null;
function calcDistance(theirLat, theirLng) {
  if (!myLatLng) return;
  const R = 6371;
  const dLat = (theirLat - myLatLng.lat) * Math.PI / 180;
  const dLng = (theirLng - myLatLng.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(myLatLng.lat*Math.PI/180)*Math.cos(theirLat*Math.PI/180)*Math.sin(dLng/2)**2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  if (dist < 1) {
    document.getElementById('dist-num').textContent = Math.round(dist*1000) + ' m';
  } else {
    document.getElementById('dist-num').textContent = dist.toFixed(1) + ' km';
  }
  document.getElementById('dist-sub').textContent = 'between Matt & Jessi';

  if (map && myPin && theirPin) {
    const bounds = L.latLngBounds([[myLatLng.lat,myLatLng.lng],[theirLat,theirLng]]);
    map.fitBounds(bounds, { padding:[50,50] });
  }
}

// ─── Messages ────────────────────────────────
const MSG_LIMIT = 100;

function listenMessages() {
  if (!firebaseReady) return;
  db.ref('messages').limitToLast(MSG_LIMIT).on('value', snap => {
    const b = document.getElementById('msgs-body');
    b.innerHTML = '<div class="day-sep">Today</div>';
    const msgs = snap.val();
    if (!msgs) return;
    Object.values(msgs).sort((a,b)=>a.ts-b.ts).forEach(m => {
      appendMsgEl(m.text, m.from === ME, new Date(m.ts));
    });
    scrollDown();
  });
}

function appendMsgEl(text, isMe, date) {
  const b = document.getElementById('msgs-body');
  const d = document.createElement('div');
  d.className = 'msg ' + (isMe ? 'me' : 'them');
  const t = (date||new Date()).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
  d.innerHTML = esc(text) + `<span class="t">${t}</span>`;
  b.appendChild(d);
}

function sendMsg() {
  const inp = document.getElementById('msg-in');
  const text = inp.value.trim();
  if (!text) return;
  pushMsg(text);
  inp.value = ''; inp.style.height = 'auto';
}

function sendSticker(e) { pushMsg(e); }

function pushMsg(text) {
  if (!firebaseReady) {
    alert('Firebase not connected — check SETUP.md');
    return;
  }
  db.ref('messages').push({ text, from:ME, ts: Date.now() });
}

function surprise() {
  const lines = [
    'you make everything better 🌸','miss you right now ✨',
    "can't wait to see you 💙","you're my favourite 🌿",
    'sending you a hug 🫶','today is better because of you 🌷',
    'just thinking about you 🌙',
  ];
  go('messages');
  setTimeout(() => pushMsg(lines[Math.floor(Math.random()*lines.length)]), 150);
}

function scrollDown() {
  const b = document.getElementById('msgs-body');
  setTimeout(() => b.scrollTop = b.scrollHeight, 60);
}

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ─── Set user & subscribe ────────────────────
function setUser(name) {
  ME = name;
  localStorage.setItem('op_me', name);
  document.getElementById('who-screen').style.display = 'none';
  document.getElementById('app').classList.add('on');
  document.getElementById('hdr-name').textContent = name;
  document.getElementById('hero-name').textContent = name;
  document.getElementById('hdr-partner').textContent = PARTNER(name);
  document.getElementById('me-who').textContent = name;
  document.getElementById('them-who').textContent = PARTNER(name);
  document.getElementById('hero-date').textContent = new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  applyAvatars();

  // restore my mood locally
  const moodE = localStorage.getItem('op_mood_e_' + name);
  const moodL = localStorage.getItem('op_mood_' + name);
  if (moodE) {
    document.getElementById('mood-my-emoji').textContent = moodE;
    document.getElementById('mood-my-label').textContent = moodL;
  }

  if (!firebaseReady) return;

  // listen to partner's data live
  const partner = PARTNER(name);

  // partner avatar
  db.ref('users/' + partner + '/avatar').on('value', snap => {
    if (snap.val()) {
      localStorage.setItem('op_av_' + partner, snap.val());
      applyAvatars();
    }
  });

  // partner mood
  db.ref('users/' + partner + '/mood').on('value', snap => {
    const d = snap.val();
    if (d) updateTheirMood(d.emoji, d.label);
  });

  // my mood (sync from another device if I'm logged in twice)
  db.ref('users/' + name + '/mood').on('value', snap => {
    const d = snap.val();
    if (d) {
      localStorage.setItem('op_mood_' + name, d.label);
      localStorage.setItem('op_mood_e_' + name, d.emoji);
      document.getElementById('mood-my-emoji').textContent = d.emoji;
      document.getElementById('mood-my-label').textContent = d.label;
    }
  });

  // my location (listen for updates from my other device)
  db.ref('users/' + name + '/location').on('value', snap => {
    const d = snap.val();
    if (d) {
      myLatLng = { lat: d.lat, lng: d.lng };
      document.getElementById('me-addr').textContent = d.addr;
      document.getElementById('me-time').textContent = d.time;
      if (!map) return;
      const color = name === 'Matt' ? '#81c784' : '#f48fb1';
      if (myPin) myPin.setLatLng([d.lat, d.lng]);
      else myPin = L.marker([d.lat, d.lng], { icon:pinIcon(color) }).addTo(map).bindPopup(name);
    }
  });

  // partner location — live updates
  db.ref('users/' + partner + '/location').on('value', snap => {
    const d = snap.val();
    if (!d) return;
    document.getElementById('them-addr').textContent = d.addr;
    document.getElementById('them-time').textContent = d.time;
    if (!map) initMap();
    const color = partner === 'Matt' ? '#81c784' : '#f48fb1';
    if (theirPin) theirPin.setLatLng([d.lat, d.lng]);
    else theirPin = L.marker([d.lat, d.lng], { icon:pinIcon(color) }).addTo(map).bindPopup(partner);
    if (myLatLng) calcDistance(d.lat, d.lng);
  });

  // messages
  listenMessages();

  // extras: date ideas & memories realtime
  listenExtras();

  // push my saved avatar/mood if not yet in Firebase
  const myAv = getMyAv();
  db.ref('users/' + name + '/avatar').once('value').then(s => {
    if (!s.val()) db.ref('users/' + name + '/avatar').set(myAv);
  });
}

// ─── Input auto-resize ────────────────────────
document.getElementById('msg-in').addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 110) + 'px';
});
document.getElementById('msg-in').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
});

// ─── Boot ────────────────────────────────────
initFirebase();
const savedUser = localStorage.getItem('op_me');
if (savedUser === 'Matt' || savedUser === 'Jessi') setUser(savedUser);

// ─── Date Ideas ───────────────────────────────
function renderDateIdeas() {
  if (!firebaseReady) return;
  db.ref('dateIdeas').orderByChild('ts').limitToLast(50).once('value', snap => {
    const list = document.getElementById('date-list');
    list.innerHTML = '';
    const ideas = snap.val();
    if (!ideas) {
      list.innerHTML = '<div class="empty-state">No date ideas yet 🌸<br><small>Add one below!</small></div>';
      return;
    }
    const sorted = Object.entries(ideas).sort((a,b) => (b[1].hearts||0)-(a[1].hearts||0));
    sorted.forEach(([key, idea]) => {
      const el = document.createElement('div');
      el.className = 'idea-card' + (idea.done ? ' done' : '');
      const hearted = (idea.heartedBy || []).includes(ME);
      el.innerHTML = `
        <div class="idea-body">
          <div class="idea-text">${esc(idea.text)}</div>
          <div class="idea-meta">added by ${esc(idea.from)} · ${fmtTs(idea.ts)}</div>
        </div>
        <div class="idea-actions">
          <button class="idea-btn heart${hearted?' lit':''}" onclick="heartIdea('${key}',${hearted})" title="Love it">
            <span>${hearted?'❤️':'🤍'}</span><span class="cnt">${idea.hearts||0}</span>
          </button>
          <button class="idea-btn done-btn" onclick="toggleDone('${key}',${!!idea.done})" title="${idea.done?'Undone':'Done!'}">
            ${idea.done ? '✅' : '☐'}
          </button>
        </div>`;
      list.appendChild(el);
    });
  });
}

function addDateIdea() {
  const inp = document.getElementById('idea-in');
  const text = inp.value.trim();
  if (!text || !firebaseReady) return;
  db.ref('dateIdeas').push({ text, from: ME, ts: Date.now(), hearts: 0, heartedBy: [], done: false });
  inp.value = '';
  setTimeout(renderDateIdeas, 400);
}

function heartIdea(key, alreadyHearted) {
  if (!firebaseReady) return;
  db.ref('dateIdeas/' + key).once('value', snap => {
    const d = snap.val();
    if (!d) return;
    let heartedBy = d.heartedBy || [];
    let hearts = d.hearts || 0;
    if (alreadyHearted) {
      heartedBy = heartedBy.filter(n => n !== ME);
      hearts = Math.max(0, hearts - 1);
    } else {
      if (!heartedBy.includes(ME)) { heartedBy.push(ME); hearts++; }
    }
    db.ref('dateIdeas/' + key).update({ hearts, heartedBy });
    setTimeout(renderDateIdeas, 300);
  });
}

function toggleDone(key, isDone) {
  if (!firebaseReady) return;
  db.ref('dateIdeas/' + key).update({ done: !isDone });
  setTimeout(renderDateIdeas, 300);
}

function fmtTs(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleDateString('en-GB', { day:'numeric', month:'short' });
}

// ─── Memories / Bucket List ───────────────────
function renderMemories() {
  if (!firebaseReady) return;
  db.ref('memories').orderByChild('ts').limitToLast(50).once('value', snap => {
    const list = document.getElementById('mem-list');
    list.innerHTML = '';
    const items = snap.val();
    if (!items) {
      list.innerHTML = '<div class="empty-state">Start your bucket list 🌟<br><small>Add things you want to do together!</small></div>';
      return;
    }
    Object.values(items).sort((a,b)=>b.ts-a.ts).forEach(item => {
      const el = document.createElement('div');
      el.className = 'mem-card' + (item.done ? ' done' : '');
      el.innerHTML = `
        <div class="mem-emoji">${item.emoji || '🌸'}</div>
        <div class="mem-body">
          <div class="mem-text">${esc(item.text)}</div>
          <div class="mem-meta">${esc(item.from)} · ${fmtTs(item.ts)}</div>
        </div>`;
      list.appendChild(el);
    });
  });
}

function openAddMemory() {
  document.getElementById('mem-ov').classList.add('open');
}

const MEM_EMOJIS = ['🌸','✈️','🍕','🎬','🏖️','🏔️','🎭','🍷','🎊','🌅','🎵','🤿','🧁','🎡','🌍','🛶'];

function addMemory() {
  const txt = document.getElementById('mem-in').value.trim();
  const emoji = document.getElementById('mem-emoji-sel').textContent || '🌸';
  if (!txt || !firebaseReady) return;
  db.ref('memories').push({ text: txt, from: ME, ts: Date.now(), emoji, done: false });
  document.getElementById('mem-in').value = '';
  document.getElementById('mem-ov').classList.remove('open');
  setTimeout(renderMemories, 400);
}

function pickMemEmoji(em) {
  document.getElementById('mem-emoji-sel').textContent = em;
  document.querySelectorAll('.mem-em-opt').forEach(b => b.classList.toggle('sel', b.textContent === em));
}

// ─── Countdown ────────────────────────────────
function saveCountdown() {
  const val = document.getElementById('cd-input').value;
  if (!val) return;
  const label = document.getElementById('cd-label').value.trim() || 'Our next date';
  localStorage.setItem('op_countdown', JSON.stringify({ date: val, label }));
  renderCountdown();
}

function renderCountdown() {
  const raw = localStorage.getItem('op_countdown');
  const el = document.getElementById('cd-display');
  if (!raw) { el.innerHTML = '<span class="cd-empty">Set a date above ↑</span>'; return; }
  const { date, label } = JSON.parse(raw);
  const target = new Date(date);
  const now = new Date();
  const diff = target - now;
  if (diff < 0) {
    el.innerHTML = `<span class="cd-num">🎉</span><span class="cd-label">${esc(label)} — it's today!</span>`;
    return;
  }
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  el.innerHTML = `<span class="cd-num">${days}</span><span class="cd-unit">days</span>
    <span class="cd-num">${hrs}</span><span class="cd-unit">hrs</span>
    <span class="cd-num">${mins}</span><span class="cd-unit">min</span>
    <div class="cd-label">${esc(label)}</div>`;
}

// ─── Thinking of you nudge ────────────────────
function sendNudge() {
  if (!firebaseReady) return;
  const msgs = [
    '💭 ' + ME + ' is thinking of you right now',
    '🌸 ' + ME + ' just sent you a little thought',
    '💫 ' + ME + ' wants you to know they care',
    '🌙 ' + ME + ' is thinking of you',
    '✨ A little nudge from ' + ME,
  ];
  const text = msgs[Math.floor(Math.random() * msgs.length)];
  db.ref('messages').push({ text, from: ME, ts: Date.now() });
  // visual feedback
  const btn = document.getElementById('nudge-btn');
  btn.textContent = '💌 Sent!';
  btn.disabled = true;
  setTimeout(() => { btn.textContent = '💭 Thinking of you'; btn.disabled = false; }, 3000);
}

// ─── Listen to realtime date ideas & memories changes ─
function listenExtras() {
  if (!firebaseReady) return;
  db.ref('dateIdeas').on('child_changed', () => {
    if (document.getElementById('dates').classList.contains('on')) renderDateIdeas();
  });
  db.ref('memories').on('child_added', () => {
    if (document.getElementById('memories').classList.contains('on')) renderMemories();
  });
}