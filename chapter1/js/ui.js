// === OPTIONS MODAL LOGIC ===
const optionsBtn = document.getElementById('optionsBtn');
const optionsModal = document.getElementById('optionsModal');
const optionsCloseBtn = document.getElementById('optionsCloseBtn');
const optionsForm = document.getElementById('optionsForm');

// Open modal
if (optionsBtn && optionsModal) {
  optionsBtn.addEventListener('click', () => {
    Audio.uiOpen();
    optionsModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    // Set current values
    loadOptionsUI();
  });
}
// Close modal
if (optionsCloseBtn && optionsModal) {
  optionsCloseBtn.addEventListener('click', () => { Audio.uiClose(); closeOptionsModal(); });
}
function closeOptionsModal() {
  optionsModal.classList.add('hidden');
  document.body.classList.remove('modal-open');
}


// Save/apply settings on change (live)
if (optionsForm) {
  optionsForm.addEventListener('submit', function(e) {
    e.preventDefault();
    applyOptions();
    closeOptionsModal();
  });
  optionsForm.addEventListener('change', function(e) {
    applyOptions();
  });
}

function loadOptionsUI() {
  // Load current settings into modal controls
  const vol = localStorage.getItem('volume') || 1;
  const txt = localStorage.getItem('textSize') || 'medium';
  const theme = localStorage.getItem('theme') || 'auto';
  const acc = localStorage.getItem('accessibility') === 'true';
  // const bgAnim = localStorage.getItem('bgAnim') !== 'false';
  const colorBlind = localStorage.getItem('colorBlind') === 'true';
  const noAnim = localStorage.getItem('noAnim') === 'true';
  const textSpeed = localStorage.getItem('textSpeed') || 'normal';
  const sansSerif = localStorage.getItem('sansSerif') === 'true';
  const dyslexic = localStorage.getItem('dyslexicFont') === 'true';
  optionsForm.volume.value = vol;
  optionsForm.textSize.value = txt;
  optionsForm.theme.value = theme;
  optionsForm.accessibility.checked = acc;
  // if (optionsForm.bgAnim) optionsForm.bgAnim.checked = bgAnim;
  if (optionsForm.colorBlind) optionsForm.colorBlind.checked = colorBlind;
  if (optionsForm.noAnim) optionsForm.noAnim.checked = noAnim;
  if (optionsForm.textSpeed) optionsForm.textSpeed.value = textSpeed;
  if (optionsForm.sansSerif) optionsForm.sansSerif.checked = sansSerif;
  if (optionsForm.dyslexicFont) optionsForm.dyslexicFont.checked = dyslexic;
}

function applyOptions() {
  const vol = optionsForm.volume.value;
  const txt = optionsForm.textSize.value;
  const theme = optionsForm.theme.value;
  const acc = optionsForm.accessibility.checked;
  // const bgAnim = optionsForm.bgAnim ? optionsForm.bgAnim.checked : true;
  const colorBlind = optionsForm.colorBlind ? optionsForm.colorBlind.checked : false;
  const noAnim = optionsForm.noAnim ? optionsForm.noAnim.checked : false;
  const textSpeed = optionsForm.textSpeed ? optionsForm.textSpeed.value : 'normal';
  const sansSerif = optionsForm.sansSerif ? optionsForm.sansSerif.checked : false;
  const dyslexic = optionsForm.dyslexicFont ? optionsForm.dyslexicFont.checked : false;
  // Save to localStorage
  localStorage.setItem('volume', vol);
  localStorage.setItem('textSize', txt);
  localStorage.setItem('theme', theme);
  localStorage.setItem('accessibility', acc);
  // localStorage.setItem('bgAnim', bgAnim);
  localStorage.setItem('colorBlind', colorBlind);
  localStorage.setItem('noAnim', noAnim);
  localStorage.setItem('textSpeed', textSpeed);
  localStorage.setItem('sansSerif', sansSerif);
  localStorage.setItem('dyslexicFont', dyslexic);
  // Apply volume (if audio.js exposes setVolume)
  if (window.setGameVolume) window.setGameVolume(vol);
  // Apply text size
  document.documentElement.style.setProperty('--game-text-size', txt === 'large' ? '1.25em' : txt === 'small' ? '0.95em' : '1.08em');
  // Apply theme
  if (theme === 'dark') {
    document.documentElement.classList.add('dark-theme');
    document.documentElement.classList.remove('light-theme');
  } else if (theme === 'light') {
    document.documentElement.classList.add('light-theme');
    document.documentElement.classList.remove('dark-theme');
  } else {
    document.documentElement.classList.remove('dark-theme', 'light-theme');
  }
  // Accessibility mode
  if (acc) {
    document.body.classList.add('accessibility-mode');
  } else {
    document.body.classList.remove('accessibility-mode');
  }
  // Fond animé supprimé (plus d'élément .menu-bg-anim)
  // Mode daltonien
  if (colorBlind) {
    document.body.classList.add('color-blind');
  } else {
    document.body.classList.remove('color-blind');
  }
  // Désactiver animations
  if (noAnim) {
    document.body.classList.add('no-anim');
  } else {
    document.body.classList.remove('no-anim');
  }
  // Police sans-serif
  if (sansSerif) {
    document.body.classList.add('sans-serif');
  } else {
    document.body.classList.remove('sans-serif');
  }
  // Police dyslexique
  if (dyslexic) {
    document.body.classList.add('dyslexic');
  } else {
    document.body.classList.remove('dyslexic');
  }
  // Vitesse du texte : à brancher dans le moteur de dialogue si besoin
  window._textSpeed = textSpeed;
}
// Reset options
const resetBtn = document.getElementById('resetOptionsBtn');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    Audio.error();
    localStorage.removeItem('volume');
    localStorage.removeItem('textSize');
    localStorage.removeItem('theme');
    localStorage.removeItem('accessibility');
    // localStorage.removeItem('bgAnim');
    localStorage.removeItem('colorBlind');
    localStorage.removeItem('noAnim');
    localStorage.removeItem('textSpeed');
    localStorage.removeItem('sansSerif');
    loadOptionsUI();
    applyOptions();
  });
}

// On load, apply saved options
window.addEventListener('DOMContentLoaded', () => {
  if (optionsForm) loadOptionsUI();
  applyOptions();
});
// === END OPTIONS MODAL LOGIC ===
// Bouton 'PASSER L\'INTRO' pour skipper l'intro animée
const btnSkipIntro = document.getElementById('btnSkipIntro');
if (btnSkipIntro) {
  btnSkipIntro.addEventListener('click', () => {
    // Masquer l’intro
    const overlay = document.getElementById('introOverlay');
    if (overlay) overlay.classList.add('hidden');
    ['introText1','introText2','introText3'].forEach(id => {
      const t = document.getElementById(id);
      if (t) { t.classList.remove('visible'); t.style.display = 'none'; }
    });
    // Masquer le menu principal si présent
    const mainMenuNew = document.querySelector('.main-menu-new');
    if (mainMenuNew) mainMenuNew.style.display = 'none';
    // Masquer l’overlay menu si présent
    const overlayMenu = document.getElementById('overlay');
    if (overlayMenu) overlayMenu.classList.add('hidden');
    // Vider le log et lancer le jeu
    const log = document.getElementById('log');
    if (log) log.innerHTML = '';
    if (typeof startChapter === 'function') {
      // On saute l’animation d’intro, donc on lance le jeu sans attendre
      State.chapter = 0;
      line(`<em>Tu commences le Prologue</em>`, 'dim');
      updateChapterTitle();
      if (typeof Events !== 'undefined' && Events.push) Events.push('wake');
    }
  });
}
// Gestion des nouveaux boutons du menu principal (interface next-gen)
// --- Animation de fond du menu principal ---
function startMenuBgAnim() {
  const canvas = document.getElementById('menuBgAnim');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });
  // Particules
  const particles = Array.from({length: 38}, () => ({
    x: Math.random()*w,
    y: Math.random()*h,
    r: 1.2 + Math.random()*2.8,
    dx: -0.2 + Math.random()*0.4,
    dy: 0.1 + Math.random()*0.3,
    alpha: 0.15 + Math.random()*0.25
  }));
  function draw() {
    ctx.clearRect(0,0,w,h);
    for(const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 2*Math.PI);
      ctx.fillStyle = `rgba(180,210,255,${p.alpha})`;
      ctx.shadowColor = '#7fd7ff';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
      p.x += p.dx;
      p.y += p.dy;
      if(p.x < -10) p.x = w+10;
      if(p.x > w+10) p.x = -10;
      if(p.y > h+10) { p.y = -10; p.x = Math.random()*w; }
    }
    requestAnimationFrame(draw);
  }
  draw();
}
// Lancer l’animation de fond uniquement sur le menu principal
window.addEventListener('DOMContentLoaded', () => {
  if(document.getElementById('menuBgAnim')) startMenuBgAnim();
});
const mainMenuNew = document.querySelector('.main-menu-new');
document.querySelectorAll('.menu-btn-new').forEach(btn => {
  btn.addEventListener('click', e => {
    Audio.click();
    const action = btn.getAttribute('data-action');
    // Si on lance le jeu, cacher le menu !
    if(action === 'prologue' && mainMenuNew) mainMenuNew.style.display = 'none';
    switch(action) {
      case 'prologue':
        Audio.success();
        if (typeof startChapter === 'function') startChapter(0)();
        break;
      case 'load':
        Audio.notification();
        if (el.btnLoad) el.btnLoad.click();
        break;
      case 'settings':
        Audio.uiOpen();
        if (optionsModal) {
          optionsModal.classList.remove('hidden');
          document.body.classList.add('modal-open');
          loadOptionsUI();
        }
        break;
      case 'credits':
        Audio.notification();
        alert('Crédits à venir !');
        break;
      case 'fullscreen':
        Audio.uiOpen();
        toggleFullscreen();
        break;
    }
  });
});
// Gestion du bouton plein écran dans le menu principal
const btnFullscreenMenu = document.getElementById('btnFullscreenMenu');
if (btnFullscreenMenu) {
  btnFullscreenMenu.addEventListener('click', toggleFullscreen);
}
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
  // Ajouts pour plein écran et intro
  btnFullscreen: document.getElementById('btnFullscreen'),
  introOverlay: document.getElementById('introOverlay'),
  introText1: document.getElementById('introText1'),
  introText2: document.getElementById('introText2'),
  introText3: document.getElementById('introText3'),
};

// -----------------------------
// Plein écran
// -----------------------------
function toggleFullscreen() {
  const elem = document.documentElement;
  if (!document.fullscreenElement) {
    if (elem.requestFullscreen) elem.requestFullscreen();
    else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
  } else {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    else if (document.msExitFullscreen) document.msExitFullscreen();
  }
}
if (el.btnFullscreen) {
  el.btnFullscreen.addEventListener('click', toggleFullscreen);
}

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
  return async () => {
    // Si Prologue, lancer l’intro animée puis démarrer le jeu
    if(n === 0 && typeof showIntroSequence === 'function' && !window._introDone) {
      window._introDone = true;
      await showIntroSequence();
      // Après l’intro, continuer le prologue (sans relancer l’intro)
      await startChapter(0)();
      return;
    }
    State.chapter = n;
    hideOverlay();
    el.log.innerHTML = '';
    line(`<em>Tu commences le ${['Prologue','Acte I','Acte II','Acte III','Épilogue'][n]}</em>`, 'dim');
    updateChapterTitle();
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

// -----------------------------
// Intro overlay animation
// -----------------------------
/**
 * Affiche l'overlay d'intro et anime les 3 textes séquentiellement.
 * Retourne une Promise résolue à la fin de l'animation.
 */
export function showIntroSequence() {
  return new Promise(resolve => {
    if (!el.introOverlay) { resolve(); return; }
    el.introOverlay.classList.remove('hidden');
    [el.introText1, el.introText2, el.introText3].forEach(t => {
      if(t) {
        t.classList.remove('visible');
        t.style.display = 'none';
      }
    });
    const visible = 5000; // 5 secondes
    const pause = 2500;   // 2,5 secondes entre chaque
    setTimeout(() => {
      el.introText1.style.display = 'block';
      setTimeout(() => {
        el.introText1.classList.add('visible');
        setTimeout(() => {
          el.introText1.classList.remove('visible');
          setTimeout(() => {
            el.introText1.style.display = 'none';
            el.introText2.style.display = 'block';
            setTimeout(() => {
              el.introText2.classList.add('visible');
              setTimeout(() => {
                el.introText2.classList.remove('visible');
                setTimeout(() => {
                  el.introText2.style.display = 'none';
                  el.introText3.style.display = 'block';
                  setTimeout(() => {
                    el.introText3.classList.add('visible');
                    setTimeout(() => {
                      el.introText3.classList.remove('visible');
                      setTimeout(() => {
                        el.introText3.style.display = 'none';
                        el.introOverlay.classList.add('hidden');
                        resolve();
                      }, 400);
                    }, visible);
                  }, 50);
                }, pause);
              }, visible);
            }, 50);
          }, pause);
        }, visible);
      }, 50);
    }, 200);
  });
}