import {blocks, totalFrames} from '../src/timeline';
const b = blocks();
console.log(JSON.stringify({total: totalFrames(), fps: 30, blocks: b.map((x) => ({kind: x.kind, id: x.story?.id, start: x.start, lead: x.lead, body: x.body, tail: x.tail, transitionOut: x.transitionOut}))}, null, 1));
for (const x of b) console.error(x.kind, x.story?.name ?? '', (x.body / 30).toFixed(1), 'start', (x.start / 30).toFixed(1));
console.error('total sec', totalFrames() / 30);
