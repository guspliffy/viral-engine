# timing.json from the voice files: python3 storyboards/series/legend/la-tunda/make-timing.py [vo folder]   (re-run when vo/ changes; shot lengths flex with the voices)
# 1x board seconds; posted = 1x / 1.08. words = [word, start, end]; pieces = starts / ends of the spoken pieces by loudness (use THESE for counted numbers).
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from seg import segs
VO = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/videos/folklore-legend/la-tunda/vo'
# shot: (min length 1x, [(line, gap before)], tail after the last word)
S = {1: (2.9, [('L01', .08)], .2), 2: (2.5, [('L02', .5)], .45), 3: (2.3, [('L03', .1)], .2), 4: (2.3, [('L04', .1)], .3), 5: (2.4, [('L05', .4)], .5), 6: (2.7, [('L06', .35)], .3), 7: (3.8, [('L07', .1)], .25), 8: (3.8, [('L08', .1)], 1.9),
     9: (4.1, [('L09', .1)], .45), 10: (3.4, [('L10', .4)], .2), 11: (4.0, [('L11', .1)], 1.6), 12: (2.5, [('L12', .1)], .2), 13: (1.9, [], 0), 14: (4.0, [('L13', .1), ('L14', .3)], .4), 15: (3.0, [('L15', .2), ('L16', .45)], .4), 16: (2.0, [('L17', .15)], .3),
     17: (2.8, [('L18', .15)], .5), 18: (2.2, [('L19', .05)], .15), 19: (1.6, [('L20', .35)], .4), 20: (2.4, [('L21', .1)], .8), 21: (2.6, [('L22', .1)], .8), 22: (2.3, [('L23', .3)], .45), 23: (3.8, [('L24', .2)], 1.4), 24: (2.6, [], 0),
     25: (4.0, [('L25', .1)], 1.2), 26: (1.8, [('L26', .1)], .9), 27: (2.0, [('L27', .3)], .9), 28: (2.5, [], 0), 29: (3.2, [], 0), 30: (3.9, [], 0), 31: (3.8, [('L28', .3)], 1.3), 32: (1.95, [], 0), 33: (3.6, [('L29', .4)], .8), 34: (2.2, [], 0),
     35: (2.7, [('L30', .3)], .45), 36: (3.9, [('L31', .45)], 1.6)}
who = {r[0]: r[1] for r in json.load(open(f'{HERE}/lines.json'))['lines']}
t = 0; shots = []; lines = {}
for sh, (mn, ls, tail) in S.items():
    end = t
    for lid, gap in ls:
        q = segs(f'{VO}/{lid}.wav'); w = json.load(open(f'{VO}/{lid}.words.json')); at = round(end + gap, 3); end = at + q[-1][1]
        lines[lid] = {'shot': sh, 'who': who[lid], 'at': at, 'voEnd': round(end, 3), 'words': [[a, round(at + b, 3), round(at + c, 3)] for a, b, c in w], 'pieces': [[round(at + a, 3), round(at + b, 3)] for a, b in q]}
    d = round(max(mn, end - t + tail) * 30) / 30
    shots.append({'shot': sh, 't0': round(t, 4), 't1': round(t + d, 4), 'dur': round(d, 4)}); t += d
T = {s['shot']: s['t0'] for s in shots}; T[37] = t; A = lambda l: lines[l]['at']; E = lambda l: lines[l]['voEnd']; W = lambda l, i: lines[l]['words'][i][1]; P = lambda l: [a for a, _ in lines[l]['pieces']]
c11 = P('L11'); c18 = P('L18'); c24 = P('L24'); c25 = P('L25')
# every moment picture AND sound share (the mix reads the same table). Lists = one time per event.
cues = {
 'leg_turn': W('L01', -1), 'glide': T[2], 'hand_on_hair': W('L02', -2) + .15, 'step3': [T[3] + .55, T[3] + 1.45], 'hand_stops': W('L04', -2), 'fold': T[6] + .05,
 'whisk_shown': W('L07', 5), 'shrimp_in': W('L07', -1), 'look_leg': T[8] + .15, 'look_smile': T[8] + 1.45, 'eat': T[9] - 1.15, 'fill': [T[9] + .6 + i * 1.15 for i in range(3)],
 'count_home': c11[:3], 'beat4': c11[2] + (c11[2] - c11[0]) / 2, 'star_prints': [T[12] + 1.7, T[12] + 2.2], 'comb': [T[14] + d for d in (.1, 1.7, 3.3)],
 'tap': c18[:2], 'gap': (c18[0] + c18[1]) / 2 + .12, 'let_go': E('L21') + .15, 'hands_out': [T[21] + .3, T[21] + .9, T[21] + 1.4], 'shrimp_stops': T[22],
 'count_hands': c24[:4], 'hands_up': [A('L24') + 1.2 + i * .75 for i in range(7)], 'far_drum': [T[24] + .3 + i * .52 for i in range(4)], 'say': c25[:3], 'breath_held': E('L25') + .12,
 'cuatro': A('L26'), 'learned': E('L27') + .12, 'drop': A('L27') - .25, 'rise': T[28] - .25, 'stamp28': [T[28] + .7 + i * .5 for i in range(4)], 'slam': T[29] + 1.45,
 'stroke': [T[30] + .3 + i * .8 for i in range(4)], 'sink': T[30] + 2.72, 'growl': E('L28') + .1, 'swirl': T[32] + .15, 'tock32': T[32] + 1.3, 'count_kitchen': P('L29')[:4], 'whisking': E('L29') + .15,
 'hand34': T[34] + .15, 'laid': T[34] + 1.65, 'call': A('L30'), 'glide_down': E('L31') + .1, 'last_turn': E('L31') + .95}
cues = {k: [round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) for k, v in cues.items()}
json.dump({'_about': 'La Tunda timing at 1x (board clock), written by make-timing.py; posted = 1x / 1.08. Always read times from here, never type them.', 'end': round(t, 4), 'posted': round(t / 1.08, 2), 'shots': shots, 'lines': lines, 'cues': cues}, open(f'{HERE}/timing.json', 'w'), indent=1, ensure_ascii=False)
print(round(t, 2), round(t / 1.08, 2)); print([(s['shot'], round(s['t0'], 2), s['dur']) for s in shots]); print({k: [round(a - v['at'], 2) for a, _ in v['pieces']] for k, v in lines.items() if v['who'] in 'MTL'})
