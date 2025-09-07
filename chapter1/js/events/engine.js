// js/events/engine.js
// Tiny event engine. Events are objects: { id, run }
// We keep queue and history; consumer (chapters) registers events.

export const Events = {
  byId: new Map(),
  queue: [],
  add(e){ this.byId.set(e.id, e); },
  push(id){ if(this.byId.has(id)) this.queue.push(id); },
  triggerNext(){
    const id = this.queue.shift(); if(!id) return;
    const e = this.byId.get(id);
    if(!e) return;
    // run
    if(typeof e.run === 'function'){ e.run(); }
  },
  clearQueue(){ this.queue = []; }
};