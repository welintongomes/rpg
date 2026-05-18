import { notify } from '../ui/navigation.js';

let audioEnabled = false;
let audioCtx = null;

export function toggleAudio() {
  audioEnabled = !audioEnabled;
  const btn = document.getElementById('audio-btn');
  
  window.speechSynthesis.cancel();

  // Inicia o contexto de áudio do navegador apenas quando o jogador interage
  if (audioEnabled && !audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioEnabled) {
    btn.textContent = '🔊';
    notify('Áudio e Narrador: ATIVADOS', 'var(--cyan)');
    playSFX('heal'); // Toca um sonzinho para confirmar
  } else {
    btn.textContent = '🔇';
    notify('Áudio e Narrador: SILENCIADOS', 'var(--text-dim)');
  }
}

// ---- NARRADOR ----
export function speakNarrator(text) {
  if (!audioEnabled) return;
  const cleanText = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'pt-BR'; 
  utterance.rate = 1.25; 
  utterance.pitch = 0.8; 
  window.speechSynthesis.speak(utterance);
}

// ---- SINTETIZADOR DE EFEITOS SONOROS (8-BIT) ----
export function playSFX(type) {
  if (!audioEnabled || !audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'attack') {
    // Som de Espadada (Onda dente de serra rápida)
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } 
  else if (type === 'magic') {
    // Som de Magia (Onda senoidal subindo)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
  }
  else if (type === 'damage') {
    // Som de Dano Recebido (Onda quadrada grave)
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
  }
  else if (type === 'heal') {
    // Som de Cura (Arpejo brilhante)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.setValueAtTime(600, now + 0.1);
    osc.frequency.setValueAtTime(800, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
  else if (type === 'victory') {
    // Fanfarra de Vitória (Tudum-Pá!)
    osc.type = 'square';
    gain.gain.setValueAtTime(0.15, now);
    
    osc.frequency.setValueAtTime(440, now); // Lá
    osc.frequency.setValueAtTime(554, now + 0.15); // Dó#
    osc.frequency.setValueAtTime(659, now + 0.3); // Mi
    
    gain.gain.linearRampToValueAtTime(0, now + 0.8);
    osc.start(now);
    osc.stop(now + 0.8);
  }
}
// ---- CORTAR FALA ----
export function stopNarrator() {
  window.speechSynthesis.cancel();
}