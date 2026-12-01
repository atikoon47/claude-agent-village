/* HD style of the Floating Market theme (Pixel/HD switch): same scene and story, but the vendors and ป้าแดง are
   AI-made sprites (assets/sprites/market/*.png, built by tools/build-sprites.py) drawn on the high-res layer.
   The shirt in the sheets uses 3 magenta key shades, recoloured here to each agent's colour. */
(() => {
  const M = THEMES.market;
  const R = PX.rect;
  const KEY = ['#ff00ff', '#c000c0', '#800080'];
  // waiting raft, same box as the market theme (vendors stand on it on foot)
  const RAFT = { x: 80, y: 108, w: 68, h: 22 };
  const onRaft = (x, y) => x >= RAFT.x && x <= RAFT.x + RAFT.w && y >= RAFT.y - 2 && y <= RAFT.y + RAFT.h;

  const SHEETS = {}, tinted = new Map();
  const DIR = 'assets/sprites/market/';
  fetch(DIR + 'sprites.json').then(r => r.json()).then(meta => {
    let left = Object.keys(meta).length;
    for (const [name, m] of Object.entries(meta)) {
      const img = new Image();
      // once everything is in, the static scene is drawn again so scenery pictures (the raft) show up
      img.onload = () => { SHEETS[name] = { ...m, img }; tinted.clear(); if (!--left) dispatchEvent(new Event('av:sprites')); };
      img.src = `${DIR}${name}.png`;
    }
  });

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // a copy of the sheet with the magenta key shades swapped for this agent's colour (light, base, shadow)
  function sheetFor(name, color) {
    const s = SHEETS[name]; if (!s) return null;
    if (!color) return s.img;              // characters that keep their own colours (ป้าแดง)
    const id = name + color;
    if (tinted.has(id)) return tinted.get(id);
    const cv = document.createElement('canvas'); cv.width = s.img.width; cv.height = s.img.height;
    const g = cv.getContext('2d'); g.drawImage(s.img, 0, 0);
    const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data;
    const keys = KEY.map(hex), to = [PX.shade(color, .3), color, PX.shade(color, -.35)].map(hex);
    for (let i = 0; i < px.length; i += 4) {
      const k = keys.findIndex(([r, gg, b]) => px[i] === r && px[i + 1] === gg && px[i + 2] === b);
      if (k >= 0) [px[i], px[i + 1], px[i + 2]] = to[k];
    }
    g.putImageData(d, 0, 0);
    tinted.set(id, cv); return cv;
  }

  // the waiting raft as one picture, its bottom-left on the code-drawn raft's (r = RAFT); false until loaded
  function drawRaft(c, r) {
    const p = drawPic(c, 'raft', r.x - 1, r.y + r.h + 1, 0); if (!p) return false;
    this.lanterns.push([p.x + 10.5, p.y + 18]);   // the paper lantern under the hut roof
    return true;
  }
  // a fruit stall picture in place of the drawn stall at x..x+w whose awning top is y: its counter top lands where
  // the drawn one's was (y + 34), so the vendor behind it stands in the same place. Remembered in stallFronts so
  // drawCounter can put the counter back over the vendor every frame.
  function drawStall(c, x, y, w, cols) {
    const name = cols[0] === '#3a7bd5' ? 'stall_blue' : 'stall_red', s = SHEETS[name]; if (!s) return false;
    const cy = y + 34, h = s.h / s.density, p = { name, cx: x + w / 2, bottom: cy + (1 - s.cy) * h };
    drawPic(c, name, p.cx, p.bottom);
    // the vendor is cut off at the top of the fruit piled on the counter (~11% of the picture above the ledge),
    // so the fruit shows in front of her
    this.stallFronts.push([x, cy - .11 * h, w, p]);
    return true;
  }
  // the counter part of a stall picture (from its top edge down), drawn over the vendor standing behind it
  function drawCounter(c, [, , , p]) {
    const s = p && SHEETS[c.getTransform().a > 1.5 ? p.name + '@4x' : p.name]; if (!s) return false;
    const d = s.density, sy = Math.floor(s.cy * s.h);
    c.drawImage(s.img, 0, sy, s.w, s.h - sy, p.cx - s.w / d / 2, p.bottom - (s.h - sy) / d, s.w / d, (s.h - sy) / d);
    return true;
  }
  // the jungle bank picture repeated across the top of the scene, every other copy mirrored so the edges meet
  // seamlessly; h: where the top boardwalk starts
  function drawBank(c, h) {
    const s = SHEETS[c.getTransform().a > 1.5 ? 'bank@4x' : 'bank']; if (!s) return false;
    const w = s.w / s.h * h;
    for (let i = 0; i * w < 400; i++) {
      c.save(); c.translate(i % 2 ? (i + 1) * w : i * w, 0); if (i % 2) c.scale(-1, 1);
      c.drawImage(s.img, 0, 0, w + .3, h);   // a hair of overlap: no seam line between copies
      c.restore();
    }
    return true;
  }
  // boardwalk planks: the seamless plank tile filling a world rectangle
  function drawFloor(c, x, y, w, h) {
    const s = SHEETS[c.getTransform().a > 1.5 ? 'planks@4x' : 'planks']; if (!s) return false;
    const p = c.createPattern(s.img, 'repeat'), k = 1 / s.density;
    p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
    c.fillStyle = p; c.fillRect(x, y, w, h);
    return true;
  }
  // a scenery picture (tools/build-sprites.py SCENERY) with its bottom at world y; x is its centre, or its left
  // edge with ax = 0; k scales it. The 4x copy on the high-res static layer, the 1x one on the low-res copy (minimap).
  // Returns where it went (its top-left), or null until it has loaded.
  function drawPic(c, name, x, y, ax = .5, k = 1) {
    const s = SHEETS[c.getTransform().a > 1.5 ? name + '@4x' : name]; if (!s) return null;
    const d = s.density, w = s.w / d * k, h = s.h / d * k, l = x - w * ax, t = y - h;
    c.drawImage(s.img, l, t, w, h);
    return { x: l, y: t };
  }

  // draw frame `f` of sheet `name`, its bottom-centre at world (x, y). With hd, the 4x sheet goes on the
  // high-res layer (c.hd) at the same world size, so the sprite keeps 4x the detail.
  // clipY: nothing below this world y is drawn (a stall counter hides the legs)
  function blit(c, name, color, f, x, y, flip, scale = 1, hd = false, clipY = null) {
    if (hd && c.hd && SHEETS[name + '@4x']) { c = c.hd; name += '@4x'; }
    const s = SHEETS[name], src = sheetFor(name, color); if (!s || !src) return false;
    if (clipY != null) { c.save(); c.beginPath(); c.rect(x - 60, clipY - 120, 120, 120); c.clip(); }
    const d = s.density || 1, w = s.w * scale / d, h = s.h * scale / d;
    // snap to the finest whole screen pixel: world pixels on the low-res map, sub-pixels on the high-res layer
    const q = sub(c); c.save(); c.translate(Math.round(x / q) * q, Math.round(y / q) * q);
    if (flip) c.scale(-1, 1);
    c.drawImage(src, (f % s.frames) * s.w, 0, s.w, s.h, -s.ax * scale / d, -(s.ay + 1) * scale / d, w, h);
    c.restore(); if (clipY != null) c.restore(); return true;
  }

  // crew slots (js/engine.js CREW: Bobby, Lily, Max, Momo, Pip, Juni, Cocoa) drawn as the vendor man in the
  // mixed theme. Sub-agents and numbered names ("Max น้อย", "Bobby 2") share their slot, so they match.
  const MEN = new Set([0, 2, 4]);
  // card labels per crew slot: the market theme's "แม่ค้า..." with พ่อค้า where the character is a man
  const crewFor = man => M.crew.map((r, i) => man(i) ? r.replace('แม่ค้า', 'พ่อค้า') : r);


  // ── HD water. Drawn on the high-res layer, on a grid of 1/n world pixel (n = whole screen pixels per world
  // pixel), so it is still crisp pixel art, just finer, like the 4x sprites on it.
  const SHADES = ['#16707c', '#1c7f8b', '#228e9a', '#2899a6', '#2ea5b1', '#33afba', '#38b8c2', '#3cbec7'];
  const sub = c => 1 / Math.max(1, Math.floor(c.getTransform().a));
  const hdRipples = Array.from({ length: 110 }, (_, i) => ({ x: Math.random() * 410, f: Math.random(), v: 2.5 + Math.random() * 4.5,
    l: 1.5 + Math.random() * 4.5, p: Math.random() * 6.3 }));
  const dock = (x, y) => onRaft(x, y) || (x > 348 && y > 92 && y < 156);

  function drawCanal(c, top, bot) {
    const q = sub(c), rnd = PX.rng(77);
    // depth: dark under the banks, bright mid-canal. Rows of height q, the level dithered row by row so the
    // steps between shades read as fine water lines instead of bands
    for (let y = top, i = 0; y < bot; y += q, i++) {
      const d = Math.min(y - top, bot - y) / 46, lv = Math.min(1, d) ** .7 * (SHADES.length - 1);
      const k = Math.min(SHADES.length - 1, Math.floor(lv + [.15, .65, .4, .9][i % 4] * .9));
      c.fillStyle = SHADES[k]; c.fillRect(0, y, 400, q);
    }
    // shade under the top boardwalk and the bottom rail
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `rgba(8,48,56,${.32 - i * .05})`; c.fillRect(0, top + i * q * 2, 400, q * 2);
      c.fillStyle = `rgba(8,48,56,${.22 - i * .035})`; c.fillRect(64, bot - (i + 1) * q * 2, 226, q * 2);
    }
    // wave marks: thin light crests with a darker trough under them, laid in loose rows, denser mid-canal
    for (let n = 0; n < 900; n++) {
      const y = top + 4 + rnd() * (bot - top - 8), d = Math.min(y - top, bot - y) / 46;
      if (rnd() > .35 + d * .65) continue;
      const x = Math.floor(rnd() * 400 / q) * q, yy = Math.round((y + Math.sin(x * .05) * 1.2) / q) * q, l = Math.round((1 + rnd() * 4 * (.5 + d)) / q) * q;
      c.fillStyle = d > .5 ? 'rgba(130,225,228,.55)' : 'rgba(110,205,212,.45)'; c.fillRect(x, yy, l, q);
      c.fillStyle = 'rgba(14,88,100,.35)'; c.fillRect(x + q, yy + q, l, q);
    }
    // foam where the water meets the banks
    for (let x = 0; x < 400; x += q * 2) {
      if (rnd() < .45) { c.fillStyle = 'rgba(225,250,245,.55)'; c.fillRect(x, top + q * (1 + Math.floor(rnd() * 3)), q * 2, q); }
      if (x > 64 && x < 290 && rnd() < .4) { c.fillStyle = 'rgba(225,250,245,.5)'; c.fillRect(x, bot - q * (2 + Math.floor(rnd() * 3)), q * 2, q); }
    }
  }

  // moving ripples: a crest that stretches and shrinks as it drifts, its trough one sub-pixel under it
  function drawRipples(c, t, top, bot) {
    const q = sub(c);
    for (const r of hdRipples) {
      const y = Math.round((top + 6 + r.f * (bot - top - 12)) / q) * q, x = Math.round(((r.x + t * r.v) % 410 - 5) / q) * q;
      if (dock(x, y)) continue;
      const s = Math.sin(t * 1.4 + r.p); if (s < -.3) continue;
      const l = Math.round(r.l * (.6 + .4 * s) / q) * q, a = .25 + .35 * Math.max(0, s);
      c.fillStyle = `rgba(215,252,248,${a})`; c.fillRect(x, y, l, q);
      c.fillStyle = `rgba(12,80,92,${a * .6})`; c.fillRect(x + q, y + q, l, q);
    }
  }

  // Resting poses (boat_idle, foot_idle) hold one still frame. Gemini redraws every frame slightly differently all over (25-70% of the
  // figure's pixels change from one frame to the next, blink frames included), so looping them made resting
  // vendors shimmer and blink non-stop. The boat's bob keeps them alive; frame 0 has the eyes open in every sheet.
  // prefix picks the character's sheets (''=vendor woman, 'merchant_'=vendor man, 'mix'=either, per agent)
  function spriteTheme(id, name, icon, hd, prefix = '') {
    const man = i => prefix === 'mix' ? MEN.has(i) : prefix === 'merchant_';
    const who = a => man(a.crewIdx) ? 'merchant_' : '';
    return {
    ...M,
    id,
    name,
    icon,
    crew: crewFor(man),
    // the whole scene on the high-res layer, with finer water
    hdScene: hd,
    drawCanal: hd ? drawCanal : undefined,
    drawRipples: hd ? drawRipples : undefined,
    drawRaft: hd ? drawRaft : undefined,
    drawPic: hd ? drawPic : undefined,
    drawBank: hd ? drawBank : undefined,
    drawFloor: hd ? drawFloor : undefined,
    drawStall: hd ? drawStall : undefined,
    drawCounter: hd ? drawCounter : undefined,

    drawChar(c, a, frame, t) {
      const inBoat = a.walking || !onRaft(a.x, a.y);
      // sub-agents are the grandchild (หลาน) in their own small boat, drawn kid-sized already; poses the kid
      // doesn't have yet (on foot) fall back to the parent's at 3/4 size
      const kid = a.isSub && inBoat && SHEETS.kid_boat_idle;
      const p = kid ? 'kid_' : who(a), scale = a.isSub && !kid ? .75 : 1;
      let flip = a.flip;
      // a failed step: the error strip plays once over the 1.8 s error state; without one, the old head-shake
      const oops = a.mode === 'error' && inBoat && !a.walking && SHEETS[p + 'boat_error'];
      if (a.mode === 'error' && !oops) flip = Math.sin(t * 10) > 0;
      if (!inBoat) {
        if (!blit(c, p + 'foot_idle', a.color, 0, a.x, a.y, flip, scale, hd)) M.drawChar.call(this, c, a, frame, t);
        return;
      }
      const bob = Math.sin(t * 2.2 + a.id) * .6, x = a.x, y = a.y + bob;   // blit snaps it: smooth in HD
      if (a.walking) for (let i = 0; i < 3; i++) R(c, x + (flip ? 1 : -1) * (14 + i * 4), y + 2 + (i % 2), 3, 1, `rgba(220,255,245,${.55 - i * .15})`);
      PX.ellipse(c, Math.round(x), Math.round(y + 3), 13 * (a.isSub ? .75 : 1), 2, 'rgba(10,50,50,.35)');
      // moving: the paddle strip if this character has one, else the idle loop run faster.
      // queued at ป้าแดง's desk for approval: waving an order slip
      const asking = !a.walking && a.cur && a.cur.type === 'perm' && !a.approved && SHEETS[p + 'boat_ask'];
      if (asking) flip = a.x > this.places.permission.x;   // turn to face ป้าแดง's desk with the slip
      // busy at a stop (taking a job, running a tool, wrapping up): packing fruit
      const working = !a.walking && !asking && (a.mode === 'work' || a.mode === 'live') && SHEETS[p + 'boat_work'];
      const sheet = oops ? p + 'boat_error' : asking ? p + 'boat_ask' : working ? p + 'boat_work'
        : a.walking && SHEETS[p + 'boat_paddle'] ? p + 'boat_paddle' : p + 'boat_idle';
      const f = sheet === p + 'boat_idle' ? 0 : oops ? Math.min(5, Math.floor((a.t || 0) / 1.8 * 6))
        : Math.floor(t * (a.walking ? 8 : 5) + a.id);
      if (!blit(c, sheet, a.color, f, x, y + 3, flip, scale, hd)) M.drawChar.call(this, c, a, frame, t);
    },
    // ป้าแดง: at her desk in the permission centre, or paddling out to check on someone
    drawLead(c, t, busy, L) {
      const x = 200, y = 64;
      if (!SHEETS.lead_desk_idle) return M.drawLead.call(this, c, t, busy, L);
      R(c, x - 14, y - 3, 28, 7, '#6e4224'); R(c, x - 14, y - 4, 28, 2, '#a8703f');   // desk
      if (!L.atDesk) return;
      const [sheet, f] = L.stamp > 0 ? ['lead_desk_stamp', Math.min(3, Math.floor((.7 - L.stamp) / .7 * 4))]
        : L.wave > 0 ? ['lead_desk_wave', Math.floor(t * 5)]
        : ['lead_desk_idle', Math.floor(t * (busy ? 3 : 1.5))];
      blit(c, sheet, null, f, x, y - 3, false, 1, hd);
    },
    drawLeadChar(c, L, t) {
      if (!SHEETS.lead_boat_paddle) return M.drawLeadChar.call(this, c, L, t);
      const y = L.y + Math.sin(t * 2.2) * .6;
      PX.ellipse(c, Math.round(L.x), Math.round(y + 3), 14, 2, 'rgba(10,50,50,.35)');
      blit(c, 'lead_boat_paddle', null, L.walking ? Math.floor(t * 8) : 0, L.x, y + 3, L.flip, 1, hd);
    },
    // vendors behind the bank stalls: woman and man in turn, standing, cut off at the counter top
    drawStallVendor(c, x, y, col, i, t) {
      const who = i % 2 ? 'merchant_' : '', sheet = who + 'foot_idle';
      const counter = (this.stallFronts || []).find(([sx, , w]) => x >= sx && x <= sx + w);
      // the sprites are ~6 px taller than the drawn vendors: sink them so the head sits where theirs did
      if (!blit(c, sheet, col, 0, x, y + 6, i === 2, 1, hd, counter ? counter[1] : null))
        M.drawStallVendor ? M.drawStallVendor.call(this, c, x, y, col, i, t) : null;
    },
    // the long-tail cargo boat by the dispatch dock: the picture, with up to 5 banana-leaf parcels on its deck
    drawCarrier(c, car, t) {
      const s = hd && SHEETS[c.getTransform().a > 1.5 ? 'carrier@4x' : 'carrier'];
      if (!s) return M.drawCarrier.call(this, c, car, t);
      let ox = 0, alpha = 1;
      if (car.phase === 'leaving') { ox = car.t * car.t * 22; alpha = Math.max(0, 1 - car.t / 2.2); }
      else if (car.phase === 'gone') return;
      else if (car.phase === 'returning') alpha = Math.min(1, car.t / 2);
      c.globalAlpha = alpha;
      const x = 318 + ox, y = 120 + Math.sin(t * 1.8) * .6;   // x: the hull's middle, y: the waterline
      if (car.phase === 'leaving') for (let i = 0; i < 5; i++) R(c, x - 30 - i * 5, y + 1 + (i % 2), 4, 1, `rgba(220,255,245,${.6 - i * .1})`);
      PX.ellipse(c, Math.round(x), Math.round(y + 3), 22, 3, 'rgba(10,50,50,.35)');
      const d = s.density, w = s.w / d, h = s.h / d, bottom = y + 4;
      c.drawImage(s.img, x - 34.6, bottom - h, w, h);         // hull middle is 34.6 px in from the engine end
      // parcels between the roof poles: 3 on the deck, then 2 on top
      for (let i = 0; i < car.count; i++) {
        const top = i > 2, px = x - 13 + (top ? 3.5 + (i - 3) * 7 : i * 7), py = bottom - 10 - (top ? 3.5 : 0);
        c.fillStyle = '#2a3a18'; c.fillRect(px, py, 6.5, 4.5);
        c.fillStyle = '#566b2c'; c.fillRect(px + .25, py + .25, 6, 4);
        c.fillStyle = '#6e8638'; c.fillRect(px + .25, py + .25, 6, 1.25);
        c.fillStyle = '#e4c47e'; c.fillRect(px + 3, py + .25, .5, 4); c.fillRect(px + .25, py + 2, 6, .5);
      }
      c.globalAlpha = 1;
    },
    drawLeadPortrait(c, x, y) { if (!blit(c, 'lead_portrait', null, 0, 8, 25, false)) M.drawLeadPortrait.call(this, c, x, y); },
    drawPortrait(c, a) { if (!blit(c, who(a) + 'foot_idle', a.color, 0, a.x, 25, false)) M.drawPortrait.call(this, c, a); },
  }
  }
  // vendor men and women by crew slot, sprites on the high-res layer
  registerStyle('market', 'hd', spriteTheme('market', M.name, M.icon, true, 'mix'));
})();
