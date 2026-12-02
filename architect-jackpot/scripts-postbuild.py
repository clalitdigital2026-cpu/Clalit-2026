# Post-process the single-file build: classic (non-module) script placed after #root,
# so it runs in sandboxed viewers and from file:// in any browser.
import re, sys
src = 'dist-single/index.html'
s = open(src, encoding='utf-8').read()
m = re.search(r'<script type="module" crossorigin>(.*?)</script>', s, flags=re.S)
assert m, 'inline script not found'
js = m.group(1)
s = s[:m.start()] + s[m.end():]
s = s.replace('<div id="root"></div>', '<div id="root"></div>\n<script>' + js + '</script>', 1)
open('release/architect-jackpot.html', 'w', encoding='utf-8').write(s)
# artifact flavour: no document skeleton (the host adds it), title first
a = re.sub(r'<!doctype html>\s*', '', s, flags=re.I)
for pat in [r'</?html[^>]*>', r'</?head>', r'</?body>', r'<meta charset[^>]*>\s*', r'<meta name="viewport"[^>]*>\s*', r'<title>[^<]*</title>']:
    a = re.sub(pat, '', a)
open(sys.argv[1], 'w', encoding='utf-8').write('<title>Architect Jackpot</title>\n' + a)
print('ok', len(s))
