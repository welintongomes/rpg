import { GAME } from './state.js';
import { goTo, notify, updateHUD } from '../ui/navigation.js';
import { CLS } from '../data/classes.js';
import { ZONES } from '../data/zones.js';
import { renderWorld } from '../engine/gameplay.js';

let db;

export async function initDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('AethoriaDB', 1);
    r.onupgradeneeded = e => { const d = e.target.result; if (!d.objectStoreNames.contains('saves')) d.createObjectStore('saves', { keyPath: 'slot' }) };
    r.onsuccess = e => { db = e.target.result; res() };
    r.onerror = rej;
  });
}

function dbSave(slot) {
  return new Promise((res, rej) => {
    const tx = db.transaction(['saves'], 'readwrite');
    tx.objectStore('saves').put({ 
        slot, ts: Date.now(), player: GAME.player, zone: GAME.zone?.id, floor: GAME.floor, 
        cards: GAME.cards, quests: GAME.quests, questRefreshTime: GAME.questRefreshTime 
    });
    tx.oncomplete = () => res(); tx.onerror = rej;
  });
}

function dbLoad(slot) {
  return new Promise((res, rej) => { const r = db.transaction(['saves'], 'readonly').objectStore('saves').get(slot); r.onsuccess = e => res(e.target.result); r.onerror = rej });
}

export function dbAll() {
  return new Promise((res, rej) => { const r = db.transaction(['saves'], 'readonly').objectStore('saves').getAll(); r.onsuccess = e => res(e.target.result); r.onerror = rej });
}

export async function openSaveScreen(mode) {
  GAME.saveMode = mode;
  document.getElementById('save-title').textContent = mode === 'save' ? '💾 Registrar Progresso' : '📂 Resgatar Memórias';
  document.getElementById('save-sub').textContent = mode === 'save' ? 'Selecione a fenda temporal' : 'Desperte um arquivo do passado';
  goTo('save-screen');
  
  const list = document.getElementById('save-slots');
  list.innerHTML = 'Acessando Banco de Arquivos...';
  
  try {
    await initDB();
    const saves = await dbAll();
    let html = '';
    for (let i = 1; i <= 3; i++) {
      const s = saves.find(x => x.slot === i);
      if (s) {
        const d = new Date(s.ts).toLocaleString();
        html += `<div class="sslot" onclick="doSaveLoad(${i})">
            <div class="sslot-num">${i}</div>
            <div class="sslot-info">
                <div class="sslot-name">${s.player.name} <span style="font-size:12px;color:var(--text-dim)">Lv.${s.player.level}</span></div>
                <div class="sslot-det">${CLS[s.player.cls].name} • 🪙 ${s.player.gold}<br>${d}</div>
            </div>
            <div class="sslot-act">${mode === 'save' ? 'Sobrescrever' : 'Invocar'}</div>
        </div>`;
      } else {
        html += `<div class="sslot" onclick="doSaveLoad(${i})">
            <div class="sslot-num">${i}</div>
            <div class="sslot-info"><div class="sslot-empty">Registro Inexistente</div></div>
            <div class="sslot-act">${mode === 'save' ? 'Criar Registro' : ''}</div>
        </div>`;
      }
    }
    list.innerHTML = html;
  } catch (e) {
    list.innerHTML = 'Anomalia Crítica no Sistema de Registros.';
    console.error(e);
  }
}

export async function doSaveLoad(slot) {
  if (GAME.saveMode === 'save') {
    await dbSave(slot);
    notify(`Aventura imortalizada no Slot ${slot}!`);
    goTo('world-screen');
  } else {
    const s = await dbLoad(slot);
    if (s) {
      GAME.player = s.player;
      GAME.zone = ZONES.find(z => z.id === s.zone) || null;
      GAME.floor = s.floor || 1;
      GAME.cards = s.cards || [];
      GAME.quests = s.quests || [];
      GAME.questRefreshTime = s.questRefreshTime || 0;
      GAME.started = true;
      notify('Retornando ao plano material!');
      goTo('world-screen');
      renderWorld();
      updateHUD();
    } else {
      notify('Esta fenda está vazia!', 'var(--red)');
    }
  }
}

export function backFromSave() {
  if (!GAME.started) goTo('title-screen');
  else goTo('world-screen');
}

// Restaura o arquivo .json baixado direto pro banco de dados
export async function restoreSaveFromJson(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    // Se o arquivo tiver várias contas ou uma só, nós transformamos em array para ler tudo
    const saves = Array.isArray(data) ? data : [data]; 
    
    const tx = db.transaction(['saves'], 'readwrite');
    saves.forEach(s => tx.objectStore('saves').put(s));
    
    tx.oncomplete = () => {
      notify('💾 Personagem restaurado! Volte ao Menu para Carregar.', 'var(--hp)');
    };
  } catch (e) {
    notify('Erro ao restaurar o Save. Arquivo inválido ou corrompido.', 'var(--red)');
    console.error(e);
  }
}