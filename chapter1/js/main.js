// js/main.js
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { save, load, reset, State } from './state.js';
import { Events } from './events/engine.js';
import './events/chapter1.js';
import './events/chapter2.js'; // charge CH2

// wire buttons
UI.el.startStory.addEventListener('click', ()=>{
  Audio.ctx.resume();
  if(load()){ UI.hideOverlay(); UI.line('<em>Sauvegarde chargée.</em>', 'dim'); UI.updateProgressUI(); }
  else { UI.hideOverlay(); Events.push('wake'); }
  UI.statline();
  pumpQueue();
});

UI.el.startTycoon.addEventListener('click', ()=>{
  if(UI.el.startTycoon.disabled) { UI.line('Tycoon verrouillé — termine une fin pour le débloquer.', 'dim'); return; }
  UI.line('Mode Tycoon — prochainement...', 'dim');
});

UI.el.btnSave.addEventListener('click', ()=>{ save(); UI.line('Sauvegardé.', 'dim'); Audio.beep({freq:520}); });
UI.el.btnLoad.addEventListener('click', ()=>{ if(load()){ UI.hideOverlay(); UI.line('<em>Partie chargée.</em>', 'dim'); UI.statline(); Audio.beep({freq:600}); UI.updateProgressUI(); } else { UI.line('Aucune sauvegarde trouvée.', 'bad'); Audio.beep({freq:180}); }});
UI.el.btnReset.addEventListener('click', ()=>{ if(confirm('Effacer la sauvegarde et relancer ?')) { reset(); location.reload(); }});

// pump loop
function pumpQueue(){
  if(Events.queue.length>0){
    Events.triggerNext();
    setTimeout(pumpQueue, 80);
  }
}
const origPush = Events.push.bind(Events);
Events.push = (id) => { origPush(id); setTimeout(pumpQueue, 30); };

// resume hint
if(localStorage.getItem('tfw_save_v1_auto')){
  UI.el.subtitle.textContent = 'Sauvegarde détectée. Clique sur « Mode Histoire » pour reprendre.';
}

// initial
UI.statline();
UI.updateProgressUI();

// expose for debugging in console
window.TFW = { State, Events, UI, save, load };