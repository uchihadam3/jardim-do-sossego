// Everything that gives the garden a life of days and weeks: seasons, neighbours' orders, the daily surprise,
// little care jobs (weeds, pruning, fertiliser), achievements and Eliane's diary.
import * as THREE from 'three';
import { SPECIES, SPECIES_LIST } from './species.js';
import { ZONES, DECOR } from './world.js';
import { FRIENDS, heartsOf } from './visitor.js';

export const SEASONS = [
  { id: 0, name: 'Primavera', icon: 'spring', line: 'Tudo quer brotar.' },
  { id: 1, name: 'Verão', icon: 'summer', line: 'Dias longos e quentes.' },
  { id: 2, name: 'Outono', icon: 'autumn', line: 'Folhas douradas pelo chão.' },
  { id: 3, name: 'Inverno', icon: 'winter', line: 'Manhãs frescas e céu limpo.' },
];
export const SEASON_DAYS = 3; // real days per season

// Each neighbour has her own taste, so the orders vary: flowers for the table, herbs for tea, vegetables for the kitchen, plants in pots...
const flower = (sp) => !sp.veg && !sp.foliage && !sp.tree, potty = (sp) => sp.spots.some((t) => t === 'pot' || t === 'hang' || t === 'window');
const NEIGHBORS = [
  { n: 'Dona Lúcia', likes: (sp) => flower(sp) && sp.spots.includes('bed'), l: ['quer enfeitar a mesa do café.', 'vai receber as netas no domingo.', 'está montando um arranjo para a igreja.'] },
  { n: 'Seu Antônio', likes: (sp) => flower(sp), l: ['quer fazer uma surpresa para a esposa.', 'vai visitar um velho amigo.', 'precisa alegrar a barbearia.'] },
  { n: 'Bia', likes: (sp) => !!sp.veg || /morango|amora|framboesa|mirtilo|tomate/.test(sp.id), l: ['quer fazer uma salada colorida.', 'vai levar lanche para a escola.', 'está aprendendo a cozinhar com a mãe.'] },
  { n: 'Padaria da praça', likes: (sp) => !!sp.veg || flower(sp), l: ['quer flores frescas no balcão.', 'vai enfeitar a vitrine.', 'precisa de temperos para o pão de ervas.'] },
  { n: 'Tia Zezé', likes: (sp) => potty(sp), l: ['está preparando um chá da tarde.', 'quer perfumar a sala.', 'vai presentear a vizinha nova.'] },
  { n: 'Professor Henrique', likes: (sp) => !S0.mast || !(S0.mast[sp.id] > 3), l: ['quer mostrar as plantas para a turma.', 'está montando um herbário.', 'quer desenhar folhas e flores diferentes.'] },
  { n: 'Marina', likes: (sp) => flower(sp) && (sp.lvl >= 5 || /lavanda|rosa|camomila|calendula/.test(sp.id)), l: ['vai se casar no sábado!', 'quer flores para o ateliê.', 'está fazendo sabonetes artesanais.'] },
  { n: 'Seu Joaquim da feira', likes: (sp) => !!sp.veg, l: ['quer vender cestas na barraca.', 'precisa de enfeite para a banca.', 'diz que o que é da Eliane vende primeiro.'] },
  { n: 'Dona Cida', likes: (sp) => /hortela|camomila|erva|capim|alecrim|manjericao|melissa|lavanda|boldo|cidreira|tomilho|salvia|oregano/.test(sp.id) || (!!sp.veg && sp.lvl <= 6), l: ['quer fazer um chá caseiro.', 'está com saudade do quintal da mãe dela.', 'vai preparar um almoço para a família.'] },
  { n: 'Pedrinho', likes: (sp) => flower(sp) && sp.h >= 0.5, l: ['quer flores bem grandes para a mãe.', 'vai fazer um trabalho de ciências.', 'quer ver quem cresce mais alto.'] },
  { n: 'Ateliê da Lena', likes: (sp) => !!sp.foliage || potty(sp), l: ['quer folhagens para a vitrine.', 'vai pintar um quadro de plantas.', 'está arrumando um cantinho verde para as alunas.'] },
  { n: 'Floricultura da esquina', likes: (sp) => flower(sp), l: ['ficou sem estoque e pediu socorro.', 'tem um casamento grande para enfeitar.', 'quer flores que só o seu jardim tem.'] },
];
let S0 = null;

// goal list: tiers share an id prefix
const T = (id, name, desc, tiers, v) => tiers.map(([goal, r], i) => ({ id: id + i, name: tiers.length > 1 ? `${name} ${['I', 'II', 'III', 'IV'][i]}` : name, desc: desc.replace('#', goal), goal, r, v }));
export const ACH = [
  ...T('plant', 'Mãos na terra', 'Plante # mudas', [[10, 40], [60, 150], [250, 500]], (S) => S.stats.planted),
  ...T('water', 'Regador amigo', 'Regue # vezes', [[25, 40], [200, 150], [800, 500]], (S) => S.stats.watered),
  ...T('bloom', 'Jardim em flor', 'Veja # plantas florirem', [[10, 50], [80, 200], [400, 700]], (S) => S.stats.blooms),
  ...T('gift', 'Colheita de mimos', 'Recolha # presentes', [[20, 40], [250, 200], [1200, 700]], (S) => S.stats.collected),
  ...T('album', 'Colecionadora', 'Tenha # espécies no álbum', [[5, 50], [15, 150], [30, 400], [45, 900]], (S) => S.album.length),
  ...T('order', 'Querida da vizinhança', 'Entregue # pedidos', [[1, 30], [12, 200], [50, 600], [150, 1500]], (S) => S.stats.orders || 0),
  ...T('weed', 'Canteiro limpinho', 'Arranque # matinhos', [[5, 30], [50, 180], [200, 500]], (S) => S.stats.weeds || 0),
  ...T('prune', 'Tesoura afiada', 'Faça # podas', [[5, 30], [50, 180], [200, 500]], (S) => S.stats.prunes || 0),
  ...T('fert', 'Dedo verde', 'Use adubo # vezes', [[3, 30], [30, 200]], (S) => S.stats.fert || 0),
  ...T('streak', 'Visita querida', 'Abra a caixa de correio em # dias', [[3, 60], [7, 200], [21, 800]], (S) => S.daily.streak || 0),
  ...T('zone', 'Jardim que cresce', 'Abra # áreas novas', [[2, 80], [4, 300], [6, 1000]], (S) => S.zones.length - 1),
  ...T('decor', 'Capricho', 'Tenha # decorações no jardim', [[2, 60], [8, 300], [20, 900], [40, 2500]], (S) => S.decor.length + (S.items || []).length),
  ...T('friends', 'Boa vizinha', 'Some # corações de amizade com as vizinhas', [[2, 100], [6, 400], [12, 1200], [20, 4000]], (S) => FRIENDS.reduce((a, f) => a + heartsOf((S.friends || {})[f.n]), 0)),
  ...T('style', 'Estilosa', 'Tenha # peças no guarda-roupa', [[3, 80], [12, 400], [30, 1500], [70, 5000]], (S) => Object.keys(S.own || {}).length),
  ...T('beauty', 'Encanto', 'Chegue a # de beleza', [[150, 60], [600, 250], [2000, 900]], (S, G) => G.beauty()),
  ...T('hybrid', 'Jardineira curiosa', 'Descubra # raridades', [[1, 80], [5, 400], [14, 1500]], (S) => (S.hybrids || []).length),
  ...T('visit', 'Amiga dos bichos', 'Receba # visitantes diferentes', [[3, 80], [7, 400], [10, 1000]], (S) => (S.seen || []).length),
  ...T('season', 'O ano inteiro', 'Cuide do jardim em # estações', [[2, 100], [4, 500]], (S) => (S.seasonsSeen || []).length),
  ...T('album2', 'Enciclopédia viva', 'Tenha # espécies no álbum', [[80, 1500], [140, 3000], [220, 6000]], (S) => S.album.length),
  ...T('home', 'Lar, doce lar', 'Chegue a # de aconchego em casa', [[120, 80], [400, 400], [1200, 1500], [3500, 5000]], (S, G) => G.home.comfort()),
  ...T('rooms', 'Casa que cresce', 'Tenha # cômodos', [[3, 150], [6, 800], [9, 2500], [12, 6000]], (S) => S.house.rooms.length),
  ...T('furn', 'Decoradora', 'Tenha # móveis e enfeites em casa', [[28, 80], [60, 400], [120, 1500], [220, 4000]], (S) => S.house.items.length),
  ...T('inplants', 'Selva particular', 'Tenha # plantas dentro de casa', [[3, 60], [15, 400], [40, 1500], [90, 4000]], (S, G) => G.home.plants()),
  ...T('paper', 'De parede em parede', 'Tenha # papéis de parede e pisos', [[1, 100], [8, 600], [20, 2500]], (S) => S.house.ownW.length + S.house.ownF.length - 2),
  ...T('cook', 'Mão boa na cozinha', 'Prepare # pratos', [[1, 40], [25, 300], [120, 1200], [400, 4000]], (S) => S.stats.cooked || 0),
  ...T('recipes', 'Caderno cheio', 'Aprenda # receitas', [[5, 150], [20, 800], [40, 3000]], (S) => Object.keys(S.recipes || {}).length),
  ...T('prod', 'Do quintal para a mesa', 'Recolha # ovos, potes de mel e companhia', [[5, 60], [60, 500], [300, 2000]], (S) => S.stats.prod || 0),
  ...T('land', 'Sítio de respeito', 'Abra # áreas do terreno grande', [[1, 400], [4, 2000], [10, 10000]], (S) => S.zones.filter((z) => z >= 9).length),
  ...T('stars', 'Mestra jardineira', 'Ganhe # estrelas de mestre', [[5, 100], [40, 800], [150, 3000], [400, 10000]], (S, G) => G.starsTotal()),
  ...T('wish', 'Dia bem vivido', 'Realize # desejos do dia', [[3, 60], [30, 400], [150, 1500], [600, 5000]], (S) => S.stats.wishes || 0),
  ...T('harvest', 'Mesa farta', 'Faça # colheitas na horta', [[5, 50], [60, 400], [300, 1500], [1000, 5000]], (S) => S.stats.harvests || 0),
  ...T('nap', 'Soneca merecida', 'Tire # sonecas', [[1, 30], [15, 250]], (S) => S.stats.naps || 0),
  ...T('dance', 'Dona da pista', 'Dance # vezes ao som de música', [[1, 30], [20, 300]], (S) => S.stats.dances || 0),
];

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const DAILY = [
  { coins: 30 }, { adubo: 1 }, { coins: 60 }, { adubo: 2 }, { coins: 110 }, { adubo: 3 }, { coins: 260, adubo: 2, big: true },
];

export function attachSystems(G, { S, world, fx, audio, gardener, ui, addCoins, addXp, level, save }) {
  const sys = {};
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  // the garden's calendar only moves on days she actually visits: time away never skips a season
  const touchDay = () => { const k = dayKey(); if (S.dayKey !== k) { S.dayKey = k; S.days = (S.days || 0) + 1; } };
  const day = () => Math.max(0, (S.days || 1) - 1);

  // ---------- seasons ----------
  const seasonOv = new URLSearchParams(location.search).get('season');
  sys.season = () => { const d = seasonOv != null ? +seasonOv * SEASON_DAYS : day(), i = Math.floor(d / SEASON_DAYS) % 4; return { ...SEASONS[i], day: (d % SEASON_DAYS) + 1, of: SEASON_DAYS, left: SEASON_DAYS - (d % SEASON_DAYS) }; };
  sys.inSeason = (sp) => sp.loves != null && sp.loves.includes(sys.season().id);
  sys.growMul = (id, sp) => (sys.inSeason(sp) ? 1.5 : 1) * (world.spots[id].type === 'green' ? 2 : 1);
  sys.giftMul = (sp) => (sys.inSeason(sp) ? 1.5 : 1);

  // ---------- rarities: two different flowers blooming side by side may leave a special seed ----------
  const HYB = SPECIES_LIST.filter((s) => s.hybrid);
  sys.afterGift = (id) => {
    const p = S.plants[id], spot = world.spots[id]; if (!p || S.rare[id]) return;
    for (const oid in S.plants) { if (oid === String(id)) continue; const q = S.plants[oid], o = world.spots[oid];
      if (q.sp === p.sp || q.grown < SPECIES[q.sp].grow || !o.indoor !== !spot.indoor || o.pos.distanceTo(spot.pos) > 1.25) continue;
      const h = HYB.find((x) => !S.hybrids.includes(x.id) && x.hybrid.includes(p.sp) && x.hybrid.includes(q.sp) && !Object.values(S.rare).includes(x.id));
      if (h && Math.random() < 0.3) { S.rare[id] = h.id; ui.toast('Uma semente diferente apareceu entre as flores!', 'good'); audio.sfx('bloom', 0.7, 1.3); return; } }
  };
  sys.takeRare = (id) => { const hid = S.rare[id]; delete S.rare[id]; const h = SPECIES[hid]; if (!h || S.hybrids.includes(hid)) return;
    S.hybrids.push(hid); addXp(25); audio.sfx('levelup'); fx.burst(world.spots[id].pos, [0xffe680, 0xff9ab8, 0xb48af0, 0xffffff], 50, 1.4); ui.rare(h); sys.log(`Descobri uma raridade: ${h.name}.`); save(); };
  sys.hybrids = HYB;

  // ---------- diary ----------
  sys.log = (text) => { S.log.push({ d: day() + 1, t: text }); if (S.log.length > 60) S.log.shift(); };

  // ---------- neighbours' orders ----------
  // A neighbour only asks for what Eliane can really put in her basket:
  //  - plants she already has in the garden, in flower or close to it (adult plants of any kind, trees included, give presents);
  //  - or one new plant she can plant right now in a free place and see bloom within a few hours (never a tree, never something locked).
  const QUICK = 3 * 3600, SOON = 3 * 3600;
  const mineNow = () => { const m = {}; for (const id in S.plants) { const p = S.plants[id], sp = SPECIES[p.sp]; if (!sp || !world.spots[id]) continue; const e = (m[p.sp] ||= { n: 0, ok: 0 }); e.n++; if (p.grown >= sp.grow || sp.grow - p.grown <= SOON) e.ok++; } return m; };
  const newOk = (sp, free) => !!sp && sp.gift > 0 && !sp.tree && !sp.climber && sp.grow <= QUICK && (sp.price <= Math.max(60, S.coins) || (S.seedbox[sp.id] || 0) > 0) && G.plantable(sp, free);
  sys.available = () => { const free = G.freeSpots(), m = mineNow(); return SPECIES_LIST.filter((s) => (m[s.id] && m[s.id].ok) || newOk(s, free)); };
  // could this order still be filled? (plants can be taken out, levels and seasons change)
  sys.orderOk = (o, m = mineNow(), free = G.freeSpots()) => o.items.every((it) => { const sp = SPECIES[it.sp]; return !!sp && ((S.basket[it.sp] || 0) >= it.n || (m[it.sp] && m[it.sp].n > 0) || newOk(sp, free)); });
  // Three kinds of order:
  //  'now'    ready to deliver: only what is already in her basket (empties the basket, pays at once);
  //  'normal' one to three things, from the basket, from plants in flower, at most one new plant;
  //  'big'    a party, a wedding, the Sunday fair: four to six different things in larger amounts, paying much more.
  const BIG_WHY = ['vai dar uma festa no quintal.', 'tem um casamento para enfeitar no sábado.', 'vai montar a barraca da feira de domingo.', 'está organizando o almoço da família inteira.', 'vai fazer uma quermesse na praça.', 'precisa enfeitar o salão para um aniversário de 80 anos.'];
  sys.maxOrders = () => Math.min(6, 3 + Math.floor(level() / 4));
  const basketN = () => Object.values(S.basket).reduce((a, n) => a + (n > 0 ? n : 0), 0);
  const genOrder = (kind) => {
    S0 = S; const lvl = level(), m = mineNow(), free = G.freeSpots(), seen = (S.orderSeen ||= []);
    const reserved = {}; for (const o of S.orders) for (const it of o.items) reserved[it.sp] = (reserved[it.sp] || 0) + it.n;
    const spare = (id) => Math.max(0, (S.basket[id] || 0) - (reserved[id] || 0));
    const stock = Object.keys(S.basket).filter((id) => SPECIES[id] && spare(id) > 0);
    const ready = Object.keys(m).filter((id) => m[id].ok && SPECIES[id].gift > 0), fresh = SPECIES_LIST.filter((sp) => !m[sp.id] && newOk(sp, free)).map((sp) => sp.id);
    const known = [...new Set([...stock, ...ready])];
    if (!known.length && !fresh.length) return null;
    const full = basketN() >= 20;
    kind = kind || (stock.length >= 2 && Math.random() < (full ? 0.45 : 0.25) ? 'now' : lvl >= 3 && known.length >= 3 && Math.random() < (full ? 0.35 : 0.22) ? 'big' : 'normal');
    if (kind === 'now' && !stock.length) kind = 'normal'; if (kind === 'big' && known.length + Math.min(2, fresh.length) < 3) kind = 'normal';
    const busy = new Set(S.orders.map((o) => o.who)), pool = NEIGHBORS.filter((w) => !busy.has(w.n)), who = pick(pool.length ? pool : NEIGHBORS);
    const used = new Set(S.orders.flatMap((o) => o.items.map((it) => it.sp)));
    // her taste first, then things nobody asked for lately, so every order is a little different
    const choose = (ids) => { const a = ids.filter((id) => !used.has(id)); if (!a.length) return null; const liked = a.filter((id) => who.likes(SPECIES[id])), base = liked.length ? liked : a, novel = base.filter((id) => !seen.includes(id)); return pick(novel.length ? novel : base); };
    const rint = (lo, hi) => lo + Math.floor(Math.random() * (Math.max(lo, hi) - lo + 1));
    // how many she could gather: what is spare in the basket plus a few presents from each plant of it she has
    // big amounts, to use up what piles up in the basket: half or more of what is spare, plus a few presents per plant of it she has
    const qty = (id, lo, hi) => { const plants = (m[id] || {}).n || 0, sp = spare(id), top = Math.min(hi, sp + plants * 4); if (top < lo) return Math.max(1, top); return rint(Math.min(top, Math.max(lo, Math.ceil(sp * 0.5))), top); };
    const items = [];
    if (kind === 'now') { const n = Math.min(stock.length, rint(2, 2 + Math.floor(lvl / 4)), 5); for (let i = 0; i < n; i++) { const id = choose(stock); if (!id) break; used.add(id); const sp = spare(id); items.push({ sp: id, n: rint(Math.max(1, Math.ceil(sp * 0.6)), Math.min(sp, 20)) }); } }
    else if (kind === 'big') { const n = Math.min(6, rint(4, 4 + Math.floor(lvl / 6))); let news = Math.min(2, fresh.length, Math.random() < 0.6 ? 1 : 2);
      for (let i = 0; i < n; i++) { let id = null, isNew = false; if (news > 0 && (i >= n - news || !known.some((k) => !used.has(k)))) { id = choose(fresh); isNew = !!id; if (id) news--; } if (!id) id = choose(stock) || choose(ready); if (!id) { id = choose(fresh); isNew = !!id; } if (!id) break; used.add(id);
        items.push({ sp: id, n: isNew ? rint(2, 4) : qty(id, 5, Math.min(20, 10 + lvl)) }); } }
    else { const n = lvl < 3 ? rint(1, 2) : rint(1, 3 + (lvl >= 8 ? 1 : 0)); let wantNew = fresh.length > 0 && (!known.length || Math.random() < 0.4);
      for (let i = 0; i < n; i++) { let id = null, isNew = false; if (wantNew) { id = choose(fresh); isNew = !!id; wantNew = false; } if (!id) id = choose(Math.random() < 0.6 ? stock : ready) || choose(known); if (!id) break; used.add(id);
        items.push({ sp: id, n: isNew ? rint(2, 4) : qty(id, 3, Math.min(15, 8 + lvl)) }); } }
    if (!items.length) return null;
    S.orderSeen = [...items.map((it) => it.sp), ...seen].slice(0, 30);
    // the pay does not grow as fast as the amounts: the point of a big order is using up the basket, not getting rich
    const f = (n) => (n <= 3 ? n : 3 + (n - 3) * 0.35), value = items.reduce((a, it) => a + f(it.n) * SPECIES[it.sp].gift, 0), mult = kind === 'big' ? 2.8 : kind === 'now' ? 2.0 : 2.4;
    return { id: Date.now() + Math.floor(Math.random() * 100000), kind, who: who.n, why: kind === 'big' ? pick(BIG_WHY) : pick(who.l), items, coins: Math.round((value * mult + 12) / 5) * 5, xp: Math.round(items.reduce((a, it) => a + f(it.n), 0) * (kind === 'big' ? 7 : 5)), adubo: kind === 'big' ? 2 : Math.random() < 0.35 ? 1 : 0 };
  };
  // what is left in the basket after the orders can be sold at the little fair (for less than an order pays)
  sys.spare = () => { const reserved = {}; for (const o of S.orders) for (const it of o.items) reserved[it.sp] = (reserved[it.sp] || 0) + it.n; const out = {}; for (const id in S.basket) { const n = (S.basket[id] || 0) - (reserved[id] || 0); if (n > 0 && SPECIES[id]) out[id] = n; } return out; };
  sys.spareValue = () => { const sp = sys.spare(); let v = 0; for (const id in sp) v += sp[id] * SPECIES[id].gift; return Math.round(v * 0.5); };
  sys.sell = () => { const sp = sys.spare(), v = sys.spareValue(); if (!v) return 0; let n = 0; for (const id in sp) { S.basket[id] -= sp[id]; n += sp[id]; } addCoins(v); addXp(Math.ceil(v / 10)); S.stats.sold = (S.stats.sold || 0) + n; audio.sfx('coin', 0.8); fx.burst(world.things.orders.pos, [0xffe680, 0xffffff], 24, 1.1); ui.toast(`Vendeu ${n} ${n > 1 ? 'itens' : 'item'} na feirinha: +${v} moedas`, 'good'); sys.log(`Vendi ${n} coisas da cesta na feirinha.`); save(); return v; };
  // orders that can no longer be filled are quietly replaced by new ones
  let orderCheckT = 0;
  const tidyOrders = () => { const m = mineNow(), free = G.freeSpots(); let changed = false; S.orders = S.orders.map((o) => { if (sys.orderOk(o, m, free)) return o; changed = true; return genOrder(); }).filter(Boolean); if (changed) save(); };
  sys.canDeliver = (o) => o.items.every((it) => (S.basket[it.sp] || 0) >= it.n);
  sys.anyDeliverable = () => S.orders.some(sys.canDeliver);
  sys.deliver = (id) => {
    const o = S.orders.find((x) => x.id === id); if (!o || !sys.canDeliver(o)) return false;
    for (const it of o.items) S.basket[it.sp] -= it.n;
    S.orders = S.orders.filter((x) => x !== o); S.stats.orders = (S.stats.orders || 0) + 1; S.adubo += o.adubo;
    addCoins(o.coins); addXp(o.xp); audio.sfx('levelup', 0.7); gardener.play('cheer', 1.4);
    fx.burst(world.things.orders.pos, [0xffe680, 0xff9ab8, 0xffffff, 0xb8f0a0], 40, 1.4);
    ui.toast(`${o.who} adorou! +${o.coins} moedas${o.adubo ? ' e 1 adubo' : ''}`, 'good'); sys.log(`Entreguei flores para ${o.who}.`);
    S.orderT = Math.min(S.orderT || Infinity, Date.now() + 90 * 1000); save(); return true;
  };
  sys.dismiss = (id) => { S.orders = S.orders.filter((x) => x.id !== id); S.orderT = Math.min(S.orderT || Infinity, Date.now() + 3 * 60000); save(); };

  // ---------- daily surprise ----------
  sys.dailyReady = () => S.daily.last !== dayKey();
  sys.claimDaily = () => {
    if (!sys.dailyReady()) return null;
    S.daily.streak += 1; S.daily.last = dayKey(); // cozy: a missed day never resets anything S.daily.best = Math.max(S.daily.best || 0, S.daily.streak);
    const r = DAILY[(S.daily.streak - 1) % 7], coins = r.coins ? Math.round(r.coins * (1 + level() * 0.2)) : 0;
    if (coins) addCoins(coins); if (r.adubo) S.adubo += r.adubo;
    audio.sfx(r.big ? 'levelup' : 'bloom'); fx.burst(world.things.mail.pos, [0xffe680, 0xff9ab8, 0x9ad8ff], r.big ? 60 : 24, 1.2);
    sys.log(`Presente do dia ${S.daily.streak}: ${coins ? coins + ' moedas' : ''}${coins && r.adubo ? ' e ' : ''}${r.adubo ? r.adubo + ' adubo' : ''}.`); save();
    return { streak: S.daily.streak, coins, adubo: r.adubo || 0 };
  };

  // ---------- wishes of the day: three small things to do, new on every day she visits, for ever ----------
  const lv = () => level(), has = (z) => S.zones.includes(z);
  // Each wish is something she can do right now (ok), measured as progress since the morning (v - base).
  // Wishes about one plant carry it in w.sp; wishes about a kind of place in w.t.
  const adults = () => Object.keys(S.plants).filter((id) => S.plants[id].grown >= (SPECIES[S.plants[id].sp] || {}).grow);
  const growingN = () => Object.keys(S.plants).length - adults().length;
  const thirsty = () => Object.keys(S.plants).some((id) => { const sp = SPECIES[S.plants[id].sp]; return sp && (sp.thirst ?? 1) > 0 && !world.spots[id].indoor && world.spots[id].type !== 'pond' && world.spots[id].type !== 'green'; });
  const pickNew = (free, filter = () => true) => { const all = SPECIES_LIST.filter((sp) => !sp.tree && filter(sp) && G.plantable(sp, free) && (sp.price <= S.coins || (S.seedbox[sp.id] || 0) > 0)), fresh = all.filter((sp) => !(S.plantedBy[sp.id] > 0) && !S.album.includes(sp.id)); return pick(fresh.length ? fresh : all); };
  const PLACE_W = { pot: 'num vaso', hang: 'num vaso suspenso', window: 'numa jardineira da janela', pond: 'no lago', arch: 'num arco', veg: 'na horta', green: 'na estufa', tree: 'no lugar de uma árvore', casa: 'num vaso dentro de casa' };
  const freeTypes = (free) => { const ts = new Set(); for (const sp of free) ts.add(sp.indoor ? 'casa' : sp.type); return [...ts].filter((t) => PLACE_W[t]); };
  const WISH = {
    // in the garden
    plant: { g: 'plantar', t: (n) => `Plante ${n} mudas`, v: () => S.stats.planted, n: () => Math.min(3 + Math.floor(lv() / 3), G.freeSpots().length), ok: () => G.freeSpots().length >= 2 },
    kinds: { g: 'plantar', t: (n) => `Plante ${n} espécies diferentes`, v: (w) => Object.keys(S.plantedBy).filter((k) => S.plantedBy[k] > ((w.pb || {})[k] || 0)).length, n: () => 2 + Math.floor(Math.random() * 2), ok: () => G.freeSpots().length >= 3 && lv() >= 2, init: (w) => { w.pb = { ...S.plantedBy }; } },
    plantSp: { g: 'plantar', t: (n, w) => `Plante ${SPECIES[w.sp].name}`, v: (w) => S.plantedBy[w.sp] || 0, n: () => 1, ok: () => G.freeSpots().length > 0, init: (w) => { const sp = pickNew(G.freeSpots()); if (!sp) return false; w.sp = sp.id; }, w: 1.2 },
    season: { g: 'plantar', t: () => `Plante uma flor da estação (${sys.season().name.toLowerCase()})`, v: (w) => (w.list || []).reduce((a, id) => a + (S.plantedBy[id] || 0), 0), n: () => 1, ok: () => G.freeSpots().length > 0,
      init: (w) => { const free = G.freeSpots(); w.list = SPECIES_LIST.filter((sp) => !sp.tree && sys.inSeason(sp) && G.plantable(sp, free) && sp.price <= S.coins).map((sp) => sp.id); if (!w.list.length) return false; } },
    place: { g: 'plantar', t: (n, w) => `Plante algo ${PLACE_W[w.t]}`, v: (w) => S.plantedType[w.t] || 0, n: () => 1, init: (w) => { const ts = freeTypes(G.freeSpots()).filter((t) => t !== 'tree' || S.coins >= 120); if (!ts.length) return false; w.t = pick(ts); } },
    tree: { g: 'plantar', t: () => 'Plante uma árvore', v: () => S.plantedType.tree || 0, n: () => 1, ok: () => G.freeSpots().some((s) => s.type === 'tree') && SPECIES_LIST.some((sp) => sp.tree && sp.lvl <= lv() && sp.price <= S.coins), w: 1.4 },
    album: { g: 'plantar', t: () => 'Faça florir uma espécie nova para o álbum', v: () => S.album.length, n: () => 1, ok: () => S.album.length > 2 && !!pickNew(G.freeSpots(), (sp) => !S.album.includes(sp.id) && sp.grow <= 4 * 3600), w: 1.6 },
    // looking after it
    water: { g: 'cuidar', t: (n) => `Regue ${n} vezes`, v: () => S.stats.watered, n: () => 3 + Math.min(6, Math.floor(lv() / 2)), ok: () => !S.upg.includes('sprinkler') && thirsty() },
    collect: { g: 'colher', t: (n) => `Recolha ${n} presentes das plantas`, v: () => S.stats.collected, n: () => Math.max(3, Math.min(5 + lv() * 2, adults().length * 3)), ok: () => adults().length > 0 },
    collectSp: { g: 'colher', t: (n, w) => `Recolha ${n} presentes de ${SPECIES[w.sp].name}`, v: (w) => S.mast[w.sp] || 0, n: (w) => Math.min(4, 1 + (w.cnt || 1)), ok: () => adults().length > 0,
      init: (w) => { const ids = adults().map((id) => S.plants[id].sp), sp = pick(ids); if (!sp) return false; w.sp = sp; w.cnt = ids.filter((x) => x === sp).length; } },
    bloom: { g: 'cuidar', t: (n) => `Veja ${n} plantas desabrocharem`, v: () => S.stats.blooms, n: () => Math.max(1, Math.min(2 + Math.floor(lv() / 3), growingN())), ok: () => S.stats.blooms > 0 && growingN() > 0 },
    weed: { g: 'cuidar', t: (n) => `Arranque ${n} matinhos`, v: () => S.stats.weeds || 0, n: () => Math.min(2, count(S.weeds)), ok: () => count(S.weeds) > 0 },
    prune: { g: 'cuidar', t: () => 'Faça uma poda numa flor cansada', v: () => S.stats.prunes || 0, n: () => 1, ok: () => count(S.wilt) > 0 },
    fert: { g: 'cuidar', t: () => 'Use adubo numa planta que está crescendo', v: () => S.stats.fert || 0, n: () => 1, ok: () => S.adubo > 0 && (growingN() > 0 || G.freeSpots().length > 0) },
    harvest: { g: 'colher', t: (n) => `Faça ${n} colheitas na horta`, v: () => S.stats.harvests || 0, n: () => 1 + Math.floor(Math.random() * 2), ok: () => Object.keys(S.plants).some((id) => (SPECIES[S.plants[id].sp] || {}).crop) || (has(7) && G.freeSpots().some((s) => s.type === 'veg')), w: 1.3 },
    star: { g: 'colher', t: () => 'Ganhe uma estrela de mestre com alguma planta', v: () => G.starsTotal(), n: () => 1, ok: () => adults().some((id) => { const k = S.plants[id].sp, m = S.mast[k] || 0, next = (G.STAR || [10, 40, 120]).find((x) => x > m); return next != null && next - m <= 6; }), w: 1.6 },
    prod: { g: 'colher', t: (n) => `Recolha ${n} vezes o que a criação deixou`, v: () => S.stats.prod || 0, n: () => 2, ok: () => (S.stats.prod || 0) > 0 },
    // people
    order: { g: 'gente', t: () => 'Entregue um pedido na banquinha', v: () => S.stats.orders || 0, n: () => 1, ok: () => S.orders.length > 0, w: 1.4 },
    chat: { g: 'gente', t: () => 'Converse com uma vizinha que vier visitar', v: () => S.stats.chats || 0, n: () => 1, ok: () => Object.keys(S.friends || {}).length > 0 },
    gift: { g: 'gente', t: () => 'Dê um presente da cesta para uma vizinha', v: () => S.stats.gifts || 0, n: () => 1, ok: () => Object.keys(S.friends || {}).length > 0 && Object.values(S.basket).some((n) => n > 0), w: 1.2 },
    // the house
    cook: { g: 'casa', t: () => 'Prepare um prato no fogão', v: () => S.stats.cooked || 0, n: () => 1, ok: () => S.house.rooms.includes('cozinha') && (Object.values(S.basket).some((n) => n > 0) || adults().length > 0), w: 1.4 },
    furn: { g: 'casa', t: () => 'Coloque algo novo dentro de casa', v: () => S.stats.furn || 0, n: () => 1, ok: () => (S.stats.visits || 0) > 0 },
    inplant: { g: 'casa', t: () => 'Plante alguma coisa dentro de casa', v: () => S.stats.inplant || 0, n: () => 1, ok: () => (S.stats.visits || 0) > 0 && G.freeSpots().some((s) => s.indoor) },
    rest: { g: 'casa', t: () => 'Descanse: sente-se um pouco ou tire uma soneca', v: () => (S.stats.sits || 0) + (S.stats.naps || 0), n: () => 1, ok: () => (S.stats.visits || 0) > 0, w: 0.7 },
    upstairs: { g: 'casa', t: () => 'Suba a escada até o andar de cima', v: () => S.stats.stairs || 0, n: () => 1, ok: () => S.house.rooms.includes('hall2'), w: 0.7 },
    // just for fun
    dress: { g: 'mimo', t: () => 'Troque a roupa ou o cabelo da Eliane', v: () => S.stats.dress || 0, n: () => 1, ok: () => true, w: 0.8 },
    photo: { g: 'mimo', t: () => 'Tire uma foto do jardim (botão da câmera)', v: () => S.stats.photos || 0, n: () => 1, ok: () => true, w: 0.7 },
    deco: { g: 'mimo', t: () => 'Coloque um enfeite novo no jardim', v: () => S.stats.deco || 0, n: () => 1, ok: () => Object.values(S.stored || {}).some((n) => n > 0) || S.coins >= 60 },
  };
  // three wishes from three different kinds of thing, not the same as yesterday when there is a choice
  const newWishes = () => { const prev = new Set((S.wishes && S.wishes.list || []).map((w) => w.k)), groups = new Set(), list = [];
    let keys = Object.keys(WISH).filter((k) => !WISH[k].ok || WISH[k].ok()); const fresh = keys.filter((k) => !prev.has(k)); if (fresh.length >= 5) keys = fresh;
    while (list.length < 3 && keys.length) { const k = keys.splice(Math.floor(Math.random() * keys.length), 1)[0], d = WISH[k]; if (groups.has(d.g) && keys.some((x) => !groups.has(WISH[x].g))) continue;
      const w = { k }; if (d.init && d.init(w) === false) continue; w.goal = Math.max(1, d.n(w)); w.base = d.v(w); w.r = Math.round(((16 + lv() * 6) * (d.w || 1)) / 5) * 5; list.push(w); groups.add(d.g); }
    S.wishes = { day: S.dayKey, list, bonus: false }; };
  sys.wishes = () => { if (S.stats.planted < 3) return []; if (!S.wishes || S.wishes.day !== S.dayKey || !Array.isArray(S.wishes.list)) newWishes();
    return S.wishes.list.filter((w) => WISH[w.k] && (!w.sp || SPECIES[w.sp])).map((w) => ({ text: WISH[w.k].t(w.goal, w), val: Math.max(0, Math.min(w.goal, WISH[w.k].v(w) - w.base)), goal: w.goal, r: w.r, done: !!w.done })); };
  const checkWishes = () => { const list = sys.wishes(); if (!list.length) return; let all = true; S.wishes.list.filter((w) => WISH[w.k] && (!w.sp || SPECIES[w.sp])).forEach((w, i) => { const q = list[i]; if (!q) return; if (!w.done && q.val >= q.goal) { w.done = true; addCoins(w.r); S.stats.wishes = (S.stats.wishes || 0) + 1; audio.sfx('buy', 0.7); ui.toast(`Desejo do dia realizado: +${w.r} moedas`, 'good'); save(); } if (!w.done) all = false; });
    if (all && !S.wishes.bonus) { S.wishes.bonus = true; const c = 40 + lv() * 12; addCoins(c); S.adubo += 1; S.stats.wishDays = (S.stats.wishDays || 0) + 1; audio.sfx('levelup', 0.7); ui.toast(`Os três desejos de hoje! Presente: +${c} moedas e 1 adubo. Amanhã tem mais.`, 'good'); save(); } };

  // ---------- little care jobs ----------
  let weedT = rnd(240, 420), wiltT = rnd(420, 700);
  const count = (o) => Object.keys(o).length;
  const spawnWeed = () => { const c = Object.keys(S.plants).filter((id) => !S.weeds[id] && !world.spots[id].indoor && ['bed', 'pot', 'tree', 'veg'].includes(world.spots[id].type)); if (c.length && count(S.weeds) < 4) S.weeds[pick(c)] = 1; };
  const spawnWilt = () => { const c = Object.keys(S.plants).filter((id) => { const p = S.plants[id], sp = SPECIES[p.sp]; return !S.wilt[id] && !p.ready && p.grown >= sp.grow && !sp.tree && !sp.foliage && world.spots[id].type !== 'pond'; }); if (c.length && count(S.wilt) < 3) S.wilt[pick(c)] = 1; };

  // ---------- achievements ----------
  let achT = 2;
  const checkAch = () => { for (const a of ACH) { if (S.ach[a.id]) continue; if (a.v(S, G) >= a.goal) { S.ach[a.id] = 1; addCoins(a.r); audio.sfx('levelup', 0.8); ui.achievement(a); sys.log(`Conquista: ${a.name}.`); save(); break; } } };

  sys.tick = (dt) => {
    orderCheckT -= dt; if (orderCheckT < 0) { orderCheckT = 12; tidyOrders(); }
    // orders trickle in
    if (S.stats.collected > 0 && S.orders.length < sys.maxOrders() && Date.now() >= (S.orderT || 0)) { const o = genOrder(); if (o) { S.orders.push(o); if (S.orders.length === 1 && !S.tips.order) { S.tips.order = 1; ui.toast('Chegou um pedido na banquinha de flores!', 'info'); } else if (o.kind === 'big') ui.toast(`${o.who} fez uma encomenda grande na banquinha!`, 'info'); }
      S.orderT = Date.now() + (basketN() >= 20 ? 2 : 5 + Math.random() * 4) * 60000; } // a full basket brings customers faster
    weedT -= dt; if (weedT < 0) { weedT = rnd(420, 720); spawnWeed(); }
    wiltT -= dt; if (wiltT < 0) { wiltT = rnd(600, 960); spawnWilt(); }
    achT -= dt; if (achT < 0) { achT = 1.5; checkAch(); touchDay(); checkWishes(); }
    const se = sys.season(); if (!S.seasonsSeen.includes(se.id)) { S.seasonsSeen.push(se.id); if (S.seasonsSeen.length > 1) { ui.toast(`Chegou ${se.id === 1 ? 'o' : se.id === 2 ? 'o' : se.id === 3 ? 'o' : 'a'} ${se.name.toLowerCase()}! ${se.line}`, 'good'); sys.log(`Começou ${se.name.toLowerCase()}.`); } }
  };
  sys.init = (away) => {
    touchDay();
    for (const id in S.weeds) if (!S.plants[id]) delete S.weeds[id];
    for (const id in S.wilt) if (!S.plants[id]) delete S.wilt[id];
    for (let i = 0; i < (away > 8 * 3600 ? 3 : away > 3 * 3600 ? 2 : away > 1800 ? 1 : 0); i++) spawnWeed();
    tidyOrders();
    if (away > 600) while (S.stats.collected > 0 && S.orders.length < sys.maxOrders()) { const o = genOrder(); if (!o) break; S.orders.push(o); }
  };
  sys.genOrder = genOrder; sys.newWishes = newWishes; sys.tidyOrders = tidyOrders; sys.WISH = WISH; // used by the tests
  G.sys = sys;
  return sys;
}
