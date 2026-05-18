import { GAME } from '../core/state.js';
import { notify, updateHUD } from '../ui/navigation.js';
import { playSFX } from './audio.js';

// Calcula o custo com base no nível atual do item (+1, +2, etc)
function getUpgradeCost(item) {
    const lvl = item.upgradeLvl || 0;
    const goldCost = Math.floor(item.price * 0.5 * Math.pow(1.5, lvl));
    const matQty = 1 + lvl; // Exige 1 material pro +1, 2 pro +2...
    
    // Armas/Armaduras usam Fragmento. Cajados/Magia usam Essência
    const matId = (item.mp_power || item.type === 'accessory') ? 'mat_essence' : 'mat_scrap';
    
    return { goldCost, matQty, matId };
}

export function renderForge() {
    document.getElementById('forge-gold-val').textContent = GAME.player.gold;
    const g = document.getElementById('forge-items');
    
    // Pega os equipamentos equipados e os do inventário para upar
    const equipados = Object.values(GAME.player.equip).filter(e => e !== null);
    const inventario = GAME.player.inventory.filter(i => ['weapon', 'armor', 'accessory'].includes(i.type));
    const todosItens = [...equipados, ...inventario];

    if (todosItens.length === 0) {
        g.innerHTML = '<div style="color:var(--text-dim);font-size:12px;padding:10px">Você não possui equipamentos para melhorar.</div>';
        return;
    }

    g.innerHTML = todosItens.map(i => {
        const cost = getUpgradeCost(i);
        const lvlStr = i.upgradeLvl ? ` +${i.upgradeLvl}` : '';
        
        // Quantidade de materiais que o jogador possui
        const pMat = GAME.player.inventory.find(inv => inv.id === cost.matId);
        const pMatQty = pMat ? pMat.qty : 0; 
        const hasMat = pMatQty >= cost.matQty;
        const canAfford = GAME.player.gold >= cost.goldCost && hasMat;
        
        const matIcon = cost.matId === 'mat_essence' ? '🌌' : '⚙️';

        // Cria a prévia visual da Força/Defesa do item! (Ex: ATK 10 ➔ 14)
        let statPreview = [];
        if (i.atk) statPreview.push(`ATK ${i.atk} ➔ ${Math.floor(i.atk * 1.25 + 2)}`);
        if (i.def) statPreview.push(`DEF ${i.def} ➔ ${Math.floor(i.def * 1.25 + 2)}`);
        if (i.hp) statPreview.push(`HP ${i.hp} ➔ ${i.hp + 15}`);
        if (i.mp) statPreview.push(`MP ${i.mp} ➔ ${i.mp + 10}`);

        const statsHtml = statPreview.length > 0 
            ? `<div style="font-family:'Press Start 2P';font-size:7px;color:var(--cyan);margin-top:6px">${statPreview.join(' | ')}</div>` 
            : '';

        return `<div class="si" style="border-color:${canAfford ? 'var(--border)' : '#5a2a2a'}">
            <div class="si-head">
                <div>
                    <div class="si-name">${i.name}${lvlStr}</div>
                    ${statsHtml}
                    <div style="font-family:'Press Start 2P';font-size:7px;color:${hasMat ? 'var(--hp)' : 'var(--red)'};margin-top:6px">
                        Requer: ${pMatQty}/${cost.matQty}x ${matIcon}
                    </div>
                </div>
                <div class="si-icon">${i.icon}</div>
            </div>
            <div class="si-foot">
                <div class="si-price" style="color:${GAME.player.gold >= cost.goldCost ? 'var(--gold)' : 'var(--red)'}">🪙 ${cost.goldCost}</div>
                <button class="btn btn-sm btn-gold" ${canAfford ? '' : 'disabled'} onclick="doUpgrade('${i.id}')">Forjar</button>
            </div>
        </div>`;
    }).join('');
}

export function doUpgrade(itemId) {
    // Acha o item (pode estar equipado ou na mochila)
    let item = Object.values(GAME.player.equip).find(e => e && e.id === itemId);
    if (!item) item = GAME.player.inventory.find(i => i.id === itemId);
    if (!item) return;

    const cost = getUpgradeCost(item);

    // Deduzir custos
    GAME.player.gold -= cost.goldCost;
    const matIdx = GAME.player.inventory.findIndex(i => i.id === cost.matId);
    GAME.player.inventory[matIdx].qty -= cost.matQty;
    if (GAME.player.inventory[matIdx].qty <= 0) GAME.player.inventory.splice(matIdx, 1);

    // Upar os Status do Item
    item.upgradeLvl = (item.upgradeLvl || 0) + 1;
    if (item.atk) item.atk = Math.floor(item.atk * 1.25 + 2);
    if (item.def) item.def = Math.floor(item.def * 1.25 + 2);
    if (item.hp) item.hp += 15;
    if (item.mp) item.mp += 10;
    if (item.price) item.price = Math.floor(item.price * 1.5); // Aumenta o valor dele

    playSFX('attack'); // Som de martelada!
    notify(`Sucesso! ${item.name} alcançou +${item.upgradeLvl}`, 'var(--hp)');
    
    renderForge();
    updateHUD();
}