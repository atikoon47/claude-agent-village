/* HD style of the Kitchen theme (Pixel/HD switch): same kitchen and story, but the line cooks are AI-made sprites
   (assets/sprites/kitchen/, built by tools/build-sprites.py, drawn with js/sprites.js) on the high-res layer.
   Poses without a sheet yet fall back to the standing one. The head chef is one too (lead_*, his own colours);
   station pictures replace the pixel ones one by one (kitchen.js drawStatic). */
(() => {
  const K = THEMES.kitchen;
  const { SHEETS, blit, drawPic } = spriteKit('assets/sprites/kitchen/');

  registerStyle('kitchen', 'hd', {
    ...K,
    hdScene: true,      // the scene is drawn at screen resolution, so station pictures keep their detail
    drawPic,            // kitchen.js draws a station's picture in place of its pixel one when there is one
    drawChar(c, a, frame, t) {
      const scale = a.isSub ? .75 : 1;   // helpers (ลูกมือ) are the same cook, smaller
      let flip = a.flip;
      // a failed step: the error strip plays once over the 1.8 s error state; without one, the old head-shake
      const oops = a.mode === 'error' && !a.walking && SHEETS.error;
      if (a.mode === 'error' && !oops) flip = Math.sin(t * 10) > 0;
      // at the head chef's pass waiting for a taste: holding the plate up to him
      const asking = !a.walking && a.cur && a.cur.type === 'perm' && !a.approved && SHEETS.ask;
      if (asking) flip = a.x > this.places.permission.x;
      const working = !a.walking && !asking && !oops && (a.mode === 'work' || a.mode === 'live') && SHEETS.work;
      const sheet = oops ? 'error' : asking ? 'ask' : working ? 'work' : a.walking && SHEETS.walk ? 'walk' : 'idle';
      // resting holds still (the AI frames differ all over, so looping them shimmers)
      const f = sheet === 'idle' ? 0 : oops ? Math.min(SHEETS.error.frames - 1, Math.floor((a.t || 0) / 1.8 * SHEETS.error.frames))
        : Math.floor(t * (a.walking ? 9 : 5) + a.id);
      PX.ellipse(c, Math.round(a.x), Math.round(a.y), 5 * scale, 1.5, 'rgba(0,0,0,.22)');
      if (!blit(c, sheet, a.color, f, a.x, a.y, flip, scale, true)) K.drawChar.call(this, c, a, frame, t);
    },
    drawPortrait(c, a) { if (!blit(c, 'idle', a.color, 0, a.x, 24, false)) K.drawChar.call(this, c, a, 0, 0); },

    places: { ...K.places, read: { x: 48, y: 112 }, web: { x: 352, y: 112 }, wrap: { x: 92, y: 140 },
      deliver: { x: 318, y: 143 }, intake: { x: 200, y: 185 } },   // clear of the bigger drawn furniture
    leadSeat: { x: 200, y: 39 },   // only places his speech bubble: just above the toque
    // the head chef at the pass, between the brick wall (kitchen.js drawStatic) and the counter drawn over his legs.
    // Poses without a sheet yet (taste, call, walk) use the standing one.
    drawLead(c, t, busy, L) {
      if (!SHEETS.lead_idle || !SHEETS.pass_counter) return K.drawLead.call(this, c, t, busy, L);
      if (L.atDesk) {
        const [sheet, f] = L.stamp > 0 && SHEETS.lead_stamp ? ['lead_stamp', Math.min(2, Math.floor((.7 - L.stamp) / .7 * 3))]
          : L.wave > 0 && SHEETS.lead_wave ? ['lead_wave', Math.floor(t * 5)]
          : ['lead_idle', 0];
        blit(c, sheet, null, f, 200, 42, false, 1, true);
      }
      drawPic(c, 'pass_counter', 200, 57);
    },
    // the bell and the finished plates on the hatch: a dark outline first, or the brass bell melts into the honey wood
    drawCarrier(c, car, t) {
      if (SHEETS.hatch && car.phase !== 'gone') {
        const out = car.phase === 'leaving', x = Math.round(328 + (out ? car.t * car.t * 12 : 0)), y = 154;   // as K.drawCarrier
        c.save(); c.globalAlpha = out ? Math.max(0, 1 - car.t / 2.5) : car.phase === 'returning' ? car.t / 2 : 1;
        c.fillStyle = '#4a2a14';
        c.fillRect(x - 2.5, y - .5, 8, 2); c.fillRect(x - 2.5, y - 4.5, 7.5, 5); c.fillRect(x - .5, y - 5.5, 3, 2);
        for (let i = 0; i < car.count; i++) PX.ellipse(c, x + 12 + (i % 4) * 13, y + 1 - Math.floor(i / 4) * 3, 6, 2, '#4a2a14');
        c.restore();
      }
      K.drawCarrier.call(this, c, car, t);
    },
    // out on the floor checking on a cook
    drawLeadChar(c, L, t) {
      const walk = SHEETS.lead_walk && L.wave <= 0;
      const [sheet, f] = L.wave > 0 && SHEETS.lead_wave ? ['lead_wave', Math.floor(t * 5)] : walk ? ['lead_walk', Math.floor(t * 8)] : ['lead_idle', 0];
      PX.ellipse(c, Math.round(L.x), Math.round(L.y), 6, 1.5, 'rgba(0,0,0,.22)');
      const bob = sheet === 'lead_idle' && L.frame ? -.5 : 0;   // no walk sheet yet: a little bounce instead
      if (!blit(c, sheet, null, f, L.x, L.y + bob, L.flip, 1, true)) K.drawLeadChar.call(this, c, L, t);
    },
    // a little smaller so the tall toque fits the 25 px portrait
    drawLeadPortrait(c, x, y) { if (!blit(c, 'lead_idle', null, 0, 8, 25, false, .9)) K.drawLeadPortrait.call(this, c, x, y); },
  });
})();
