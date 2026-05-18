// ==========================================
// CHRONICLES OF AETHORIA — MAIN ENGINE
// ==========================================
import { renderQuestBoard, claimQuest } from './engine/quests.js';
//funçoes para jogar o quiz
import { renderLibrary, openImportModal, closeStudyModals, executeImport, openExportModal, updateExportFilters, executeExport, openEditCard, saveCardEdit, openQuiz, answerQuiz, handleFileUpload } from './engine/study.js';
// Importação de Áudio
import { toggleAudio } from './engine/audio.js';

// Importação do Banco de Dados / IndexedDB
import { initDB, openSaveScreen, doSaveLoad, backFromSave } from './core/storage.js';

// Importação da Interface Visual
import { initBG } from './ui/background.js';
import { goTo } from './ui/navigation.js';

// Importação da Lógica Geral de Gameplay
import { initCreation, validateForm, startGame, renderWorld, renderStatus, closeLvlUp, innRest } from './engine/gameplay.js';

// Importação da Exploração de Masmorras
import { exploreAction, restDungeon } from './engine/exploration.js';

// Importação de Combate
import { switchBTab, doAttack, doDefend, doFlee, useSkill, useItemB, closeVictory, respawn } from './engine/combat.js';

// Importação de Lojas e Inventário
import { renderShop, buyItem, renderInventory, useInvItem, equipItem, unequip, renderSell, sellItem } from './engine/inventory.js';
// Importação da forja e up e doungrade
import { renderForge, doUpgrade } from './engine/forge.js';
// ==========================================
// PONTE GLOBAL (Deixa o HTML clicar nas funções)
// ==========================================

// Navegação
window.goTo = goTo;

// Sistema de Salvar/Carregar
window.openSaveScreen = openSaveScreen;
window.doSaveLoad = doSaveLoad;
window.backFromSave = backFromSave;

// Telas e Gameplay Básico
window.initCreation = initCreation;
window.validateForm = validateForm;
window.startGame = startGame;
window.renderWorld = renderWorld;
window.renderStatus = renderStatus;
window.closeLvlUp = closeLvlUp;

// Loja e Cidade
window.innRest = innRest;
window.renderShop = renderShop;
window.buyItem = buyItem;
window.renderSell = renderSell;
window.sellItem = sellItem;

// Masmorras e Exploração
window.exploreAction = exploreAction;
window.restDungeon = restDungeon;

// Inventário
window.renderInventory = renderInventory;
window.useInvItem = useInvItem;
window.equipItem = equipItem;
window.unequip = unequip;

// Batalha
window.switchBTab = switchBTab;
window.doAttack = doAttack;
window.doDefend = doDefend;
window.doFlee = doFlee;
window.useSkill = useSkill;
window.useItemB = useItemB;
window.closeVictory = closeVictory;
window.respawn = respawn;
// Áudio
window.toggleAudio = toggleAudio;
// Forja
window.renderForge = renderForge;
window.doUpgrade = doUpgrade;
// Sistema de Estudos
window.renderLibrary = renderLibrary;
window.openImportModal = openImportModal;
window.closeStudyModals = closeStudyModals;
window.executeImport = executeImport;
window.openExportModal = openExportModal;
window.updateExportFilters = updateExportFilters;
window.executeExport = executeExport;
window.openEditCard = openEditCard;
window.saveCardEdit = saveCardEdit;
window.openQuiz = openQuiz;
window.answerQuiz = answerQuiz;
window.handleFileUpload = handleFileUpload;
// Guilda e Missões
window.renderQuestBoard = renderQuestBoard;
window.claimQuest = claimQuest;
// ==========================================
// INICIALIZAÇÃO
// ==========================================
window.onload = () => {
  initBG();
  initDB().catch(e => console.log('Alerta: Navegador bloqueia acesso ao IndexedDB:', e));
};