export const SK = {
  slash: { name: 'Golpe Feroz', mp: 0, type: 'physical', pow: 1.6, icon: '⚔️', desc: 'Ataque físico brutal', lv: 1 },
  shield_bash: { name: 'Choque de Escudo', mp: 12, type: 'physical', pow: 1.2, icon: '🛡️', eff: 'stun', desc: 'Pode atordoar (60%)', lv: 3 },
  battle_cry: { name: 'Grito de Guerra', mp: 20, type: 'buff', pow: 0, icon: '📯', buff: 'atk', buffAmt: 12, buffTurns: 3, desc: 'ATK+12 por 3 turnos', lv: 5 },
  whirlwind: { name: 'Redemoinho', mp: 35, type: 'physical', pow: 2.8, icon: '🌀', desc: 'Ataque giratório devastador', lv: 8 },
  fireball: { name: 'Bola de Fogo', mp: 18, type: 'magic', pow: 2.0, icon: '🔥', desc: 'Chamas destruidoras', lv: 1 },
  ice_shard: { name: 'Fragmento de Gelo', mp: 14, type: 'magic', pow: 1.4, icon: '❄️', eff: 'slow', desc: 'Desacelera inimigo (65%)', lv: 3 },
  thunder: { name: 'Raio Divino', mp: 28, type: 'magic', pow: 2.6, icon: '⚡', desc: 'Raio elétrico poderoso', lv: 5 },
  arcane_blast: { name: 'Explosão Arcana', mp: 45, type: 'magic', pow: 4.2, icon: '💥', desc: 'DEVASTAÇÃO MÁGICA', lv: 8 },
  backstab: { name: 'Esfaqueada', mp: 0, type: 'physical', pow: 1.8, icon: '🗡️', critB: 40, desc: 'Alto crítico garantido', lv: 1 },
  poison: { name: 'Veneno Mortal', mp: 15, type: 'physical', pow: 0.7, icon: '☠️', eff: 'poison', desc: 'Veneno por 3 turnos', lv: 3 },
  smoke_bomb: { name: 'Bomba de Fumaça', mp: 20, type: 'debuff', pow: 0, icon: '💨', debuff: 'def', debuffAmt: -15, debuffTurns: 3, desc: 'DEF inimigo -15 (3 turnos)', lv: 5 },
  shadow_strike: { name: 'Golpe Sombrio', mp: 35, type: 'physical', pow: 3.2, icon: '🌑', desc: 'Das sombras, devastação', lv: 8 },
  holy_strike: { name: 'Golpe Sagrado', mp: 18, type: 'magic', pow: 1.9, icon: '✨', desc: 'Poder divino puro', lv: 1 },
  heal: { name: 'Cura Sagrada', mp: 25, type: 'heal', pow: 1.8, icon: '💚', desc: 'Restaura HP com luz', lv: 3 },
  divine_shield: { name: 'Escudo Divino', mp: 30, type: 'buff', pow: 0, icon: '🛡️', buff: 'def', buffAmt: 18, buffTurns: 3, desc: 'DEF+18 por 3 turnos', lv: 5 },
  smite: { name: 'Punição Divina', mp: 45, type: 'magic', pow: 3.5, icon: '⚡', desc: 'O poder dos céus desce', lv: 8 }
};