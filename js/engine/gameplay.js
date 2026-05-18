import { GAME } from '../core/state.js';
import { CLS } from '../data/classes.js';
import { ZONES } from '../data/zones.js';
import { POTIONS } from '../data/items.js';
import { goTo, notify, updateHUD } from '../ui/navigation.js';
import { renderDungeon } from './exploration.js';
import { getStats } from './combat.js';

let selClass = null;

export function initCreation() {
  selClass = null;
  document.getElementById('hero-name').value = ''; document.getElementById('start-btn').disabled = true;
  const g = document.getElementById('class-grid'); g.innerHTML = '';
  Object.entries(CLS).forEach(([k, cls]) => {
    const c = document.createElement('div'); c.className = 'cc'; c.style.setProperty('--cc', cls.color);
    const bars = Object.entries({ HP: cls.w.hp, MP: cls.w.mp, ATK: cls.w.atk, DEF: cls.w.def, VEL: cls.w.spd }).map(([n, v]) => `<div class="cc-bar"><span style="width:22px">${n}</span><div class="cc-bar-bg"><div class="cc-bar-fill" style="width:${v * 100}%"></div></div></div>`).join('');
    c.innerHTML = `<div class="cc-icon">${cls.icon}</div><div class="cc-name">${cls.name}</div><div class="cc-desc">${cls.desc}</div><div class="cc-bars">${bars}</div>`;
    c.onclick = () => { document.querySelectorAll('.cc').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); selClass = k; validateForm() };
    g.appendChild(c);
  });
}

export function validateForm() {
  const n = document.getElementById('hero-name').value.trim();
  document.getElementById('start-btn').disabled = !(n && selClass);
}

function mkPlayer(name, cls) {
  const b = { ...CLS[cls].base };
  return {
    name, cls, level: 1, hp: b.hp, maxHp: b.hp, mp: b.mp, maxMp: b.mp, atk: b.atk, def: b.def, spd: b.spd, crit: b.crit, mp_power: b.mp_power,
    xp: 0, xpNext: 100, gold: 180, skills: [...CLS[cls].skills], inventory: [{ ...POTIONS[0], qty: 3 }],
    equip: { weapon: null, armor: null, accessory: null }, cleared: [], stats: { wins: 0, dmgTotal: 0, bosses: 0 }
  };
}

export function startGame() {
  const n = document.getElementById('hero-name').value.trim();
  if (!n || !selClass) return;
  GAME.player = mkPlayer(n, selClass); GAME.started = true;
  goTo('world-screen'); renderWorld(); updateHUD();
  notify('⚔ Bem-vindo a Aethoria, ' + n + '!');
}

export function renderWorld() {
  const g = document.getElementById('zones-grid'); g.innerHTML = '';
  ZONES.forEach(z => {
    const locked = GAME.player.level < z.lv && !GAME.player.cleared.includes(z.id);
    const cleared = GAME.player.cleared.includes(z.id);
    const d = document.createElement('div'); d.className = 'zc' + (locked ? ' locked' : ''); d.style.setProperty('--zc', z.col);
    d.innerHTML = `<div class="zc-icon">${z.icon}</div><div class="zc-name">${z.name}</div><div class="zc-desc">${z.desc}</div><div class="zc-lv" style="color:${z.col}">${locked ? '🔒 Req LV ' + z.lv : cleared ? '✅ Concluído' : 'LV ' + z.lv + '+'}</div><div class="zc-prog"><div class="zc-prog-fill" style="width:${cleared ? 100 : 0}%"></div></div>`;
    if (!locked) d.onclick = () => enterZone(z.id);
    g.appendChild(d);
  });
}

export function enterZone(id) {
  GAME.zone = ZONES.find(z => z.id === id); GAME.floor = 1; GAME.dlog = [];
  goTo('dungeon-screen'); renderDungeon();
}

export function renderStatus() {
  const p = GAME.player; const cls = CLS[p.cls]; const s = getStats(p);
  let html = `
    <div class="panel">
        <div class="s-hero">
            <div class="s-sprite">${cls.spr}</div><div class="s-name">${p.name}</div><div class="s-class">${cls.name}</div><div class="s-lv">Nível de Poder ${p.level}</div>
        </div>
        <div style="font-family:'Press Start 2P';font-size:7px;color:var(--text-dim);text-align:center;margin-top:10px">Mestria: ${p.xp} / ${p.xpNext} XP</div>
    </div>
    <div class="panel">
        <div class="panel-t">ATRIBUTOS TOTAIS</div>
        <div class="stats-grid">
            <div class="stat-i"><span class="stat-lbl">HP MÁX</span><span class="stat-val" style="color:var(--hp)">${s.hp}</span></div>
            <div class="stat-i"><span class="stat-lbl">MP MÁX</span><span class="stat-val" style="color:var(--mp)">${s.mp}</span></div>
            <div class="stat-i"><span class="stat-lbl">FORÇA</span><span class="stat-val">${s.atk}</span></div>
            <div class="stat-i"><span class="stat-lbl">DEFESA</span><span class="stat-val">${s.def}</span></div>
            <div class="stat-i"><span class="stat-lbl">AGILIDADE</span><span class="stat-val">${s.spd}</span></div>
            <div class="stat-i"><span class="stat-lbl">CRÍTICO</span><span class="stat-val" style="color:var(--red)">${s.crit}%</span></div>
        </div>
        <div class="divider"></div>
        <div class="panel-t">HISTÓRICO DE GLÓRIA</div>
        <div style="font-family:'Press Start 2P';font-size:7px;color:var(--text-dim);line-height:1.8">
            Adversários Caídos: ${p.stats.wins}<br>Chefes Banidos: ${p.stats.bosses}<br>Devastação Causada: ${p.stats.dmgTotal} Dano
        </div>
    </div>`;
  document.getElementById('status-layout').innerHTML = html;
}

export function checkLevelUp() {
  if (GAME.player.xp >= GAME.player.xpNext) {
    GAME.player.level++; GAME.player.xp -= GAME.player.xpNext; GAME.player.xpNext = Math.floor(GAME.player.xpNext * 1.5);
    const cls = CLS[GAME.player.cls]; const stats = document.getElementById('lvlup-stats'); let html = '';
    const gain = (stat, val) => {
      const amt = Math.max(1, Math.floor(val * (Math.random() * 0.5 + 0.8)));
      if (stat === 'hp') GAME.player.maxHp += amt; if (stat === 'mp') GAME.player.maxMp += amt;
      if (stat === 'atk') GAME.player.atk += amt; if (stat === 'def') GAME.player.def += amt;
      if (stat === 'spd') GAME.player.spd += amt;
      html += `<div class="lvlup-stat">${stat.toUpperCase()} +${amt}</div>`;
    };
    gain('hp', cls.w.hp * 10); gain('mp', cls.w.mp * 10); gain('atk', cls.w.atk * 5); gain('def', cls.w.def * 5); gain('spd', cls.w.spd * 4);
    GAME.player.hp = GAME.player.maxHp; GAME.player.mp = GAME.player.maxMp;
    document.getElementById('lvlup-lv').textContent = `Nível ${GAME.player.level} Alcançado`;
    stats.innerHTML = html; document.getElementById('lvlup-ov').classList.add('on'); updateHUD();
    setTimeout(checkLevelUp, 500);
  }
}

export function closeLvlUp() { document.getElementById('lvlup-ov').classList.remove('on'); }

export function innRest() {
  if (GAME.player.gold >= 50) {
    GAME.player.gold -= 50; GAME.player.hp = GAME.player.maxHp; GAME.player.mp = GAME.player.maxMp;
    notify('O conforto restaura toda a sua vitalidade!', 'var(--hp)'); updateHUD();
  } else {
    notify('Você não tem ouro suficiente para pernoitar.', 'var(--red)');
  }
}