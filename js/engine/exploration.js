import { GAME } from '../core/state.js';
import { goTo, updateHUD } from '../ui/navigation.js';
import { startBattle } from './combat.js';
import { speakNarrator, stopNarrator } from './audio.js';

export function renderDungeon() {
  document.getElementById('dun-name').textContent = GAME.zone.icon + ' ' + GAME.zone.name;
  document.getElementById('dun-floor').textContent = `Andar ${GAME.floor} / 5`;
  
  const t = document.getElementById('dun-text');
  t.style.animation = 'none'; 
  void t.offsetWidth; 
  t.style.animation = 'fadeIn .5s ease';
  
  // Aqui nós CRIAMOS a variável sceneText corretamente antes do narrador ler!
  const sceneText = GAME.zone.scenes[Math.min(GAME.floor - 1, GAME.zone.scenes.length - 1)];
  t.textContent = sceneText;
  
  // Agora o narrador tem o texto certinho para ler:
  speakNarrator(sceneText); 
  
  renderDLog(); 
  updateHUD();
}

export function logDungeon(msg, type = '') {
  GAME.dlog.unshift({ msg, type });
  if (GAME.dlog.length > 8) GAME.dlog.pop();
  
  renderDLog();
  
  // Lendo armadilhas, encontro de ouro e descansos:
  speakNarrator(msg); 
}

function renderDLog() {
  const b = document.getElementById('dun-log');
  b.innerHTML = GAME.dlog.map(l => `<div class="log-e ${l.type}">${l.msg}</div>`).join('');
}

export function exploreAction() {
  stopNarrator();
  if (GAME.floor === 5) { startBattle(true); return; }
  const r = Math.random();
  if (r < 0.25) {
    const gold = Math.floor(Math.random() * 20) + 10 * GAME.zone.lv;
    GAME.player.gold += gold; 
    logDungeon(`Você encontrou um baú escondido com ${gold}🪙!`, 'imp');
    GAME.floor++; updateHUD(); renderDungeon();
  } else if (r < 0.40) {
    const dmg = Math.max(1, Math.floor(GAME.player.maxHp * 0.1));
    GAME.player.hp = Math.max(1, GAME.player.hp - dmg);
    logDungeon(`Você caiu em uma armadilha e perdeu ${dmg} HP.`, 'dmg');
    GAME.floor++; updateHUD(); renderDungeon();
  } else {
    startBattle(false);
  }
}

export function restDungeon() {
  const healAmt = Math.floor(GAME.player.maxHp * 0.2);
  GAME.player.hp = Math.min(GAME.player.maxHp, GAME.player.hp + healAmt);
  const ambush = Math.random() < 0.35;
  if (ambush) { 
    logDungeon('Seu descanso atraiu a atenção de monstros!', 'dmg'); 
    startBattle(false); 
  } else { 
    logDungeon(`Você descansou em segurança e recuperou ${healAmt} HP.`, 'hl'); 
    updateHUD(); 
  }
}