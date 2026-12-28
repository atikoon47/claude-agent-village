/* Theme pack: Dungeon Guild. A guild hall with four dungeon rooms around it, one for each kind of tool; every agent is a hero.
   The scene is 3D (dungeon-3d.js and dungeon/), loaded only when this theme is picked. This file holds the rest: the words,
   where each job happens, and how to walk there without going through a wall, the fire or the master's desk. */
(() => {
  // the map is the dungeon's floor seen from above: 3D (X, Z) <-> map (x, y)
  const K = 10.5, px = (X, Z) => ({ x: 200 + (X - 1.8) * K, y: 120 + (Z + 5.7) * K }), un = p => [(p.x - 200) / K + 1.8, (p.y - 120) / K - 5.7];

  // the hall in the middle, the library left, the dragon's lair right; the stairs lead up to the forge and the cave
  function zone(X, Z) {
    if (Z < -5.4 || (Z < -4.9 && Math.abs(X - 1.3) < 1.4)) return X < -.2 ? 'edit' : X > 2.8 ? 'web' : 'stairs';
    return X < -4.05 ? 'read' : X > 4.9 ? 'bash' : 'hall';
  }
  // each door: a point on the near side, a point on the far side
  const DOOR = { read: [[-3.1, 1], [-5, 1]], bash: [[4.1, 1], [5.8, 1]], stairs: [[1.3, -4.2], [1.3, -9.6]], edit: [[1.2, -9.9], [-1.1, -9.9]], web: [[1.4, -9.9], [3.7, -9.9]] };
  const up = z => z === 'edit' || z === 'web';
  function nextDoor(a, b) {
    if (a === 'hall') return DOOR[up(b) ? 'stairs' : b];
    if (a === 'stairs') return up(b) ? DOOR[b] : [...DOOR.stairs].reverse();
    return [...DOOR[a]].reverse();   // out of a room, the way they came in
  }
  const nearSeg = (X, Z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((X - ax) * dx + (Z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(X - ax - dx * k, Z - az - dz * k); };
  const ROUND = [[.6, 1.1, 1.15], [-2, -2.45, 1.15]];   // the fire, the master's desk
  function steer(p, q) {
    const [X, Z] = un(p); let [GX, GZ] = un(q); const a = zone(X, Z), b = zone(GX, GZ);
    if (a !== b) { const [n, f] = nextDoor(a, b); [GX, GZ] = nearSeg(X, Z, n, f) < .3 ? f : n; }
    if (a === 'hall') for (const [ox, oz, r] of ROUND) {
      const dx = GX - X, dz = GZ - Z, L = dx * dx + dz * dz || 1, k = ((ox - X) * dx + (oz - Z) * dz) / L;
      if (k <= 0 || k >= 1 || Math.hypot(X + dx * k - ox, Z + dz * k - oz) > r) continue;
      const at = Math.atan2(X - ox, Z - oz), to = Math.atan2(GX - ox, GZ - oz), s = Math.sign(Math.atan2(Math.sin(to - at), Math.cos(to - at))) || 1;
      return px(ox + Math.sin(at + s * .5) * (r + .3), oz + Math.cos(at + s * .5) * (r + .3));
    }
    return px(GX, GZ);
  }

  const places = {
    read: { ...px(-6.4, 1.8), jx: 4, jy: 3 }, bash: { ...px(8.7, 1.5), jx: 4, jy: 3 }, edit: { ...px(-2.7, -9.2), jx: 4, jy: 3 }, web: { ...px(5, -9.1), jx: 4, jy: 3 },
    intake: px(-.6, -4), wrap: px(-2.3, 3), deliver: px(3.3, -1.9), permission: px(-2, -3.3), idle: { ...px(.6, 3.3), jx: 14, jy: 3 },
  };
  // what they turn to while they stand there
  const faces = { intake: [-2.3, -4.8], wrap: [-3.1, 3.9], deliver: [3.45, -3.7], permission: [-2, -3.3], idle: [.6, 1.1] };
  const DOORSTEP = { read: px(-4.9, .1), bash: px(6.1, 0), edit: px(-1.2, -9.2), web: px(3.8, -9.1), stairs: px(1.3, -10.3) };

  // Every hero there is. A choice is kept as a place in this list, so new ones go at the end and nobody is taken out.
  const HEROES = ['Lionheart Knight', 'Frostfire Mage', 'Elven Archer', 'Shadow Walker', 'Stargazer', 'Chrono Lord', 'Storm God', 'Sakura Samurai', 'Sea Lord', 'Rift Breaker', 'Royal Gambler', 'Ink Painter', 'Sword Sovereign', 'Umbral Gentleman', 'The Unarmed'];
  // The ones who are on the team: only they can be picked, and agents get them in this order. The rest wait here until their name is added.
  const TEAM = ['Sword Sovereign', 'Shadow Walker', 'Umbral Gentleman', 'The Unarmed'].map(n => HEROES.indexOf(n));

  // Which hero an agent is: chosen for this one session, else for its project, else the one that comes with its name.
  // Kept in this browser only. It changes nothing but the looks.
  const picks = new Map((() => { try { return JSON.parse(localStorage.getItem('av-heroes')) || []; } catch { return []; } })());
  const keyOf = { session: a => 's:' + (a.sid || a.name), project: a => a.project ? 'p:' + a.project : '' };
  const onTeam = k => TEAM.includes(picks.get(k));   // a choice of someone who is not on the team is kept, and counts again when they are back
  const heroes = {
    team: TEAM,
    picked(a) { a = a.parent || a; const k = [keyOf.session(a), keyOf.project(a)].find(onTeam); return k ? picks.get(k) : null; },
    of(a) { return heroes.picked(a) ?? TEAM[(a.parent || a).crewIdx % TEAM.length]; },
    first: (a, i) => TEAM[(a.parent || a).crewIdx] === i,   // the one this hero belongs to; everybody else wears them in a colour of their own
    all: a => a.project && picks.get(keyOf.project(a)) === heroes.of(a),   // is it what the whole project uses
    own: a => onTeam(keyOf.session(a)),
    // i: which hero, or null to take back the last choice (the session's own, else the project's); scope: 'session' or 'project'
    set(a, i, scope) {
      const s = keyOf.session(a), p = keyOf.project(a);
      if (i == null) picks.delete(onTeam(s) ? s : p);
      else { picks.delete(s); if (scope === 'project') picks.delete(p); picks.set(scope === 'project' && p ? p : s, i); }
      while (picks.size > 100) picks.delete(picks.keys().next().value);
      try { localStorage.setItem('av-heroes', JSON.stringify([...picks])); } catch { }
      dispatchEvent(new Event('av:cards'));
    },
  };

  let scene = null, state = 'off';
  function enter() {
    if (state !== 'off') return;
    state = 'loading';
    import('./dungeon-3d.js').then(m => { scene = m.createDungeon({ K, un, zone, faces, crew: THEMES.dungeon.crew, heroes }); })
      .catch(err => { console.error('3D ใช้ไม่ได้ แสดงแผนผังแทน:', err); })
      .finally(() => { state = 'done'; dispatchEvent(new Event('av:sprites')); });
  }

  const flat = THEMES.space;   // a flat little figure, for when there is no 3D
  const FLOOR = [['#3d5a5c', -15.4, -5, -4.1, 5], ['#7c4f2f', -4, -5, 4.8, 5], ['#565b80', 5, -5.6, 19, 5], ['#5f403f', -12.4, -16, -.2, -6.2], ['#54467a', 2.8, -16, 14.8, -6.2], ['#6d7299', .1, -11, 2.5, -5]];

  registerTheme({
    id: 'dungeon',
    name: 'Dungeon Guild',
    icon: '⚔️',
    title: 'Agent Guild',
    location: 'กิลด์ดันเจี้ยน',
    ui: { bg: '#0b0912', bg2: '#33233f', panel: '#271d30', edge: '#110b17', line: '#7d5c43', accent: '#ffb45c', text: '#fbf1dd', sub: '#cdb79a', chip: '#19121f' },
    unitIcon: '🧰',
    toolIcons: { read: '📖', edit: '🔨', bash: '🐉', web: '🌀' },
    crew: HEROES,
    lead: { name: 'Guild Master', title: 'หัวหน้ากิลด์' },
    mission: { title: 'ส่งหีบสมบัติ 20 ใบเข้าคลังกิลด์', goal: 20, timeText: '⏱ วงเวทส่งของทุก 5 หีบ' },
    words: {
      intake: 'รับเควสต์ใหม่', helper: 'เรียกผู้ติดตาม', helperName: 'ผู้ช่วย %s',
      wrap: 'เขียนบันทึกเควสต์', wrapIcon: '📜', carry: 'แบกหีบไปห้องสมบัติ',
      delivered: 'ส่งหีบ “%s” แล้ว', carrierGone: '✨ วงเวทส่งหีบ %n ใบเข้าคลังกิลด์แล้ว!', waitCarrier: 'รอวงเวทพร้อม',
      rest: 'พักข้างกองไฟ', restIcon: '🔥',
      permAsk: 'ขออนุมัติหัวหน้ากิลด์', leadAuto: 'หัวหน้ากิลด์อนุมัติ ✅', youApprove: 'คุณอนุมัติแทนหัวหน้ากิลด์ ✅',
      error: 'โดนสวน! ลองใหม่', errorIcon: '💥', compact: 'ความจำเต็ม! เคลียร์ context', compactIcon: '🗜️',
      leadIdle: 'เฝ้าโถงกิลด์', inspect: 'ให้หัวหน้ากิลด์ตรวจ', leadBusy: 'มีคำขอรออนุมัติ %n',
    },
    places, steer,
    pace: 1.25, spread: 12,
    linger: 2.4,   // demo tools take longer here, so a fight has time to be one
    // a tool that has ended waits for its last blow to land (the scene never holds anyone who has more work queued)
    hold: a => !!scene && scene.hold(a),
    cardHint: 'คลิกเพื่อดูสกิลหรือเปลี่ยนฮีโร่',
    onCard: a => { if (scene) scene.showSkills(heroes.of(a), a.parent || a); },   // a click on someone or their card: see what they can do, or make them someone else
    crewOf: heroes.of,
    // in front of the desk: requests on one side, finished work on the other
    queueAt(i, kind) { return px(...(kind === 'perm' ? [[-2.5, -1.3], [-3.3, -1.1], [-2.7, -.4], [-3.5, -.1]] : [[-1.4, -1.3], [-.5, -1.7], [-.7, -.9], [.1, -1.3]])[i % 4]); },
    // the master watches from the doorstep; in the hall, a step to the side
    beside(a) { const [X, Z] = un(a), z = zone(X, Z); return DOORSTEP[z] || px(Math.max(-3.4, Math.min(4.2, X + (X > 0 ? -1.1 : 1.1))), Z); },

    enter, ready: () => state === 'done', scene3d: () => scene,

    signStyle: 'space row',
    // h: height above the floor there; the two rooms in front carry theirs on the rock below
    signs: [
      [-9.6, 5.3, -1.3, 'ห้องสมุดผีสิง', 'Read · Grep', '📖'], [12, 5.3, -1.3, 'รังมังกร', 'Bash · Test', '🐉'], [.5, 5.3, -1.3, 'โถงกิลด์', 'Permission', '⚔️'],
      [-3.2, -16, 5.1, 'โรงตีเหล็ก', 'Edit · Write', '🔨'], [5.0, -16, 5.1, 'ถ้ำประตูมิติ', 'Web search', '🌀'],
    ].map(([X, Z, h, text, sub, icon]) => ({ ...px(X, Z), h: h * K, text, sub, icon })),

    // the floor plan: the minimap, and the whole scene when there is no 3D
    drawStatic(c) {
      c.fillStyle = '#12101d'; c.fillRect(0, 0, 400, 240);
      for (const [f, x0, z0, x1, z1] of FLOOR) { const a = px(x0, z0), b = px(x1, z1); c.fillStyle = f; c.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); c.strokeStyle = '#0007'; c.lineWidth = 2; c.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); }
      const f = px(.6, 1.1); c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(f.x, f.y, 6, 0, 7); c.fill();
    },
    drawAmbient() {}, drawWeather() {},
    drawCarrier(c, car) { const p = px(3.45, -3.6); c.font = '14px sans-serif'; c.textAlign = 'center'; if (car.phase !== 'gone' && car.count) c.fillText('🧰', p.x, p.y); },
    drawChar: (c, a) => flat.drawChar(c, a), drawCarry: (c, x, y) => flat.drawCarry(c, x, y),
    drawLead(c, t, busy, L) { if (L.atDesk) flat.drawLeadChar(c, { ...places.permission }); },
    drawLeadChar: (c, L) => flat.drawLeadChar(c, L),
    portraitScale: 6,
    drawPortrait(c, a) { const p = scene && scene.portrait(a); if (p) c.drawImage(p, 0, 0, 16, 25); else flat.drawPortrait(c, a); },
    drawLeadPortrait(c) { const p = scene && scene.portrait(-1); if (p) c.drawImage(p, 0, 0, 16, 25); else flat.drawLeadPortrait(c); },
  });
})();
