import { playSFX } from './audio.js';
import { GAME } from '../core/state.js';
import { WEAPONS, ARMORS, ACCESSORIES, POTIONS } from '../data/items.js';
import { notify, updateHUD } from '../ui/navigation.js';

export function giveItem(item) {
  const ex = GAME.player.inventory.find(i => i.id === item.id);
  if (ex) ex.qty++; else GAME.player.inventory.push({ ...item, qty: 1 });
}

export function renderShop(type) {
  document.querySelectorAll('.stab').forEach(b => b.classList.remove('on'));
  document.getElementById(`stab-${type}`).classList.add('on');
  document.getElementById('shop-gold-val').textContent = GAME.player.gold;

  let items = [];
  if (type === 'weapons') { items = WEAPONS; document.getElementById('shop-title').textContent = '⚔ Ferreiro (Armas)'; }
  if (type === 'armor') { items = ARMORS; document.getElementById('shop-title').textContent = '🛡 Ferreiro (Armaduras)'; }
  if (type === 'accessories') { items = ACCESSORIES; document.getElementById('shop-title').textContent = '💍 Joalheiro'; }
  if (type === 'potions') { items = POTIONS; document.getElementById('shop-title').textContent = '🧪 Alquimista'; }

  const g = document.getElementById('shop-items');
  g.innerHTML = items.map(i => {
    const stats = [];
    if (i.atk) stats.push(`ATK+${i.atk}`); if (i.def) stats.push(`DEF+${i.def}`);
    if (i.hp) stats.push(`HP+${i.hp}`); if (i.mp) stats.push(`MP+${i.mp}`);
    if (i.spd) stats.push(`SPD+${i.spd}`); if (i.crit) stats.push(`CRIT+${i.crit}%`);

    return `<div class="si">
            <div class="si-head">
                <div><div class="si-name">${i.name}</div><div class="si-desc">${i.desc}</div></div>
                <div class="si-icon">${i.icon}</div>
            </div>
            <div class="si-stats">${stats.join(' ')}</div>
            <div class="si-foot">
                <div class="si-price">🪙 ${i.price}</div>
                <button class="btn btn-sm btn-ghost" onclick="buyItem('${i.id}', '${type}')">Comprar</button>
            </div>
        </div>`;
  }).join('');
}

export function buyItem(id, type) {
  let list = WEAPONS;
  if (type === 'armor') list = ARMORS; if (type === 'accessories') list = ACCESSORIES; if (type === 'potions') list = POTIONS;
  const it = list.find(x => x.id === id);
  if (GAME.player.gold >= it.price) {
    GAME.player.gold -= it.price; giveItem(it); notify(`Nova aquisição: ${it.name}!`);
    document.getElementById('shop-gold-val').textContent = GAME.player.gold; updateHUD();
  } else {
    notify('Transação recusada: Ouro insuficiente!', 'var(--red)');
  }
}

export function renderInventory() {
  const p = GAME.player;
  const slots = document.getElementById('eq-slots');
  slots.innerHTML = Object.entries(p.equip).map(([slot, item]) => {
    if (!item) return `<div class="eq-slot"><div class="eq-slot-icon">?</div><div class="eq-slot-info"><div class="eq-slot-lbl">${slot.toUpperCase()}</div><div class="eq-slot-empty">Espaço Vazio</div></div></div>`;
    return `<div class="eq-slot" onclick="unequip('${slot}')">
            <div class="eq-slot-icon">${item.icon}</div>
            <div class="eq-slot-info"><div class="eq-slot-lbl">${slot.toUpperCase()}</div><div class="eq-slot-name">${item.name}</div></div>
        </div>`;
  }).join('');

  const inv = document.getElementById('inv-items');
  if (!p.inventory.length) inv.innerHTML = '<div style="color:var(--text-dim);font-size:12px">Sua mochila está vazia.</div>';
  else inv.innerHTML = p.inventory.map((i, idx) => `<div class="ii" onclick="useInvItem(${idx})">
        <div class="ii-icon">${i.icon}</div><div><div class="ii-name">${i.name}</div><div class="ii-qty">Qt: ${i.qty}</div></div>
    </div>`).join('');
}

export function useInvItem(idx) {
  const it = GAME.player.inventory[idx];
  if (it.type === 'weapon') equipItem(idx, 'weapon');
  else if (it.type === 'armor') equipItem(idx, 'armor');
  else if (it.type === 'accessory') equipItem(idx, 'accessory');
  else if (it.type === 'potion') {
    if (it.healHP) GAME.player.hp = Math.min(GAME.player.maxHp, GAME.player.hp + it.healHP);
    if (it.healMP) GAME.player.mp = Math.min(GAME.player.maxMp, GAME.player.mp + it.healMP);
    notify(`Consumiu ${it.name}`, 'var(--hp)');
    GAME.player.inventory[idx].qty--;
    if (GAME.player.inventory[idx].qty <= 0) GAME.player.inventory.splice(idx, 1);
    updateHUD();
  }
  renderInventory();
}

export function equipItem(idx, slot) {
  const it = GAME.player.inventory[idx];
  GAME.player.inventory[idx].qty--;
  if (GAME.player.inventory[idx].qty <= 0) GAME.player.inventory.splice(idx, 1);
  if (GAME.player.equip[slot]) giveItem(GAME.player.equip[slot]);
  GAME.player.equip[slot] = { ...it, qty: 1 };
  notify(`Equipou ${it.name}`);
  renderInventory();
}

export function unequip(slot) {
  const it = GAME.player.equip[slot];
  if (it) {
    giveItem(it); GAME.player.equip[slot] = null; notify(`Desequipou ${it.name}`); renderInventory();
  }
}

// ==========================================
// SISTEMA DE VENDA
// ==========================================
export function renderSell() {
    // Atualiza as abas visualmente
    document.querySelectorAll('.stab').forEach(b => b.classList.remove('on'));
    document.getElementById('stab-sell').classList.add('on');
    
    document.getElementById('shop-title').textContent = '💰 Comerciante';
    document.getElementById('shop-gold-val').textContent = GAME.player.gold;

    const g = document.getElementById('shop-items');
    const items = GAME.player.inventory;

    if (items.length === 0) {
        g.innerHTML = '<div style="color:var(--text-dim);font-size:12px;padding:10px;text-align:center">Sua mochila está vazia. Não há nada para vender.</div>';
        return;
    }

    g.innerHTML = items.map((i, idx) => {
        // Se o item não tiver preço base (como materiais), definimos um valor fixo (ex: 20 moedas)
        const basePrice = i.price || 20; 
        const sellPrice = Math.floor(basePrice * 0.5); // Vende pela metade do preço
        const lvlStr = i.upgradeLvl ? ` +${i.upgradeLvl}` : '';

        return `<div class="si">
            <div class="si-head">
                <div>
                    <div class="si-name">${i.name}${lvlStr}</div>
                    <div class="si-desc">Quantidade: ${i.qty}</div>
                </div>
                <div class="si-icon">${i.icon}</div>
            </div>
            <div class="si-foot" style="margin-top:12px">
                <div class="si-price" style="color:var(--hp)">+🪙 ${sellPrice}</div>
                <button class="btn btn-sm btn-ghost" style="border-color:var(--red);color:var(--red)" onclick="sellItem(${idx})">Vender 1x</button>
            </div>
        </div>`;
    }).join('');
}

export function sellItem(idx) {
    const item = GAME.player.inventory[idx];
    if (!item) return;

    const basePrice = item.price || 20;
    const sellPrice = Math.floor(basePrice * 0.5);
    
    // Adiciona o ouro
    GAME.player.gold += sellPrice;
    
    // Remove 1 item do inventário
    item.qty--;
    if (item.qty <= 0) {
        GAME.player.inventory.splice(idx, 1);
    }
    
    playSFX('heal'); // Toca o som brilhante como se fossem moedas caindo!
    notify(`Vendido: ${item.name} por ${sellPrice}🪙`, 'var(--hp)');
    
    // Atualiza a tela imediatamente
    renderSell();
    updateHUD();
}