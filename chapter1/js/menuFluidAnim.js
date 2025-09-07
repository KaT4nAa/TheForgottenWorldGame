// Animation fluide rouge + braises pour le menu (SVG)
const svg = document.getElementById('menuFluidBG');
const path = document.getElementById('fluid1');

// Animation minimaliste améliorée : bulles rouges qui disparaissent en fondu, plus de bulles
const emberColors = [
  'rgba(255,58,58,0.16)',
  'rgba(255,80,80,0.13)',
  'rgba(255,120,60,0.12)',
  'rgba(255,80,120,0.11)'
];

function createFadingParticle(cx, cy, r, delay, speed, opacity, color, duration) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  p.setAttribute('cx', cx);
  p.setAttribute('cy', cy);
  p.setAttribute('r', r);
  p.setAttribute('fill', color);
  p.setAttribute('opacity', opacity);
  svg.appendChild(p);
  let t = Math.random() * 1000 + delay;
  let start = null;
  function animate(now) {
    if (!start) start = now;
    t += speed;
    // Mouvement lent, vertical, léger flottement
    const y = cy - ((t%600)/7) - Math.abs(Math.sin(t/120))*4;
    const x = cx + Math.sin(t/160 + cy/100)*3;
    // Animation de fondu sur la durée
    const elapsed = (now - start) / 1000;
    let fade = 1;
    if (elapsed > duration - 1.2) {
      fade = Math.max(0, 1 - (elapsed - (duration - 1.2))/1.2);
    }
    p.setAttribute('cx', x);
    p.setAttribute('cy', y);
    p.setAttribute('opacity', opacity * (0.4 + 0.6*Math.sin(t/200)) * fade);
    if (elapsed < duration) {
      requestAnimationFrame(animate);
    } else {
      svg.removeChild(p);
      // Relance une nouvelle particule pour effet continu
      setTimeout(() => {
        createFadingParticle(
          120 + Math.random()*660,
          480 + Math.random()*100,
          6 + Math.random()*7,
          Math.random()*1000,
          0.06 + Math.random()*0.07,
          0.08 + Math.random()*0.08,
          emberColors[Math.floor(Math.random()*emberColors.length)],
          6 + Math.random()*3
        );
      }, 400 + Math.random()*800);
    }
  }
  requestAnimationFrame(animate);
}

if(svg) {
  // Supprime la vague si présente
  if(path) path.setAttribute('d', '');
  // Plus de bulles rouges, effet continu
  for(let i=0;i<14;i++) {
    createFadingParticle(
      120 + Math.random()*660,
      480 + Math.random()*100,
      6 + Math.random()*7,
      Math.random()*1000,
      0.06 + Math.random()*0.07,
      0.08 + Math.random()*0.08,
      emberColors[Math.floor(Math.random()*emberColors.length)],
      6 + Math.random()*3
    );
  }
}
