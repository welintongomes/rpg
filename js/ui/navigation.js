import { GAME } from '../core/state.js';

export function goTo(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const hudScreens = ['world-screen', 'dungeon-screen', 'battle-screen', 'town-screen', 'shop-screen', 'inventory-screen', 'status-screen', 'save-screen'];
  document.getElementById('hud').classList.toggle('on', hudScreens.includes(id) && GAME.started);
}

export function notify(msg, col = 'var(--gold)') {
  const el = document.createElement('div'); el.className = 'notif'; el.style.color = col; el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.remove(), 3100);
}

export function updateHUD() {
  if (!GAME.player) return; const p = GAME.player;
  document.getElementById('hud-name').textContent = p.name;
  document.getElementById('hud-lv').textContent = 'LV ' + p.level;
  document.getElementById('hud-hp').style.width = (p.hp / p.maxHp * 100).toFixed(1) + '%';
  document.getElementById('hud-hptxt').textContent = p.hp + '/' + p.maxHp;
  document.getElementById('hud-mp').style.width = (p.mp / p.maxMp * 100).toFixed(1) + '%';
  document.getElementById('hud-mptxt').textContent = p.mp + '/' + p.maxMp;
  document.getElementById('hud-gold').textContent = '🪙 ' + p.gold;
  document.getElementById('xp-fill').style.width = (p.xp / p.xpNext * 100) + '%';
}