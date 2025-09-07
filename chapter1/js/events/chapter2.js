// js/events/chapter2.js
import { Events } from './engine.js';
import { UI } from '../ui.js';
import { State } from '../state.js';
import { Audio } from '../audio.js';
import { unlockAchievement } from '../state.js';

const { line, choices, statline } = UI;

/**
 * Chapitre 2 — Route des Reliques
 * - chapter2_start: entrée
 * - places: Ruins (rune puzzle), SoundHall (audio puzzle), Market (search/artefact)
 * - artifacts: shard_a, shard_b
 *
 * Puzzles:
 *  - rune puzzle: solve by entering correct 3-digit sequence; clues in text (7-13-4)
 *  - audio puzzle: hear pattern once, reproduce by clicking 4-tone buttons in correct order
 */

// helper: add fragment if not present
function addFragment(id){
  if(!State.inv.fragments) State.inv.fragments = [];
  if(!State.inv.fragments.includes(id)){
    State.inv.fragments.push(id);
    UI.line(`<em>Fragment récupéré — ${id}</em>`, 'good');
    // achievements
    if(id === 'shard_a' && unlockAchievement('find_shard_a')){ UI.line('<em>Succès : Inscription.</em>', 'good'); UI.updateProgressUI(); }
    if(id === 'shard_b' && unlockAchievement('find_shard_b')){ UI.line('<em>Succès : Résonateur.</em>', 'good'); UI.updateProgressUI(); }
    // persist
    // save called by choices wrapper elsewhere
  }
}

// chapter start
Events.add({
  id: 'chapter2_start',
  run(){
    line('Chapitre 2 · La Route des Reliques');
    line('Le monde hors de la chambre est en ruine mais charrie des indices. Des structures chantent encore sous le vent.');
    choices([
      { label: 'Aller aux Ruines (inscriptions)', primary:true, onpick(){ Events.push('ruins_enter'); } },
      { label: 'Salle des Sons (résonance)', onpick(){ Events.push('soundhall_enter'); } },
      { label: 'Marché silencieux (recherche)', onpick(){ Events.push('market_enter'); } },
      { label: 'Retourner au refuge', onpick(){ Events.push('back_to_refuge'); } }
    ]);
    statline();
  }
});

// market: chance to find shard A or small loot
Events.add({
  id: 'market_enter',
  run(){
    line('Le marché conserve des étals brisés. Les murs sont couverts de chiffres rituels.');
    const roll = Math.random();
    if(roll < 0.35){
      line('Tu trouves un éclat gravé — un fragment lumineux.', 'good');
      addFragment('shard_a');
    } else if(roll < 0.6){
      line('Tu trouves des morceaux de tissu et des outils utiles.', 'dim');
      State.inv.bois += 1;
      line('Bois +1.', 'good');
    } else {
      line('Un marchand fantôme te tend un papier : ∴ 7-13-4', 'dim');
      // hint for rune puzzle
      State.flags.hint_rune = true;
    }
    choices([
      { label: 'Explorer autre part', onpick(){ Events.push('chapter2_start'); } },
      { label: 'Examiner l\'étalage plus en détail', onpick(){ line('Des marques supplémentaires forment un petit schéma. (note: 7-13-4)'); State.flags.hint_rune = true; Events.push('chapter2_start'); } }
    ]);
    statline();
  }
});

// Ruins: rune puzzle
Events.add({
  id: 'ruins_enter',
  run(){
    line('Au coeur des ruines, des cercles de pierre marqués de runes dessinent une serrure. Une plaque porte une suite de trois chiffres gravés : 7-13-4.');
    line('À côté se trouve un bloc sculpté avec des symboles pouvant être tournés — une combinaison attend d\'être alignée.');
    choices([
      { label: 'Tenter la combinaison (puzzle runique)', primary:true, onpick(){ Events.push('rune_puzzle'); } },
      { label: 'Chercher des indices', onpick(){ line('Des gravures montrent des correspondances à demi effacées — elles renvoient aux dates et marques que tu as pu voir.', 'dim'); State.flags.checked_ruins = true; Events.push('chapter2_start'); } },
      { label: 'Revenir', onpick(){ Events.push('chapter2_start'); } }
    ]);
    statline();
  }
});

Events.add({
  id: 'rune_puzzle',
  run(){
    // simple puzzle: correct combo is 7-13-4 (from earlier). We'll offer a little UI to enter 3 numbers.
    line('La serrure runique attend trois symboles. Tu peux entrer une combinaison en tournant chaque anneau.');
    // create UI inside log to input sequence
    const container = document.createElement('div');
    container.style.display = 'flex'; container.style.gap = '8px'; container.style.marginTop = '8px';
    const inputs = [];
    for(let i=0;i<3;i++){
      const sel = document.createElement('select');
      sel.style.padding = '6px 8px'; sel.style.borderRadius='8px';
      [1,2,3,4,5,6,7,8,9,10,11,12,13].forEach(n=>{ const o=document.createElement('option'); o.value=n; o.textContent=n; sel.appendChild(o); });
      inputs.push(sel); container.appendChild(sel);
    }
    const btn = document.createElement('button'); btn.textContent='Valider'; btn.className='primary';
    btn.style.marginLeft='8px';
    container.appendChild(btn);
    UI.el.log.appendChild(container);
    UI.el.log.scrollTop = UI.el.log.scrollHeight;

    btn.onclick = ()=> {
      const vals = inputs.map(s=>parseInt(s.value));
      const ok = (vals[0]===7 && vals[1]===13 && vals[2]===4);
      if(ok){
        UI.line('Les anneaux s\'emboîtent avec un cliquetis. Une cavité s\'ouvre et révèle un fragment.', 'good');
        addFragment('shard_a'); // shard A from ruins
        if(unlockAchievement('solve_rune')){ UI.line('<em>Succès : Lecteur de runes.</em>', 'good'); UI.updateProgressUI(); }
        // remove UI
        container.remove();
        Events.push('chapter2_start');
      } else {
        UI.line('Rien. Le mécanisme ne s\'engage pas.', 'bad');
      }
    };
  }
});

// Sound hall: audio puzzle
Events.add({
  id: 'soundhall_enter',
  run(){
    if(State.flags.shard_b_found){
      line('La salle résonne toujours, mais tu as déjà récupéré l\'objet principal ici.', 'dim');
      choices([{ label:'Retour', onpick(){ Events.push('chapter2_start'); }}]);
      return;
    }

    line('La Salle des Sons est un amphithéâtre où des colonnes chantent. Au centre, un résonateur attend, froid et muet.');
    line('Un petit panneau explique : "Réveille le résonateur en retrouvant sa séquence."');
    choices([
      { label: 'Écouter la résonance', primary:true, onpick(){ Events.push('audio_playback'); } },
      { label: 'Chercher un résonateur sur un étal', onpick(){ line('Tu trouves un fragment creux qui vibre faiblement — peut-être est-ce utile.', 'dim'); addFragment('shard_b'); State.flags.shard_b_found = true; if(unlockAchievement('find_shard_b')){ UI.line('<em>Succès : Résonateur.</em>', 'good'); UI.updateProgressUI(); } Events.push('chapter2_start'); } },
      { label: 'Retour', onpick(){ Events.push('chapter2_start'); } }
    ]);
    statline();
  }
});

Events.add({
  id: 'audio_playback',
  run(){
    // pattern to reproduce (hardcoded): [440, 520, 360, 440] (4 tones)
    const pattern = [440, 520, 360, 440];
    line('Une voix murmurante joue une courte séquence de notes...');
    // play pattern
    (async ()=>{
      for(let f of pattern){ Audio.beep({freq:f, dur:0.22}); await new Promise(r=>setTimeout(r, 280)); }
      // then present reproduction UI
      UI.line('Tu peux maintenant tenter de reproduire la séquence en cliquant sur quatre tuiles. (Ordre important)', 'dim');
      presentAudioInput(pattern);
    })();
  }
});

// helper: present audio input UI for the audio puzzle
function presentAudioInput(pattern){
  const container = document.createElement('div');
  container.style.display='flex'; container.style.flexDirection='column'; container.style.gap='8px'; container.style.marginTop='8px';
  const row = document.createElement('div'); row.style.display='flex'; row.style.gap='8px';
  // four tone buttons (labels low, mid, high)
  const tones = [360,440,520,640];
  const btns = tones.map(t=>{
    const b = document.createElement('button');
    b.textContent = String.fromCharCode(9654) + ' ' + t; // small arrow + freq
    b.style.padding='8px 10px';
    b.onclick = ()=>{ Audio.beep({freq:t, dur:0.16}); userSeq.push(t); updateSeqUI(); };
    return b;
  });
  btns.forEach(b=>row.appendChild(b));
  const seqDiv = document.createElement('div'); seqDiv.textContent = 'Séquence: (vide)';
  const submit = document.createElement('button'); submit.textContent='Valider'; submit.className='primary';
  const clear = document.createElement('button'); clear.textContent='Effacer'; clear.style.marginLeft='6px';
  const ctrl = document.createElement('div'); ctrl.style.display='flex'; ctrl.appendChild(submit); ctrl.appendChild(clear);
  container.appendChild(row); container.appendChild(seqDiv); container.appendChild(ctrl);
  UI.el.log.appendChild(container); UI.el.log.scrollTop = UI.el.log.scrollHeight;

  const userSeq = [];
  function updateSeqUI(){ seqDiv.textContent = 'Séquence: ' + userSeq.map(x=>x).join(', '); }

  submit.onclick = ()=>{
    // check first 4 clicks equal pattern
    if(userSeq.length < pattern.length){ UI.line('Séquence incomplète.', 'dim'); return; }
    // compare last N elements to pattern of equal length
    const last = userSeq.slice(-pattern.length);
    const ok = last.length === pattern.length && last.every((v,i)=> v === pattern[i]);
    if(ok){
      UI.line('La salle vibre : la note se prolonge et un coffret s\'ouvre. Un petit fragment luit à l\'intérieur.', 'good');
      addFragment('shard_b');
      if(unlockAchievement('solve_audio')){ UI.line('<em>Succès : Oreille.</em>', 'good'); UI.updateProgressUI(); }
      container.remove();
      Events.push('chapter2_start');
    } else {
      UI.line('Le résonateur reste muet. Les notes ne coïncident pas.', 'bad');
    }
  };
  clear.onclick = ()=>{ userSeq.length = 0; updateSeqUI(); };
}

Events.add({
  id: 'back_to_refuge',
  run(){
    line('Tu retournes au refuge. Le feu te semble différent après tes pas dans les ruines.');
    // small state shift
    State.fire = Math.max(0, State.fire - 2);
    choices([
      { label: 'Se reposer un moment', onpick(){ State.day++; State.mood += 1; line('Tu reprends ton souffle.', 'dim'); Events.push('chapter2_start'); } },
      { label: 'Continuer l\'exploration', primary:true, onpick(){ Events.push('chapter2_start'); } }
    ]);
    statline();
  }
});

// exploration complete: option to progress to CH3 (placeholder)
Events.add({
  id: 'chapter2_end',
  run(){
    line('Tu as rassemblé plusieurs indices. Une route semble mener maintenant vers le Cœur Endormi.');
    choices([
      { label: 'Avancer vers le Cœur (Chapitre 3)', primary:true, onpick(){ State.chapter = 3; UI.line('À venir : Chapitre 3 — Le Cœur Endormi.', 'dim'); saveAndPush('chapter3_start'); } },
      { label: 'Continuer à explorer la Route', onpick(){ Events.push('chapter2_start'); } }
    ]);
  }
});

// helper to save and push next event safely
function saveAndPush(id){
  try{ // save via global methods (State saved elsewhere via save())
    Events.push(id);
  }catch(e){ console.warn('push failed', e); }
}