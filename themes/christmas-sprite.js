/* HD style of the Christmas theme (Pixel/HD switch): same village and story, but the elves are AI-made sprites
   (assets/sprites/christmas/, built by tools/build-sprites.py, drawn with js/sprites.js) on the high-res layer.
   Santa is one too (lead_*, his own colours); scenery pictures replace
   the pixel buildings one by one (christmas.js buildingPic). */
(() => {
  const C = THEMES.christmas;
  const { SHEETS, blit, drawPic } = spriteKit('assets/sprites/christmas/');

  registerStyle('christmas', 'hd', {
    ...C,
    hdScene: true,      // the scene is drawn at screen resolution, so building pictures keep their detail
    drawPic,            // christmas.js draws a building's picture in place of its pixel one when there is one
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
    drawLeadPortrait(c, x, y) { if (!blit(c, 'lead_idle', null, 0, 8, 24, false)) C.drawLeadPortrait.call(this, c, x, y); },
  });
})();
