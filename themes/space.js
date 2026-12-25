/* Theme pack: Space Station. The scene is real 3D (space-3d.js, drawn with Three.js), loaded only when this theme is
   picked. This file holds everything that isn't 3D: the words, where each job happens, and how to walk there.
   If 3D can't start, the plan of the station below is drawn instead, so the theme still works. */
(() => {
  // the station's plan, in its own units: a round hub with six rooms around it, one corridor each
  const K = 9.5, HUB = 4.3, ROOM = 2.95, DIST = 9.4, IN = DIST - ROOM;
  const ROOMS = ['edit', 'deliver', 'web', 'read', 'bash', 'intake'];
  const COL = ['#ff8a1c', '#ff3b30', '#8a45ff', '#1f9bff', '#22e08a', '#ffc21c'];
  const ang = i => i * Math.PI / 3;
  const px = (X, Z) => ({ x: 200 + X * K, y: 120 + Z * K }), un = p => [(p.x - 200) / K, (p.y - 120) / K];
  // a spot in room i: v = sideways, u = outwards from its middle
  const inRoom = (i, v, u) => { const s = Math.sin(ang(i)), c = Math.cos(ang(i)); return px(s * (DIST + u) + c * v, c * (DIST + u) - s * v); };
  const hubAt = (a, r) => px(Math.sin(a) * r, Math.cos(a) * r);
  const wrapPi = d => Math.atan2(Math.sin(d), Math.cos(d));

  // which part of the station a point is in: 'hub', or a room (its corridor counts as part of it)
  function zone(X, Z) {
    const r = Math.hypot(X, Z), a = Math.atan2(X, Z);
    if (r < HUB - .1) return { hub: true, r, a };
    const i = ((Math.round(a / ang(1)) % 6) + 6) % 6;
    return { i, u: X * Math.sin(ang(i)) + Z * Math.cos(ang(i)) };
  }
  // The next point to head for on the way from p to q, so nobody walks through a wall, the void or the hologram table.
  function steer(p, q) {
    const [X, Z] = un(p), [QX, QZ] = un(q), a = zone(X, Z), b = zone(QX, QZ);
    if (!a.hub) {
      if (a.i === b.i) return a.u < IN && b.u >= IN ? hubAt(ang(a.i), IN + .4) : q;
      return hubAt(ang(a.i), a.u > IN + .35 ? IN + .3 : HUB - .5);
    }
    let goal = q;
    if (!b.hub) {
      const door = [Math.sin(ang(b.i)) * (HUB - .5), Math.cos(ang(b.i)) * (HUB - .5)];
      if (Math.hypot(door[0] - X, door[1] - Z) < .5) return hubAt(ang(b.i), IN + .4);
      goal = px(...door);
    }
    // straight across the hub, or round the table when it is in the way
    const [GX, GZ] = un(goal), dx = GX - X, dz = GZ - Z, L = dx * dx + dz * dz || 1;
    const k = Math.max(0, Math.min(1, -(X * dx + Z * dz) / L));
    if (Math.hypot(X + dx * k, Z + dz * k) > 1.6 || k === 0 || k === 1) return goal;
    return hubAt(a.a + Math.sign(wrapPi(Math.atan2(GX, GZ) - a.a) || 1) * .6, 2.6);
  }

  // where they stand, and the thing in the room they turn to
  const SPOT = { edit: [-.1, .75], deliver: [-1.4, -1.1], web: [.95, -.5], read: [-.2, -1.1], bash: [.8, -1.2], intake: [-.7, -.5] };
  const FACE = { edit: [0, 1.9], deliver: [0, .2], web: [1.6, 1.2], read: [0, 2], bash: [0, .35], intake: [.95, .5] };
  const places = {}, faces = {};
  ROOMS.forEach((k, i) => { places[k] = { ...inRoom(i, ...SPOT[k]), jx: 5, jy: 4 }; faces[k] = inRoom(i, ...FACE[k]); });
  Object.assign(places, { permission: hubAt(0, 1.9), wrap: hubAt(2.25, 2.7), idle: { ...hubAt(Math.PI, 2.6), jx: 14, jy: 3 } });
  Object.assign(faces, { wrap: hubAt(2.618, 3.6), permission: hubAt(0, 1.9), idle: hubAt(0, 0) });

  let scene = null, state = 'off';
  function enter() {
    if (state !== 'off') return;
    state = 'loading';
    import('./space-3d.js').then(m => { scene = m.createStation({ K, HUB, ROOM, DIST, places, faces }); })
      .catch(err => { console.error('3D ใช้ไม่ได้ แสดงแผนผังแทน:', err); })
      .finally(() => { state = 'done'; dispatchEvent(new Event('av:sprites')); });
  }

  // a small flat astronaut: portraits and the plan view, when there is no 3D
  function flatAstro(c, x, y, col, s = 1, lead) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const E = (cx, cy, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); };
    E(0, 0, 5, 1.5, 'rgba(0,0,0,.35)'); E(-2, -2, 1.6, 2.4, '#e9e2d6'); E(2, -2, 1.6, 2.4, '#e9e2d6');
    E(0, -6.5, 4.2, 4.6, '#f6f1e8'); c.fillStyle = col; c.fillRect(-4, -6, 8, 1.6);
    E(0, -13, 5.4, 5.2, '#f6f1e8'); E(-5.2, -13, 1.2, 1.8, col); E(5.2, -13, 1.2, 1.8, col); E(0, -12.6, 4, 3.2, '#16244c'); E(-1.4, -13.6, 1.2, .8, '#8fb4ff');
    if (lead) { c.fillStyle = '#e8b04a'; c.fillRect(-3, -20, 6, 2.4); }
    c.restore();
  }

  registerTheme({
    id: 'space',
    name: 'Space Station',
    icon: '🚀',
    title: 'Agent Station',
    location: 'วงโคจรระบบสุริยะ',
    ui: { bg: '#070b1c', bg2: '#1a2450', panel: '#1c2547', edge: '#0a0f24', line: '#4a5c9c', accent: '#ffc46b', text: '#f3f1ff', sub: '#b4bfe6', chip: '#121936' },
    unitIcon: '📦',
    toolIcons: { read: '💾', edit: '🔧', bash: '⚡', web: '📡' },
    crew: ['Pilot', 'Engineer', 'Navigator', 'Scientist', 'Mechanic', 'Comms Officer', 'Cargo Officer'],
    lead: { name: 'Commander', title: 'ผู้บัญชาการสถานี' },
    mission: { title: 'ส่งพัสดุ 20 กล่องไปทั่วระบบสุริยะ', goal: 20, timeText: '⏱ จรวดออกทุก 5 กล่อง' },
    words: {
      intake: 'รับพัสดุจากยานขนส่ง', helper: 'เรียกหุ่นผู้ช่วย', helperName: 'ผู้ช่วย %s',
      wrap: 'บันทึกรายงานภารกิจ', wrapIcon: '📋', carry: 'ขนกล่องไปลานจรวด',
      delivered: 'ส่ง “%s” ขึ้นจรวดแล้ว', carrierGone: '🚀 จรวดออกแล้ว พร้อมพัสดุ %n กล่อง!', waitCarrier: 'รอจรวดกลับมา',
      rest: 'พักที่ศูนย์บัญชาการ', restIcon: '☕',
      permAsk: 'ขออนุมัติผู้บัญชาการ', leadAuto: 'ผู้บัญชาการอนุมัติ ✅', youApprove: 'คุณอนุมัติแทนผู้บัญชาการ ✅',
      error: 'สัญญาณเตือน! ลองใหม่', errorIcon: '🚨', compact: 'หน่วยความจำเต็ม! เคลียร์ context', compactIcon: '🗜️',
      leadIdle: 'เฝ้าดูแผนที่ดาว', inspect: 'ให้ผู้บัญชาการตรวจ', leadBusy: 'มีคำขอรออนุมัติ %n',
    },
    places, steer,
    pace: .8,       // corridors make the way longer than a straight line, but nobody should sprint
    spread: 12,     // newcomers appear close together, inside the hub
    // the line in front of the commander: requests on one side, finished work on the other
    queueAt(i, kind) { const side = kind === 'perm' ? 1 : -1, r = 3.15 - (i > 3 ? .8 : 0); return hubAt(side * (.42 + (i % 4) * .36), r); },
    // where the commander stops to watch someone: a step towards the hub, or a step to the side inside it
    beside(p) { const [X, Z] = un(p), z = zone(X, Z); 
      if (z.hub) return hubAt(z.a + .4, Math.max(2.3, Math.min(3.2, z.r)));
      const v = X * Math.cos(ang(z.i)) - Z * Math.sin(ang(z.i)), u = z.u - DIST - 1, k = Math.min(1, 2.4 / Math.hypot(u, v));   // kept inside the wall
      return inRoom(z.i, v * k, u * k); },

    enter, ready: () => state === 'done', scene3d: () => scene,

    signStyle: 'space',
    // h: how high above the floor the sign floats in 3D
    signs: [
      ['edit', 'โรงซ่อม', 'Edit · Write', '🔧', 27], ['deliver', 'ลานจรวด', 'ส่งงาน', '🚀', 58], ['web', 'จานดาวเทียม', 'Web search', '📡', 48],
      ['read', 'ห้องข้อมูล', 'Read · Grep', '💾', 32], ['bash', 'เตาพลังงาน', 'Bash · Test', '⚡', 48], ['intake', 'ท่าเทียบยาน', 'งานใหม่', '🛰️', 27],
    ].map(([k, text, sub, icon, h]) => ({ ...inRoom(ROOMS.indexOf(k), 0, .3), text, sub, icon, h }))
      .concat({ ...px(0, 0), text: 'ศูนย์บัญชาการ', sub: 'Permission', icon: '🧑‍🚀', h: 42 }),

    // the plan of the station: the minimap, and the whole scene when there is no 3D
    drawStatic(c) {
      c.fillStyle = '#0b1230'; c.fillRect(0, 0, 400, 240);
      for (let i = 0; i < 140; i++) { c.fillStyle = i % 5 ? '#5a6aa8' : '#fff'; c.fillRect((i * 97.3) % 400, (i * 57.7) % 240, 1, 1); }
      const disc = (p, r, f, s) => { c.beginPath(); c.arc(p.x, p.y, r * K, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = s; c.stroke(); };
      c.strokeStyle = '#8b97bf'; c.lineWidth = 3; c.beginPath(); c.arc(200, 120, DIST * K, 0, 7); c.stroke();
      for (let i = 0; i < 6; i++) { const a = hubAt(ang(i), HUB - .3), b = hubAt(ang(i), IN + .3); c.strokeStyle = '#6d7ba6'; c.lineWidth = 12; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      for (let i = 0; i < 6; i++) disc(hubAt(ang(i), DIST), ROOM, '#56638c', COL[i]);
      disc(px(0, 0), HUB, '#56638c', '#2fa8ff'); disc(px(0, 0), 1.1, '#1b2550', '#6fdcff');
    },
    drawAmbient() {}, drawWeather() {},
    drawCarrier(c, car) { const p = inRoom(1, 0, .2); c.font = '18px sans-serif'; c.textAlign = 'center'; if (car.phase !== 'gone') c.fillText('🚀', p.x, p.y + 6 - (car.phase === 'leaving' ? car.t * car.t * 30 : 0)); },
    drawChar(c, a) { flatAstro(c, a.x, a.y, a.color, a.isSub ? .7 : 1); },
    drawCarry(c, x, y) { c.fillStyle = '#f5c04d'; c.fillRect(x - 3, y - 9, 6, 5); },
    drawLead(c, t, busy, L) { if (L.atDesk) { const p = places.permission; flatAstro(c, p.x, p.y, '#f2a33a', 1.15, true); } },
    drawLeadChar(c, L) { flatAstro(c, L.x, L.y, '#f2a33a', 1.15, true); },
    portraitScale: 6,
    drawPortrait(c, a) { const p = scene && scene.portrait(a.color); if (p) c.drawImage(p, 0, 0, 16, 25); else flatAstro(c, 8, 22, a.color); },
    drawLeadPortrait(c) { const p = scene && scene.portrait('#f2a33a', true); if (p) c.drawImage(p, 0, 0, 16, 25); else flatAstro(c, 8, 23, '#f2a33a', 1, true); },
  });
})();
