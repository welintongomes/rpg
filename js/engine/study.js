import { GAME } from '../core/state.js';
import { dbAll, restoreSaveFromJson } from '../core/storage.js';
import { notify, updateHUD } from '../ui/navigation.js';
import { playSFX, speakNarrator } from './audio.js';
import { processQuizTurn } from './combat.js';

function mkCard(data) {
  return { id: Date.now() + Math.random(), ...data };
}

// ==========================================
// RENDERIZAÇÃO E EDIÇÃO (CRUD)
// ==========================================
export function renderLibrary() {
    const list = document.getElementById('library-list');
    if (!GAME.cards || GAME.cards.length === 0) {
        list.innerHTML = '<div style="color:var(--text-dim);font-size:12px;text-align:center;padding:20px">O grimório está vazio. Importe suas cartas.</div>';
        return;
    }

    list.innerHTML = GAME.cards.map(c => `
        <div class="si" style="display:flex;justify-content:space-between;align-items:center;padding:10px">
            <div>
                <div style="font-family:'Cinzel',serif;font-size:15px;color:var(--gold-light)">${c.image || ''} ${c.word}</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:2px">${c.definition}</div>
                <div style="font-family:'Press Start 2P';font-size:6px;color:var(--cyan);margin-top:6px">[${c.category || 'Geral'}] • ${c.cardType.toUpperCase()}</div>
            </div>
            <button class="btn btn-sm btn-ghost" style="padding:6px 10px" onclick="openEditCard('${c.id}')">✏️</button>
        </div>
    `).join('');
}

export function openEditCard(id) {
    const card = GAME.cards.find(c => c.id == id);
    if (!card) return;

    document.getElementById('edit-id').value = card.id;
    document.getElementById('edit-word').value = card.word || '';
    document.getElementById('edit-def').value = card.definition || '';
    document.getElementById('edit-cat').value = card.category || 'geral';
    document.getElementById('edit-icon').value = card.image || '';

    document.getElementById('edit-modal').style.display = 'flex';
}

export function saveCardEdit() {
    const id = document.getElementById('edit-id').value;
    const card = GAME.cards.find(c => c.id == id);
    if (!card) return;

    card.word = document.getElementById('edit-word').value.trim();
    card.definition = document.getElementById('edit-def').value.trim();
    card.category = document.getElementById('edit-cat').value.trim();
    card.image = document.getElementById('edit-icon').value.trim();

    closeStudyModals();
    renderLibrary();
    notify('Carta atualizada com sucesso!', 'var(--hp)');
}

// ==========================================
// IMPORTAÇÃO & EXPORTAÇÃO
// ==========================================
export function openImportModal() { document.getElementById('import-modal').style.display = 'flex'; }
export function closeStudyModals() {
    document.getElementById('import-modal').style.display = 'none';
    document.getElementById('edit-modal').style.display = 'none';
    document.getElementById('export-modal').style.display = 'none';
}

export function executeImport() {
    const txt = document.getElementById('importTA').value;
    if (!txt.trim()) { notify('Cole o texto primeiro!', 'var(--red)'); return; }

    const lines = txt.split('\n').filter(l => l.trim().length > 0);
    let added = 0;

    for (let line of lines) {
        // Suporta tanto o formato com "pipes" (|) quanto Tabulações (\t)
        const parts = line.split(/\t|\|/).map(s => s.trim());
        if (parts.length < 2) continue;

        const word = parts[0];
        const def = parts[1];
        const cat = parts[5] ? parts[5] : 'geral';
        const emoji = parts[6] ? parts[6] : '';

        GAME.cards.push(mkCard({ word: word, definition: def, category: cat, image: emoji, cardType: 'normal' }));
        added++;
    }

    closeStudyModals();
    renderLibrary();
    document.getElementById('importTA').value = '';
    notify(`✨ ${added} cartas importadas!`, 'var(--cyan)');
}

export async function openExportModal() {
    document.getElementById('export-modal').style.display = 'flex';
    await updateExportFilters();
}

export async function updateExportFilters() {
    const type = document.getElementById('export-type').value;
    const filterSelect = document.getElementById('export-filter');
    filterSelect.innerHTML = '<option value="all">Exportar Todos</option>';

    if (type === 'cards') {
        const categories = [...new Set(GAME.cards.map(c => c.category || 'geral'))];
        categories.forEach(cat => {
            filterSelect.innerHTML += `<option value="${cat}">Categoria: ${cat}</option>`;
        });
    } else if (type === 'chars') {
        const saves = await dbAll();
        saves.forEach(s => {
            filterSelect.innerHTML += `<option value="${s.slot}">Slot ${s.slot}: ${s.player.name} (Nv.${s.player.level})</option>`;
        });
    }
}

export async function executeExport() {
    const type = document.getElementById('export-type').value;
    const filter = document.getElementById('export-filter').value;
    let dataStr = '';
    let fileName = '';

    if (type === 'cards') {
        const filteredCards = filter === 'all' ? GAME.cards : GAME.cards.filter(c => c.category === filter);
        // Exporta usando Tabulações
        dataStr = filteredCards.map(c => `${c.word}\t${c.definition}\t\t\t\t${c.category}\t${c.image}`).join('\n');
        fileName = `aethoria_cartas_${filter}.txt`;
    } else {
        const saves = await dbAll();
        const filteredSaves = filter === 'all' ? saves : saves.filter(s => s.slot == filter);
        dataStr = JSON.stringify(filteredSaves, null, 2);
        fileName = `aethoria_save_${filter}.json`;
    }

    const blob = new Blob([dataStr], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    closeStudyModals();
    notify('Download iniciado!', 'var(--gold)');
}

// ==========================================
// SISTEMA DE COMBATE (SABEDORIA)
// ==========================================
export function openQuiz() {
    if (GAME.cards.length < 4) { notify('Importe pelo menos 4 cartas na Biblioteca!', 'var(--red)'); return; }
    const correctCard = GAME.cards[Math.floor(Math.random() * GAME.cards.length)];
    let options = [correctCard];
    
    while (options.length < 4) {
        const wrong = GAME.cards[Math.floor(Math.random() * GAME.cards.length)];
        if (!options.find(o => o.id === wrong.id)) options.push(wrong);
    }
    options.sort(() => Math.random() - 0.5);

    const qTitle = document.getElementById('quiz-q');
    
    if (correctCard.cardType === 'sinônimo') {
        document.body.style.backgroundColor = 'rgba(46, 204, 113, 0.15)';
        qTitle.textContent = `Sinônimo de: ${correctCard.word}`;
    } else if (correctCard.cardType === 'antônimo') {
        document.body.style.backgroundColor = 'rgba(231, 76, 60, 0.15)';
        qTitle.textContent = `Antônimo de: ${correctCard.word}`;
    } else {
        document.body.style.backgroundColor = 'var(--bg-deep)';
        qTitle.textContent = `Significado de: ${correctCard.word}`;
    }

    speakNarrator(qTitle.textContent);

    document.getElementById('quiz-opts').innerHTML = options.map(opt => 
        `<button class="btn btn-ghost" style="padding:15px; font-size:12px; border-color:var(--cyan); color:var(--text)" 
            onclick="answerQuiz('${opt.id === correctCard.id}')">${opt.image || ''} ${opt.definition}</button>`
    ).join('');

    document.getElementById('quiz-overlay').style.display = 'flex';
}

export function answerQuiz(isCorrectStr) {
    const isCorrect = isCorrectStr === 'true';
    document.getElementById('quiz-overlay').style.display = 'none';
    document.body.style.backgroundColor = 'var(--bg-deep)';
    processQuizTurn(isCorrect);
}
// ==========================================
// LEITOR DE ARQUIVOS (TXT E JSON)
// ==========================================
export function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;
        
        if (file.name.endsWith('.json')) {
            // Se for um JSON (Personagem)
            restoreSaveFromJson(content);
            closeStudyModals();
        } else {
            // Se for um TXT (Cartas de Estudo)
            document.getElementById('importTA').value = content;
            notify('Cartas lidas com sucesso! Revise e clique em Salvar.', 'var(--cyan)');
        }
        
        event.target.value = ''; // Limpa o input para você poder usar de novo se quiser
    };
    
    reader.readAsText(file);
}