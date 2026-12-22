"""Turn AI-made sprite strips (big fake pixel art on a flat #00FF00 background) into small real pixel-art sheets.

  python tools/build-sprites.py            every theme in THEMES
  python tools/build-sprites.py market     one theme

Each theme has its own folder: sources in assets/sprites/<theme>/src/<character>/, output next to them.
For each strip it:
  1. keys out the green background,
  2. finds one blob per frame (one row or a grid; drops number labels and other small bits under the figures),
  3. scales every frame so hat-top-to-collar is HEAD_H world pixels (keeps the character the same size in every pose),
  4. reduces colours to one palette per character, snaps alpha to on/off,
  5. turns the magenta shirt into 3 exact key shades the game recolours per agent,
  6. writes <theme>/<name>.png (frames side by side), <name>@4x.png (same size in the world, 4x the detail,
     for the high-res character layer) + <theme>/sprites.json (cell size, anchor, density).
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sprites')
HD = 4                          # density of the high-res sheets (sheet px per world px)
HEAD_H = 8                      # hat top to shirt collar, in world px (drawn sprites: ~10)
KEY = [(255, 0, 255), (192, 0, 192), (128, 0, 128)]   # shirt light / mid / shadow
# theme -> character prefix -> (folder in <theme>/src, {sheet name: (source file, frames to keep or None for all,
#                                optional size factor when one strip's proportions differ)},
#                                optional shirt kind, optional recolour, optional height)
# height: scale by the whole figure (hat top to soles, median over frames) to this many world px instead of by
# head height, for a character whose hat is the shirt's colour (Santa) so the collar can't be found
# Output sheets are named <prefix><sheet>, e.g. merchant_boat_paddle.png. Each character gets its own palette.
# A new theme (christmas, kitchen): add an entry here, put the strips in assets/sprites/<theme>/src/<character>/,
# and give the theme an HD style (registerStyle) like themes/floating-market-sprite.js.
THEMES = {
    'market': {
        '': ('vendor', {                             # the vendor woman (แม่ค้า)
            'boat_idle': ('boat_idle.webp', None),
            'boat_paddle': ('boat_paddle.webp', None),   # 2x3 grid
            # waiting for approval: waves an order slip (2x3 grid). Gemini drew her hat bigger here, so head
            # height alone made the boat ~20% small: scaled to match the idle boat's hull
            'boat_ask': ('boat_ask.webp', None, 1.2),
            'boat_work': ('boat_work.webp', None, .87),    # packing fruit in a banana leaf (2x3 grid); boat drawn ~14% big
            'boat_error': ('boat_error.webp', None, .87),  # fruit tumbles, she grabs it, sighs (2x3 grid); boat ~14% big
            'foot_idle': ('foot_idle.png', None),
        }),
        'lead_': ('lead', {                          # ป้าแดง, the harbour boss: red blouse, never recoloured
            'desk_idle': ('desk_idle.webp', None),
            'desk_stamp': ('desk_stamp.webp', None),
            'desk_wave': ('desk_wave.webp', None),
            'boat_paddle': ('boat_paddle.png', None),
            'portrait': ('ref.png', None),
        }, 'red', False),
        'merchant_': ('merchant', {                  # the vendor man (พ่อค้า)
            # 2x3 grid; frame 5 has a second paddle lying in the boat and 6 lost it, so the stroke is 1-4
            'boat_paddle': ('boat_paddle.webp', [0, 1, 2, 3]),
            'boat_idle': ('boat_idle.webp', None),     # 2x3 grid
            'boat_ask': ('boat_ask.webp', [0, 1, 2, 3, 4]),  # frame 6 lost the slip
            'boat_work': ('boat_work.webp', None),     # packing fruit in a banana leaf (2x3 grid)
            'boat_error': ('boat_error.webp', None),   # fruit tumbles overboard, he grabs it, scratches his head
            'foot_idle': ('foot_idle.png', None),
        }),
        'kid_': ('kid', {                            # the grandchild (หลาน): sub-agents, shared by both vendors
            # 2x2 grid. A kid's head is big for the body, so head height alone made the boat bigger than an
            # adult's: scaled so it is ~3/4 of a vendor's boat, the size sub-agents always had
            'boat_idle': ('boat_idle.webp', None, .62),
            'boat_paddle': ('boat_paddle.webp', None, .62),   # 2 columns x 3 rows
            # wrapping fruit in a banana leaf: two 3-frame rows from Gemini, stacked into one image. The boat is
            # drawn ~18% long next to the head, so scaled to match the idle boat's hull
            'boat_work': ('boat_work.png', None, .53),
            # a fruit rolls off, they catch it, hug it, put it back sheepishly: two 3-frame rows stacked;
            # sized to match the idle boat's hull
            'boat_error': ('boat_error.png', None, .65),
            # waiting for approval: holds up an order slip, raises it, waves it (one row of 3; the second row
            # came back with the boat at another angle). Sized to match the idle boat's hull
            'boat_ask': ('boat_ask.webp', None, .65),
        }),
    },
    'christmas': {
        '': ('elf', {                                # the elves (agents); tunic recoloured per agent
            'idle': ('idle.webp', None),
            'walk': ('walk.png', None),        # two 3-frame rows from Gemini, stacked into one image
            'work': ('work.webp', None),       # hammering a toy train: raised, halfway, hit
            'ask': ('ask.png', None),          # waving a sealed letter at Santa (faces right; flipped in code), 2 rows stacked
            'error': ('error.webp', None),     # the toy train breaks: wheel pops off, falls apart, pieces at the feet
        }),
        # Santa, the elves' boss: own colours, never recoloured. His red hat reads as the collar, so he is
        # scaled by his whole height instead: 21 px (elves are 19)
        'lead_': ('santa', {
            'idle': ('idle.webp', None),
            'stamp': ('stamp.webp', None),           # stamp raised, pressed on the letter, red mark
            'wave': ('wave.webp', None),
            'walk': ('walk.webp', None),             # side view facing right
        }, 'red', False, 21),
    },
    'kitchen': {
        '': ('cook', {                               # the line cooks (agents); apron recoloured per agent
            'idle': ('idle.webp', None),
            'work': ('work.webp', None),       # tossing vegetables in a pan
            'walk': ('walk.webp', None),       # side view facing right
            'ask': ('ask.webp', None),         # presenting a plate to the head chef (faces right; flipped in code)
            'error': ('error.webp', None),     # the pan catches fire, he leans back, then a burnt pan and soot
        }, 'magenta', True, 23),                     # whole height: the apron straps make head height wobble
        # the head chef: own colours (black jacket, tall toque), never recoloured; a head taller than the cooks
        'lead_': ('headchef', {
            'idle': ('idle.webp', None),
            'stamp': ('stamp.webp', None),           # approving: tastes from a spoon, thinks, an "OK" sign
            'wave': ('wave.webp', None),             # calling "Service!": hand up, waving, pointing
            'walk': ('walk.png', [0, 1, 2, 1]),      # side view facing right; frames 1 and 3 are the same stride
        }, 'black', False, 26),
    },
}

# theme -> scenery: {name: (source file in <theme>/src/scene, width in world px, options...)}. One still image
# each, drawn by the theme's HD style in place of its code-drawn version; full colour (no palette), alpha snapped
# on/off. Options:
#   'counter'   a stall: finds the counter's top edge (stored as cy, 0-1 down the picture) so the game can redraw
#               the counter over the vendor standing behind it
#   'opaque'    a full-bleed picture (backdrop, texture): no green keying, nothing transparent
#   (x0, x1)    keep only these source columns (e.g. trim the edges of a backdrop that gets repeated)
#   {'gain': (r, g, b)}   multiply the colours (warm up a texture that came out grey)
#   {'sat': k}            scale the colourfulness by k (calm down a texture that came out too busy)
#   [(name, {'w' or 'h': world px}), ...]   a sheet of separate props in reading order: each becomes its own
#               picture <name>, sized by width or height (the entry's own name and width are unused)
SCENERY = {
    'kitchen': {
        'prep': ('prep.webp', 104),      # Prep Station (Edit/Write): counter, tiles and utensil rail
        'stove': ('stove.webp', 104),    # Stove Line (Bash/Test): burners 2 and 4 are empty, the game lights them
        'pass_wall': ('pass_wall.webp', 96),         # Head Chef Pass (Permission): brick wall with heat lamps...
        # ...and the counter, drawn over the chef standing between them; it misses the room's baked-in light, so toned here
        'pass_counter': ('pass_counter.png', 96, {'gain': (.95, .86, .74)}),
        'books': ('books.webp', 36),     # Recipe Books (Read/Grep): the cookbook shelf
        'pantry': ('pantry.webp', 39),   # Pantry (web search): shelf of jars, two sacks on its left
        'island': ('island.png', 104),   # the island in the middle, where idle cooks gather
        'check': ('check.png', 92),      # Quality Check (wrapping up): four finished plates
        'hatch': ('hatch.png', 108),     # Service Hatch (delivering): empty, the game adds the bell and the plates
        'tickets': ('tickets.png', 68),  # Order Tickets (new tasks)
        'dishes': ('dishes.png', 100),   # Cleaning Station
        'floor': ('floor.png', 80, 'opaque'),    # terracotta tiles, 8 x 8, tiled over the floor
        'brick': ('brick.png', 78, 'opaque'),    # the back wall, tiled: a repeating cut of pass_wall.webp
        'props': ('props.png', None, [('prop_plant', {'h': 17}), ('prop_planter', {'h': 21}), ('prop_sconce', {'h': 12}),
                                      ('prop_pendant', {'h': 15}), ('prop_bin', {'h': 14}), ('prop_bell', {'w': 9})]),
    },
    'christmas': {
        'office': ('office.webp', 106),  # Santa's Office: the old one was 100 wide plus a 5 px roof overhang each side
        'workshop': ('workshop.webp', 98),   # the toy workshop (Edit/Write): old one 90 wide + overhang
        'stable': ('stable.webp', 98),       # Reindeer Scouts (web search): the reindeer stable
        'qc': ('qc.png', 100),               # Quality Control (Bash/Test): the toy testing house (drawn smoke painted out)
        'archive': ('archive.webp', 66),     # Wish List Archive (Read/Grep): tall, so narrower than the old 72
        'sleigh': ('sleigh.webp', 72),       # the carrier: Santa's sleigh and two reindeer, empty (gifts drawn by code)
        'tree': ('tree.png', 34),            # the big tree in the plaza, star to tree box
        'planks': ('planks.webp', 64, 'opaque', {'sat': .6}),   # the delivery deck, tiled
        'props': ('props.webp', None, [('prop_snowman', {'h': 31}), ('prop_bench', {'w': 16}), ('prop_lamp', {'h': 28}),
                                       ('prop_mailbox', {'h': 17}), ('prop_campfire', {'w': 14}), ('prop_pond', {'w': 50})]),
    },
    'market': {
        'raft': ('raft.webp', 70),       # the waiting raft (แพพักรองาน): deck 68 wide in the world
        'house_read': ('house_read.webp', 84),   # the library shop (ห้องสมุดร้านค้า) on the top bank
        'house_perm': ('house_perm.webp', 84),   # the harbour office (ศูนย์ผู้ใช้งาน); ป้าแดง's desk goes in front
        'house_web': ('house_web.webp', 86),     # the news stand (หอกรองข่าว)
        'stall_red': ('stall_red.png', 62, 'counter'),    # fruit stalls on the bottom bank (awning overhangs)
        'stall_blue': ('stall_blue.webp', 44, 'counter'),
        'fruit_boat': ('fruit_boat.png', 54),    # the fruit boat moored on the left
        'dock': ('dock.webp', 65),               # the dispatch dock (ท่าเรือส่งงาน); runs off the right edge
        'carrier': ('carrier.png', 64),          # the long-tail cargo boat; the game adds the parcels
        # the jungle and earth on the top bank, repeated (mirrored) across; edges trimmed of the corner bushes
        'bank': ('bank.webp', 92, 'opaque', (220, 1370)),
        # boardwalk floor, a seamless tile (16 planks ~4 px each); Gemini's wood came out grey, warmed up
        'planks': ('planks.webp', 64, 'opaque', {'gain': (1.3, 1.12, .85)}),
        'props': ('props.png', None, [('prop_lamp', {'h': 34}), ('prop_palm', {'h': 20}), ('prop_shrub', {'h': 10}),
                                      ('prop_lotus_flower', {'w': 13}), ('prop_lotus', {'w': 12}),
                                      ('prop_boat', {'w': 22})]),
    },
}


def load(path):
    a = np.array(Image.open(path).convert('RGB')).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > 140) & (g - np.maximum(r, b) > 60)
    # pull green fringes off the edge pixels
    a[..., 1] = np.where(~green & (g > np.maximum(r, b) + 20), np.maximum(r, b) + 20, g)
    return a.astype(np.uint8), (~green).astype(np.uint8)


def frames(mask, drop_wide=True, props=False):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask, 8)
    big = [i for i in range(1, n) if st[i, 4] > 3000]
    # props: a big piece well under half a character's height is a prop that came loose (a broken toy lying on
    # the ground), not a frame: it joins the frame whose centre is nearest
    tall = max(st[i, 3] for i in big)
    loose = [i for i in big if st[i, 3] < .45 * tall] if props else []
    big = [i for i in big if i not in loose]
    # reading order: strips are one row, grids several; a new row starts when a frame's top is below
    # the previous row's middle
    hmed = np.median([st[i, 3] for i in big])
    big.sort(key=lambda i: st[i, 1])
    row, rows, top = 0, {}, st[big[0], 1]
    for i in big:
        if st[i, 1] > top + hmed / 2: row, top = row + 1, st[i, 1]
        rows[i] = row
    big.sort(key=lambda i: (rows[i], st[i, 0]))
    out = []
    for i in big:
        x, y, w, h, _ = st[i]
        m = (lab == i)
        # small bits (splashes, loose pixels) whose box overlaps this frame's box, allowing a little below
        # it for splashes under the hull; number labels sit well below and stay out
        for j in range(1, n):
            if j in big: continue
            sx, sy, sw, sh, _ = st[j]
            if sx + sw > x and sx < x + w and sy < y + h + h * .15 and sy + sh > y:
                m |= (lab == j)
        out.append(m)
    cx = lambda i: st[i, 0] + st[i, 2] / 2
    for j in loose:
        near = [k for k, i in enumerate(big) if st[j, 1] < st[i, 1] + st[i, 3] * 1.15 and st[j, 1] + st[j, 3] > st[i, 1]]
        if near: out[min(near, key=lambda k: abs(cx(big[k]) - cx(j)))] |= (lab == j)
    # frames that touched each other come out as one extra-wide blob: those can't be split cleanly, so drop them
    wmed = np.median([st[i, 2] for i in big])
    keep = [k for k, i in enumerate(big) if st[i, 2] < 1.4 * wmed or not drop_wide]
    if len(keep) < len(out): print(f'  dropped {len(out) - len(keep)} merged blob(s) (frames touching)')
    return [out[k] for k in keep]


# How to find the shirt: it sets the scale (head height), lines frames up, and for agents gets recoloured.
SHIRT = {
    'magenta': lambda r, g, b: (r > 110) & (b > 90) & (g < 0.55 * np.minimum(r, b)) & (r - g > 70),
    'red': lambda r, g, b: (r > 120) & (g < 90) & (b < 90) & (r - g > 60),
    'black': lambda r, g, b: (r < 70) & (g < 70) & (b < 70),     # the head chef's black jacket (anchors him)
}


def head_height(rgb, m, shirt_kind):
    """Hat/hair top to shirt collar: the same in every pose, seated or standing."""
    r, g, b = [rgb[..., k].astype(int) for k in range(3)]
    shirt = m & SHIRT[shirt_kind](r, g, b)
    top = np.nonzero(m.any(1))[0].min()
    rows = shirt.sum(1)
    # first row that is properly shirt (a quarter of its widest row): small bits like a red flower don't count
    collar = np.nonzero(rows > max(3, rows.max() * .25))[0].min()
    return collar - top


def shrink(rgb, m, k):
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([rgb[y0:y1, x0:x1], (m[y0:y1, x0:x1] * 255).astype(np.uint8)])
    W, H = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))
    im = Image.fromarray(rgba, 'RGBA')
    # premultiplied area average so the background never bleeds into edge colours
    pre = np.array(im).astype(np.float32); pre[..., :3] *= pre[..., 3:] / 255
    small = cv2.resize(pre, (W, H), interpolation=cv2.INTER_AREA)
    al = small[..., 3:]
    col = np.where(al > 0, small[..., :3] * 255 / np.maximum(al, 1), 0)
    return np.dstack([col, al]).clip(0, 255).astype(np.uint8)


def build(strips, density, colors, meta, out, shirt_kind='magenta', recolor=True):
    """density 1 = one sheet pixel per world pixel; density 4 = 4x4 sheet pixels per world pixel (high-res layer)."""
    sheets = {}
    for name, (rgb, fr, k) in strips.items():
        sheets[name] = [shrink(rgb, m, k * density) for m in fr]

    # shared palette across every frame of every sheet
    opaque = np.concatenate([s[s[..., 3] > 127][:, :3] for sh in sheets.values() for s in sh])
    # count each distinct colour (in 8-level bins) once, so small bright details (fruit, splash) get palette
    # entries instead of losing every slot to the big brown boat and hat
    opaque = np.unique(opaque // 8, axis=0) * 8 + 4
    pal_img = Image.fromarray(opaque.reshape(1, -1, 3)).quantize(colors=colors, method=Image.Quantize.MEDIANCUT)

    for name, sh in sheets.items():
        # quantize + key the shirt first, then line frames up on the shirt's centre: the seated body is what
        # stays still, while a paddle dipping below the hull would make a bounding-box alignment jump
        done = []
        for s in sh:
            rgb = Image.fromarray(s[..., :3]).quantize(palette=pal_img, dither=Image.Dither.NONE).convert('RGB')
            q = np.array(rgb).astype(int)
            r, g, b = q[..., 0], q[..., 1], q[..., 2]
            a = s[..., 3] > 110
            shirt = a & SHIRT[shirt_kind](r, g, b)
            lum = (r + g + b) / 3
            if recolor and shirt.any():
                t1, t2 = np.percentile(lum[shirt], [66, 25])
                q[shirt & (lum >= t1)] = KEY[0]
                q[shirt & (lum < t1) & (lum >= t2)] = KEY[1]
                q[shirt & (lum < t2)] = KEY[2]
            ys, xs = np.nonzero(shirt) if shirt.any() else np.nonzero(a)
            done.append((np.dstack([q, np.where(a, 255, 0)]).astype(np.uint8), round(xs.mean()), round(ys.mean())))
        CX = max(cx for _, cx, _ in done) + density
        CY = max(cy for _, _, cy in done)
        cw = max(CX - cx + im.shape[1] for im, cx, _ in done) + density
        ch = max(CY - cy + im.shape[0] for im, _, cy in done)
        sheet = np.zeros((ch, cw * len(done), 4), np.uint8)
        for i, (im, cx, cy) in enumerate(done):
            ox, oy = CX - cx, CY - cy
            h, w = im.shape[:2]
            sheet[oy:oy + h, i * cw + ox:i * cw + ox + w] = im
        im0, cx0, cy0 = done[0]
        ax, ay = CX, CY - cy0 + im0.shape[0] - 1        # anchor: under the shirt, at the first frame's bottom
        key = name if density == 1 else f'{name}@{density}x'
        Image.fromarray(sheet, 'RGBA').save(os.path.join(out, key + '.png'))
        meta[key] = {'w': cw, 'h': ch, 'frames': len(done), 'ax': ax, 'ay': ay, 'density': density}
        print(key, len(sh), 'frames', f'{cw}x{ch}')


def picture(out, meta, name, rgb, m, k, extra={}):
    """One scenery picture at k world px per source px, 1x and HD, alpha snapped on/off."""
    for density in (1, HD):
        im = shrink(rgb, m, k * density)
        im[..., 3] = np.where(im[..., 3] > 110, 255, 0)
        key = name if density == 1 else f'{name}@{density}x'
        Image.fromarray(im, 'RGBA').save(os.path.join(out, key + '.png'))
        h, w = im.shape[:2]
        meta[key] = {'w': w, 'h': h, 'frames': 1, 'ax': 0, 'ay': h - 1, 'density': density, **extra}
        print(key, 'scenery', f'{w}x{h}', extra or '')


def build_theme(theme, characters):
    out, src = os.path.join(ROOT, theme), os.path.join(ROOT, theme, 'src')
    meta = {}
    for prefix, (sub, sheets, *opt) in characters.items():
        shirt_kind, recolor, tall = opt + ['magenta', True, None][len(opt):]
        strips = {}
        for name, (f, pick, *size) in sheets.items():
            rgb, mask = load(os.path.join(src, sub, f))
            fr = frames(mask, props=True)
            if pick: fr = [fr[i] for i in pick]
            if tall: k = tall / np.median([np.ptp(np.nonzero(m.any(1))[0]) + 1 for m in fr])
            else: k = HEAD_H / np.median([head_height(rgb, m, shirt_kind) for m in fr])
            k *= size[0] if size else 1
            strips[prefix + name] = (rgb, fr, k)
        build(strips, 1, 28, meta, out, shirt_kind, recolor)
        build(strips, HD, 128, meta, out, shirt_kind, recolor)
    for name, (f, width, *kind) in SCENERY.get(theme, {}).items():
        rgb, mask = load(os.path.join(src, 'scene', f))
        if 'opaque' in kind:
            rgb = np.array(Image.open(os.path.join(src, 'scene', f)).convert('RGB'))
            mask = np.ones(rgb.shape[:2], np.uint8)
        opts = next((k for k in kind if isinstance(k, dict)), {})
        if 'gain' in opts: rgb = (rgb.astype(np.float32) * np.array(opts['gain'])).clip(0, 255).astype(np.uint8)
        if 'sat' in opts:
            f = rgb.astype(np.float32); grey = f @ np.array([.299, .587, .114], np.float32)
            rgb = (grey[..., None] + (f - grey[..., None]) * opts['sat']).clip(0, 255).astype(np.uint8)
        crop = next((k for k in kind if isinstance(k, tuple)), None)
        if crop: mask[:, :crop[0]] = 0; mask[:, crop[1]:] = 0
        ys, xs = np.nonzero(mask)
        extra = {}
        if 'counter' in kind:
            # the counter ledge is the longest unbroken run in the lower half: vines and posts beside the
            # opening have green gaps between them, the ledge is one solid strip
            m = mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(bool)
            def run(r):
                d = np.diff(np.concatenate([[0], r.astype(np.int8), [0]]))
                return int((np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).max()) if r.any() else 0
            wid = np.array([run(r) for r in m])
            low = np.arange(len(wid)) >= len(wid) // 2
            extra['cy'] = round(float(np.nonzero(low & (wid >= .95 * wid[low].max()))[0].min() / len(wid)), 3)
        parts = next((k for k in kind if isinstance(k, list)), None)
        if parts:
            fr = frames(mask, drop_wide=False)
            assert len(fr) == len(parts), f'{f}: found {len(fr)} props, expected {len(parts)}'
            for (pname, size), m in zip(parts, fr):
                py, px = np.nonzero(m)
                k = size['w'] / (np.ptp(px) + 1) if 'w' in size else size['h'] / (np.ptp(py) + 1)
                picture(out, meta, pname, rgb, m, k)
        else:
            picture(out, meta, name, rgb, mask.astype(bool), width / (xs.max() + 1 - xs.min()), extra)
    json.dump(meta, open(os.path.join(out, 'sprites.json'), 'w'), indent=1)


def main():
    pick = sys.argv[1:] or list(THEMES)
    for theme in pick:
        if theme not in THEMES: sys.exit(f'unknown theme {theme!r}; known: {", ".join(THEMES)}')
        print(f'== {theme}')
        build_theme(theme, THEMES[theme])

if __name__ == '__main__':
    main()
