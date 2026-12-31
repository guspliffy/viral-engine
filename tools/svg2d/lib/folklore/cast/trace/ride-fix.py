#!/usr/bin/env python3
# Idempotent clean-up of trace/ride/<view>.json.gz after trace_vt + ride-seeds-gen.py --post (run:  python3 ride-fix.py ; originals are kept in $RIDE_RAW if set).
#  1. the sheet's grey beam leaks into limb parts (beam-top edge strips, beam shading inside the leg hull): dropped from every part but "beam"/"backing"
#  2. lean: the far thigh goes behind the sheet's beam and comes out as a shin: the part hidden by the beam (y 1.07..1.66 H) is filled with a legging patch
#     (same fill as the thigh, ink on its two sides), so the leg is one piece when it sits on the kelpie instead of the sheet's beam
import json, gzip, re, sys, glob, os
def spread_lum(f):
    r, g, b = [int(f[i:i+2], 16) for i in (1, 3, 5)]
    return max(r, g, b) - min(r, g, b), .299*r + .587*g + .114*b
def bb(d):
    n = [int(x) for x in re.findall(r'-?\d+', d)]; return min(n[0::2]), min(n[1::2]), max(n[0::2]), max(n[1::2])
tot = 0
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ride', '*.json.gz'))):
    d = json.load(gzip.open(f)); v = d['view']; drop = 0
    for n, P in d['parts'].items():
        if n in ('beam', 'backing'): continue
        keep = []
        for q in P['paths']:
            sp, lum = spread_lum(q['fill']); x0, y0, x1, y1 = bb(q['d'])
            if sp <= 30 and ((lum >= 85) or (lum >= 40 and x1 - x0 > 300 and y1 - y0 < 30)): drop += 1; continue
            if v == 'push' and y1 < 60 and y1 - y0 < 45 and x1 - x0 > 100: drop += 1; continue   # push: flat strips along the beam's top edge
            keep.append(q)
        P['paths'] = keep
    if v == 'lean' and 'legF' in d['parts'] and not d.get('_patched'):
        # far thigh bottom edge (y 1.66) and shin top edge (y 1.07): x extents read off the traced pieces
        top = [q for q in d['parts']['legF']['paths'] if q['fill'] == '#603e2a' and bb(q['d'])[3] > 1900]
        bot = [q for q in d['parts']['legF']['paths'] if q['fill'] == '#603e2a' and bb(q['d'])[3] < 1100 and bb(q['d'])[3] > 900]
        t, b = bb(top[0]['d']), bb(bot[0]['d'])
        xa0, xa1, xb0, xb1 = 700, 1100, b[0] + 10, b[2] - 10   # (thigh underside x, shin top x), milli-H
        yt, yb, w = 1680, 1000, 9
        poly = f"M{xa0} {yt}L{xa1} {yt}L{xb1} {yb}L{xb0} {yb}Z"
        edge = lambda xa, xb: f"M{xa-w} {yt}L{xa+w} {yt}L{xb+w} {yb}L{xb-w} {yb}Z"
        d['parts']['legF']['paths'] = [{'fill': '#603e2a', 'd': poly}, {'fill': d['line'], 'd': edge(xa0, xb0)}, {'fill': d['line'], 'd': edge(xa1, xb1)}] + d['parts']['legF']['paths']
        d['_patched'] = True
    if v == 'push' and 'legF' in d['parts']:   # 4. push: the belly's wool (the sheet's #8d723d jumper shade) was traced into legF: it showed as an olive patch on the recoloured chest. Moved under the jumper's own paths.
        import colorsys
        def wool(q):
            r, g, b = [int(q['fill'][i:i+2], 16) / 255 for i in (1, 3, 5)]; h, l, sa = colorsys.rgb_to_hls(r, g, b); return 33 <= h * 360 <= 52 and sa > .3 and .3 < l < .55
        mv = [q for q in d['parts']['legF']['paths'] if wool(q)]
        if mv:
            d['parts']['legF']['paths'] = [q for q in d['parts']['legF']['paths'] if not wool(q)]; d['parts']['jumper']['paths'] = mv + d['parts']['jumper']['paths']; print('push: moved', len(mv), 'wool paths legF -> jumper')
    json.dump(d, gzip.open(f, 'wt'), separators=(',', ':')); tot += drop; print(v, 'dropped', drop)
