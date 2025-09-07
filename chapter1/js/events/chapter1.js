// js/events/chapter1.js
import { Events } from './engine.js';
import { UI } from '../ui.js';
import { State } from '../state.js';
import { Audio } from '../audio.js';
import { unlockAchievement } from '../state.js';

const { line, choices, statline } = UI;

// --- Prologue (Chapitre 1) ---
Events.add({
  id: 'wake',
  run() {
    line("<em>Tu te réveilles dans une chambre froide. Une braise expire.</em>");
    if(unlockAchievement('wake')) {
      line('<em>Succès débloqué — Réveillé.</em>', 'good');
      UI.updateProgressUI();
    }
    line("Quelqu'un a dû allumer un feu, autrefois.", 'dim');

    choices([
      { label: 'Se lever', primary:true, onpick() {
          Audio.beep({freq:520});
          Events.push('seeEmber');
      }},
      { label: 'Rester immobile', onpick() {
          Audio.beep({freq:320});
          State.mood -= 1;
          line('Le froid mord ta nuque.', 'bad');
          Events.push('seeEmber');
      }}
    ]);

    statline();
  }
});

Events.add({
  id: 'seeEmber',
  run() {
    line("Dans l'âtre, <strong>une braise</strong> cligne, presque morte.");

    choices([
      { label: 'Souffler dessus', primary:true, onpick() {
          Audio.whoosh();
          State.fire = Math.min(15, State.fire+15);
          State.inv.braises++;
          line('La braise rougit, un souffle remue la cendre.', 'good');
          if(unlockAchievement('first_blow')){
            line('<em>Succès débloqué — Souffle.</em>', 'good');
            UI.updateProgressUI();
          }
          Events.push('searchWood');
      }},
      { label: "Ignorer l'âtre", onpick() {
          Audio.beep({freq:210});
          line('Le silence s\'allonge.', 'dim');
          Events.push('searchWood');
      }}
    ]);

    statline();
  }
});

Events.add({
  id:'searchWood',
  run(){
    line("Tu distingues des <strong>étagères</strong> et une <strong>porte</strong> entrouverte.");

    choices([
      { label:'Fouiller les étagères', primary:true, onpick(){
          const gain = Math.random()<0.72 ? 1 : 0;
          if(gain){
            State.inv.bois += 1;
            line('Tu trouves un bout de bois sec.', 'good');
            Audio.beep({freq:640});
            if(unlockAchievement('find_wood')){
              line('<em>Succès débloqué — Bûcheron.</em>', 'good');
              UI.updateProgressUI();
            }
          } else {
            line('Poussière. Des marques taillées dans le bois: ∴ 7-13-4.', 'dim');
            Audio.beep({freq:480});
          }
          Events.push('tendFire');
      }},
      { label:'Écouter derrière la porte', onpick(){
          line(`Derrière la porte, des <em>chuchotements</em>. Un mot revient : <strong>"${obscureWord()}"</strong>.`);
          State.mood -= 1;
          Audio.beep({freq:200, type:'triangle'});
          Events.push('tendFire');
      }}
    ]);

    statline();
  }
});

Events.add({
  id:'tendFire',
  run(){
    const hasWood = State.inv.bois>0;
    if(State.fire < 40 && hasWood){
      choices([
        { label:'Nourrir le feu (bois -1)', primary:true, onpick(){
            State.inv.bois -= 1;
            State.fire = Math.min(100, State.fire+35);
            Audio.whoosh();
            line('Les flammes lèchent la pierre. La pièce se réchauffe.', 'good');
            if(unlockAchievement('feed_fire')){
              line('<em>Succès débloqué — Garde-feu.</em>', 'good');
              UI.updateProgressUI();
            }
            Events.push('door');
        }},
        { label:'Garder le bois', onpick(){
            Audio.beep({freq:300});
            line('Tu hésites.', 'dim');
            Events.push('door');
        }},
      ]);
    } else {
      Events.push('door');
    }

    statline();
  }
});

Events.add({
  id:'door',
  run(){
    line("La porte bâille. Un air humide s'y engouffre.");

    choices([
      { label:'Ouvrir la porte', primary:true, onpick(){
          Audio.beep({freq:720});
          State.day++;
          if(State.fire >= 40){ Events.push('end_warm'); }
          else { Events.push('end_cold'); }
      }},
      { label:'Bloquer la porte', onpick(){
          Audio.beep({freq:420});
          State.mood -= 1;
          line('Tu bloques la poignée avec une planche. Les voix se taisent.', 'dim');
          State.day++;
          Events.push('end_hidden');
      }}
    ]);

    statline();
  }
});

// --- Endings ---
Events.add({ id:'end_warm', run(){
  line('Tu entres dans un couloir. La chaleur du feu te suit.');
  line('<strong>FIN — Braises bienveillantes</strong> · Tu as gardé la pièce vivante.');
  State.endings['A'] = true;
  if(unlockAchievement('any_end')){
    line('<em>Succès débloqué — Voie ouverte. Tycoon débloqué !</em>', 'good');
    UI.el.startTycoon.disabled = false;
    UI.el.startTycoon.title = 'Débloqué';
    UI.updateProgressUI();
  }
  Events.push('afterEnding');
}});

Events.add({ id:'end_cold', run(){
  line('Le couloir est sombre. Le froid avale tes pas.');
  line('<strong>FIN — Le frisson</strong> · Les voix seront moins clémentes.');
  State.endings['B'] = true;
  if(unlockAchievement('any_end')){
    line('<em>Succès débloqué — Voie ouverte. Tycoon débloqué !</em>', 'good');
    UI.el.startTycoon.disabled = false;
    UI.el.startTycoon.title = 'Débloqué';
    UI.updateProgressUI();
  }
  Events.push('afterEnding');
}});

Events.add({ id:'end_hidden', run(){
  line('La pièce retient son souffle. Une trappe respire dans le plancher.');
  line('<strong>FIN — La trappe</strong> · Tu as préféré te terrer.');
  State.endings['C'] = true;
  if(unlockAchievement('any_end')){
    line('<em>Succès débloqué — Voie ouverte. Tycoon débloqué !</em>', 'good');
    UI.el.startTycoon.disabled = false;
    UI.el.startTycoon.title = 'Débloqué';
    UI.updateProgressUI();
  }
  Events.push('afterEnding');
}});

Events.add({ id:'afterEnding', run(){
  choices([
    { label:'Rejouer (nouvelle graine)', primary:true, onpick(){
        State.day = 0; State.mood = 0; State.fire = 0;
        State.inv.bois = 0; State.inv.braises = 0;
        UI.el.log.innerHTML = '';
        Events.push('wake');
    }},
    { label:'Continuer (vers Acte I)', onpick(){
        State.chapter = 2;
        UI.el.log.innerHTML = '';
        UI.line('<em>Tu quittes la chambre. Les couloirs te mènent vers des ruines assourdies.</em>', 'dim');
        Events.push('act1_start');
    }}
  ]);
}});

// --- Helpers ---
function obscureWord(){
  const bag = ['Zahir','Nine-Spire','Eryndor','Atrament','Vesper','Glyph-VII','Sablier','Axiom','Amarante','Khy'];
  return bag[Math.floor(Math.random()*bag.length)];
}