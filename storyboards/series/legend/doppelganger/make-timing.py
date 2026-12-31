# timing.json from the voice files: python3 storyboards/series/legend/doppelganger/make-timing.py  (re-run when vo/ changes; shot lengths flex with the voices, cues are offsets inside shots)
# 1x board seconds; posted = 1x / 1.08. voEnd = last word end. min = the shot's length from STORY.md v2 (posted x 1.08).
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); VO = '/mnt/project-files/videos/folklore-legend/doppelganger/vo/'
# shot: [min length, [[line, lead or "+gap" after the previous line]], tail after the last word]
S = {1: [3.0, [['L01', .15]], .3], 2: [4.1, [['L02', .12]], .3], 3: [1.35, [], 0], 4: [7.0, [['L03', .1]], .25], 5: [4.0, [['L04', .3]], .7], 6: [4.2, [['L05', .15]], .3], 7: [1.95, [], 0], 8: [3.2, [['L06', .55]], .3], 9: [1.75, [], 0],
     10: [5.1, [['L07', .15], ['L08', '+.5']], .3], 11: [2.4, [['L09', .35]], .3], 12: [5.0, [['L10', .15], ['L11', '+.35']], .45], 13: [3.45, [['L12', .15]], .9], 14: [2.7, [['L13', .1]], .2], 15: [3.45, [['L14', 1.35]], .4], 16: [3.0, [['L15', .9]], 1.1],
     17: [4.1, [['L16', .85]], .7], 18: [4.3, [['L17', .1]], .8], 19: [3.9, [['L18', .15]], .5], 20: [4.6, [['L19', .1]], .4], 21: [4.3, [['L20', .55], ['L21', '+.35']], 1.1], 22: [2.8, [['L22', .1]], .35], 23: [1.95, [], 0], 24: [1.75, [], 0],
     25: [3.0, [['L23', 1.5]], .45], 26: [3.0, [['L24', .55]], .5], 27: [3.25, [['L25', .45]], .6], 28: [5.4, [['L26', .5]], 2.9]}
CUE = {'eyes_meet': (1, .4), 'palm_lands': (3, .25), 'flame1_dies': (4, .55), 'fist': (5, [.5, .95, 1.4]), 'shutter': (5, 2.6), 'mama_at_glass': (7, .35), 'latch': (7, 1.7), 'door_opens': (8, .1), 'flame2_dies': (9, .75), 'music_stop': (12, -1.9), 'mirror_off': (13, 1.3), 'mirror_stops': (15, .45), 'flame3_dies': (16, 2.05),
       'turn_round': (17, .3), 'hands_close': (18, 2.35), 'eyes_to_klara': (19, 2.2), 'fingers_open': (21, -1.35), 'smile': (22, .4), 'palms_meet': (23, .1), 'flame4_dies': (23, .35), 'warm_runs': (23, .6), 'palm_leaves': (24, .3), 'frost_closes': (24, .7), 'match': (25, .25), 'door_slams': (25, .9), 'candle_lit': (27, .5),
       'silence': (28, .05), 'blows': (28, [2.35, 3.0, 3.65]), 'mama_turns': (28, 4.3), 'black': (28, -.35)}
who = {r[0]: r[1] for r in json.load(open(f'{HERE}/lines.json'))['lines']}
t, shots, lines = 0.0, [], {}
for n, (mn, ls, tail) in S.items():
    end = t
    for lid, lead in ls:
        w = json.load(open(f'{VO}{lid}.words.json')); at = round(end + float(lead[1:]) if isinstance(lead, str) else t + lead, 3); end = at + w[-1][2]
        lines[lid] = {'shot': n, 'who': who[lid], 'at': at, 'voEnd': round(end, 3), 'dur': round(w[-1][2], 3), 'words': [[a, round(at + b, 3), round(at + c, 3)] for a, b, c in w]}
    d = round(max(mn, end - t + tail if ls else mn) * 30) / 30
    shots.append({'shot': n, 't0': round(t, 4), 't1': round(t + d, 4), 'dur': round(d, 4)}); t += d
g = lambda n, v: [g(n, x) for x in v] if isinstance(v, list) else round((shots[n-1]['t0'] if v >= 0 else shots[n-1]['t1']) + v, 3)
out = {'_about': 'Doppelgaenger timing at 1x (board clock), written by make-timing.py from vo/*.words.json; posted = 1x / 1.08. words = [word, start, end] in board time. Always read times from here, never type them.', 'end': round(t, 4), 'posted': round(t / 1.08, 2), 'shots': shots, 'lines': lines, 'cues': {k: g(*v) for k, v in CUE.items()}}
json.dump(out, open(f'{HERE}/timing.json', 'w'), indent=1, ensure_ascii=False)
print(out['posted'], [(s['shot'], round(s['t0'] / 1.08, 1)) for s in shots])
