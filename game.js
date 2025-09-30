// Chip Dickles: Storm Runner — GitHub Pages Edition
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const ui = {
    score: document.getElementById('score'),
    health: document.getElementById('health'),
    hiscore: document.getElementById('hiscore'),
    start: document.getElementById('btnStart'),
    mute: document.getElementById('btnMute'),
  };

  let best = +localStorage.getItem('cd_best')||0;
  ui.hiscore.textContent = `Best: ${best}`;

  let audioEnabled = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = AC ? new AC() : null;
  function blip(freq=440, dur=.08, type='square', vol=.07){
    if(!audioEnabled || !ac) return;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type=type; o.frequency.value=freq; g.gain.value=vol;
    o.connect(g); g.connect(ac.destination); o.start();
    setTimeout(()=>o.stop(), dur*1000);
  }
  const sfx = { zap:()=>blip(760,.06,'square',.05), hit:()=>blip(200,.09,'sawtooth',.06), boom:()=>blip(120,.2,'triangle',.08) };
  ui.mute.onclick = () => audioEnabled = !audioEnabled;

  const keys = {};
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if(e.key===' ') e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('pointerdown', ()=> shoot());

  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const now = ()=>performance.now()/1000;

  class Entity{ constructor(x,y){this.x=x;this.y=y;this.dead=false;} update(dt){} draw(ctx){} }
  class Player extends Entity{
    constructor(){ super(120,H-120); this.w=56; this.h=64; this.speed=230; this.cool=0; this.hp=3; }
    update(dt){
      let ax = (keys['a']||keys['arrowleft']?-1:0) + (keys['d']||keys['arrowright']?1:0);
      let ay = (keys['w']||keys['arrowup']?-1:0) + (keys['s']||keys['arrowdown']?1:0);
      this.x += Math.max(-1,Math.min(1,ax))*this.speed*dt;
      this.y += Math.max(-1,Math.min(1,ay))*this.speed*dt;
      this.x = Math.max(0, Math.min(W-this.w, this.x));
      this.y = Math.max(0, Math.min(H-this.h, this.y));
      this.cool = Math.max(0, this.cool - dt);
      if(keys[' '] && this.cool<=0) shoot();
    }
    shoot(){ if(this.cool>0) return; bolts.push(new Bolt(this.x+this.w, this.y+this.h*0.45)); this.cool=.2; sfx.zap(); }
    draw(ctx){
      ctx.save(); ctx.translate(this.x, this.y);
      ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(this.w/2, this.h, this.w*.6, 10, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle='#ffd400'; ctx.fillRect(6, 20, this.w-12, this.h-24);
      ctx.fillStyle='#f5c7a5'; ctx.fillRect(10, -4, this.w-20, 26);
      ctx.fillStyle='#111'; ctx.fillRect(14, 3, this.w-28, 9);
      ctx.fillStyle='#ffd400'; ctx.fillRect(-4, 28, 14, 12); ctx.fillRect(this.w-10, 28, 14, 12);
      ctx.fillStyle='#204070'; ctx.fillRect(10, this.h-26, 12, 26); ctx.fillRect(this.w-22, this.h-26, 12, 26);
      ctx.restore();
    }
  }
  class Bolt extends Entity{
    constructor(x,y){ super(x,y); this.speed=520; this.life=.25; }
    update(dt){ this.x += this.speed*dt; this.life -= dt; if(this.x>W||this.life<=0) this.dead=true; }
    draw(ctx){ ctx.save(); ctx.strokeStyle='#87f0ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(this.x-8,this.y); for(let i=1;i<=6;i++){ ctx.lineTo(this.x+i*14, this.y + (Math.random()*2-1)*10); } ctx.stroke(); ctx.restore(); }
  }
  const ENEMIES = [
    {name:'Tornado Tom', color:'#b6f', hp:2, speed:140, score:30},
    {name:'Drizzle Dan', color:'#8f8', hp:1, speed:120, score:10},
    {name:'Microburst Mike', color:'#9ef', hp:1, speed:220, score:20},
    {name:'Sleet Pete', color:'#eef', hp:2, speed:100, score:25},
    {name:'Heatwave Hank', color:'#f96', hp:2, speed:160, score:25},
  ];
  class Enemy extends Entity{
    constructor(){ super(W+50, 60 + Math.random()*(H-140)); const t=ENEMIES[Math.floor(Math.random()*ENEMIES.length)]; this.t=t; this.hp=t.hp; this.speed=t.speed; this.r=22; this.phase=0; }
    update(dt){
      this.phase += dt;
      if(this.t.name==='Tornado Tom'){ this.y += Math.sin(this.phase*6)*20*dt; }
      if(this.t.name==='Microburst Mike'){ if(Math.sin(this.phase*9)>0.8) this.x -= this.speed*1.7*dt; else this.x -= this.speed*.8*dt; }
      else this.x -= this.speed*dt;
      if(this.x<-60) this.dead=true;
      if(circleRect(this.x,this.y,this.r, player.x, player.y, player.w, player.h)){ this.dead=true; player.hp--; sfx.hit(); flash(0.15); if(player.hp<=0) over(); }
    }
    draw(ctx){ ctx.save(); ctx.fillStyle=this.t.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#111'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(this.t.name.split(' ')[0], this.x, this.y-26); ctx.restore(); }
  }
  function circleRect(cx,cy,cr, rx,ry,rw,rh){ const nx=Math.max(rx,Math.min(cx,rx+rw)); const ny=Math.max(ry,Math.min(cy,ry+rh)); const dx=cx-nx,dy=cy-ny; return dx*dx+dy*dy<=cr*cr; }

  // Background
  let laneOffset=0;
  const clouds=new Array(12).fill(0).map(()=>({x:Math.random()*W, y:Math.random()*H*.5, s:10+Math.random()*30}));
  function drawBG(dt){
    ctx.fillStyle='#0b0f1a'; ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0b1f3a'); g.addColorStop(1,'#0b0f1a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#131a2b'; ctx.fillRect(0,H-90,W,90);
    ctx.fillStyle='#2c3757'; ctx.fillRect(0,H-80,W,60);
    ctx.fillStyle='#ffd400'; let dash=50,gap=30; laneOffset=(laneOffset+200*dt)%(dash+gap); for(let x=-laneOffset; x<W; x+=dash+gap) ctx.fillRect(x,H-50,dash,6);
    ctx.fillStyle='#e5f2ff'; for(const c of clouds){ c.x -= (20+c.s*.6)*dt; if(c.x<-80){ c.x=W+Math.random()*200; c.y=Math.random()*H*.5; } ctx.beginPath(); ctx.arc(c.x,c.y,10+c.s*.2,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(c.x+18,c.y+4,14+c.s*.15,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(c.x-18,c.y+6,12+c.s*.12,0,Math.PI*2); ctx.fill(); }
  }

  // Game state
  let player, bolts, enemies, score, lastSpawn, started=false, paused=false, flashT=0;
  function reset(){ player=new Player(); bolts=[]; enemies=[]; score=0; lastSpawn=now(); started=true; paused=false; updateHud(); }
  function updateHud(){ ui.score.textContent=`Score: ${score}`; ui.health.textContent=`Health: ${player.hp}`; ui.hiscore.textContent=`Best: ${best}`; }
  function spawn(){ enemies.push(new Enemy()); }
  function shoot(){ if(!started||paused) return; player.shoot(); }
  function flash(t){ flashT=Math.max(flashT,t); }
  function over(){ paused=true; best=Math.max(best,score); localStorage.setItem('cd_best',best); setTimeout(()=>alert(`Game Over! Final score: ${score}`),50); }

  ui.start.onclick=()=>{ if(!started) reset(); else paused=!paused; };
  addEventListener('keydown', e=>{ if(e.key.toLowerCase()==='p'&&started){ paused=!paused; } if(e.key==='Enter' && !started){ reset(); } });

  let t0=now();
  function loop(){
    requestAnimationFrame(loop);
    const t1=now(); const dt=Math.min(.033,t1-t0); t0=t1;
    if(!started||paused){ drawBG(0); if(started) player.draw(ctx); return; }
    drawBG(dt);
    if(t1-lastSpawn>Math.max(.6, 2 - score/200)){ lastSpawn=t1; spawn(); }
    player.update(dt); bolts.forEach(b=>b.update(dt)); enemies.forEach(e=>e.update(dt));
    for(const b of bolts){ for(const e of enemies){ if(e.dead) continue; const hit = Math.abs(e.y-b.y)<e.r && (b.x+70)>e.x-e.r && (b.x-8)<e.x+e.r; if(hit){ e.hp--; b.dead=true; if(e.hp<=0){ e.dead=true; score+=e.t.score; sfx.boom(); updateHud(); } } } }
    bolts=bolts.filter(b=>!b.dead); enemies=enemies.filter(e=>!e.dead);
    player.draw(ctx); bolts.forEach(b=>b.draw(ctx)); enemies.forEach(e=>e.draw(ctx));
    if(flashT>0){ ctx.fillStyle=`rgba(255,80,80,${flashT})`; ctx.fillRect(0,0,W,H); flashT-=dt*2; }
  }
  loop();
})();
