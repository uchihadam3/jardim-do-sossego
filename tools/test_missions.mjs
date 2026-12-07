// Every mission must be something she can really do: neighbours' orders, wishes of the day, and they must vary.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.text().startsWith('R5')) console.log(m.text().slice(0, 900)); }); p.setDefaultTimeout(120000);
const ok = (n, c, x = '') => console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x);
await p.goto('http://localhost:8765/local.html?q=baixa&nointro=1'); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
await p.evaluate(() => { window.__game.game.save = () => {}; localStorage.clear(); }); await p.reload(); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
await p.evaluate(() => { window.__game.game.save = () => {}; }); await p.click('#start'); await p.waitForTimeout(2000);
// three moments of a garden: just started, a few areas and a house, a big garden
const stages = [
  { name: 'início', xp: 600, zones: [0, 1], plant: [['margarida', 'bed', 3, true], ['tagetes', 'bed', 1, false]], coins: 300 },
  { name: 'meio', xp: 9000, zones: [0, 1, 2, 3, 7], plant: [['rosa_vermelha', 'bed', 2, true], ['lavanda', 'bed', 1, true], ['alface', 'veg', 3, true], ['ninfeia', 'pond', 1, true], ['ipe_amarelo', 'tree', 1, false]], coins: 4000 },
  { name: 'grande', xp: 300000, zones: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15], plant: [['girassol', 'bed', 4, true], ['tomate', 'veg', 4, true], ['samambaia', 'hang', 2, true], ['ipe_rosa', 'tree', 1, true], ['manjericao', 'pot', 2, true]], coins: 90000 },
];
for (const st of stages) {
  const r = await p.evaluate((st) => { const g = window.__game, S = g.state, G = g.game, sys = G.sys, SP = Object.fromEntries(g.SPECIES_LIST.map((s) => [s.id, s]));
    S.xp = st.xp; S.coins = st.coins; S.quest = 999; for (const z of st.zones) if (!S.zones.includes(z)) { S.zones.push(z); g.world.setZone(z, true); }
    for (const id of Object.keys(S.plants)) { delete S.plants[id]; } S.stats.collected = 40; S.stats.planted = 10; S.stats.blooms = 5; S.stats.visits = 2; S.friends = { 'Bia': 3 }; S.basket = { margarida: 2 };
    for (const [sp, type, n, adult] of st.plant) { let k = 0; for (const s of g.world.spots) { if (k >= n) break; if (s.indoor || s.type !== type || !S.zones.includes(s.zone) || S.plants[s.id]) continue; S.plants[s.id] = { sp, seed: 3, grown: adult ? SP[sp].grow : 10, wet: 9999, giftT: 0, ready: false }; k++; } }
    const mine = new Set(Object.values(S.plants).map((q) => q.sp)), free = G.freeSpots(), bad = [], seenSp = new Set(), seenWho = new Set(); let n = 0, trees = 0;
    for (let i = 0; i < 40; i++) { S.orders = []; const o = sys.genOrder(); if (!o) continue; n++; seenWho.add(o.who);
      for (const it of o.items) { const sp = SP[it.sp]; seenSp.add(it.sp); if (sp.tree) trees++;
        const fine = mine.has(it.sp) || (!sp.tree && !sp.climber && sp.grow <= 3 * 3600 && G.plantable(sp, free)); if (!fine) bad.push(it.sp); } }
    // wishes for twelve different days
    const wbad = [], kinds = new Set(), texts = new Set(); let three = 0;
    for (let d = 0; d < 12; d++) { S.dayKey = 'x' + d + st.name; S.wishes = null; const ws = sys.wishes(); if (ws.length === 3) three++; const groups = new Set();
      if (ws.length !== S.wishes.list.length) { wbad.push('mismatch ' + JSON.stringify(S.wishes.list) + ' ' + ws.length); continue; }
      S.wishes.list.forEach((w, i) => { kinds.add(w.k); texts.add(ws[i].text); const D = sys.WISH[w.k]; groups.add(D.g); if (D.ok && !D.ok()) wbad.push(w.k + ':not ok');
        if (w.k === 'plantSp' && !(G.plantable(SP[w.sp], free) && !SP[w.sp].tree)) wbad.push('plantSp:' + w.sp);
        if (w.k === 'place' && !free.some((s) => (s.indoor ? 'casa' : s.type) === w.t)) wbad.push('place:' + w.t);
        if (w.k === 'collectSp' && !Object.values(S.plants).some((q) => q.sp === w.sp && q.grown >= SP[q.sp].grow)) wbad.push('collectSp:' + w.sp);
        if (ws[i].val >= ws[i].goal) wbad.push(w.k + ':already done'); });
      if (groups.size < Math.min(3, S.wishes.list.length)) wbad.push('same kind twice'); }
    return { n, bad, trees, mineTrees: [...mine].filter((id) => SP[id].tree), species: seenSp.size, who: seenWho.size, wbad, kinds: [...kinds], texts: texts.size, three }; }, st);
  ok(`${st.name}: every order asks for a plant she has or can plant now and see bloom soon`, r.n >= 30 && !r.bad.length, JSON.stringify({ n: r.n, bad: r.bad.slice(0, 6) }));
  ok(`${st.name}: no tree is asked for unless she has that tree`, r.trees === 0 || r.mineTrees.length > 0, JSON.stringify({ trees: r.trees, mine: r.mineTrees }));
  ok(`${st.name}: orders vary`, r.species >= (st.name === 'início' ? 3 : 8) && r.who >= 6, JSON.stringify({ species: r.species, who: r.who }));
  ok(`${st.name}: every wish of the day can be done, from three kinds of thing`, !r.wbad.length && r.three >= 10, JSON.stringify({ bad: r.wbad.slice(0, 6), three: r.three }));
  ok(`${st.name}: wishes vary from day to day`, r.kinds.length >= (st.name === 'início' ? 7 : 11) && r.texts >= 14, JSON.stringify({ kinds: r.kinds.length, texts: r.texts, list: r.kinds.join(',') }));
}
// a basket full of presents: many orders, big ones, ready-to-deliver ones, and the rest can be sold
const r4 = await p.evaluate(() => { const g = window.__game, S = g.state, sys = g.game.sys, SP = Object.fromEntries(g.SPECIES_LIST.map((s) => [s.id, s]));
  S.basket = { girassol: 14, tomate: 12, manjericao: 9, samambaia: 6, margarida: 11, lavanda: 5, alface: 7 }; const kinds = {}, sizes = [], coins = []; let bad = 0, nowOk = 0, nowN = 0;
  for (let i = 0; i < 60; i++) { S.orders = []; const o = sys.genOrder(); if (!o) continue; kinds[o.kind] = (kinds[o.kind] || 0) + 1; sizes.push(o.items.length); coins.push(o.coins);
    if (o.kind === 'now') { nowN++; if (sys.canDeliver(o)) nowOk++; } if (!sys.orderOk(o)) bad++; }
  S.orders = []; S.orderT = 0; for (let i = 0; i < 10 && S.orders.length < sys.maxOrders(); i++) { const o = sys.genOrder(); if (o) S.orders.push(o); }
  const many = S.orders.length, big = sys.genOrder('big'); S.orders.push(big); const spare = sys.spareValue(), c0 = S.coins, sold = sys.sell(), reservedKept = S.orders.every((o) => o.items.every((it) => (S.basket[it.sp] || 0) >= Math.min(it.n, 0) )); const left = sys.spareValue();
  const keep = S.orders, bk = { ...S.basket }; S.basket = { girassol: 14, tomate: 12, manjericao: 9, samambaia: 6, margarida: 11, lavanda: 5, alface: 7 }; const amounts = []; for (let i = 0; i < 40; i++) { S.orders = []; const o = sys.genOrder(); if (o) { amounts.push(...o.items.map((it) => it.n)); } }
  const perItem = []; for (let i = 0; i < 40; i++) { S.orders = []; const o = sys.genOrder(); if (o) { const v = o.items.reduce((a, it) => a + it.n * SP[it.sp].gift, 0); perItem.push(o.coins / v); } } S.orders = keep; S.basket = bk;
  return { avgAmount: +(amounts.reduce((a, b) => a + b, 0) / amounts.length).toFixed(1), maxAmount: Math.max(...amounts), payRatio: +(perItem.reduce((a, b) => a + b, 0) / perItem.length).toFixed(2), kinds, maxItems: Math.max(...sizes), avgItems: +(sizes.reduce((a, b) => a + b, 0) / sizes.length).toFixed(1), maxCoins: Math.max(...coins), bad, nowN, nowOk, many, max: sys.maxOrders(), bigItems: big && big.items.length, bigN: big && big.items.reduce((a, it) => a + it.n, 0), spare, sold, gain: S.coins - c0, left }; });
ok('with a full basket she is asked for big amounts (ten, fifteen of a thing)', r4.avgAmount >= 5 && r4.maxAmount >= 10, JSON.stringify({ avg: r4.avgAmount, max: r4.maxAmount }));
ok('…without the pay growing at the same rate', r4.payRatio < 2.0, JSON.stringify({ coinsPerPresentValue: r4.payRatio }));
ok('a full basket brings all kinds of order: ready to deliver, normal and big', r4.kinds.now > 5 && r4.kinds.normal > 5 && r4.kinds.big > 5 && !r4.bad, JSON.stringify(r4.kinds));
ok('ready-to-deliver orders can be delivered at once', r4.nowN > 0 && r4.nowOk === r4.nowN, JSON.stringify({ now: r4.nowN, ok: r4.nowOk }));
ok('big orders ask for four or more different things, in larger amounts', r4.bigItems >= 4 && r4.bigN >= 12 && r4.maxItems >= 4, JSON.stringify({ items: r4.bigItems, total: r4.bigN, avg: r4.avgItems, maxCoins: r4.maxCoins }));
ok('several orders wait at the stall at once (up to six)', r4.many >= 4 && r4.many <= r4.max && r4.max === 6, JSON.stringify({ many: r4.many, max: r4.max }));
ok('what is left over is sold at the fair, keeping what the orders need', r4.sold > 0 && r4.gain === r4.sold && r4.left === 0, JSON.stringify({ spare: r4.spare, sold: r4.sold, gain: r4.gain, left: r4.left }));
const r5 = await p.evaluate(() => { const g = window.__game, S = g.state, sys = g.game.sys; g.ui.orders(); const m = document.querySelector('#modal'); return { big: !!m.querySelector('.order.big .o-tag'), cards: m.querySelectorAll('.order').length }; });
ok('the stall shows the big order with its tag', r5.big && r5.cards >= 6, JSON.stringify(r5)); await p.evaluate(() => window.__game.ui.closeModal());
// an old impossible order (a tree she does not have) is replaced
const r2 = await p.evaluate(() => { const g = window.__game, S = g.state, sys = g.game.sys; for (const id of Object.keys(S.plants)) if (S.plants[id].sp === 'ipe_amarelo') delete S.plants[id];
  S.orders = [{ id: 1, who: 'Dona Lúcia', why: 'x', items: [{ sp: 'ipe_amarelo', n: 2 }], coins: 10, xp: 1, adubo: 0 }]; sys.tidyOrders(); return { n: S.orders.length, items: S.orders.map((o) => o.items.map((i) => i.sp).join('+')) }; });
ok('an old order for a tree she does not have is swapped for one she can do', !r2.items.join().includes('ipe_amarelo'), JSON.stringify(r2));
// the stall shows where to plant something she does not have yet
const r3 = await p.evaluate(() => { const g = window.__game, S = g.state, sys = g.game.sys; S.orders = [{ id: 2, who: 'Bia', why: 'x', items: [{ sp: 'cenoura', n: 1 }], coins: 10, xp: 1, adubo: 0 }]; for (const id of Object.keys(S.plants)) if (S.plants[id].sp === 'cenoura') delete S.plants[id]; g.ui.orders(); return document.querySelector('#modal').textContent; });
ok('the stall says where to plant a plant she has not got yet', /plante na horta/.test(r3), r3.slice(0, 160));
console.log('errors', errors.length, errors.slice(0, 4).join(' | '));
await b.close();
