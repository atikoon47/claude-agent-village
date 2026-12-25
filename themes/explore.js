/* Theme pack: Planet Explorers. A mothership with six little planets round it, one for each kind of work; the astronauts
   fly between them in pods. The scene is 3D (explore-3d.js), loaded only when this theme is picked.
   On the map every planet's clearing is a disc, the ship's deck is an oval, and everything between them is a flight.
   The map is always right and the 3D scene only follows it, so nobody can be drawn somewhere the engine thinks they aren't. */
(() => {
  const K = 10.5, DECK = K * 1.2;   // map units for one 3D unit: on a planet, and on the deck (the ship is built 1.2 times larger)
  const ZONES = {
    intake: { x: 149, y: 54 }, deliver: { x: 258, y: 54 }, read: { x: 72, y: 112 }, bash: { x: 330, y: 104 },
    edit: { x: 118, y: 184 }, web: { x: 276, y: 184 }, ship: { x: 200, y: 118, rx: 54, ry: 28 },
  };
  for (const k in ZONES) { const z = ZONES[k]; z.k = k; z.rx = z.rx || 27; z.ry = z.ry || 27; }
  const SHIP = ZONES.ship, deck = (x, z) => ({ x: SHIP.x + x * DECK, y: SHIP.y + z * DECK });
  const out = (z, p) => Math.hypot((p.x - z.x) / z.rx, (p.y - z.y) / z.ry);   // below 1: inside
  const zoneAt = p => Object.values(ZONES).reduce((a, b) => out(b, p) < out(a, p) ? b : a);
  const inside = (z, p) => { const d = out(z, p), k = d > .85 ? .85 / d : 1; return { x: z.x + (p.x - z.x) * k, y: z.y + (p.y - z.y) * k }; };

  // where pods stand: five round the front of a clearing, six on the deck. Any more wait above those (tier 1, 2, ...)
  const RING = [0, .98, -.98, 1.85, -1.85].map(a => [Math.sin(a) * 15.8, Math.cos(a) * 15.8]);
  const PADS = [[-.45, .92], [-.45, -.92], [-1.6, .9], [-1.6, -.9], [-2.75, .82], [-2.75, -.82]];
  function berth(z, slot) {
    if (slot === 'lead') return { ...deck(1.9, 1.6), tier: 0 };   // the captain's own shuttle, moored at the rail
    if (z === SHIP) return { ...deck(...PADS[slot % 6]), tier: slot / 6 | 0 };
    const [x, y] = RING[slot % 5]; return { x: z.x + x, y: z.y + y, tier: slot / 5 | 0 };
  }

  // Who is where: { zone, slot: the place their pod stands, fly: the flight they are on }. Helpers have no pod, they fly themselves.
  const trips = new Map(), isLead = o => o.id == null;
  function freeSlot(z, o) {
    if (z === SHIP && isLead(o)) return 'lead';
    const used = new Set(); for (const [q, s] of trips) if (q !== o && !q.hidden && s.zone === z) used.add(s.slot);
    let i = 0; while (used.has(i)) i++; return i;
  }
  function trip(o) {
    let s = trips.get(o); if (s) return s;
    const z = zoneAt(o), p = inside(z, o); o.x = p.x; o.y = p.y;
    trips.set(o, s = { zone: z, slot: -1, fly: null }); if (!o.isSub) s.slot = freeSlot(z, o);
    return s;
  }
  function forget(here) { for (const o of trips.keys()) if (!here(o)) trips.delete(o); }

  // The next point on the way: walk to the pod, fly (a flight always ends where it was going), walk on from there.
  function steer(o, to) {
    const s = trip(o);
    if (s.fly) { if (Math.hypot(s.fly.b.x - o.x, s.fly.b.y - o.y) > .5) return s.fly.b; s.fly = null; }
    let z = zoneAt(to);
    if (o.isSub && o.cur && o.cur.type === 'follow') { const p = trip(o.parent); if (p.fly) return o; z = p.zone; }   // wait until the parent has landed
    if (z === s.zone) return to;
    if (o.isSub) { s.fly = { from: s.zone, a: { x: o.x, y: o.y }, b: inside(z, to) }; s.zone = z; return s.fly.b; }
    const a = berth(s.zone, s.slot); if (Math.hypot(a.x - o.x, a.y - o.y) > .5) return a;
    const slot = freeSlot(z, o); s.fly = { from: s.zone, slot: s.slot, a, b: berth(z, slot) }; s.zone = z; s.slot = slot; return s.fly.b;
  }

  // people stand behind and beside the thing they work on, so their faces show
  const places = {};
  ['intake', 'deliver', 'read', 'bash', 'edit', 'web'].forEach((k, i) => { places[k] = { x: ZONES[k].x + (i % 2 ? -9 : 9), y: ZONES[k].y - 3, jx: 4, jy: 5 }; });
  Object.assign(places, { permission: deck(1.75, 0), wrap: { ...deck(.35, -1.3), jx: 5, jy: 2 }, idle: { ...deck(-1, 0), jx: 15, jy: 3 } });

  let scene = null, state = 'off';
  function enter() {
    trips.clear();   // the engine is about to put everyone in new places
    if (state !== 'off') return;
    state = 'loading';
    import('./explore-3d.js').then(m => { scene = m.createExplorer({ K, DECK, ZONES, places, berth, trip, forget }); })
      .catch(err => { console.error('3D ใช้ไม่ได้ แสดงแผนที่แทน:', err); })
      .finally(() => { state = 'done'; dispatchEvent(new Event('av:sprites')); });
  }

  const flat = THEMES.space;   // the flat astronaut, for when there is no 3D
  const COL = { intake: '#aeb4c8', deliver: '#dff1ff', read: '#6fb548', bash: '#7a3b34', edit: '#7a66d8', web: '#e6b268' };

  registerTheme({
    id: 'explore',
    name: 'Planet Explorers',
    icon: '🪐',
    title: 'Agent Explorers',
    location: 'หมู่ดาวหกดวง',
    ui: { bg: '#06131f', bg2: '#12304a', panel: '#16283f', edge: '#081220', line: '#3f6f94', accent: '#ffb45e', text: '#f1f8ff', sub: '#a9c6de', chip: '#0e1d31' },
    unitIcon: '📦',
    toolIcons: { read: '📖', edit: '💎', bash: '🌋', web: '🌐' },
    crew: ['Pilot', 'Botanist', 'Geologist', 'Archaeologist', 'Volcanologist', 'Radio Operator', 'Rocket Engineer'],
    lead: { name: 'Captain', title: 'กัปตันยานแม่' },
    mission: { title: 'ส่งพัสดุ 20 กล่องกลับโลก', goal: 20, timeText: '⏱ จรวดออกทุก 5 กล่อง' },
    words: {
      intake: 'รับสัญญาณงานใหม่', helper: 'เรียกหุ่นผู้ช่วย', helperName: 'ผู้ช่วย %s',
      wrap: 'เขียนบันทึกการสำรวจ', wrapIcon: '📋', carry: 'ขนพัสดุไปดาวน้ำแข็ง',
      delivered: 'ส่ง “%s” ขึ้นจรวดแล้ว', carrierGone: '🚀 จรวดออกแล้ว พร้อมพัสดุ %n กล่อง!', waitCarrier: 'รอจรวดกลับมา',
      rest: 'พักบนยานแม่', restIcon: '☕',
      permAsk: 'ขออนุมัติกัปตัน', leadAuto: 'กัปตันอนุมัติ ✅', youApprove: 'คุณอนุมัติแทนกัปตัน ✅',
      error: 'มีเหตุบนดาว! ลองใหม่', errorIcon: '☄️', compact: 'หน่วยความจำเต็ม! เคลียร์ context', compactIcon: '🗜️',
      leadIdle: 'เฝ้าดูดวงดาว', inspect: 'ให้กัปตันตรวจ', leadBusy: 'มีคำขอรออนุมัติ %n',
    },
    places, steer,
    pace: o => { const s = trips.get(o); return s && s.fly ? 1.5 : .55; },
    spread: 14,
    // in front of the captain: requests on the near side of the deck, finished work on the far side
    queueAt(i, kind) { const side = kind === 'perm' ? 1 : -1, [x, z] = [[1.35, .72], [.72, .72], [1.25, 1.3], [.6, 1.3]][i % 4]; return deck(x, z * side); },
    // the captain visits by shuttle, and stands across the table from whoever is at work
    beside(a) { const s = trip(a), z = s.zone, p = s.fly ? { x: z.x + 9, y: z.y - 3 } : a, dx = p.x - z.x;
      return inside(z, z === SHIP ? { x: p.x + 9, y: p.y } : { x: z.x - (Math.abs(dx) < 7 ? 9 : dx), y: p.y }); },

    enter, ready: () => state === 'done', scene3d: () => scene,

    signStyle: 'space row',
    // h 999: the scene hangs these over the planet (and under the ship)
    signs: [
      ['read', 'ดาวป่า', 'Read · Grep', '🌳'], ['edit', 'ดาวคริสตัล', 'Edit · Write', '💎'], ['bash', 'ดาวภูเขาไฟ', 'Bash · Test', '🌋'], ['web', 'ดาวทะเลทราย', 'Web search', '🏛️'],
      ['intake', 'ดวงจันทร์', 'งานใหม่', '📡'], ['deliver', 'ดาวน้ำแข็ง', 'ส่งงาน', '❄️'], ['ship', 'ยานแม่', 'Permission', '🚀'],
    ].map(([k, text, sub, icon]) => ({ x: ZONES[k].x, y: ZONES[k].y, text, sub, icon, h: 999 })),

    // the map: the minimap, and the whole scene when there is no 3D
    drawStatic(c) {
      c.fillStyle = '#081826'; c.fillRect(0, 0, 400, 240);
      for (let i = 0; i < 140; i++) { c.fillStyle = i % 5 ? '#4f7390' : '#fff'; c.fillRect((i * 97.3) % 400, (i * 57.7) % 240, 1, 1); }
      for (const k in COL) { const z = ZONES[k]; c.beginPath(); c.arc(z.x, z.y, 27, 0, 7); c.fillStyle = COL[k]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ffffff55'; c.stroke(); }
      c.beginPath(); c.ellipse(SHIP.x, SHIP.y, 58, 27, 0, 0, 7); c.fillStyle = '#5b6891'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f0873a'; c.stroke();
    },
    drawAmbient() {}, drawWeather() {},
    drawCarrier(c, car) { const z = ZONES.deliver; c.font = '18px sans-serif'; c.textAlign = 'center'; if (car.phase !== 'gone') c.fillText('🚀', z.x, z.y - 12 - (car.phase === 'leaving' ? car.t * car.t * 30 : 0)); },
    drawChar: (c, a) => flat.drawChar(c, a), drawCarry: (c, x, y) => flat.drawCarry(c, x, y),
    drawLead(c, t, busy, L) { if (L.atDesk) flat.drawLeadChar(c, { ...places.permission }); },
    drawLeadChar: (c, L) => flat.drawLeadChar(c, L),
    portraitScale: 6,
    drawPortrait(c, a) { const p = scene && scene.portrait(a.color); if (p) c.drawImage(p, 0, 0, 16, 25); else flat.drawPortrait(c, a); },
    drawLeadPortrait(c) { const p = scene && scene.portrait('#f2a33a', true); if (p) c.drawImage(p, 0, 0, 16, 25); else flat.drawLeadPortrait(c); },
  });
})();
