// Turns the single-file Vite build into an Artifact page body (the platform adds doctype/html/head/body).
import fs from 'fs';
const html = fs.readFileSync('dist-artifact/index.html', 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const title = head.match(/<title>[\s\S]*?<\/title>/)[0];
const links = (head.match(/<link[^>]+>/g) || []).filter((l) => /fonts\.g/.test(l)).join('\n');
const styles = (head.match(/<style[\s\S]*?<\/style>/g) || []).join('\n');
const scripts = (head.match(/<script[\s\S]*?<\/script>/g) || []).join('\n');
const out = `${title}\n<meta name="claude:viewport-fit-sides" content="cover">\n${links}\n${styles}\n${body.replace(/<script[\s\S]*?<\/script>/g, '')}\n${scripts}\n`;
fs.mkdirSync('artifact', { recursive: true });
fs.writeFileSync('artifact/digitalionaire.html', out);
console.log('artifact/digitalionaire.html', (out.length / 1024).toFixed(0) + 'KB');
