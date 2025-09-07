// Fond animé immersif pour le menu : brume, particules, lueurs
const svg = document.getElementById('menuFluidBG');
const mistGroup = svg ? svg.querySelector('#mistGroup') : null;
const particleGroup = svg ? svg.querySelector('#particleGroup') : null;

// Brume animée (SVG paths)
function createMist(y, opacity, speed, scale) {
  if (!mistGroup) return;
  const mist = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  mist.setAttribute('x', 0);
  mist.setAttribute('y', y);
  mist.setAttribute('width', 900);
  mist.setAttribute('height', 80 * scale);
  mist.setAttribute('fill', 'url(#mistGrad)');
  mist.setAttribute('opacity', opacity);
  mistGroup.appendChild(mist);
  let t = Math.random() * 1000;
  function animate() {
    t += speed;
    const offset = Math.sin(t/120) * 60;
    mist.setAttribute('x', offset);
    requestAnimationFrame(animate);
  }
  animate();
}

// Particules rouges flottantes
function createRedParticle(cx, cy, r, delay, speed, opacity) {
  if (!particleGroup) return;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  p.setAttribute('cx', cx);
  p.setAttribute('cy', cy);
  p.setAttribute('r', r);
  p.setAttribute('fill', 'url(#redGlow)');
  p.setAttribute('opacity', opacity);
  particleGroup.appendChild(p);
  let t = Math.random() * 1000 + delay;
  let start = null;
  function animate(now) {
    if (!start) start = now;
    t += speed;
    const y = cy - ((t%600)/7) - Math.abs(Math.sin(t/120))*4;
    const x = cx + Math.sin(t/160 + cy/100)*3;
    // Fade out
    const elapsed = (now - start) / 1000;
    let fade = 1;
    if (elapsed > 5) fade = Math.max(0, 1 - (elapsed-5)/1.2);
    p.setAttribute('cx', x);
    p.setAttribute('cy', y);
    p.setAttribute('opacity', opacity * (0.4 + 0.6*Math.sin(t/200)) * fade);
    if (fade > 0) {
      requestAnimationFrame(animate);
    } else {
      particleGroup.removeChild(p);
      setTimeout(() => {
        createRedParticle(
          120 + Math.random()*660,
          480 + Math.random()*100,
          6 + Math.random()*7,
          Math.random()*1000,
          0.06 + Math.random()*0.07,
          0.08 + Math.random()*0.08
        );
      }, 400 + Math.random()*800);
    }
  }
  requestAnimationFrame(animate);
}

if (svg && mistGroup && particleGroup) {
  // Plusieurs couches de brume
  createMist(120, 0.13, 0.18, 1.1);
  createMist(200, 0.09, 0.13, 1.3);
  createMist(320, 0.07, 0.09, 1.5);
  // Particules rouges
  for(let i=0;i<16;i++) {
    createRedParticle(
      120 + Math.random()*660,
      480 + Math.random()*100,
      6 + Math.random()*7,
      Math.random()*1000,
      0.06 + Math.random()*0.07,
      0.08 + Math.random()*0.08
    );
  }
}
