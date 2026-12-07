/* HD style of the Kitchen theme (Pixel/HD switch): same kitchen and story, but the line cooks are AI-made sprites
   (assets/sprites/kitchen/, built by tools/build-sprites.py, drawn with js/sprites.js) on the high-res layer.
   Poses without a sheet yet fall back to the standing one; the head chef and the scenery are still pixel. */
(() => {
  const K = THEMES.kitchen;
  const { SHEETS, blit } = spriteKit('assets/sprites/kitchen/');

  registerStyle('kitchen', 'hd', {
    ...K,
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
  });
})();
