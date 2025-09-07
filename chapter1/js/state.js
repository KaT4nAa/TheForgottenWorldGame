// js/state.js
export const SAVE_KEY = 'tfw_save_v1';

export const DEFAULT = {
  meta: { version: '0.2.0' },
  chapter: 1,
  day: 0,
  mood: 0,
  fire: 0,
  flags: {},
  inv: { bois:0, braises:0, fragments:[] }, // fragments: array of ids
  history: [],
  endings: {},
  achievements: {},
  foundEasterEggs: [],
};

// central state
export let State = JSON.parse(JSON.stringify(DEFAULT));

// Achievements catalog (id -> meta)
export const ACH_CATALOG = {
  'wake': { id:'wake', title:'Réveillé', desc:'Se réveiller et observer la braise.' },
  'first_blow': { id:'first_blow', title:'Souffle', desc:'Souffler sur la braise pour la réveiller.' },
  'feed_fire': { id:'feed_fire', title:'Garde-feu', desc:'Nourrir le feu pour le réchauffer.' },
  'find_wood': { id:'find_wood', title:'Bûcheron', desc:'Trouver du bois dans les étagères.' },
  'any_end': { id:'any_end', title:'Voie ouverte', desc:'Terminer une fin du Chapitre 1 (débloque Tycoon).' },

  // Chapitre 2 specific
  'find_shard_a': { id:'find_shard_a', title:'Inscription', desc:'Trouver le Shard A — l\'Inscription.' },
  'find_shard_b': { id:'find_shard_b', title:'Résonateur', desc:'Trouver le Shard B — le Résonateur.' },
  'solve_rune': { id:'solve_rune', title:'Lecteur de runes', desc:'Résoudre le puzzle runique.' },
  'solve_audio': { id:'solve_audio', title:'Oreille', desc:'Résoudre le puzzle audio.' },
};

export function save(slot='auto'){
  try {
    localStorage.setItem(SAVE_KEY + '_' + slot, JSON.stringify(State));
  } catch(e){ console.warn('Save failed', e); }
}

export function load(slot='auto'){
  try {
    const raw = localStorage.getItem(SAVE_KEY + '_' + slot);
    if(!raw) return false;
    State = JSON.parse(raw);
    return true;
  } catch(e){ console.warn('Load failed', e); return false; }
}

export function reset(){
  localStorage.removeItem(SAVE_KEY + '_auto');
  State = JSON.parse(JSON.stringify(DEFAULT));
  return State;
}

// unlock achievement, returns true if newly unlocked
export function unlockAchievement(id){
  if(!ACH_CATALOG[id]) return false;
  if(State.achievements[id]) return false; // already
  State.achievements[id] = { when: Date.now() };
  save(); // persist immediately
  return true;
}

export function computeProgress(){
  const w = {
    endings: 0.30,
    fragments: 0.30,
    easter: 0.20,
    achievements: 0.20
  };
  const totalEndings = 5;
  const fragTotal = 6;
  const easterTotal = 8;
  const achTotal = Object.keys(ACH_CATALOG).length || 1;

  const pEnd = (Object.keys(State.endings||{}).length / totalEndings) * w.endings;
  const pFrag = ((State.inv.fragments||[]).length / fragTotal) * w.fragments;
  const pEaster = ((State.foundEasterEggs||[]).length / easterTotal) * w.easter;
  const pAch = (Object.keys(State.achievements||{}).length / achTotal) * w.achievements;

  const percent = Math.round((pEnd + pFrag + pEaster + pAch) * 100);
  return Math.min(100, percent);
}