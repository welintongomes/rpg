import { GAME } from '../core/state.js';
import { notify, updateHUD } from '../ui/navigation.js';
import { playSFX } from './audio.js';

const REFRESH_COOLDOWN = 30 * 60 * 1000; // 30 minutos em milissegundos
let timerInterval = null;

// Sorteia 3 missões novas
export function generateQuests() {
    GAME.quests = [];
    GAME.questRefreshTime = Date.now() + REFRESH_COOLDOWN;

    const pl = GAME.player.level;

    // 1. Missão de Caça Geral
    GAME.quests.push({
        id: 'q_kill_' + Date.now(),
        type: 'kill',
        title: 'Controle Populacional',
        desc: 'Derrote 5 monstros quaisquer nas masmorras.',
        targetAmt: 5,
        currentAmt: 0,
        rewardGold: pl * 40,
        rewardXP: pl * 25,
        claimed: false
    });

    // 2. Missão de Caça a Chefe
    GAME.quests.push({
        id: 'q_boss_' + Date.now(),
        type: 'boss',
        title: 'Ameaça Maior',
        desc: 'Abata 1 Chefe de Masmorra (Andar 5).',
        targetAmt: 1,
        currentAmt: 0,
        rewardGold: pl * 150,
        rewardXP: pl * 100,
        claimed: false
    });

    // 3. Missão de Erudição (Quiz)
    GAME.quests.push({
        id: 'q_study_' + Date.now(),
        type: 'study',
        title: 'Mente Afiada',
        desc: 'Acerte 3 perguntas estudando em combate.',
        targetAmt: 3,
        currentAmt: 0,
        rewardGold: pl * 80,
        rewardXP: pl * 50,
        claimed: false
    });
}

// Atualiza o relógio na tela
function updateTimerUI() {
    const timerEl = document.getElementById('quest-timer');
    if (!timerEl) return;

    const now = Date.now();
    const timeLeft = GAME.questRefreshTime - now;

    if (timeLeft <= 0) {
        generateQuests();
        renderQuestBoard();
    } else {
        const mins = Math.floor(timeLeft / 60000);
        const secs = Math.floor((timeLeft % 60000) / 1000);
        timerEl.textContent = `Novos contratos em: ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}

// Desenha as missões na tela
export function renderQuestBoard() {
    if (!GAME.quests || GAME.quests.length === 0 || Date.now() >= GAME.questRefreshTime) {
        generateQuests();
    }

    // Garante que o relógio pulse a cada segundo enquanto a tela estiver aberta
    if (timerInterval) clearInterval(timerInterval);
    updateTimerUI();
    timerInterval = setInterval(updateTimerUI, 1000);

    const list = document.getElementById('quest-list');
    
    list.innerHTML = GAME.quests.map((q, idx) => {
        const isComplete = q.currentAmt >= q.targetAmt;
        const progressP = Math.min((q.currentAmt / q.targetAmt) * 100, 100);
        
        let btnHtml = '';
        if (q.claimed) {
            btnHtml = `<button class="btn btn-sm" style="background:var(--bg-panel);color:var(--text-dim);border:1px solid var(--border)" disabled>Resgatado</button>`;
        } else if (isComplete) {
            btnHtml = `<button class="btn btn-sm btn-gold" onclick="claimQuest(${idx})">Resgatar 🪙</button>`;
        } else {
            btnHtml = `<div style="font-family:'Press Start 2P';font-size:7px;color:var(--text-dim);text-align:right">Em Progresso</div>`;
        }

        return `<div class="si" style="border-color:${isComplete && !q.claimed ? 'var(--gold)' : 'var(--border)'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                    <div style="font-family:'Cinzel',serif;font-weight:700;color:${isComplete ? 'var(--gold)' : 'var(--gold-light)'};font-size:15px">${q.title}</div>
                    <div style="font-size:11px;color:var(--text-dim);margin-top:4px">${q.desc}</div>
                    <div style="font-family:'Press Start 2P';font-size:7px;color:var(--cyan);margin-top:8px">Recompensa: ${q.rewardXP} XP | 🪙 ${q.rewardGold}</div>
                </div>
            </div>
            
            <div style="margin-top:10px;height:4px;background:var(--bg-panel);border-radius:2px;overflow:hidden">
                <div style="height:100%;background:${isComplete ? 'var(--hp)' : 'var(--mp)'};width:${progressP}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
                <div style="font-family:'Press Start 2P';font-size:7px;color:var(--text-dim)">${Math.min(q.currentAmt, q.targetAmt)} / ${q.targetAmt}</div>
                ${btnHtml}
            </div>
        </div>`;
    }).join('');
}

// Resgatar a Recompensa
export function claimQuest(idx) {
    const q = GAME.quests[idx];
    if (q.claimed || q.currentAmt < q.targetAmt) return;

    q.claimed = true;
    GAME.player.gold += q.rewardGold;
    GAME.player.xp += q.rewardXP;

    playSFX('victory');
    notify(`Recompensa da Guilda: +${q.rewardXP} XP e +${q.rewardGold}🪙!`, 'var(--gold)');
    
    renderQuestBoard();
    updateHUD();

    // Importar o checkLevelUp dinamicamente para não dar conflito circular
    import('./gameplay.js').then(module => {
        module.checkLevelUp();
    });
}

// A função mágica que o jogo vai chamar para avisar que fizemos algo
export function trackQuest(type, amount = 1) {
    if (!GAME.quests || GAME.quests.length === 0) return;

    let updated = false;
    GAME.quests.forEach(q => {
        if (!q.claimed && q.currentAmt < q.targetAmt && q.type === type) {
            q.currentAmt += amount;
            updated = true;
            if (q.currentAmt >= q.targetAmt) {
                notify(`📜 Contrato Concluído: ${q.title}! Volte à Guilda.`, 'var(--hp)');
                playSFX('heal');
            }
        }
    });
}