/* Sprite kit for the themes: loads one theme's pictures (assets/sprites/<theme>/, built by
   tools/build-sprites.py) and draws them. Characters' shirts use 3 magenta key shades, recoloured per agent. */
const KEY = ['#ff00ff', '#c000c0', '#800080'];

function spriteKit(dir) {
  const SHEETS = {}, tinted = new Map();
  let isReady = false;
  const done = () => { isReady = true; dispatchEvent(new Event('av:sprites')); };
  fetch(dir + 'sprites.json').then(r => r.json()).then(meta => {
    let left = Object.keys(meta).length;
    for (const [name, m] of Object.entries(meta)) {
      const img = new Image();
      // once everything is in, the static scene is drawn again so scenery pictures show up
      img.onload = () => { SHEETS[name] = { ...m, img }; tinted.clear(); if (!--left) done(); };
      img.onerror = () => { if (!--left) done(); };   // a missing picture: its code-drawn version shows instead
      img.src = `${dir}${name}.png`;
    }
  }).catch(done);

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // a copy of the sheet with the magenta key shades swapped for this agent's colour (light, base, shadow)
  function sheetFor(name, color) {
    const s = SHEETS[name]; if (!s) return null;
    if (!color) return s.img;              // characters that keep their own colours (the lead)
    const id = name + color;
    if (tinted.has(id)) return tinted.get(id);
    const cv = document.createElement('canvas'); cv.width = s.img.width; cv.height = s.img.height;
    const g = cv.getContext('2d'); g.drawImage(s.img, 0, 0);
    const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data;
    const keys = KEY.map(hex), to = [PX.shade(color, .3), color, PX.shade(color, -.35)].map(hex);
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], gg = px[i + 1], b = px[i + 2];
      const k = keys.findIndex(([kr, kg, kb]) => r === kr && gg === kg && b === kb);
      if (k >= 0) { [px[i], px[i + 1], px[i + 2]] = to[k]; continue; }
      // deeper magenta than the shadow key (ties, seams, the shirt's outline): the shadow colour, darker to match
      const hi = Math.max(r, b);
      if (hi < 128 && hi > 30 && gg < .3 * Math.min(r, b) && Math.abs(r - b) < .35 * hi)
        [px[i], px[i + 1], px[i + 2]] = to[2].map(v => Math.round(v * hi / 128));
    }
    g.putImageData(d, 0, 0);
    tinted.set(id, cv); return cv;
  }

  // the finest whole screen pixel, in world px: 1 on the low-res map, 1/n on the high-res layer
  const sub = c => 1 / Math.max(1, Math.floor(c.getTransform().a));

  // a scenery picture (tools/build-sprites.py SCENERY) with its bottom at world y; x is its centre, or its left
  // edge with ax = 0; k scales it. The 4x copy on the high-res static layer, the 1x one on the low-res copy (minimap).
  // Returns where it went (its top-left), or null until it has loaded.
  function drawPic(c, name, x, y, ax = .5, k = 1) {
    const s = SHEETS[c.getTransform().a > 1.5 ? name + '@4x' : name]; if (!s) return null;
    const d = s.density, w = s.w / d * k, h = s.h / d * k, l = x - w * ax, t = y - h;
    c.drawImage(s.img, l, t, w, h);
    return { x: l, y: t };
  }

  // a tileable texture picture (SCENERY 'opaque') repeated over a world rect at its world size; false until loaded
  function drawTile(c, name, x, y, w, h) {
    const s = SHEETS[c.getTransform().a > 1.5 ? name + '@4x' : name]; if (!s) return false;
    const p = c.createPattern(s.img, 'repeat'), k = 1 / s.density;
    p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
    c.fillStyle = p; c.fillRect(x, y, w, h);
    return true;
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

  return { ready: () => isReady, SHEETS, sheetFor, sub, drawPic, drawTile, blit };
}
