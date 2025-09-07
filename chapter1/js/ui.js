// js/ui.js
import { Audio } from './audio.js';
import { State, save, computeProgress, ACH_CATALOG, unlockAchievement } from './state.js';
import { Events } from './events/engine.js'; // <-- unique ajout, nécessaire pour startChapter -> Events.push

const el = {
  overlay: document.getElementById('overlay'),
  log: document.getElementById('log'),
  stat: document.getElementById('statline'),
  startPrologue: document.getElementById('startPrologue'),
  startAct1: document.getElementById('startAct1'),
  startAct2: document.getElementById('startAct2'),
  startEpilogue: document.getElementById('startEpilogue'),
  btnSave: document.getElementById('btnSave'),
  btnLoad: document.getElementById('btnLoad'),
  btnReset: document.getElementById('btnReset'),
  progressInner: document.getElementById('progressInner'),
  progressPct: document.getElementById('progressPct'),
  btnAchievements: document.getElementById('btnAchievements'),
  achModal: document.getElementById('achModal'),
  achList: document.getElementById('achList'),
  closeAch: document.getElementById('closeAch'),
  subtitle: document.getElementById('subtitle'),
};

// -----------------------------
// Chapter title handling
// -----------------------------
export function updateChapterTitle() {
  const map = {
    0: 'Prologue',
    1: 'Acte I',
    2: 'Acte II',
    3: 'Acte III',
    4: 'Épilogue'
  };
  const title = map[State.chapter] || 'Chapitre inconnu';
  
  const span = document.querySelector('header h1 .pill');
  if(span) span.textContent = title + ' · Histoire';
}

// -----------------------------
// Stats line
// -----------------------------
export function statline(){
  const moodName = State.mood>1? 'rayonnant' : State.mood>0? 'apaisé' : State.mood< -1? 'angoissé' : State.mood<0? 'tendu' : 'neutre';
  el.stat.textContent = `Feu : ${Math.round(State.fire)}% · Humeur : ${moodName} · Jour ${State.day}`;
  updateProgressUI();
  updateChapterTitle();
}

// -----------------------------
// Progress bar
// -----------------------------
export function updateProgressUI(){
  const pct = computeProgress();
  el.progressInner.style.width = pct + '%';
  el.progressPct.textContent = pct + '%';
  if(pct >= 100){ Audio.beep({freq:720, dur:0.12}); }
}

// -----------------------------
// Logging & choices
// -----------------------------
export function line(html, cls){
  const p = document.createElement('p');
  if(cls) p.className = cls;
  p.innerHTML = html;
  el.log.appendChild(p);
  el.log.scrollTop = el.log.scrollHeight;
  return p;
}

export function choices(list){
  const wrap = document.createElement('div'); wrap.className='choice';
  for(const c of list){
    const b = document.createElement('button'); b.textContent = c.label; if(c.primary) b.classList.add('primary');
    b.onclick = () => {
      b.disabled = true;
      if(c.sfx) Audio.beep(c.sfx);
      try { c.onpick(); } catch(e){ console.error('choice error', e); }
      save();
      updateProgressUI();
    };
    wrap.appendChild(b);
  }
  el.log.appendChild(wrap); el.log.scrollTop = el.log.scrollHeight;
  return wrap;
}

// -----------------------------
// Overlay visibility
// -----------------------------
export function hideOverlay(){ el.overlay.classList.add('hidden'); }
export function showOverlay(){ el.overlay.classList.remove('hidden'); }

// -----------------------------
// Achievements UI
// -----------------------------
export function showAchievements(){
  el.achList.innerHTML = '';
  Object.keys(ACH_CATALOG).forEach(id=>{
    const meta = ACH_CATALOG[id];
    const unlocked = !!State.achievements[id];
    const div = document.createElement('div');
    div.className = 'ach' + (unlocked ? '' : ' locked');
    div.innerHTML = `<div class="title">${meta.title}</div><div class="desc">${meta.desc}</div>`;
    if(unlocked){
      const when = new Date(State.achievements[id].when);
      const small = document.createElement('div'); small.style.marginTop='6px'; small.style.color='var(--dim)'; small.style.fontSize='0.85em';
      small.textContent = `Débloqué: ${when.toLocaleString()}`;
      div.appendChild(small);
    }
    el.achList.appendChild(div);
  });
  el.achModal.classList.remove('hidden');
  el.achModal.setAttribute('aria-hidden','false');
}
export function hideAchievements(){
  el.achModal.classList.add('hidden');
  el.achModal.setAttribute('aria-hidden','true');
}

// -----------------------------
// Button events
// -----------------------------
el.btnAchievements.addEventListener('click', showAchievements);
el.closeAch.addEventListener('click', hideAchievements);

// Chapter buttons
function startChapter(n){
  return () => {
    State.chapter = n;
    hideOverlay();
    el.log.innerHTML = '';
    line(`<em>Tu commences le ${['Prologue','Acte I','Acte II','Acte III','Épilogue'][n]}</em>`, 'dim');
    
    updateChapterTitle(); // <<< AJOUT ICI
    
    switch(n){
      case 0: Events.push('wake'); break;
      case 1: Events.push('act1_start'); break;
      case 2: Events.push('act2_start'); break;
      case 4: Events.push('epilogue_start'); break;
    }
  };
}

if(el.startPrologue) el.startPrologue.addEventListener('click', startChapter(0));
if(el.startAct1) el.startAct1.addEventListener('click', startChapter(1));
if(el.startAct2) el.startAct2.addEventListener('click', startChapter(2));
if(el.startEpilogue) el.startEpilogue.addEventListener('click', startChapter(4));

// -----------------------------
// Expose minimal API
// -----------------------------
export const UI = {
  el, statline, line, choices, hideOverlay, showOverlay,
  updateProgressUI, updateChapterTitle, showAchievements, unlockAchievement
};