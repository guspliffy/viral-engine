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
     35: (2.7, [('L30', .3)], .45), 36: (4.2, [('L31', .45)], 1.9)}
who = {r[0]: r[1] for r in json.load(open(f'{HERE}/lines.json'))['lines']}
t = 0; shots = []; lines = {}
for sh, (mn, ls, tail) in S.items():
    end = t
    for lid, gap in ls:
        q = segs(f'{VO}/{lid}.wav'); w = json.load(open(f'{VO}/{lid}.words.json')); at = round(end + gap, 3); end = at + q[-1][1]
        lines[lid] = {'shot': sh, 'who': who[lid], 'at': at, 'voEnd': round(end, 3), 'words': [[a, round(at + b, 3), round(at + c, 3)] for a, b, c in w], 'pieces': [[round(at + a, 3), round(at + b, 3)] for a, b in q]}
    d = round(max(mn, end - t + tail) * 30) / 30
    shots.append({'shot': sh, 't0': round(t, 4), 't1': round(t + d, 4), 'dur': round(d, 4)}); t += d
json.dump({'_about': 'La Tunda timing at 1x (board clock), written by make-timing.py; posted = 1x / 1.08. Always read times from here, never type them.', 'end': round(t, 4), 'posted': round(t / 1.08, 2), 'shots': shots, 'lines': lines}, open(f'{HERE}/timing.json', 'w'), indent=1, ensure_ascii=False)
print(round(t, 2), round(t / 1.08, 2)); print([(s['shot'], round(s['t0'], 2), s['dur']) for s in shots]); print({k: [round(a - v['at'], 2) for a, _ in v['pieces']] for k, v in lines.items() if v['who'] in 'MTL'})
