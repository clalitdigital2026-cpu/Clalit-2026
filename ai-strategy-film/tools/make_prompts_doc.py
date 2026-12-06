"""Writes prompts/PROMPTS.md from prompts/shots.json + prompts/grok_log.jsonl (all Grok prompts, as sent)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((root / 'prompts/shots.json').read_text())
log = [json.loads(l) for l in (root / 'prompts/grok_log.jsonl').read_text().splitlines() if l.strip()]
out = ['# Grok prompts', '', 'Model: `grok-imagine-video-1.5` (xAI API), 16:9, 1080p. Every prompt = shot prompt + the global style below.',
       'Grok was never asked to render text, logos or Hebrew. All titles and the logo are separate code layers.', '',
       '## Global style (appended to every shot)', '', '> ' + d['globalStyle'], '', '## Shots', '']
for s in d['shots']:
    reqs = [l for l in log if l.get('id') == s['id']]
    out += [f"### {s['id']}  (scene {s['scene']}, {s['duration']}s)", '', '> ' + s['prompt'], '']
    if s.get('_revision'): out += [f"Revision: {s['_revision']}", '']
    if reqs: out += ['Requests: ' + ', '.join(f"`{r.get('request_id','?')}`" for r in reqs), '']
rej = sorted(p.name for p in (root / 'public/grok/_rejected').glob('*.mp4'))
out += ['## Rejected takes', '', 'Kept in `public/grok/_rejected/` for transparency (AI-generated signage / fake logos):', ''] + [f'- {r}' for r in rej]
(root / 'prompts/PROMPTS.md').write_text('\n'.join(out) + '\n')
print('wrote prompts/PROMPTS.md', len(d['shots']), 'shots')
