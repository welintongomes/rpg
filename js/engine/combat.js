import { GAME } from '../core/state.js';
import { CLS } from '../data/classes.js';
import { SK } from '../data/skills.js';
import { ENEMIES } from '../data/enemies.js';
import { POTIONS, MATERIALS } from '../data/items.js';
import { goTo, updateHUD } from '../ui/navigation.js';
import { giveItem } from './inventory.js';
import { renderDungeon, logDungeon } from './exploration.js';
import { checkLevelUp, renderWorld } from './gameplay.js';
import { speakNarrator, playSFX, stopNarrator } from './audio.js';
import { trackQuest } from './quests.js';
export function getStats(p) {
  const s = { hp: p.maxHp, mp: p.maxMp, atk: p.atk, def: p.def, spd: p.spd, crit: p.crit };
  Object.values(p.equip).forEach(e => {
    if (!e) return;
    if (e.atk) s.atk += e.atk; if (e.def) s.def += e.def;
    if (e.spd) s.spd += e.spd; if (e.crit) s.crit += e.crit;
  });
  return s;
}

export function startBattle(isBoss) {
  stopNarrator(); // <-- CORTA A LEITURA DA EXPLORAÇÃO!
  const enemies = isBoss ? [GAME.zone.boss] : GAME.zone.enemies;
  const eId = enemies[Math.floor(Math.random() * enemies.length)];
  const baseE = ENEMIES[eId];
  const lvlScale = 1 + (Math.max(1, GAME.player.level - GAME.zone.lv)) * 0.08;
  
  GAME.bt = {
    e: { ...baseE, maxHp: Math.floor(baseE.hp * lvlScale), hp: Math.floor(baseE.hp * lvlScale), atk: Math.floor(baseE.atk * lvlScale), def: Math.floor(baseE.def * lvlScale), spd: Math.floor(baseE.spd * lvlScale), status: [] },
    pStatus: [], log: [], turn: 1, isBoss
  };
  goTo('battle-screen'); renderBattle(); bLog(`Um ${GAME.bt.e.name} bloqueia seu caminho!`, 'imp');
}

// O NOVO BLOG: Permite que passemos "false" para ele não falar os números chatos!
function bLog(msg, type = '', spokenMsg = null) {
  GAME.bt.log.unshift({ msg, type });
  if (GAME.bt.log.length > 5) GAME.bt.log.pop();
  document.getElementById('battle-log').innerHTML = GAME.bt.log.map(l => `<div class="log-e ${l.type}">${l.msg}</div>`).join('');
  
  // Se spokenMsg for estritamente "false", ele fica em silêncio
  if (spokenMsg !== false) {
    speakNarrator(spokenMsg !== null ? spokenMsg : msg);
  }
}

function renderBattle() {
  const p = GAME.player; const e = GAME.bt.e; const cls = CLS[p.cls];
  document.getElementById('b-player-spr').textContent = cls.spr;
  document.getElementById('b-player-name').textContent = p.name;
  document.getElementById('b-php').style.width = (p.hp / p.maxHp * 100) + '%';
  document.getElementById('b-php-txt').textContent = `HP: ${p.hp}/${p.maxHp}`;
  document.getElementById('b-pmp').style.width = (p.mp / p.maxMp * 100) + '%';

  document.getElementById('b-enemy-spr').textContent = e.spr;
  document.getElementById('b-enemy-name').textContent = e.name;
  document.getElementById('b-ehp').style.width = (e.hp / e.maxHp * 100) + '%';
  document.getElementById('b-ehp-txt').textContent = `HP: ${e.hp}/${e.maxHp}`;

  const skGrid = document.getElementById('skills-grid');
  skGrid.innerHTML = p.skills.map((skId) => {
    const sk = SK[skId]; const canUse = p.mp >= sk.mp && p.level >= sk.lv;
    return `<button class="skbtn" ${canUse ? '' : 'disabled'} onclick="useSkill('${skId}')">
      <div style="font-size:11px;margin-bottom:3px">${sk.icon} ${sk.name}</div>
      <div style="color:var(--mp)">${sk.mp} MP</div><div style="color:var(--text-dim);font-size:6px;margin-top:2px">${sk.desc}</div>
    </button>`;
  }).join('');

  renderBItems(); renderStatusTags();
}

function renderStatusTags() {
  document.getElementById('b-p-status').innerHTML = GAME.bt.pStatus.map(s => `<span class="sb sb-${s.id}">${s.id.toUpperCase()}</span>`).join('');
  document.getElementById('b-e-status').innerHTML = GAME.bt.e.status.map(s => `<span class="sb sb-${s.id}">${s.id.toUpperCase()}</span>`).join('');
}

function renderBItems() {
  const list = document.getElementById('b-items-list');
  const pots = GAME.player.inventory.filter(i => i.type === 'potion');
  if (!pots.length) { list.innerHTML = '<div style="color:var(--text-dim);font-size:8px;padding:8px">Você não possui poções.</div>'; return; }
  list.innerHTML = pots.map((i, idx) => `<button class="abtn" onclick="useItemB(${idx})" style="width:100%;margin-bottom:4px;text-align:left;display:flex;justify-content:space-between"><span>${i.icon} ${i.name}</span> <span style="color:var(--text-dim)">x${i.qty}</span></button>`).join('');
}

export function switchBTab(tab, btn) {
  document.querySelectorAll('.btab').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('bpanel-actions').style.display = tab === 'actions' ? 'block' : 'none';
  document.getElementById('bpanel-items').style.display = tab === 'items' ? 'block' : 'none';
}

function toggleBattleBtns(disabled) { document.querySelectorAll('.abtn, .skbtn').forEach(b => b.disabled = disabled); }

function animSprite(id, anim) { const el = document.getElementById(id); el.classList.remove(anim); void el.offsetWidth; el.classList.add(anim); }

function spawnDmg(id, txt, cls) {
  const fx = document.getElementById('battle-fx'); const d = document.createElement('div');
  d.className = 'dmg-num ' + cls; d.textContent = txt;
  const rect = document.getElementById(id).getBoundingClientRect(); const fxRect = fx.getBoundingClientRect();
  d.style.left = (rect.left - fxRect.left + 20 + Math.random() * 30) + 'px';
  d.style.top = (rect.top - fxRect.top + 20 + Math.random() * 20) + 'px';
  fx.appendChild(d); setTimeout(() => d.remove(), 1000);
}

async function processTurn(playerAct) {
  toggleBattleBtns(true);
  const pStats = getStats(GAME.player);
  let pSpd = pStats.spd; let eSpd = GAME.bt.e.spd;
  if (GAME.bt.pStatus.find(s => s.id === 'slow')) pSpd *= 0.5;
  if (GAME.bt.e.status.find(s => s.id === 'slow')) eSpd *= 0.5;

  const pFirst = pSpd >= eSpd || playerAct.priority;
  if (pFirst) { await executeP(playerAct); if (GAME.bt.e.hp > 0) await executeE(); } 
  else { await executeE(); if (GAME.player.hp > 0) await executeP(playerAct); }

  await applyTurnEndEffects();

  if (GAME.player.hp <= 0) { setTimeout(() => goToGO(), 1000); return; }
  if (GAME.bt.e.hp <= 0) { setTimeout(() => winBattle(), 1000); return; }

  GAME.bt.turn++; toggleBattleBtns(false); renderBattle(); updateHUD();
}

async function executeP(act) {
  if (GAME.bt.pStatus.find(s => s.id === 'stun')) { bLog('Você está atordoado e não pode agir!', 'dmg'); return new Promise(r => setTimeout(r, 800)); }
  if (act.type !== 'defend') animSprite('b-player-spr', 'anim-atkR');
  await new Promise(r => setTimeout(r, 400));

  if (act.type === 'attack') {
    let dmg = calcDmg(getStats(GAME.player).atk, GAME.bt.e.def, 1, getStats(GAME.player).crit);
    playSFX('attack');
    dealDmgE(dmg.val, dmg.crit); 
    // Lê apenas "Você ataca!", ignorando os números
    bLog(`Você ataca e causa ${dmg.val} de dano!`, '', 'Você ataca!');
  } else if (act.type === 'defend') {
    GAME.bt.pStatus.push({ id: 'def', turns: 1, amt: 0.5 }); bLog('Você assumiu uma postura defensiva rígida.', 'hl');
  } else if (act.type === 'flee') {
    if (GAME.bt.isBoss) { bLog('Você não pode fugir de uma entidade superior!', 'dmg'); return; }
    if (Math.random() > 0.4) { endBattle(false, true); return; } else bLog('Sua tentativa de fuga falhou miseravelmente!', 'dmg');
  } else if (act.type === 'skill') {
    const sk = act.sk; GAME.player.mp -= sk.mp; bLog(`Você lança ${sk.name}.`);
    
    if (['physical', 'magic'].includes(sk.type)) {
      // <-- SOM DE MAGIA OU ATAQUE FISICO
      if (sk.type === 'magic') playSFX('magic'); 
      else playSFX('attack');
      let atkStat = sk.type === 'magic' ? (GAME.player.mp_power * getStats(GAME.player).atk) : getStats(GAME.player).atk;
      const wp = GAME.player.equip.weapon;
      if (sk.type === 'magic' && wp && wp.mp_power) atkStat *= (1 + wp.mp_power);
      let dmg = calcDmg(atkStat, GAME.bt.e.def, sk.pow, sk.critB || getStats(GAME.player).crit);
      dealDmgE(dmg.val, dmg.crit, sk.type);
      if (sk.eff && Math.random() < 0.6) applyStatusE(sk.eff, 3);
    } else if (sk.type === 'heal') {
      const heal = Math.floor(GAME.player.maxHp * 0.3 * sk.pow);
      GAME.player.hp = Math.min(GAME.player.maxHp, GAME.player.hp + heal);
      spawnDmg('b-player-spr', '+' + heal, 'dn-heal'); 
      playSFX('heal'); // <-- SOM DE CURA
      bLog(`O brilho restaura ${heal} HP.`, 'hl', false); // Silenciado
    } else if (sk.type === 'buff') {
      GAME.bt.pStatus.push({ id: sk.buff, turns: sk.buffTurns, amt: sk.buffAmt }); bLog(`Sua Aura aumentou seu ${sk.buff.toUpperCase()}!`, 'hl');
    } else if (sk.type === 'debuff') {
      GAME.bt.e.status.push({ id: sk.debuff, turns: sk.debuffTurns, amt: sk.debuffAmt }); bLog(`As defesas do inimigo foram destroçadas!`, 'hl');
    }
  } else if (act.type === 'item') {
    const it = act.item;
    if (it.healHP) { GAME.player.hp = Math.min(GAME.player.maxHp, GAME.player.hp + it.healHP); spawnDmg('b-player-spr', '+' + it.healHP, 'dn-heal'); bLog(`Sua vitalidade recuperou ${it.healHP} HP.`, 'hl', false); } // Silenciado
    if (it.healMP) { GAME.player.mp = Math.min(GAME.player.maxMp, GAME.player.mp + it.healMP); bLog(`Seu poder arcano recuperou ${it.healMP} MP.`, 'hl', false); } // Silenciado
    if (it.curePoison) { GAME.bt.pStatus = GAME.bt.pStatus.filter(s => s.id !== 'poison'); bLog('A peçonha foi expurgada do seu corpo.', 'hl'); }
    const iIdx = GAME.player.inventory.findIndex(x => x.id === it.id);
    if (iIdx > -1) { GAME.player.inventory[iIdx].qty--; if (GAME.player.inventory[iIdx].qty <= 0) GAME.player.inventory.splice(iIdx, 1); }
  }
  await new Promise(r => setTimeout(r, 600));
}

async function executeE() {
  if (GAME.bt.e.hp <= 0) return;
  if (GAME.bt.e.status.find(s => s.id === 'stun')) { bLog(`O ${GAME.bt.e.name} está atordoado e inofensivo!`, 'hl'); return new Promise(r => setTimeout(r, 800)); }

  bLog(`${GAME.bt.e.name} desfere um ataque selvagem!`); animSprite('b-enemy-spr', 'anim-atkL');
  await new Promise(r => setTimeout(r, 400));

  let eAtk = GAME.bt.e.atk;
  if (GAME.bt.e.status.find(s => s.id === 'atk')) eAtk += s.amt;

  let pDef = getStats(GAME.player).def; let pDefMult = 1;
  const defSt = GAME.bt.pStatus.find(s => s.id === 'def');
  if (defSt) { if (defSt.amt < 1) pDefMult = defSt.amt; else pDef += defSt.amt; }

  let dmg = Math.max(1, Math.floor((eAtk * 1.5) - pDef));
  dmg = Math.floor(dmg * pDefMult);
  const isCrit = Math.random() < 0.05;
  if (isCrit) dmg = Math.floor(dmg * 1.5);
  dmg = Math.floor(dmg * (0.9 + Math.random() * 0.2));

  GAME.player.hp = Math.max(0, GAME.player.hp - dmg);
  playSFX('damage'); // <-- SOM DE DANO RECEBIDO
  animSprite('b-player-spr', 'anim-shake'); spawnDmg('b-player-spr', dmg, isCrit ? 'dn-crit' : 'dn-phys');
  
  // Silenciado para não poluir o áudio com números
  bLog(`Você sofreu ${dmg} de dano mortal! ${isCrit ? '(Crítico!)' : ''}`, 'dmg', false);

  if (GAME.bt.e.drain && dmg > 0) {
    const heal = Math.floor(dmg * 0.5); GAME.bt.e.hp = Math.min(GAME.bt.e.maxHp, GAME.bt.e.hp + heal); spawnDmg('b-enemy-spr', '+' + heal, 'dn-heal');
  }
  renderBattle(); updateHUD(); await new Promise(r => setTimeout(r, 600));
}

async function applyTurnEndEffects() {
  const pp = GAME.bt.pStatus.find(s => s.id === 'poison');
  if (pp) {
    const dmg = Math.floor(GAME.player.maxHp * 0.08); GAME.player.hp = Math.max(1, GAME.player.hp - dmg);
    spawnDmg('b-player-spr', dmg, 'dn-mag'); 
    bLog(`A peçonha destrói suas células causando ${dmg} de dano.`, 'dmg', false); // Silenciado
    pp.turns--;
  }
  const ep = GAME.bt.e.status.find(s => s.id === 'poison');
  if (ep) {
    const dmg = Math.floor(GAME.bt.e.maxHp * 0.08); GAME.bt.e.hp = Math.max(1, GAME.bt.e.hp - dmg);
    spawnDmg('b-enemy-spr', dmg, 'dn-mag'); ep.turns--;
  }
  GAME.bt.pStatus = GAME.bt.pStatus.filter(s => { if (s.turns) s.turns--; return s.turns > 0 || s.turns === undefined; });
  GAME.bt.e.status = GAME.bt.e.status.filter(s => { s.turns--; return s.turns > 0; });
  renderStatusTags();
}

function calcDmg(atk, eDef, pow, critRate) {
  let eD = eDef; const eDefDebuff = GAME.bt.e.status.find(s => s.id === 'def');
  if (eDefDebuff && eDefDebuff.amt < 0) eD += eDefDebuff.amt;
  eD = Math.max(0, eD);
  let dmg = Math.max(1, (atk * 1.8) - eD); dmg *= pow;
  let isCrit = false;
  if (Math.random() * 100 < critRate) { isCrit = true; dmg *= 1.5; }
  dmg = Math.floor(dmg * (0.9 + Math.random() * 0.2)); GAME.player.stats.dmgTotal += dmg;
  return { val: dmg, crit: isCrit };
}

function dealDmgE(dmg, isCrit, type = 'physical') {
  GAME.bt.e.hp = Math.max(0, GAME.bt.e.hp - dmg);
  animSprite('b-enemy-spr', 'anim-shake'); spawnDmg('b-enemy-spr', dmg, isCrit ? 'dn-crit' : (type === 'physical' ? 'dn-phys' : 'dn-mag'));
  renderBattle();
}

function applyStatusE(id, turns) {
  if (!GAME.bt.e.status.find(s => s.id === id)) { GAME.bt.e.status.push({ id, turns }); bLog(`O efeito ${id.toUpperCase()} enfraqueceu o inimigo!`, 'hl'); }
}

export function doAttack() { processTurn({ type: 'attack', name: 'Ataque' }); }
export function doDefend() { processTurn({ type: 'defend', name: 'Defesa', priority: true }); }
export function doFlee() { processTurn({ type: 'flee', name: 'Fuga', priority: true }); }
export function useSkill(id) { processTurn({ type: 'skill', name: SK[id].name, sk: SK[id] }); }
export function useItemB(idx) {
  const pots = GAME.player.inventory.filter(i => i.type === 'potion');
  processTurn({ type: 'item', name: pots[idx].name, item: pots[idx], priority: true });
}

function winBattle() {
  stopNarrator(); 
  playSFX('victory'); 
  
  GAME.player.stats.wins++;
  trackQuest('kill'); // <-- Avisa a Guilda!

  const xp = GAME.bt.e.xp; 
  const gRange = GAME.bt.e.g;
  const gold = Math.floor(Math.random() * (gRange[1] - gRange[0] + 1)) + gRange[0];
  
  GAME.player.xp += xp; 
  GAME.player.gold += gold;
  
  let dropStr = '';
  
  // Chance de Dropar Poção (25%)
  if (Math.random() < 0.25) { 
    const pot = POTIONS[Math.floor(Math.random() * 2)]; 
    giveItem(pot); 
    dropStr += `<br>Drop: ${pot.name}`; 
  }

  // Chance de Dropar Materiais para Forja (60%)
  if (Math.random() < 0.6) {
    // Puxa direto da nossa constante oficial importada
    const matDrop = GAME.bt.e.type === 'magic' ? MATERIALS[1] : MATERIALS[0];
    const qty = Math.floor(Math.random() * 2) + Math.floor(GAME.zone.lv / 5) + 1;
    
    const ex = GAME.player.inventory.find(i => i.id === matDrop.id);
    if (ex) ex.qty += qty; else GAME.player.inventory.push({ ...matDrop, qty });
    dropStr += `<br>Material: ${qty}x ${matDrop.name}`;
  }

  if (GAME.bt.isBoss) {
    GAME.player.stats.bosses++;
    trackQuest('boss'); // <-- Avisa a Guilda!

    if (!GAME.player.cleared.includes(GAME.zone.id)) GAME.player.cleared.push(GAME.zone.id);
    
    // Boss sempre dropa o material raríssimo (Índice 2)
    const bossMat = MATERIALS[2];
    const ex = GAME.player.inventory.find(i => i.id === bossMat.id);
    if (ex) ex.qty += 1; else GAME.player.inventory.push({ ...bossMat, qty: 1 });
    
    dropStr += `<br>✨ Artefato Ancestral Resgatado!`;
  }
  
  document.getElementById('win-loot').innerHTML = `+${xp} XP Reivindicado<br>+${gold} 🪙 Adquirido${dropStr}`;
  document.getElementById('win-ov').classList.add('on'); 
  updateHUD();
}

export function closeVictory() {
  document.getElementById('win-ov').classList.remove('on'); checkLevelUp();
  if (GAME.bt.isBoss) { goTo('world-screen'); renderWorld(); } 
  else { GAME.floor++; goTo('dungeon-screen'); renderDungeon(); }
}

function endBattle(fled) {
  stopNarrator(); // <-- CORTA A LEITURA DA BATALHA AO FUGIR!
  if (fled) logDungeon('Você recuou silenciosamente para as sombras...', 'imp');
  goTo('dungeon-screen'); renderDungeon();
}

export function goToGO() {stopNarrator(); document.getElementById('go-ov').classList.add('on'); }

export function respawn() {
  GAME.player.hp = GAME.player.maxHp; GAME.player.mp = GAME.player.maxMp;
  GAME.player.gold = Math.floor(GAME.player.gold * 0.7);
  document.getElementById('go-ov').classList.remove('on'); goTo('town-screen'); updateHUD();
}
// ==========================================
// TURNO DE ESTUDO (A MECÂNICA DA SABEDORIA)
// ==========================================
export async function processQuizTurn(isCorrect) {
    document.querySelectorAll('.abtn, .skbtn').forEach(b => b.disabled = true);

    if (isCorrect) {
        playSFX('heal');
        bLog('Resposta Correta! O conhecimento guia sua lâmina!', 'hl');
        
        // AVISA A GUILDA QUE VOCÊ ACERTOU A PERGUNTA!
        trackQuest('study');

        animSprite('b-player-spr', 'anim-atkR');
        await new Promise(r => setTimeout(r, 400));
        
        playSFX('magic');
        let dmg = calcDmg(getStats(GAME.player).atk, GAME.bt.e.def, 1.5, 100); 
        dealDmgE(dmg.val, true, 'magic');
        
    } else {
        playSFX('damage');
        bLog('Resposta Incorreta! Você abriu sua guarda!', 'dmg');
        await new Promise(r => setTimeout(r, 600));
        
        await executeE(); 
    }

    await applyTurnEndEffects();

    if (GAME.player.hp <= 0) { setTimeout(() => goToGO(), 1000); return; }
    if (GAME.bt.e.hp <= 0) { setTimeout(() => winBattle(), 1000); return; }

    GAME.bt.turn++;
    document.querySelectorAll('.abtn, .skbtn').forEach(b => b.disabled = false);
    renderBattle();
    updateHUD();
}