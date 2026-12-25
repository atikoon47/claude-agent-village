/* The Dungeon Guild theme in 3D (Three.js, js/lib/). Built once by createDungeon(); the engine then calls frame() with the
   agents, and project() to know where on screen a name tag or a speech bubble goes. themes/dungeon.js says who is where on
   the map; this file only follows it. The one liberty it takes is inside a room: there the fight (dungeon/fight.js) moves
   the hero, and hands them back when the agent walks off.
   What a fight means: it goes on while a tool runs, a tool that ran for a while ends with a finishing blow, a failed one with
   the hero thrown against the wall, and a hero whose agent is only thinking stands on guard. */
import * as T from 'three';
import { OrbitControls } from '../js/lib/OrbitControls.js';
import { world, ground, ROOMS, GUILD, LOOT, V } from './dungeon/world.js';
import { makeFx } from './dungeon/fx.js';
import { makeHero } from './dungeon/hero.js';
import { makeArena } from './dungeon/fight.js';
import { makePost } from './dungeon/post.js';
import { snapshot } from './crew-3d.js';

// one look per crew member (engine.js CREW, same order)
const LOOK = [['knight', '#e8453c'], ['mage', '#5a6cf0'], ['archer', '#8a5b3a'], ['dark', '#5a41ad'], ['star', '#3a4bb0'], ['time', '#1f9c90'], ['knight', '#c77a2c']], MASTER = ['master', '#2f8f6a'];
const FINISH = 4.5;   // a tool that ran this many seconds gets a finishing blow
const TALL = { bash: 6.4, read: 5, edit: 4.7, web: 4.6 };

export function createDungeon({ K, un, zone, faces }) {
  const calmly = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .5, 200), ctl = new OrbitControls(cam, r.domElement);
  Object.assign(ctl, { enableDamping: true, minDistance: 6, maxDistance: 60, maxPolarAngle: 1.45, minAzimuthAngle: -1.1, maxAzimuthAngle: 1.1 });
  const Wd = world(S, r), fx = makeFx(S, cam), arenas = Object.values(ROOMS).map(q => makeArena(S, fx, Wd, q)), A = Object.fromEntries(arenas.map(a => [a.key, a])), keys = ['read', 'edit', 'bash', 'web'];
  const post = makePost(r, S, cam), free = { dt: 0, now: 0 };

  /* ---------------- people ---------------- */
  // figures are kept and used again: a new session gets one that somebody left behind, if there is one in that look
  const crew = new Map(), spare = new Map();
  function figure([kind, color], small) {
    const id = kind + color + (small ? '-' : ''), box = spare.get(id)?.pop(); if (box) { S.add(box.box); return box; }
    const g = new T.Group(), h = makeHero(g, kind, color), chest = Wd.chest(); S.add(g); if (small) h.g.scale.setScalar(.76);
    chest.hold(h.over); chest.g.visible = false;
    return { id, box: g, h, chest };
  }
  function person(look, small) { return { ...figure(look, small), off: V(), moving: false, job: null, clip: '', seat: -1, cur: null, ended: null, until: 0, down: 0, placed: false }; }
  function dismiss(o) { leaveRoom(o); o.seat = -1; o.h.carry = 0; o.h.pace = 0; o.h.dizzy = 0; S.remove(o.box); if (!spare.has(o.id)) spare.set(o.id, []); spare.get(o.id).push({ id: o.id, box: o.box, h: o.h, chest: o.chest }); }
  const play = (o, n) => { if (o.clip !== n) { o.clip = n; o.h.play(n); } };
  const p1 = V(), p2 = V(), floorAt = (x, z, to = V()) => to.set(x, ground(x, z), z);

  // the engine's position, plus an offset that melts away: people leave a fight or a seat from wherever they are
  function follow(o, x, z, dt) {
    const h = o.h, at = h.g.position;
    if (!o.moving) { o.moving = true; o.seat = -1; o.down = 0; h.dizzy = 0; if (o.placed) o.off.set(at.x - x, 0, at.z - z); play(o, 'guard'); }
    o.off.multiplyScalar(Math.exp(-dt * 1.7));
    floorAt(x + o.off.x, z + o.off.z, p2); const dx = p2.x - at.x, dz = p2.z - at.z, d = Math.hypot(dx, dz);
    if (d > .003 && dt > 0) { h.look(p1.set(p2.x + dx / d, 0, p2.z + dz / d)); h.pace = Math.max(1.4, Math.min(6.5, d / dt)); }
    h.put(p2);
  }
  const stand = o => { if (o.moving) { o.moving = false; o.h.pace = 0; o.clip = ''; } };
  function leaveRoom(o) { if (o.job) { const j = o.job; o.job = null; j.arena.quit(j.j); o.clip = ''; } }

  // round the fire to a free log
  function sit(o) {
    const h = o.h, F = GUILD.fire;
    if (o.seat < 0) {
      const taken = new Set([...crew.values()].map(q => q.seat)), open = GUILD.seats.map((p, i) => i).filter(i => !taken.has(i)); if (!open.length) { h.look(F); play(o, 'guard'); return; }
      o.seat = open.reduce((a, b) => GUILD.seats[b].distanceTo(h.g.position) < GUILD.seats[a].distanceTo(h.g.position) ? b : a);
      const to = GUILD.seats[o.seat], a0 = Math.atan2(h.g.position.x - F.x, h.g.position.z - F.z), d = Math.atan2(Math.sin(Math.atan2(to.x - F.x, to.z - F.z) - a0), Math.cos(Math.atan2(to.x - F.x, to.z - F.z) - a0)), n = Math.ceil(Math.abs(d) / .6), way = [];
      for (let i = 1; i < n; i++) { const a = a0 + d * i / n; way.push(V(F.x + Math.sin(a) * 2.5, 0, F.z + Math.cos(a) * 2.5)); }
      o.clip = 'walk'; h.path([...way, to], 2.6, () => { h.look(F); play(o, 'sit'); });
    }
  }

  const toolOf = c => c && (c.type === 'work' ? c.tool : c.type === 'live' && !c.item.spawn && c.item.role) || null;
  function fight(o, a, room) {
    const c = a.cur;
    if (!o.job && room) {
      const s = A[room].join(o.h, c.text || ''); if (!s) return false;   // three to a room; the others wait on guard
      const j = s.j; o.job = { arena: A[room], j, room }; o.cur = c; o.clip = '';
      j.onBlow = () => { o.until = performance.now() + 900; }; j.onFall = () => { o.until = 0; }; j.onDone = () => { o.job = null; o.cur = null; o.clip = ''; o.seat = -1; };
      o.h.path([s.spot], 3.6, () => s.arrive());
    } else if (o.job && c !== o.cur) {
      o.cur = c;
      if (room) o.job.arena.start(o.job.j, c.text || '');
      else if (c.type === 'error') o.job.arena.fail(o.job.j);
    }
    return !!o.job;
  }
  // the engine asks this every frame once a tool has run its time, or an error has been shown: true = not yet
  function hold(a) {
    const o = crew.get(a.id), now = performance.now(), c = a.cur; if (!o || !o.job || a.hidden || !c) return false;
    const { j, arena } = o.job;
    if (o.ended !== c) {
      o.ended = c; o.until = 0;
      if (c.type === 'error') { if (j.want === 'fail' || arena.tone === 'err') o.until = now + 6500; }
      else if (toolOf(c)) {
        const bad = !!(c.bad || c.item && c.item.failed); arena.end(j, bad);
        if (!bad && a.t >= FINISH && j.here && arena.state === 'fight' && a.inbox.length < 2) { arena.finish(j); o.until = now + 8500; }
      }
    }
    return now < o.until && a.inbox.length < 2 && !a.leaving && !a.permReq;
  }

  function tend(o, a, dt) {
    if (!a.cur && o.placed) return;   // between two actions, for one frame
    const [x, z] = un(a), h = o.h, c = a.cur || {}, err = a.mode === 'error';
    o.chest.g.visible = !!a.carry; h.carry = a.carry && !o.job ? 1 : 0;
    // another tool in the same room: the engine takes a step aside, the hero fights on
    if (a.walking && !(o.job && c.type === 'walk' && c.role === o.job.room)) { leaveRoom(o); follow(o, x, z, dt); o.placed = true; return; }
    if (!o.placed) { h.put(floorAt(x, z)); o.placed = true; }
    if (!a.walking) { const t = toolOf(c), here = zone(x, z); if (!o.job) stand(o); if (fight(o, a, t && t === here ? t : null)) return; }
    if (o.job) return;
    if (err) { if (o.cur !== c) { o.cur = c; o.down = 1.4; play(o, 'slump'); h.dizzy = 1; } if (o.down > 0 && (o.down -= dt) <= 0) { h.dizzy = 0; play(o, 'rise'); } return; }
    const here = zone(x, z), role = a.target && a.target.role, asking = a.mode === 'perm' && !a.approved, busy = a.mode === 'work' || a.mode === 'live' || a.mode === 'compact';
    if (!asking && !busy && a.mode === 'idle' && !a.thinking && here === 'hall' && (!role || role === 'idle')) return sit(o);
    if (o.seat >= 0) { if (o.clip === 'walk') return; if (busy || asking) { o.seat = -1; } else if (a.thinking) return; }
    const f = asking || a.mode === 'inspect' ? master.h.g.position : ROOMS[here] ? ROOMS[here].at : faces[role] ? p1.set(faces[role][0], 0, faces[role][1]) : null; if (f) h.look(f);
    play(o, asking ? 'ask' : a.mode === 'inspect' ? 'guard' : busy ? 'work' : a.thinking ? 'think' : 'guard');
  }

  const master = person(MASTER); master.placed = true; master.h.put(GUILD.master); master.h.look(GUILD.fire);
  function tendMaster(L, dt) {
    const h = master.h;
    if (!L.atDesk && L.walking) { const [x, z] = un(L); return follow(master, x, z, dt); }
    stand(master);
    if (L.atDesk && h.g.position.distanceTo(GUILD.master) > .05) h.put(GUILD.master);
    const first = [...crew.values()].find(o => o.a && !o.a.walking && (o.a.mode === 'perm' && !o.a.approved || o.a.mode === 'inspect')), who = !L.atDesk && L.target && crew.get(L.target.id) || first;
    h.look(who ? who.h.g.position : GUILD.fire); play(master, L.stamp > 0 ? 'cheer' : L.wave > 0 ? 'ask' : 'guard');
  }

  function people(list, L, dt) {
    const here = new Set();
    for (const a of list) {
      here.add(a.id); let o = crew.get(a.id); if (!o) { o = person(LOOK[a.crewIdx % LOOK.length], a.isSub); crew.set(a.id, o); }
      o.a = a; o.box.visible = !a.hidden; if (a.hidden) { leaveRoom(o); o.placed = false; o.seat = -1; o.moving = false; continue; }
      tend(o, a, dt);
    }
    for (const [id, o] of crew) if (!here.has(id)) { dismiss(o); crew.delete(id); }
    // people standing on the same spot step apart (only on screen; the engine's positions stay as they are)
    const idle = [...crew.values()].filter(o => !o.a.hidden && !o.moving && !o.job && o.seat < 0);
    for (let i = 0; i < idle.length; i++) for (let j = i + 1; j < idle.length; j++) {
      const p = idle[i].h.g.position, q = idle[j].h.g.position; let dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > .85) continue; if (d < .02) { dx = Math.cos(j * 2.4); dz = Math.sin(j * 2.4); d = 1; }
      const k = (.85 - Math.min(d, .85)) / 2 / d * Math.min(1, dt * 5); p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k;
    }
    tendMaster(L, dt);
    for (const o of crew.values()) if (!o.h.clock && !o.a.hidden) o.h.update(dt, free.now, fx);
    master.h.update(dt, free.now, fx);
  }

  /* ---------------- the treasure: five chests, then a magic circle sends them to the vault ---------------- */
  const kit = fx.kit(), pileAt = LOOT.clone().add(V(0, 0, -.55)), pile = [0, 1, 2, 3, 4].map(i => { const c = Wd.chest(); c.g.visible = false; c.home = pileAt.clone().add(V((i < 4 ? i % 2 : .5) * .84 - .42, (i >> 1) * .68, 0)); return c; }); let phase = '', had = 0;
  function treasure(car, dt) {
    if (car.phase !== phase) {
      phase = car.phase; fx.clock = free;
      if (phase === 'leaving') { kit.circle.show(pileAt.clone().add(V(0, .06, 0)), 1.7, [4, 2.4, .7]); }
      if (phase === 'gone') { kit.circle.show(null, 0); fx.ring(pileAt.clone().add(V(0, .1, 0)), 3, '#ffd27a'); fx.coins(pileAt.clone().add(V(0, 1.4, .3)), 20); }
    }
    const go = phase === 'leaving' ? Math.max(0, Math.min(1, (car.t - .5) / 1.9)) : 0;
    if (car.count > had && phase !== 'leaving') { fx.clock = free; fx.coins(LOOT.clone().add(V(0, 1, .3)), 14); } had = car.count;
    pile.forEach((c, i) => { c.g.visible = i < car.count && phase !== 'gone' && phase !== 'returning'; c.g.position.copy(c.home); c.g.position.y += go * go * 3.4; c.g.rotation.y = go * go * (5 + i) + (i * .37 % .2 - .1); c.g.scale.setScalar(Math.max(.001, 1 - Math.pow(go, 4))); });
    kit.update(dt, free.now);
  }

  /* ---------------- camera, monsters' names and the buttons under the picture ---------------- */
  const el = document.createElement('div'); el.id = 'dungeon'; el.append(r.domElement); r.domElement.setAttribute('aria-label', 'กิลด์ดันเจี้ยน 3 มิติ ลากเพื่อหมุน');
  const foes = arenas.map(a => { const d = document.createElement('div'); d.className = 'foe'; d.innerHTML = '<i><b></b><span></span><div class="hp"><u></u><u></u></div></i>'; el.append(d); return { a, d, b: d.querySelector('b'), s: d.querySelector('span'), u: d.querySelectorAll('u') }; });
  const views = { all: [V(1.8, 25, 33), V(1.8, .5, -5)], hall: [V(.6, 8.4, 14.5), V(.6, .7, -.6)] }; for (const a of arenas) views[a.key] = a.room.cam;
  let mode = 'all', tour = 0, tourT = 0; cam.position.copy(views.all[0]); ctl.target.copy(views.all[1]);
  const nav = document.createElement('div'); nav.className = 'planets orbs'; el.append(nav);
  const spots = [['all', 'เห็นทั้งดันเจี้ยน', '#ffb45c'], ['hall', 'ไปดูโถงกิลด์', '#b9783f'], ['read', 'ไปดูห้องสมุดผีสิง', '#58d8c0'], ['edit', 'ไปดูโรงตีเหล็ก', '#ff7a2e'], ['bash', 'ไปดูรังมังกร', '#e8453c'], ['web', 'ไปดูถ้ำประตูมิติ', '#a878ff'], ['auto', 'พาชมห้องที่กำลังสู้', '#f6ead2']]
    .map(([k, title, c]) => { const e = document.createElement('button'); e.style.setProperty('--d', c); e.title = title; e.setAttribute('aria-label', title); e.onclick = () => look(mode === k ? 'all' : k); nav.append(e); return { k, e }; });
  function look(k) { mode = k; tour = tourT = 0; for (const s of spots) s.e.setAttribute('aria-pressed', s.k === k); }
  ctl.addEventListener('start', () => look('free')); look('all');
  const seen = () => mode === 'auto' ? (tour ? keys[tour - 1] : 'all') : mode, pull = V(), pv = V();
  let W = 1, H = 1, last = 0, real = 0, tick = 0;
  function size() { r.setSize(W, H); const p = r.getPixelRatio(); post.size(W * p | 0, H * p | 0); cam.aspect = W / H; cam.fov = cam.aspect < 1.5 ? 32 * 1.5 / cam.aspect : 32; cam.updateProjectionMatrix(); fx.H.value = H * p / 2 / Math.tan(cam.fov * Math.PI / 360); }
  function camera(dt) {
    if (mode === 'auto' && (tourT += dt) > (tour ? 8 : 6)) { tourT = 0; for (let i = 0; i < 5; i++) { tour = (tour + 1) % 5; if (!tour || A[keys[tour - 1]].state === 'fight') break; } }
    const v = views[seen()];
    if (v) { const q = A[seen()]?.dim || 0, k = 1 - Math.exp(-dt * (q > .05 ? 3.4 : 1.8)); pull.copy(v[0]).sub(v[1]).multiplyScalar(.24 * q).add(v[0]); pull.y += 1.2 * q; cam.position.lerp(pull, k); pull.copy(v[1]); pull.y += 1.5 * q; ctl.target.lerp(pull, k); }   // a step back makes room for the tall finishers
    ctl.update(dt);
  }
  function toScreen(p) { pv.copy(p).project(cam); return [(pv.x * .5 + .5) * W, (.5 - pv.y * .5) * H]; }
  function labels(at, wide) {
    el.classList.toggle('wide', wide);
    for (const { a, d, b, s, u } of foes) {
      const on = (a.state === 'waking' || a.state === 'fight' || a.state === 'dying') && (wide || a.key === at); d.style.opacity = on ? 1 : 0; if (!on) continue;
      const [x, y] = toScreen(p1.copy(a.room.at).add(p2.set(a.key === 'bash' ? -1.4 : 0, TALL[a.key], 0))); d.style.transform = `translate(${x.toFixed(1)}px,${Math.max(wide ? 40 : 60, y).toFixed(1)}px)`;
      d.className = 'foe ' + a.tone; if (b.textContent !== a.boss) b.textContent = a.boss; if (s.textContent !== a.note) s.textContent = a.note; u[0].style.transform = `scaleX(${a.hpS})`; u[1].style.transform = `scaleX(${a.hp})`;
    }
    for (const s of spots) if (A[s.k]) s.e.style.setProperty('--g', A[s.k].state === 'fight' ? Math.round(A[s.k].hp * 100) + '%' : '0%');
  }
  function draw() {
    const at = seen(), wide = !A[at]; let still = null, s = 0, flash = 0, dim = 0, hush = 0, grey = 0;
    for (const a of arenas) { const mine = a.key === at, k = mine ? 1 : wide ? .22 : .05; s = Math.max(s, a.shake * k); if (mine) { flash = Math.max(flash, a.flash); dim = Math.max(dim, a.dim * .8); hush = Math.max(hush, a.hush); } if ((wide || mine) && a.grey > grey) { grey = a.grey; still = a; } }
    if (calmly) s = flash = 0; s = s * s * 1.6 + s * .12;
    const ox = Math.sin(real * 71) * s, oy = Math.sin(real * 93 + 1) * s; cam.position.x += ox; cam.position.y += oy; cam.updateMatrixWorld(); labels(at, wide);
    if (still) { const g = post.stop, c = V(1, 0, 0).applyQuaternion(cam.quaternion), put = (v, p, R) => { const a = p.clone().project(cam), b = p.clone().addScaledVector(c, R).project(cam); v.set(a.x * .5 + .5, a.y * .5 + .5, Math.abs(b.x - a.x) * .5 * cam.aspect); }; g.asp.value = cam.aspect; put(g.gp.value, still.room.at.clone().add(V(0, 1.8, 0)), 1 + 7 * grey * (2 - grey)); const h = still.keeper; if (h) put(g.gh.value, h.g.position.clone().add(V(0, .85, 0)), 1.25); }
    post.draw(flash, !(tick++ % 2), dim, hush, grey); cam.position.x -= ox; cam.position.y -= oy;
  }
  // up to 60 pictures a second while something fights, 30 when it is quiet. A machine that can't keep up gets a coarser picture, not a jerky one.
  // It goes by the usual frame, not the average: one hiccup says nothing about the machine.
  let gaps = [], sum = 0;
  function adapt(gap, lively) {
    if (!lively || gap > 400 || real < 3) { gaps = []; sum = 0; return; }
    sum += gap; if (gaps.push(gap) < 40 && sum < 2500) return; const m = gaps.sort((p, q) => p - q)[gaps.length >> 1]; gaps = []; sum = 0; const p = r.getPixelRatio();
    if (m > 30 && !post.light) post.lighten(); else if (m > 36 && p > .6) { r.setPixelRatio(Math.max(.6, p * .88)); size(); }
  }

  // warm up: everything a finisher needs is built and compiled now, not in the middle of the first one
  for (const a of arenas) a.kit.warm(); r.setRenderTarget(post.main); r.compile(S, cam); r.setRenderTarget(null);

  const shots = new Map();
  function portrait(i) {
    if (shots.has(i)) return shots.get(i);
    const g = new T.Group(), h = makeHero(g, ...(i < 0 ? MASTER : LOOK[i % LOOK.length])); h.put(V()); h.look(V(.45, 0, 1)); h.play('guard'); for (let k = 0; k < 30; k++) h.update(.05, 1 + k * .05, null);
    const pc = new T.PerspectiveCamera(21, 96 / 150, .1, 20); pc.position.set(0, 1.25, 5.2); pc.lookAt(0, .98, 0); const im = snapshot(r, S.environment, g, pc); shots.set(i, im); return im;
  }

  return {
    el, canvas: r.domElement, hold, portrait,
    resize(w, h) { if (w === W && h === H || !w || !h) return; W = w; H = h; size(); },
    frame({ agents, boss, car }, now) {
      const lively = arenas.some(a => a.state !== 'empty'), gap = now - last; if (gap < (lively ? 14 : 30)) return; last = now; adapt(gap, lively);
      const dt = Math.max(0, Math.min(.05, gap / 1000)); real += dt; free.dt = dt; free.now += dt; fx.clock = free;
      people(agents, boss, dt); for (const a of arenas) a.update(dt);
      fx.clock = free; treasure(car, dt); fx.guards.length = 0; for (const a of arenas) a.guards(fx.guards); fx.update(dt, free.now); Wd.update(dt, free.now);
      const w = Wd.swirl.material.uniforms.k, q = A.web.state; w.value += ((q === 'empty' ? .3 : q === 'waking' || q === 'dying' ? 1.4 : .6) - w.value) * (1 - Math.exp(-dt * 3));
      camera(dt); draw();
    },
    // map position (and height above the floor) -> pixels on the stage; who: follow that person's drawn position
    project(x, y, h = 0, who) {
      const o = who && (who.id != null ? crew.get(who.id) : master);
      if (o && o.placed) { p1.copy(o.h.g.position); p1.y += h > 0 ? h * .088 * (who.isSub ? .8 : 1) : h * .1; }
      else { const [X, Z] = un({ x, y }); floorAt(X, Z, p1).y += h / K; }
      const far = p1.distanceTo(cam.position), [sx, sy] = toScreen(p1); return { x: sx, y: sy, z: Math.max(100, Math.round(700 - far * 8)), off: pv.z > 1 };
    },
    get sharpness() { return r.getPixelRatio(); }, info: r.info, debug: { cam, ctl, crew, master, A, post, look, get light() { return post.light; }, S },
  };
}
