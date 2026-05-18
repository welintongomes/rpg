export const WEAPONS = [
  { id: 'dagger', name: 'Adaga de Ferro', icon: '🗡️', type: 'weapon', atk: 8, price: 100, desc: 'Arma básica e rápida' },
  { id: 'sword', name: 'Espada de Aço', icon: '⚔️', type: 'weapon', atk: 18, price: 300, desc: 'Espada equilibrada' },
  { id: 'axe', name: 'Machado de Guerra', icon: '🪓', type: 'weapon', atk: 28, price: 620, desc: 'Dano bruto devastador' },
  { id: 'staff', name: 'Cajado Arcano', icon: '🪄', type: 'weapon', atk: 14, mp: 25, price: 400, desc: 'Amplifica magia', mp_power: 0.6 },
  { id: 'katana', name: 'Katana Sombria', icon: '⚔️', type: 'weapon', atk: 36, crit: 15, price: 950, desc: 'Velocidade e precisão' },
  { id: 'legendary', name: '⚡ Lâmina Lendária', icon: '⚡', type: 'weapon', atk: 58, crit: 12, spd: 5, price: 2800, desc: 'Arma dos heróis lendários' }
];

export const ARMORS = [
  { id: 'cloth', name: 'Roupa de Tecido', icon: '👘', type: 'armor', def: 5, price: 80, desc: 'Proteção mínima' },
  { id: 'leather', name: 'Armadura de Couro', icon: '🥋', type: 'armor', def: 14, price: 260, desc: 'Leve e resistente' },
  { id: 'chainmail', name: 'Cota de Malha', icon: '🦺', type: 'armor', def: 25, price: 520, desc: 'Equilíbrio perfeito' },
  { id: 'plate', name: 'Armadura de Placas', icon: '🛡️', type: 'armor', def: 40, price: 1050, desc: 'Máxima proteção' },
  { id: 'dragon_scale', name: '🐲 Escamas de Dragão', icon: '🐲', type: 'armor', def: 58, hp: 35, price: 2400, desc: 'Resistência dracônica' }
];

export const ACCESSORIES = [
  { id: 'ring_hp', name: 'Anel de Vida', icon: '💍', type: 'accessory', hp: 35, price: 220, desc: 'HP máx +35' },
  { id: 'mana_crystal', name: 'Cristal de Mana', icon: '💎', type: 'accessory', mp: 35, price: 220, desc: 'MP máx +35' },
  { id: 'speed_boots', name: 'Botas Velozes', icon: '👟', type: 'accessory', spd: 9, price: 260, desc: 'Velocidade +9' },
  { id: 'crit_stone', name: 'Pedra Crítica', icon: '🔮', type: 'accessory', crit: 14, price: 320, desc: 'Crítico +14%' },
  { id: 'power_amulet', name: '⚡ Amuleto do Poder', icon: '⚡', type: 'accessory', atk: 11, def: 11, price: 850, desc: 'ATK+11 DEF+11' }
];

export const POTIONS = [
  { id: 'pot_sm', name: 'Poção Pequena', icon: '🧪', type: 'potion', healHP: 55, price: 50, desc: 'Restaura 55 HP' },
  { id: 'pot_md', name: 'Poção de Cura', icon: '🍶', type: 'potion', healHP: 130, price: 130, desc: 'Restaura 130 HP' },
  { id: 'pot_lg', name: 'Super Poção', icon: '💉', type: 'potion', healHP: 320, price: 300, desc: 'Restaura 320 HP' },
  { id: 'mana_pot', name: 'Poção de Mana', icon: '🔵', type: 'potion', healMP: 65, price: 110, desc: 'Restaura 65 MP' },
  { id: 'elixir', name: '✨ Elixir Supremo', icon: '✨', type: 'potion', healHP: 9999, healMP: 9999, price: 650, desc: 'Restaura HP e MP totalmente' },
  { id: 'antidote', name: 'Antídoto', icon: '💊', type: 'potion', curePoison: 1, price: 65, desc: 'Cura veneno' }
];

export const MATERIALS = [
  { id: 'mat_scrap', name: 'Fragmento Metálico', icon: '⚙️', type: 'material', desc: 'Usado para melhorar atributos físicos.' },
  { id: 'mat_essence', name: 'Essência Sombria', icon: '🌌', type: 'material', desc: 'Usado para melhorar magia e atributos mágicos.' },
  { id: 'mat_boss', name: 'Núcleo de Chefe', icon: '🔥', type: 'material', desc: 'Material raríssimo de pura energia.' }
];