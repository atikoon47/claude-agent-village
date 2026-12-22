/* The Christmas theme's pictures: the village and story of christmas.js, but the elves are AI-made sprites
   (assets/sprites/christmas/, built by tools/build-sprites.py, drawn with js/sprites.js) on the high-res layer.
   Santa is one too (lead_*, his own colours); scenery pictures replace
   the pixel buildings one by one (christmas.js buildingPic). */
(() => {
  const C = THEMES.christmas;
  const { ready, SHEETS, blit, drawPic, drawTile } = spriteKit('assets/sprites/christmas/');
  const GIFT_COLS = ['#ff5a4e', '#ffd54a', '#6fd3ff', '#9fe0a8', '#ff9ad5'];   // the pixel theme's fairy-light colours

  replaceTheme('christmas', {
    ...C, ready,
    hdScene: true,      // the scene is drawn at screen resolution, so building pictures keep their detail
    drawPic,            // christmas.js draws a building's picture in place of its pixel one when there is one
    drawFloor: (c, x, y, w, h) => drawTile(c, 'planks', x, y, w, h),   // the delivery deck's planks
    drawChar(c, a, frame, t) {
      const scale = a.isSub ? .75 : 1;   // helpers ("%s Jr.") are small elves
      let flip = a.flip;
      // a failed step: the error strip plays once over the 1.8 s error state; without one, the old head-shake
      const oops = a.mode === 'error' && !a.walking && SHEETS.error;
      if (a.mode === 'error' && !oops) flip = Math.sin(t * 10) > 0;
      // queued at Santa's desk for his stamp: waving the letter at him
      const asking = !a.walking && a.cur && a.cur.type === 'perm' && !a.approved && SHEETS.ask;
      if (asking) flip = a.x > this.places.permission.x;
      const working = !a.walking && !asking && !oops && (a.mode === 'work' || a.mode === 'live') && SHEETS.work;
      const sheet = oops ? 'error' : asking ? 'ask' : working ? 'work' : a.walking && SHEETS.walk ? 'walk' : 'idle';
      // resting holds still (the AI frames differ all over, so looping them shimmers)
      const f = sheet === 'idle' ? 0 : oops ? Math.min(SHEETS.error.frames - 1, Math.floor((a.t || 0) / 1.8 * SHEETS.error.frames))
        : Math.floor(t * (a.walking ? 9 : 5) + a.id);
      PX.ellipse(c, Math.round(a.x), Math.round(a.y), 5 * scale, 1.5, 'rgba(40,40,80,.25)');
      if (!blit(c, sheet, a.color, f, a.x, a.y, flip, scale, true)) C.drawChar.call(this, c, a, frame, t);
    },
    drawPortrait(c, a) { if (!blit(c, 'idle', a.color, 0, a.x, 24, false)) C.drawChar.call(this, c, a, 0, 0); },

    // Santa at his desk: hidden below the desk top (the pixel theme draws the desk itself). Poses without a
    // sheet yet (stamp, wave, walk) use the standing one.
    drawLead(c, t, busy, L) {
      if (!SHEETS.lead_idle) return C.drawLead.call(this, c, t, busy, L);
      if (L.atDesk) {
        const [sheet, f] = L.stamp > 0 && SHEETS.lead_stamp ? ['lead_stamp', Math.min(2, Math.floor((.7 - L.stamp) / .7 * 3))]
          : L.wave > 0 && SHEETS.lead_wave ? ['lead_wave', Math.floor(t * 5)]
          : ['lead_idle', Math.floor(t * (busy ? 3 : 1.5))];
        blit(c, sheet, null, f, 200, 75, false, 1, true, 71);
      }
      C.drawLead.call(this, c, t, busy, { ...L, atDesk: false });   // just the desk
    },
    // out walking to check on an elf
    drawLeadChar(c, L, t) {
      const walk = SHEETS.lead_walk && L.wave <= 0;
      const [sheet, f] = L.wave > 0 && SHEETS.lead_wave ? ['lead_wave', Math.floor(t * 5)] : walk ? ['lead_walk', Math.floor(t * 8)] : ['lead_idle', 0];
      PX.ellipse(c, Math.round(L.x), Math.round(L.y), 6, 1.5, 'rgba(40,40,80,.25)');
      const bob = sheet === 'lead_idle' && L.frame ? -.5 : 0;   // no walk sheet yet: a little bounce instead
      if (!blit(c, sheet, null, f, L.x, L.y + bob, L.flip, 1, true)) C.drawLeadChar.call(this, c, L, t);
    },
    // the sleigh at the delivery zone: the same flight as the pixel one (off up-right, back down from above),
    // the gifts (one per finished job) drawn into its empty bed
    drawCarrier(c, car, t) {
      if (!SHEETS.sleigh) return C.drawCarrier.call(this, c, car, t);
      let ox = 0, oy = 0;
      if (car.phase === 'leaving') { const k = car.t; ox = k * k * 16; oy = -k * k * 16; }
      else if (car.phase === 'gone') return;
      else if (car.phase === 'returning') { const k = 1 - car.t / 2; oy = -k * 70; ox = -k * 20; }
      const x = 326 + ox, bottom = 195 + oy;     // the picture's left end (sleigh back) and the runners
      if (car.phase === 'leaving' && car.t > .3) for (let i = 0; i < 6; i++) PX.rect(c, Math.round(x + 2 - i * 4), Math.round(bottom - 3 + i * 3), 2, 1, GIFT_COLS[(i + Math.floor(t * 8)) % 5]);
      if (!drawPic(c, 'sleigh', x, bottom, 0)) return C.drawCarrier.call(this, c, car, t);
      for (let i = 0; i < car.count; i++) {        // 3 in the bed, then 2 stacked on top
        const top = i > 2, gx = x + 11 + (top ? 3.5 + (i - 3) * 7 : i * 7), gy = bottom - 14 - (top ? 4.5 : 0);
        c.fillStyle = '#24160f'; c.fillRect(gx, gy, 6.5, 5);
        c.fillStyle = GIFT_COLS[i % 5]; c.fillRect(gx + .25, gy + .25, 6, 4.5);
        c.fillStyle = '#fff3c4'; c.fillRect(gx + 2.75, gy + .25, .75, 4.5); c.fillRect(gx + .25, gy + 2, 6, .75);
      }
    },
    drawLeadPortrait(c, x, y) { if (!blit(c, 'lead_idle', null, 0, 8, 24, false)) C.drawLeadPortrait.call(this, c, x, y); },
  });
})();
