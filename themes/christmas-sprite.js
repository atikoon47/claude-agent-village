/* HD style of the Christmas theme (Pixel/HD switch): same village and story, but the elves are AI-made sprites
   (assets/sprites/christmas/, built by tools/build-sprites.py, drawn with js/sprites.js) on the high-res layer.
   Santa and the scenery are still the pixel theme's until they get pictures of their own. */
(() => {
  const C = THEMES.christmas;
  const { SHEETS, blit } = spriteKit('assets/sprites/christmas/');

  registerStyle('christmas', 'hd', {
    ...C,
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
  });
})();
