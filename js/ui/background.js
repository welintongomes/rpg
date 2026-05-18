export function initBG() {
  const c = document.getElementById('bg-canvas'), ctx = c.getContext('2d');
  const resize = () => { c.width = innerWidth; c.height = innerHeight };
  resize(); window.addEventListener('resize', resize);
  const stars = Array.from({ length: 160 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 1.4 + .3, t: Math.random() * Math.PI * 2, ts: Math.random() * .035 + .008 }));
  const particles = Array.from({ length: 18 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height + c.height, s: Math.random() * 2.5 + .8, spd: Math.random() * .55 + .18, op: Math.random() * .5 + .1, col: ['#c9a84c', '#9b59b6', '#2ecc71', '#3498db'][Math.floor(Math.random() * 4)] }));
  
  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    stars.forEach(s => { s.t += s.ts; const a = .35 + .65 * Math.abs(Math.sin(s.t)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.fill() });
    particles.forEach(p => { p.y -= p.spd; if (p.y < -10) { p.y = c.height + 10; p.x = Math.random() * c.width } ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fillStyle = p.col + Math.floor(p.op * 255).toString(16).padStart(2, '0'); ctx.fill() });
    requestAnimationFrame(draw);
  }
  draw();
}