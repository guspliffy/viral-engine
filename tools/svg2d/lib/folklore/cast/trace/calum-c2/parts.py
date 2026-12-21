# split the proof png into 1200 px wide part jpgs (<=1600 tall) at row boundaries: python3 parts.py <proof.png>  (reads <proof>.rows.json)
import sys, json, cv2
p = sys.argv[1]; im = cv2.imread(p); rows = json.load(open(p.replace('.png', '.rows.json')))
parts = []; cur = None
for y, h in rows:
    if cur and y + h - cur[0] <= 1600: cur[1] = y + h
    else:
        cur = [y, y + h]; parts.append(cur)
for i, (a, b) in enumerate(parts, 1):
    cv2.imwrite(p.replace('.png', f'.part{i}.jpg'), im[int(a):int(b) + 1], [cv2.IMWRITE_JPEG_QUALITY, 90])
print(len(parts), 'parts')
