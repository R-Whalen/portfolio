"""Perch Rock scene: flat-colour plates and a star field, class-only (no hex), for CSS-token theming.

Run:  python -I scripts/scene/build_scene.py [--out DIR]
Writes the server-rendered TSX plates to src/features/postcard/components/Scene/plates/
(DesktopPlates.tsx, CompactPlates.tsx, MobilePlates.tsx), one composition each for wide, near-square and portrait
frames, plus StarField.tsx, shared by all three. Never edit those by hand; change this script and regenerate.
Adapted from the handover scene.py (railway-poster style, two tones per object, light from the left).
The dusk art is the dark theme. One sun is drawn at its morning position, with rays; --scene-dusk (see
Scene.module.scss) carries it down to the dusk position and fades the rays, so the theme change is a sunset or sunrise.
Ambient motion: elements that move carry the `amb` class (paused as a set by Scene.module.scss) plus a behaviour
class; per-element duration, delay and reach travel as --dur / --delay / --reach, drawn from dedicated LCGs so adding
one moving thing leaves the others' timings and the star positions untouched.
"""
import argparse
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "src", "features", "postcard", "components", "Scene", "plates"))


def n(v):
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    return "0" if s == "-0" else s


def pts(p):
    return " ".join(f"{n(x)},{n(y)}" for x, y in p)


def poly(p, c):
    return f'<polygon className="{c}" points="{pts(p)}"/>'


def rect(x, y, w, h, c, rx=0, extra=""):
    r = f' rx="{n(rx)}"' if rx else ""
    return f'<rect className="{c}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"{r}{extra}/>'


def circ(x, y, r, c, extra=""):
    return f'<circle className="{c}" cx="{n(x)}" cy="{n(y)}" r="{n(r)}"{extra}/>'


def halo(x, y, r, o, kind):
    return f'<circle className="p-halo halo {kind} amb" style={{o({o})}} cx="{n(x)}" cy="{n(y)}" r="{n(r)}"/>'


def motion(dur, delay, reach=None):
    args = f"{n(dur)},{n(delay)}" + (f",{n(reach)}" if reach is not None else "")
    return f" style={{t({args})}}"


class Ink:
    """Collects same-colour rectangles/pills/discs into one path."""

    def __init__(self, c="p-ink"):
        self.c, self.d = c, []

    def rect(self, x, y, w, h):
        self.d.append(f"M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}z")

    def pill(self, x, y, w, h):
        r = w / 2
        self.d.append(f"M{n(x)} {n(y + r)}a{n(r)} {n(r)} 0 0 1 {n(w)} 0v{n(h - 2 * r)}h{n(-w)}z")

    def disc(self, x, y, r):
        self.d.append(f"M{n(x - r)} {n(y)}a{n(r)} {n(r)} 0 1 0 {n(2 * r)} 0a{n(r)} {n(r)} 0 1 0 {n(-2 * r)} 0z")

    def raw(self, d):
        self.d.append(d)

    def bar(self, x1, y1, x2, y2, w):
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy) or 1
        px, py = -dy / L * w / 2, dx / L * w / 2
        self.d.append(f"M{n(x1 + px)} {n(y1 + py)}L{n(x2 + px)} {n(y2 + py)}L{n(x2 - px)} {n(y2 - py)}L{n(x1 - px)} {n(y1 - py)}z")

    def out(self):
        return f'<path className="{self.c}" d="{"".join(self.d)}"/>' if self.d else ""


def plate(name, W, H, anchor, body):
    return (f'<svg className="plate plate--{name}" viewBox="0 0 {W} {H}" '
            f'preserveAspectRatio="{anchor}YMax slice" aria-hidden="true" focusable="false">{body}</svg>')


def cloud(cx, cy, w, anim):
    rows = [(-0.05, -0.30, 0.46), (0.08, -0.17, 0.70), (-0.02, -0.04, 1.0)]
    h = 0.15 * w
    out = [rect(cx + dx * w - ww * w / 2, cy + dy * w, ww * w, h, "p-cloud", h / 2) for dx, dy, ww in rows]
    out.append(rect(cx - 0.47 * w, cy + 0.06 * w, 0.86 * w, 0.05 * w, "p-cloud-lit", 0.025 * w))
    return f'<g className="amb slide"{anim}>' + "".join(out) + "</g>"


def sun_body(morning, dusk, reach):
    """One sun at its morning spot: a flat disc, a flat ring and fanned wedge rays. No gradients.
    The group's --sun-dx / --sun-dy / --sun-scale carry the disc to the dusk spot (CSS moves it as --scene-dusk
    changes); the rays fade out on the way, so only the disc and its glints are left at dusk."""
    x, y, r = morning
    dx, dy, dr = dusk[0] - x, dusk[1] - y, dusk[2] / r
    wedges = []
    count = 24
    for i in range(count):
        a = math.radians(i * 360 / count + 4)
        half = math.radians(4.2 if i % 2 == 0 else 2.2)
        length = reach if i % 2 == 0 else reach * 0.66
        p1 = (x + length * math.cos(a - half), y + length * math.sin(a - half))
        p2 = (x + length * math.cos(a + half), y + length * math.sin(a + half))
        wedges.append(f"M{n(x)} {n(y)}L{n(p1[0])} {n(p1[1])}L{n(p2[0])} {n(p2[1])}z")
    return (f'<g className="sun-body" style={{sun({n(dx)},{n(dy)},{dr:.3f})}}>'
            f'<path className="p-ray" d="{"".join(wedges)}"/>'
            + circ(x, y, r * 1.75, "p-ray-ring")
            + circ(x, y, r, "p-sun")
            + "</g>")


def gull(x, y, s, rg):
    """Two wing strokes hinged at the body, which sits at the origin of its group so CSS can rotate each wing about it.
    The right wing is the left one mirrored, so one keyframe beats both. The pose at rest is the glide."""
    soar = 11 + next(rg) * 5
    soar_delay = -next(rg) * soar
    beat = 7 + next(rg) * 3
    beat_delay = -next(rg) * beat
    wing = (f'<path className="s-ink wing amb" fill="none" d="M0 0q{n(-7 * s)} {n(-9 * s)} {n(-14 * s)} 0" '
            f'strokeWidth="{n(2.6 * s)}" strokeLinecap="round"/>')
    return (f'<g transform="translate({n(x)} {n(y)})"><g className="soar amb"{motion(soar, soar_delay, 18 * s)}>'
            f'<g{motion(beat, beat_delay)}>{wing}<g transform="scale(-1 1)">{wing}</g></g></g></g>')


def turbine(x, base, h, delay):
    """Static tower; the rotor sits in a group translated to the hub so it turns about its own origin."""
    hub = base - h
    b = h * 0.42
    d = f"M{n(x)} {n(base)}V{n(hub)}"
    bl = ""
    for a in (90, 210, 330):
        r = math.radians(a + 12)
        bl += f"M0 0l{n(b * math.cos(r))} {n(-b * math.sin(r))}"
    return (f'<path className="s-hills-dark" fill="none" d="{d}" strokeWidth="2"/>'
            f'<g transform="translate({n(x)} {n(hub)})"><g className="rotor amb"{motion(10, delay)}>'
            f'<path className="s-hills-dark" fill="none" d="{bl}" strokeWidth="1.6" strokeLinecap="round"/></g></g>')


def crane(ink, x, hz, k):
    """Ship-to-shore gantry crane silhouette, boom reaching left over the water."""
    h = 72 * k
    ty = hz - h * 0.72
    ap = hz - h
    w = 2.2
    ink.bar(x, hz, x + 14 * k, ty, w)
    ink.bar(x + 34 * k, hz, x + 20 * k, ty, w)
    ink.bar(x + 6 * k, hz - h * 0.3, x + 28 * k, hz - h * 0.3, 1.6)
    ink.bar(x - 50 * k, ty, x + 46 * k, ty, 2.6)
    ink.bar(x + 17 * k, ty, x + 17 * k, ap, 2)
    ink.bar(x + 17 * k, ap, x - 50 * k, ty, 1)
    ink.bar(x + 17 * k, ap, x + 46 * k, ty, 1)
    ink.rect(x + 6 * k, ty - 9 * k, 24 * k, 9 * k)
    ink.rect(x - 30 * k, ty + 2, 2.2, 14 * k)



def lantern_centre(lx, horizon, H, s):
    """Centre of the lantern room (viewBox coords). Same maths as lighthouse()."""
    sea_h = (H - horizon) * 0.5
    base = horizon + sea_h * 0.62 - 26 * s
    top = base - 430 * s
    ly = top - 10 * s - 52 * s
    return lx, ly + 26 * s


def beam(cx, cy, reach, s):
    """Flat kite from the lantern, pointing right at rest; CSS scaleX(cos) turns it about the tower.
    It narrows to a point at the far end and a shorter kite stacks on it, so the light thins out instead of
    stopping at a hard edge."""
    drop, half = reach * 0.04, reach * 0.04
    wedges = []
    for k in (1, 0.5):
        wedges.append(poly([(0, -4 * s), (0.6 * reach * k, 0.6 * drop * k - half * k), (reach * k, drop * k),
                            (0.6 * reach * k, 0.6 * drop * k + half * k), (0, 4 * s)], "p-beam"))
    return f'<g transform="translate({n(cx)} {n(cy)})"><g className="beam amb">{"".join(wedges)}</g></g>'


def lighthouse(cx, base, s):
    h = 430 * s
    wb, wt = 112 * s, 62 * s
    top = base - h
    g = [poly([(cx - wb / 2, base), (cx + wb / 2, base), (cx + wt / 2, top), (cx - wt / 2, top)], "p-lh"),
         poly([(cx + wb * 0.06, base), (cx + wb / 2, base), (cx + wt / 2, top), (cx + wt * 0.06, top)], "p-lh-shade"),
         poly([(cx - wb * 0.62, base + 4 * s), (cx + wb * 0.62, base + 4 * s), (cx + wb * 0.54, base - 22 * s), (cx - wb * 0.54, base - 22 * s)], "p-stone"),
         poly([(cx + wb * 0.06, base + 4 * s), (cx + wb * 0.62, base + 4 * s), (cx + wb * 0.54, base - 22 * s), (cx + wb * 0.06, base - 22 * s)], "p-stone-shade")]
    ink = Ink()
    ink.pill(cx - 9 * s, base - 62 * s, 18 * s, 36 * s)
    for wy in (0.42, 0.66):
        ink.pill(cx - 5 * s, base - h * wy, 10 * s, 18 * s)
    gw = 98 * s
    ink.rect(cx - gw / 2, top - 10 * s, gw, 12 * s)
    for i in range(9):
        ink.rect(cx - gw / 2 + 4 * s + i * (gw - 8 * s) / 8, top - 30 * s, 2.4 * s, 20 * s)
    ink.rect(cx - gw / 2, top - 32 * s, gw, 4 * s)
    lw, lh = 56 * s, 52 * s
    ly = top - 10 * s - lh
    g.append(rect(cx - lw / 2, ly, lw, lh, "p-glass"))
    for i in range(1, 4):
        ink.rect(cx - lw / 2 + i * lw / 4 - 1.5 * s, ly, 3 * s, lh)
    ink.raw(f"M{n(cx - lw / 2 - 6 * s)} {n(ly)}Q{n(cx)} {n(ly - 52 * s)} {n(cx + lw / 2 + 6 * s)} {n(ly)}z")
    ink.rect(cx - 2 * s, ly - 50 * s, 4 * s, 24 * s)
    ink.disc(cx, ly - 52 * s, 5 * s)
    g.append(ink.out())
    return f'<g className="lighthouse">{"".join(g)}</g>'


def fort(x0, x1, base, s):
    g = []
    wall_top = base - 120 * s
    tw = 92 * s
    th = base - 175 * s
    lit, sh = Ink("p-fort"), Ink("p-fort-shade")
    ink = Ink()
    lit.rect(x0, wall_top, x1 - x0, base - wall_top)
    step = 26 * s
    x = x0 + tw
    while x < x1 - tw - step:
        lit.rect(x, wall_top - 14 * s, step * 0.55, 14 * s)
        x += step
    sh.rect(x0 + tw, wall_top + 14 * s, x1 - x0 - 2 * tw, 6 * s)
    for tx, shaded in ((x0, False), (x1 - tw, True)):
        t = sh if shaded else lit
        t.rect(tx, th, tw, base - th)
        for i in range(3):
            t.rect(tx + i * tw / 3 + 3 * s, th - 16 * s, tw / 3 - 10 * s, 16 * s)
        ink.rect(tx + tw / 2 - 4 * s, th + 40 * s, 8 * s, 26 * s)
    gx = (x0 + x1) / 2 - 58 * s
    gw = 116 * s
    gt = base - 200 * s
    lit.rect(gx, gt, gw, base - gt)
    sh.rect(gx + gw * 0.62, gt, gw * 0.38, base - gt)
    for i in range(4):
        lit.rect(gx + i * gw / 4 + 2 * s, gt - 16 * s, gw / 4 - 8 * s, 16 * s)
    r = gw * 0.2
    ink.raw(f"M{n(gx + gw * 0.3)} {n(base)}V{n(base - 62 * s)}A{n(r)} {n(r)} 0 0 1 {n(gx + gw * 0.7)} {n(base - 62 * s)}V{n(base)}z")
    # paint order: lit first then the shade overrides, then ink; right tower/gate shade must be on top of lit wall
    g += [lit.out(), sh.out(), rect(x0, base, x1 - x0, 10 * s, "p-sand-wet"), ink.out()]
    return f'<g className="fort">{"".join(g)}</g>'


def lcg(seed):
    v = seed
    while True:
        v = (v * 1103515245 + 12345) & 0x7FFFFFFF
        yield v / 0x7FFFFFFF


def build(W, H, horizon, lx, fx0, fx1, s, sun, msun, clouds, gulls, n_turb, turb_x, turb_step,
          hills_w, bumps, ship_x, ship_reach, cranes, quay_blocks, lamp_x, rail_up, rail_h, post_step, rays, beam_w,
          bleed, anchor, seed):
    sea_h = (H - horizon) * 0.5
    X0, XW = -bleed, W + 2 * bleed

    sky = []
    fr = [-600 / horizon * 0 , 400 / 1050, 590 / 1050, 740 / 1050, 860 / 1050, 965 / 1050, 1.0]
    ys = [-600] + [horizon * f for f in fr[1:]]
    for i in range(6):
        extra = 160 if i == 5 else 0
        sky.append(rect(X0, ys[i] - (1 if i else 0), XW, ys[i + 1] - ys[i] + (1 if i else 0) + 1 + extra, f"p-sky-{i + 1}"))
    sx, _, sr = sun
    pg = lcg(seed)
    phase = lambda: next(pg)
    u = W / 2400
    heavens = []
    heavens.append(sun_body(msun, sun, rays))
    for c in clouds:
        dur = 48 + phase() * 24
        sway = (0.03 * W) * (1 if phase() > 0.5 else -1)
        heavens.append(cloud(*c, motion(dur, -phase() * dur * 2, sway)))
    gg = lcg(seed + 100)
    for gx, gy, gs in gulls:
        heavens.append(gull(gx, gy, gs, gg))

    d = []
    hw = W * hills_w
    hills = [(X0, horizon + 2)]
    for i in range(13):
        x = X0 + i * (hw - X0) / 12
        bump = bumps.get(i, 0)
        hills.append((x, horizon - (18 + 26 * math.sin(i * 0.9) ** 2 + bump) * (s / 0.9) * (1 - (i / 12) ** 4)))
    hills.append((hw, horizon + 2))
    d.append(poly(hills, "p-hills"))
    for i in range(n_turb):
        d.append(turbine(turb_x + i * turb_step, horizon - 1, (30 + (i % 3) * 3) * s / 0.9, -phase() * 10))
    d.append(rect(X0, horizon, XW, H + 300 - horizon, "p-sea"))
    for i in range(9):
        y = horizon + 12 + i * sea_h / 9
        x = (i * 397) % (W - 300)
        dur = 6 + phase() * 4
        drift = (24 + phase() * 24) * u * (1 if i % 2 else -1)
        d.append(rect(x, y, 160 + (i * 71) % 220, 4, "p-sea-glint amb glint", extra=motion(dur, -phase() * dur * 2, drift)))
    for i in range(6):
        w = sr * (1.6 - i * 0.22)
        d.append(rect(sx - w / 2, horizon + 8 + i * 13, w, 5, "p-sun-glint amb glint", extra=motion(4.4, -i * 0.55, (6 + i * 2) * u * (1 if i % 2 else -1))))
    ship = []
    ink = Ink()
    L = 150 * s
    hull = [(ship_x, horizon - 5 * s), (ship_x + L, horizon - 5 * s), (ship_x + L + 14 * s, horizon - 8 * s),
            (ship_x + L - 14 * s, horizon + 8 * s), (ship_x + 6 * s, horizon + 8 * s)]
    ink.raw("M" + "L".join(f"{n(x)} {n(y)}" for x, y in hull) + "z")
    ink.rect(ship_x + 8 * s, horizon - 36 * s, 26 * s, 31 * s)
    ink.rect(ship_x + 14 * s, horizon - 44 * s, 14 * s, 8 * s)
    for k in range(4):
        ink.rect(ship_x + 40 * s + k * 24 * s, horizon - (20 + (k % 2) * 8) * s, 21 * s, (15 + (k % 2) * 8) * s)
    ship.append(ink.out())
    gl = Ink("p-glass")
    for k in range(5):
        gl.rect(ship_x + (11 + (k % 3) * 8) * s, horizon - (30 - (k // 3) * 9) * s, 3.4, 3.4)
    ship.append(gl.out())
    d.append(f'<g className="amb slide ship"{motion(120, 0, ship_reach)}>' + "".join(ship) + "</g>")
    if cranes:
        cr = Ink("p-hills-dark")
        qx = cranes[0][0] - 28
        cr.rect(qx, horizon - 4, W + bleed - qx, 4)
        for i in range(quay_blocks):
            cr.rect(qx + 12 + i * 26, horizon - 8, 18, 4)
        for cx_, k in cranes:
            crane(cr, cx_, horizon - 1, k)
        d.append(cr.out())

    m = []
    base = horizon + sea_h * 0.62
    m.append(poly([(lx - 150 * s, base + 18 * s), (lx - 110 * s, base - 22 * s), (lx - 40 * s, base - 34 * s), (lx + 60 * s, base - 30 * s),
                   (lx + 140 * s, base - 8 * s), (lx + 180 * s, base + 20 * s)], "p-rock"))
    m.append(poly([(lx + 10 * s, base - 31 * s), (lx + 60 * s, base - 30 * s), (lx + 140 * s, base - 8 * s), (lx + 180 * s, base + 20 * s), (lx + 10 * s, base + 20 * s)], "p-rock-shade"))
    m.append(fort(fx0, fx1, horizon + sea_h * 0.95, s))
    m.append(lighthouse(lx, base - 26 * s, s))

    cx, cy = lantern_centre(lx, horizon, H, s)
    lw, lh = 56 * s, 52 * s
    glow = [beam(cx, cy, beam_w * W, s), halo(cx, cy, 78 * s, 0.09, "halo-lh"), halo(cx, cy, 44 * s, 0.2, "halo-lh"),
            rect(cx - lw / 2, cy - lh / 2, lw, lh, "p-flash amb flash")]

    f = []
    st = horizon + sea_h * 0.9
    f.append(poly([(X0, st + 40), (W * 0.3, st + 18), (W * 0.62, st + 30), (W + bleed, st + 4), (W + bleed, 2 * H), (X0, 2 * H)], "p-sand"))
    f.append(poly([(X0, st + 60), (W * 0.35, st + 44), (W + bleed, st + 38), (W + bleed, st + 120), (W * 0.5, st + 132), (X0, st + 118)], "p-sand-wet"))
    ry = H - rail_up
    rh = rail_h
    k = rh / 62
    lamp_h = 2.5 * rh
    lamp_top = ry + rh - lamp_h
    lcy = lamp_top - 14 * k
    f.append(halo(lamp_x, lcy, 28 * s, 0.12, "halo-lamp"))
    r = Ink()
    r.rect(X0, ry, XW, 9)
    r.rect(X0, ry + rh * 0.55, XW, 6)
    step = post_step
    x = -20 - step * math.ceil((bleed - 400) / step)
    while x < W + bleed - 380:
        r.rect(x, ry - 10, 9, rh + 10)
        r.disc(x + 4.5, ry - 14, 8)
        for j in range(1, 4):
            r.rect(x + j * step / 4, ry, 3.5, rh * 0.55)
        x += step
    kb = 8 * k
    r.rect(X0, ry + rh, XW, kb)
    f.append(rect(X0, ry + rh + kb, XW, 2 * H - ry - rh - kb, "p-stone"))
    fj = Ink("p-stone-shade")
    for off in (12, 44, 110):
        fj.rect(X0, ry + rh + kb + off * k, XW, 2 * k)
    f.append(fj.out())
    bx, by = lamp_x, ry + rh
    r.rect(bx - 12 * k, by - 14 * k, 24 * k, 15 * k)
    r.raw(f"M{n(bx - 7 * k)} {n(by - 14 * k)}L{n(bx - 3 * k)} {n(lamp_top + 30 * k)}h{n(6 * k)}L{n(bx + 7 * k)} {n(by - 14 * k)}z")
    r.rect(bx - 9 * k, by - 70 * k, 18 * k, 4 * k)
    r.rect(bx - 20 * k, lamp_top + 30 * k, 40 * k, 3.5 * k)
    r.rect(bx - 12 * k, lamp_top + 22 * k, 24 * k, 8 * k)
    f.append(r.out())
    f.append(rect(bx - 10 * k, lamp_top, 20 * k, 22 * k, "p-glass"))
    c = Ink()
    c.rect(bx - 0.9 * k, lamp_top, 1.8 * k, 22 * k)
    c.rect(bx - 13 * k, lamp_top - 4 * k, 26 * k, 4 * k)
    c.raw(f"M{n(bx - 13 * k)} {n(lamp_top - 4 * k)}L{n(bx)} {n(lamp_top - 16 * k)}L{n(bx + 13 * k)} {n(lamp_top - 4 * k)}z")
    c.disc(bx, lamp_top - 18 * k, 2.4 * k)
    f.append(c.out())

    layers = (("sky", sky), ("heavens", heavens), ("distance", d), ("mid", m), ("glow", glow), ("fore", f))
    plates = [plate(name, W, H, anchor, "".join(body)) for name, body in layers]
    return "".join(plates), (cx, cy)


# Scene.module.scss picks a set by the frame's aspect, and `slice` crops the rest. So the sun (both positions),
# lighthouse, fort and lamp must stay inside the smallest window each set is shown through:
# wide from 1.4 and, capped by the CSS, up to 2.7 (y >= 491); compact from 0.9 to 1.6 (x 145 to 955, y >= 213);
# portrait below 0.9 (y >= 411).
# `bleed` is how far the flat bands run past the viewBox: the wide set needs it either side of the capped frame.
DESK = dict(W=2400, H=1380, horizon=1050, lx=1900, fx0=1160, fx1=1700, s=0.9, sun=(700, 1025, 95), msun=(640, 610, 100),
            clouds=[(1250, 650, 320), (2100, 600, 260)], gulls=[(1630, 860, 1.4), (1715, 895, 1.1)],
            n_turb=7, turb_x=816, turb_step=48, hills_w=0.55,
            bumps={4: 14, 5: 14, 6: 16, 7: 16, 8: 16}, ship_x=380, ship_reach=240,
            cranes=[(2070, 1.0), (2170, 0.92), (2270, 1.0)], quay_blocks=3, lamp_x=520, rail_up=95, rail_h=62,
            post_step=120, rays=2800, beam_w=0.62, bleed=1200, anchor="xMax", seed=41)
COMPACT = dict(W=1100, H=900, horizon=560, lx=790, fx0=300, fx1=650, s=0.75, sun=(250, 540, 70), msun=(315, 325, 82),
               clouds=[(560, 355, 240), (900, 270, 160)], gulls=[(580, 445, 1.35), (662, 482, 1.05)],
               n_turb=4, turb_x=440, turb_step=34, hills_w=0.62,
               bumps={2: 14, 3: 16, 4: 16, 5: 14}, ship_x=160, ship_reach=90, cranes=[(905, 0.68), (975, 0.62)],
               quay_blocks=2, lamp_x=205, rail_up=95, rail_h=62, post_step=100, rays=1800, beam_w=0.7,
               bleed=400, anchor="xMid", seed=23)
MOB = dict(W=800, H=1300, horizon=870, lx=560, fx0=50, fx1=440, s=0.86, sun=(170, 850, 62), msun=(210, 500, 66),
           clouds=[(270, 670, 210)], gulls=[(320, 732, 1.5), (410, 778, 1.2)],
           n_turb=4, turb_x=48, turb_step=72, hills_w=0.7,
           bumps={2: 14, 3: 14, 4: 14, 5: 14}, ship_x=290, ship_reach=70, cranes=[(668, 0.8), (735, 0.7)],
           quay_blocks=2, lamp_x=730, rail_up=120, rail_h=80, post_step=90, rays=1700, beam_w=0.78,
           bleed=400, anchor="xMax", seed=59)

def star_field():
    """Placed as percentages of the frame, not in viewBox units, so no frame shape leaves the top of the sky bare.
    The radii are pixels. Small frames drop the `star-extra` half; each half is spread across the width on its own."""
    rg = lcg(7)
    rnd = lambda: next(rg)
    stars = []
    for extra in (False, True):
        count = 28
        for i in range(count):
            x = (i + rnd()) * 100 / count
            y = 0.8 + 54 * rnd() ** 1.6
            r = 0.7 + rnd() * 0.8
            dur = 3 + rnd() * 4
            cls = "p-star amb twinkle" + (" star-extra" if extra else "")
            stars.append(f'<circle className="{cls}" cx="{n(x)}%" cy="{n(y)}%" r="{n(r)}"{motion(dur, -rnd() * dur * 2)}/>')
    return ('<svg className="plate plate--stars" width="100%" height="100%" aria-hidden="true" focusable="false">'
            + "".join(stars) + "</svg>")


STARS_HEADER = """// Generated, regenerate with: python -I scripts/scene/build_scene.py
import type { CSSProperties } from 'react'

const t = (dur: number, delay: number) => ({ '--dur': `${dur}s`, '--delay': `${delay}s` }) as CSSProperties

export function StarField() {
  return (
    %s
  )
}
"""


HEADER = """// Generated, regenerate with: python -I scripts/scene/build_scene.py
import type { CSSProperties } from 'react'

const o = (value: number) => ({ '--o': value }) as CSSProperties
const sun = (dx: number, dy: number, scale: number) =>
  ({ '--sun-dx': dx, '--sun-dy': dy, '--sun-scale': scale }) as CSSProperties
const t = (dur: number, delay: number, reach = 0) =>
  ({ '--dur': `${dur}s`, '--delay': `${delay}s`, '--reach': `${reach}px` }) as CSSProperties

export function %s() {
  return (
    <>
%s
    </>
  )
}
"""


def main(out=OUT):
    os.makedirs(out, exist_ok=True)
    for fn, cfg in (("DesktopPlates", DESK), ("CompactPlates", COMPACT), ("MobilePlates", MOB)):
        html, lc = build(**cfg)
        plates = html.replace("</svg><svg", "</svg>\n<svg")
        body = "\n".join("      " + line for line in plates.split("\n"))
        path = os.path.join(out, f"{fn}.tsx")
        with open(path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(HEADER % (fn, body))
        print(fn, len(html.encode()), "bytes; lantern centre", tuple(round(v, 1) for v in lc))
    with open(os.path.join(out, "StarField.tsx"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(STARS_HEADER % star_field())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Regenerate the postcard scene plates.")
    parser.add_argument("--out", default=OUT, help="output directory (default: the committed plates folder)")
    main(parser.parse_args().out)
