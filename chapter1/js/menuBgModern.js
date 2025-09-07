// Nouveau fond animé abstrait pour le menu principal
// Effet : dégradé dynamique + orbes flottantes + lueurs

const bgCanvas = document.createElement('canvas');
bgCanvas.id = 'menuModernBG';
bgCanvas.style.position = 'fixed';
bgCanvas.style.inset = '0';
bgCanvas.style.zIndex = '1';
bgCanvas.style.width = '100vw';
bgCanvas.style.height = '100vh';
bgCanvas.style.pointerEvents = 'none';
document.body.appendChild(bgCanvas);

const ctx = bgCanvas.getContext('2d');
let w = 0, h = 0;
function resize() {
  w = window.innerWidth;
  h = window.innerHeight;
  bgCanvas.width = w;
  bgCanvas.height = h;
}
window.addEventListener('resize', resize);
resize();

// Orbes flottantes
const orbs = Array.from({length: 7}, (_,i) => ({
  x: Math.random()*w,
  y: Math.random()*h,
  r: 120+Math.random()*90,
  color: i%2 ? '#9fd7ff' : '#ff3a3a',
  alpha: 0.13+Math.random()*0.09,
  dx: (Math.random()-0.5)*0.18,
  dy: (Math.random()-0.5)*0.18,
  t: Math.random()*1000
}));

function drawBG() {
  // Dégradé radial dynamique
  const grad = ctx.createRadialGradient(w/2, h*0.62, w*0.12, w/2, h/2, w*0.8);
  grad.addColorStop(0, '#1a1e2a');
  grad.addColorStop(0.5, '#23262b');
  grad.addColorStop(1, '#0a0c10');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,w,h);
  // Orbes
  for(const orb of orbs) {
    ctx.save();
    ctx.globalAlpha = orb.alpha + 0.07*Math.sin(orb.t/120);
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, 2*Math.PI);
    ctx.closePath();
    ctx.fillStyle = orb.color;
    ctx.filter = 'blur(18px)';
    ctx.fill();
    ctx.restore();
    orb.x += orb.dx + Math.sin(orb.t/180)*0.12;
    orb.y += orb.dy + Math.cos(orb.t/200)*0.12;
    orb.t += 1+Math.random()*0.5;
    // rebond
    if(orb.x<0) orb.x=w;
    if(orb.x>w) orb.x=0;
    if(orb.y<0) orb.y=h;
    if(orb.y>h) orb.y=0;
  }
  requestAnimationFrame(drawBG);
}
drawBG();
