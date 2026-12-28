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
import { makeGlass } from './dungeon/glass.js';
import { snapshot } from './crew-3d.js';
import { SKILLS } from './dungeon/skills.js';

// one look per crew member (engine.js CREW, same order), then the ones who only come when they are picked
const LOOK = [['lion', '#d83a34'], ['magus', '#5a6cf0'], ['elf', '#2f9a68'], ['dark', '#5a41ad'], ['star', '#3a4bb0'], ['chrono', '#1f9c90'], ['storm', '#ffc22e'], ['sakura', '#e2568a'], ['sea', '#1f7fc4'], ['rift', '#7fd9b8'], ['card', '#cf2233'], ['ink', '#5d6470'], ['sword', '#b98a34'], ['umbra', '#8e2a3a'], ['bare', '#2f5fae']], MASTER = ['master', '#2f8f6a'];
const FINISH = 4.5;   // a tool that ran this many seconds gets a finishing blow
const TALL = { bash: 6.4, read: 5.9, edit: 5.6, web: 5.6 };

export function createDungeon({ K, un, zone, faces, crew: titles, heroes }) {
  const calmly = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .5, 200), ctl = new OrbitControls(cam, r.domElement);
  // most of what hangs in the scene is a hidden set piece waiting for its move: what is hidden needs no place in the world yet
  S.updateMatrixWorld = f => { for (const c of S.children) if (c.visible) c.updateMatrixWorld(f); };
  Object.assign(ctl, { enableDamping: true, minDistance: 6, maxDistance: 60, maxPolarAngle: 1.45, minAzimuthAngle: -1.1, maxAzimuthAngle: 1.1 });
  // what belongs to whom, for the one finisher that takes the room away: things[key] is all a room's fight has put on the stage
  const things = {}, made = f => { const n = S.children.length, o = f(); return [o, S.children.slice(n)]; }, Wd = world(S, r), lights = S.children.filter(o => o.isLight), [fx, common] = made(() => makeFx(S, cam)), arenas = Object.values(ROOMS).map(q => { const [a, l] = made(() => makeArena(S, fx, Wd, q)); things[a.key] = new Set(l); return a; }), A = Object.fromEntries(arenas.map(a => [a.key, a])), keys = ['read', 'edit', 'bash', 'web'];
  const post = makePost(r, S, cam), pane = makeGlass(S, cam, post), stays = new Set([...lights, ...common, ...fx.shared]), free = { dt: 0, now: 0 };

  /* ---------------- people ---------------- */
  // figures are kept and used again: a new session gets one that somebody left behind, if there is one in that look
  const crew = new Map(), spare = new Map();
  // someone with a second shape has shaders nobody has seen yet: ask the card for them now, not when the shape comes out
  const ready = o => { r.setRenderTarget(post.main); r.compile(o, cam, S); r.setRenderTarget(null); };
  function figure([kind, color], small) {
    const id = kind + color + (small ? '-' : ''), box = spare.get(id)?.pop(); if (box) { box.box.visible = true; S.add(box.box); return box; }
    const g = new T.Group(), h = makeHero(g, kind, color), chest = Wd.chest(); S.add(g); if (small) h.g.scale.setScalar(.76);
    chest.hold(h.over); chest.g.visible = false;
    ready(g);
    return { id, box: g, h, chest };
  }
  // the hero's own colours if it is the one that came with the agent's name, else the agent's colour, so two alike can be told apart
  function lookOf(a) { const i = heroes.of(a), own = (a.parent || a).crewIdx === i; return own ? LOOK[i] : [LOOK[i][0], a.color]; }
  // someone was given another hero: finish the move they are in, then change where they stand
  function change(o, a) {
    const look = lookOf(a); if (o.look[0] === look[0] && o.look[1] === look[1]) return;
    if (o.job && !o.job.arena.rest(o.job.j)) return;
    const won = !!o.job && o.job.j.want === 'win';   // their tool is done and the last blow is still to come: the new hero lands it
    leaveRoom(o); const at = o.h.g.position.clone(), { id, box, h, chest } = o;
    h.carry = h.pace = h.dizzy = 0; S.remove(box); if (!spare.has(id)) spare.set(id, []); spare.get(id).push({ id, box, h, chest });
    Object.assign(o, figure(look, a.isSub), { look, moving: false, clip: '', seat: -1, cur: null, until: won ? performance.now() + 8500 : 0, down: 0, won });
    if (o.placed) { o.h.put(at); fx.clock = free; fx.ring(at.clone().add(V(0, .06, 0)), 1.8, '#ffe2ad'); for (let i = 0; i < 18; i++) fx.emit(at.clone().add(V((Math.random() - .5) * .8, Math.random() * 1.5, (Math.random() - .5) * .8)), V((Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2), 'gold', .16, .02, .6, { soft: true }); }
  }
  function person(look, small) { return { ...figure(look, small), look, off: V(), moving: false, job: null, clip: '', seat: -1, cur: null, ended: null, until: 0, down: 0, placed: false }; }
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
      if (show && show.o.job && show.arena === A[room] && A[room].jobs.length > 2) toRoom(show.arena);   // real work comes first
      const s = A[room].join(o.h, c.text || ''); if (!s) return false;   // three to a room; the others wait on guard
      const j = s.j; o.job = { arena: A[room], j, room }; o.cur = c; o.clip = '';
      if (o.ended === c) { A[room].end(j, !!(c.bad || c.item && c.item.failed)); if (o.won) A[room].finish(j); } o.won = false;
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
      here.add(a.id); let o = crew.get(a.id); if (!o) { o = person(lookOf(a), a.isSub); crew.set(a.id, o); } else change(o, a);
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

  /* ---------------- one hero shows what they can do ---------------- */
  // A guest who belongs to no agent: they go to the emptiest room, and go through their skills there, close to the camera.
  let show = null;
  function showSkills(i, a) {
    const had = show; show = null; if (a) { chosen = a.id; fold(false); } else if (!had) foldAsLeft();   // a click on someone is for giving them a hero: that needs the whole panel
    if (had) { if (had.o.job) had.o.job.j.onDone = null; dismiss(had.o); }
    if (i < 0) { panel.hidden = true; if (had && (mode === 'show' || mode === 'free')) look('all'); return; }
    i %= LOOK.length; show = { i, kind: LOOK[i][0], arena: null, o: person(LOOK[i]), list: SKILLS[LOOK[i][0]], at: -1, only: -1, now: -1 };
    show.o.placed = true; toRoom(null, had && had.arena); paint(); if (mode !== 'show') look('show');
  }
  // the guest goes to the emptiest room (rather the one they are in already), and waits out of sight while all are full
  const full = a => a.jobs.length > 2;
  function toRoom(not, same) {
    const { o } = show; if (o.job) { o.job.j.onDone = null; leaveRoom(o); }
    const to = same && !full(same) ? same : ['bash', 'web', 'edit', 'read'].map(k => A[k]).filter(a => a !== not).reduce((p, q) => q.jobs.length < p.jobs.length ? q : p);
    show.arena = to; o.box.visible = !full(to); o.h.put(to.room.way.at(-1)); if (!full(to)) enlist();
  }
  function enlist() {
    const { o, arena } = show, s = arena.join(o.h, ''); if (!s) return;
    const j = s.j; o.job = { arena, j, room: arena.key }; j.onDone = () => { o.job = null; };
    j.next = () => {
      if (!show || show.o !== o) return null;
      show.at = show.only >= 0 ? show.only : (show.at + 1) % show.list.length; show.now = show.at; j.rush = false;
      const k = show.list[show.at]; j.big = k.big; arena.start(j, k.name); paint(); return k.do;
    };
    o.h.path([s.spot], 3.6, () => s.arrive());
  }
  function tendShow(dt) { if (!show) return; if (!show.o.job) { if (full(show.arena) || !show.o.box.visible) toRoom(); else enlist(); } if (show && !show.o.h.clock) show.o.h.update(dt, free.now, fx); if (show) offer(); }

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
  // the skill panel: who, what, and what it is called
  const make = (tag, cls, to, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (to) to.append(e); return e; };
  const opener = make('button', 'skillOpen', el, '✨ ดูสกิล'), panel = make('div', 'skills', el); opener.onclick = () => showSkills(0); panel.hidden = true;
  const title = make('div', 'now', panel), nameE = make('b', '', title), whatE = make('span', '', title), chips = make('div', 'chips', panel), whoE = make('div', 'who', panel);
  const heads = LOOK.map((l, i) => { const e = make('button', '', whoE), c = make('canvas', '', e); c.width = 96; c.height = 150; make('span', '', e, titles[i]); e.title = titles[i]; e.onclick = () => showSkills(i); return { e, c }; });
  // give this hero to one of the agents
  const giveE = make('div', 'give', panel); make('span', '', giveE, 'ให้'); const toE = make('select', '', giveE); toE.setAttribute('aria-label', 'เลือก agent'); toE.onchange = () => { chosen = +toE.value; offer(); };
  const forAll = make('button', 'big', giveE), forOne = make('button', '', giveE), undo = make('button', '', giveE, '↺ คืนตัวเดิม'); let chosen = 0, offered = '';
  const team = () => [...crew.values()].map(o => o.a).filter(a => !a.isSub && !a.leaving), target = () => { const t = team(); return t.find(a => a.id === chosen) || t[0]; };
  const give = scope => () => { const a = target(); if (a && show) heroes.set(a, scope ? show.i : null, scope); };
  forAll.onclick = give('project'); forOne.onclick = give('session'); undo.onclick = give('');
  function offer() {
    const t = team(), a = target(), mine = a && LOOK[heroes.of(a)][0] === show.kind, sig = [show.kind, a && a.id, mine, a && heroes.picked(a), a && heroes.all(a), a && heroes.own(a), ...t.map(b => b.id)].join(); if (sig === offered) return; offered = sig;
    giveE.hidden = !a; if (!a) return;
    toE.replaceChildren(...t.map(b => new Option(b.name + (b.project ? ' · ' + b.project : ''), b.id, false, b === a)));
    forAll.hidden = !a.project; forAll.disabled = mine && heroes.all(a); forAll.textContent = (forAll.disabled ? '✓ ' : '') + `ใช้ทั้งโปรเจกต์ ${a.project}`; forAll.title = 'ทุก session ของโปรเจกต์นี้จะเป็นฮีโร่ตัวนี้ รวมถึงที่เปิดใหม่';
    forOne.textContent = mine ? '✓ ใช้อยู่' : a.project ? 'เฉพาะ session นี้' : 'ใช้ฮีโร่นี้'; forOne.disabled = mine; forOne.className = a.project ? '' : 'big'; undo.hidden = heroes.picked(a) == null; undo.textContent = '↺ คืนตัวเดิม' + (a.project && !heroes.own(a) ? 'ทั้งโปรเจกต์' : '');
  }
  const shut = make('button', 'shut', panel, '✕'); shut.title = 'ปิดโหมดดูสกิล (Esc)'; shut.setAttribute('aria-label', shut.title); shut.onclick = () => showSkills(-1);
  // folded to one slim bar, so the panel is not in front of the fight; stays the way it was left
  const foldE = make('button', 'fold', panel); let folded = false;
  function fold(v, keep) { folded = v; panel.classList.toggle('folded', v); foldE.innerHTML = v ? '▴<span> กาง</span>' : '▾<span> พับ</span>'; foldE.title = v ? 'กางแผงเลือกท่าและฮีโร่' : 'พับแผง ให้เห็นการต่อสู้เต็มๆ'; foldE.setAttribute('aria-label', foldE.title); foldE.setAttribute('aria-expanded', !v); if (keep) try { localStorage.setItem('av-skills-fold', v ? '1' : ''); } catch { } }
  foldE.onclick = () => fold(!folded, true);
  function foldAsLeft() { let v = ''; try { v = localStorage.getItem('av-skills-fold'); } catch { } fold(!!v); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && show && el.isConnected) showSkills(-1); });
  // where the skill buttons don't fit: one step back or forward
  const step = d => { const n = show.list.length; choose(((show.only >= 0 ? show.only : show.now) + d + n) % n); };
  for (const [d, s, t] of [[-1, '‹', 'ท่าก่อนหน้า'], [1, '›', 'ท่าถัดไป']]) { const e = make('button', 'step', null, s); e.setAttribute('aria-label', t); e.onclick = () => step(d); d < 0 ? title.prepend(e) : title.append(e); }
  let chipsOf = '';
  function paint() {
    panel.hidden = false; const { list, now, only, kind } = show, k = list[now];
    if (!heads[0].done) heads.forEach((h, i) => { h.done = true; h.c.getContext('2d').drawImage(portrait(i), 0, 0, 96, 150); });
    heads.forEach((h, i) => h.e.setAttribute('aria-pressed', LOOK[i][0] === kind));
    if (chipsOf !== kind) {
      chipsOf = kind; chips.replaceChildren();
      const all = make('button', '', chips, '▶ ทุกท่า'); all.onclick = () => choose(-1);
      list.forEach((s, i) => { const e = make('button', s.do === 'win' ? 'big' : '', chips, s.name); e.title = s.what; e.onclick = () => choose(i); });
    }
    [...chips.children].forEach((e, i) => { e.setAttribute('aria-pressed', i - 1 === only); e.classList.toggle('on', i - 1 === now); });
    nameE.textContent = k ? k.name : titles[show.i]; whatE.textContent = k ? k.what : 'กำลังเข้าห้องไปปลุกมอนสเตอร์';
  }
  // one skill over and over, or all of them in turn (-1)
  function choose(i) { show.only = i; if (i < 0) show.at = -1; if (show.o.job) show.o.job.j.rush = true; if (mode !== 'show') look('show'); paint(); }

  const views = { all: [V(1.8, 25, 33), V(1.8, .5, -5)], hall: [V(.6, 8.4, 14.5), V(.6, .7, -.6)] }; for (const a of arenas) views[a.key] = a.room.cam;
  let mode = 'all', tour = 0, tourT = 0; cam.position.copy(views.all[0]); ctl.target.copy(views.all[1]);
  const nav = document.createElement('div'); nav.className = 'planets orbs'; el.append(nav);
  const spots = [['all', 'เห็นทั้งดันเจี้ยน', '#ffb45c'], ['hall', 'ไปดูโถงกิลด์', '#b9783f'], ['read', 'ไปดูห้องสมุดผีสิง', '#58d8c0'], ['edit', 'ไปดูโรงตีเหล็ก', '#ff7a2e'], ['bash', 'ไปดูรังมังกร', '#e8453c'], ['web', 'ไปดูถ้ำประตูมิติ', '#a878ff'], ['auto', 'พาชมห้องที่กำลังสู้', '#f6ead2']]
    .map(([k, title, c]) => { const e = document.createElement('button'); e.style.setProperty('--d', c); e.title = title; e.setAttribute('aria-label', title); e.onclick = () => { if (show) showSkills(-1); look(mode === k ? 'all' : k); }; nav.append(e); return { k, e }; });
  function look(k) { mode = k; tour = tourT = 0; for (const s of spots) s.e.setAttribute('aria-pressed', s.k === k); }
  ctl.addEventListener('start', () => look('free')); look('all');
  const near = [V(), V()];   // beside the hero on show, with the monster in front of them
  function closeUp() { const { room } = show.arena, a = room.home[0], c = near[1].copy(a).lerp(room.at, .45); c.y += folded ? 2.25 : 1.65; near[0].set(c.x - Math.sign(room.at.x - a.x) * 3.2, c.y + 3, c.z + 14.8); return near; }
  const seen = () => show && (mode === 'show' || mode === 'free') ? show.arena.key : mode === 'auto' ? (tour ? keys[tour - 1] : 'all') : mode, pull = V(), pv = V();
  let W = 1, H = 1, last = 0, real = 0, tick = 0;
  function size() { r.setSize(W, H); const p = r.getPixelRatio(); post.size(W * p | 0, H * p | 0); cam.aspect = W / H; cam.fov = cam.aspect < 1.5 ? 32 * 1.5 / cam.aspect : 32; cam.updateProjectionMatrix(); fx.H.value = H * p / 2 / Math.tan(cam.fov * Math.PI / 360); }
  function camera(dt) {
    if (mode === 'auto' && (tourT += dt) > (tour ? 8 : 6)) { tourT = 0; for (let i = 0; i < 5; i++) { tour = (tour + 1) % 5; if (!tour || A[keys[tour - 1]].state === 'fight') break; } }
    const v = mode === 'show' && show ? closeUp() : mode === 'free' ? null : views[seen()];
    if (v) { const q = A[seen()]?.dim || 0, far = A[seen()]?.wide || 0, up = seen() === 'all' ? Math.max(A.edit.wide, A.web.wide) : 0, k = 1 - Math.exp(-dt * (q + up > .05 ? 3.4 : 1.8)); pull.copy(v[0]).sub(v[1]).multiplyScalar(.24 * q + .17 * far + .05 * up).add(v[0]); pull.y += 1.2 * q; cam.position.lerp(pull, k); pull.copy(v[1]); pull.y += 1.5 * q + .7 * far + 1.7 * up; ctl.target.lerp(pull, k); }   // a step back makes room for the tall finishers; the rooms upstairs need more sky
    ctl.update(dt);
  }
  function toScreen(p) { pv.copy(p).project(cam); return [(pv.x * .5 + .5) * W, (.5 - pv.y * .5) * H]; }
  function labels(at, wide) {
    el.classList.toggle('wide', wide);
    // the tag steps aside for finishers that stand right where it is: the sword sovereign's two, the judge's hall
    for (const { a, d, b, s, u } of foes) {
      const on = (a.state === 'waking' || a.state === 'fight' || a.state === 'dying') && (wide || a.key === at) && !show && !a.jobs.some(j => /^(p[56]|u5|b5)/.test(j.h.lent)); d.style.opacity = on ? 1 : 0; if (!on) continue;
      const [x, y] = toScreen(p1.copy(a.room.at).add(p2.set(a.key === 'bash' ? -1.4 : a.key === 'edit' ? (wide ? -1.9 : -.6) : a.key === 'web' ? .6 : 0, TALL[a.key], 0))); d.style.transform = `translate(${x.toFixed(1)}px,${Math.max(wide ? 40 : 60, y).toFixed(1)}px)`;
      d.className = 'foe ' + a.tone; if (b.textContent !== a.boss) b.textContent = a.boss; if (s.textContent !== a.note) s.textContent = a.note; u[0].style.transform = `scaleX(${a.hpS})`; u[1].style.transform = `scaleX(${a.hp})`;
    }
    for (const s of spots) if (A[s.k]) s.e.style.setProperty('--g', A[s.k].state === 'fight' ? Math.round(A[s.k].hp * 100) + '%' : '0%');
  }
  const away = []; let indoors = false;   // in the judge's hall: no signs of other rooms there
  function draw() {
    const at = seen(), wide = !A[at]; let still = null, s = 0, flash = 0, dim = 0, hush = 0, grey = 0;
    for (const a of arenas) { const mine = a.key === at, k = mine ? 1 : wide ? .22 : .05; s = Math.max(s, a.shake * k); if (mine) { flash = Math.max(flash, a.flash); dim = Math.max(dim, a.dim * .8); hush = Math.max(hush, a.hush); } if ((wide || mine) && a.grey > grey) { grey = a.grey; still = a; } }
    if (calmly) s = flash = 0; s = s * s * 1.6 + s * .12;
    const ox = Math.sin(real * 71) * s, oy = Math.sin(real * 93 + 1) * s; cam.position.x += ox; cam.position.y += oy; cam.updateMatrixWorld(); labels(at, wide);
    if (still) { const g = post.stop, c = V(1, 0, 0).applyQuaternion(cam.quaternion), put = (v, p, R) => { const a = p.clone().project(cam), b = p.clone().addScaledVector(c, R).project(cam); v.set(a.x * .5 + .5, a.y * .5 + .5, Math.abs(b.x - a.x) * .5 * cam.aspect); }; g.asp.value = cam.aspect; put(g.gp.value, still.room.at.clone().add(V(0, 1.8, 0)), 1 + 7 * grey * (2 - grey)); const h = still.keeper; if (h) put(g.gh.value, h.g.position.clone().add(V(0, .85, 0)), 1.25); }
    // a cut through the picture: all of it when we are in that room, only around the monster when we see the whole dungeon
    const sl = arenas.find(a => (a.split.k || a.split.line) && (wide || a.key === at)), cu = post.stop; cu.ck.value = cu.cl.value = 0;
    if (sl) { const { p, a, k, line } = sl.split, c = p.clone().project(cam), e = p.clone().addScaledVector(V(1, 0, 0).applyQuaternion(cam.quaternion), 5.5).project(cam); cu.asp.value = cam.aspect; cu.cp.value.set(c.x * .5 + .5, c.y * .5 + .5, wide ? Math.abs(e.x - c.x) * .5 * cam.aspect : 3); cu.cd.value.set(Math.cos(a), Math.sin(a)); cu.ck.value = k * (calmly ? .3 : 1); cu.cl.value = line; }
    const st = arenas.find(a => a.strip.k && (wide || a.key === at)); cu.sk.value = 0;
    if (st) { const { p, a, k } = st.strip, c = p.clone().project(cam), e = p.clone().addScaledVector(V(1, 0, 0).applyQuaternion(cam.quaternion), 3.9).project(cam); cu.asp.value = cam.aspect; cu.sp.value.set(c.x * .5 + .5, c.y * .5 + .5, Math.abs(e.x - c.x) * .5 * cam.aspect); cu.sa.value = a; cu.sk.value = k * (calmly ? .3 : 1); }
    // the room as a painting: all of it when we are in there, a round patch of the picture from further away
    const sh = arenas.find(a => a.sheet.on && (wide || a.key === at)); cu.pp.value.z = 0;
    if (sh) { const s = sh.sheet, X = V(1, 0, 0).applyQuaternion(cam.quaternion), on = (p, R) => { const a = p.clone().project(cam), b = p.clone().addScaledVector(X, 1).project(cam); return [a.x * .5 + .5, a.y * .5 + .5, Math.abs(b.x - a.x) * .5 * cam.aspect * R]; }, a = on(wide && s.R > 8 ? sh.room.at.clone().add(V(0, 1.7, 0)) : s.p, wide ? Math.min(s.r, 6.2) : s.r), b = on(s.q || s.p, s.h), f = on(sh.mon.chest(), 1); cu.asp.value = cam.aspect; cu.pp.value.set(a[0], a[1], a[2], b[2]); cu.pq.value.set(b[0], b[1]); cu.pf.value.set(...f); cu.pt.value = Math.floor(real * 8) * .37; }
    // the room as a pane of glass: gone only for whoever is in it
    const gl = arenas.find(a => a.glass.phase && (wide || a.key === at)); if (gl) gl.glass.still = calmly;
    const mine = gl && !wide ? new Set(gl.jobs.map(j => j.h.g.parent)) : null; cu.vd.value = pane.before(gl, !!mine, real, o => stays.has(o) || things[gl.key].has(o) || mine.has(o));
    // the hall of the judge, and the sky above the clouds: whoever is in that room sees nothing else; from further away there is a small one, in or over the room
    indoors = false; for (const a of arenas) for (const hall of [a.kit.hall, a.kit.heaven]) { if (!hall.on) continue; const inside = !wide && a.key === at; hall.stage(inside); if (inside) { indoors = true; const own = new Set(a.jobs.map(j => j.h.g.parent)); for (const o of S.children) if (o.visible && !stays.has(o) && !things[a.key].has(o) && !own.has(o)) { o.visible = false; away.push(o); } } }
    post.draw(flash, !(tick++ % 2), dim, hush, grey); pane.after(); for (const o of away) o.visible = true; away.length = 0; cam.position.x -= ox; cam.position.y -= oy;
  }
  // while something fights: every tick of a 60-100 Hz screen, every second one at 120-165 Hz (72 a second at 144), and about 30 when it is quiet. A machine that can't keep up gets a coarser picture, not a jerky one.
  // It goes by the usual frame, not the average: one hiccup says nothing about the machine.
  let gaps = [], sum = 0;
  function adapt(gap, lively) {
    if (!lively || gap > 400 || real < 3) { gaps = []; sum = 0; return; }
    sum += gap; if (gaps.push(gap) < 40 && sum < 2500) return; const m = gaps.sort((p, q) => p - q)[gaps.length >> 1]; gaps = []; sum = 0; const p = r.getPixelRatio();
    if (m > 30 && !post.light) post.lighten(); else if (m > 36 && p > .6) { r.setPixelRatio(Math.max(.6, p * .88)); size(); }
  }

  // warm up: everything a finisher needs is built and compiled now, not in the middle of the first one
  for (const a of arenas) for (const o of made(() => a.kit.warm())[1]) things[a.key].add(o); r.setRenderTarget(post.main); r.compile(S, cam); r.setRenderTarget(null);

  const shots = new Map();
  // who: an agent, or a number for one of the usual looks (-1: the master)
  function portrait(who) {
    const look = who < 0 ? MASTER : who >= 0 ? LOOK[who % LOOK.length] : lookOf(who), i = look.join(); if (shots.has(i)) return shots.get(i);
    const g = new T.Group(), h = makeHero(g, ...look); h.put(V()); h.look(V(.45, 0, 1)); h.play('guard'); const sky = h.tall > .2; if (h.star) h.star.stay(V(-.5, .52, .75), .85);   // the halo needs room, and the small galaxy keeps clear of the face
    for (let k = 0; k < 30; k++) h.update(.05, 1 + k * .05, null);
    const pc = new T.PerspectiveCamera(sky ? 26 : 21, 96 / 150, .1, 20); pc.position.set(0, 1.25, 5.2); pc.lookAt(0, sky ? 1.12 : .98, 0); const im = snapshot(r, S.environment, g, pc); shots.set(i, im); return im;
  }

  return {
    el, canvas: r.domElement, hold, portrait, showSkills,
    resize(w, h) { if (w === W && h === H || !w || !h) return; W = w; H = h; size(); },
    frame({ agents, boss, car }, now) {
      const lively = arenas.some(a => a.state !== 'empty'), gap = now - last; if (gap < (lively ? 9.5 : 30)) return; last = now; adapt(gap, lively);
      const dt = Math.max(0, Math.min(.05, gap / 1000)); real += dt; free.dt = dt; free.now += dt; fx.clock = free;
      people(agents, boss, dt); tendShow(dt); for (const a of arenas) a.update(dt);
      fx.clock = free; treasure(car, dt); fx.guards.length = 0; for (const a of arenas) a.guards(fx.guards); fx.update(dt, free.now); Wd.update(dt, free.now);
      const w = Wd.swirl.material.uniforms.k, q = A.web.state; w.value += ((q === 'empty' ? .3 : q === 'waking' || q === 'dying' ? 1.4 : .6) - w.value) * (1 - Math.exp(-dt * 3));
      camera(dt); draw();
    },
    // map position (and height above the floor) -> pixels on the stage; who: follow that person's drawn position
    project(x, y, h = 0, who) {
      const o = who && (who.id != null ? crew.get(who.id) : master);
      if (o && o.placed) { p1.copy(o.h.g.position); p1.y += h > 0 ? h * .088 * (who.isSub ? .8 : 1) * (1 + .95 * o.h.tall) : h * .1; }
      else { const [X, Z] = un({ x, y }); floorAt(X, Z, p1).y += h / K; }
      const far = p1.distanceTo(cam.position), [sx, sy] = toScreen(p1); return { x: sx, y: sy, z: Math.max(100, Math.round(700 - far * 8)), off: pv.z > 1 || indoors && !who };
    },
    get sharpness() { return r.getPixelRatio(); }, info: r.info, debug: { cam, ctl, crew, master, A, post, look, get show() { return show; }, choose, get light() { return post.light; }, S },
  };
}
