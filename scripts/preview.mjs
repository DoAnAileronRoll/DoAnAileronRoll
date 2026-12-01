// Local preview: renders README.md with GitHub's markdown API (needs gh) inside a mock profile column.
// Writes preview-dark.html and preview-light.html; the light one swaps <source> off so the light SVGs show.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const md = fs.readFileSync('README.md', 'utf8');
fs.writeFileSync('.preview-req.json', JSON.stringify({ text: md, mode: 'gfm' }));
const body = execFileSync('gh', ['api', '-X', 'POST', 'markdown', '--input', '.preview-req.json'], { encoding: 'utf8' });
fs.rmSync('.preview-req.json');
const avatar = fs.existsSync('work/avatar-b2.png') ? 'work/avatar-b2.png' : execFileSync('gh', ['api', 'user', '--jq', '.avatar_url'], { encoding: 'utf8' }).trim();
for (const mode of ['dark', 'light']) {
  const c = mode === 'dark' ? { bg: '#0d1117', fg: '#e6edf3', dim: '#8d96a0', bd: '#30363d', a: '#4493f8' } : { bg: '#ffffff', fg: '#1f2328', dim: '#59636e', bd: '#d1d9e0', a: '#0969da' };
  const b = mode === 'dark' ? body : body.replace(/<source[^>]*>/g, '');
  fs.writeFileSync(`preview-${mode}.html`, `<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Profile preview ${mode}</title>
<link rel=stylesheet href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.1/github-markdown-${mode}.min.css">
<style>body{margin:0;background:${c.bg};color:${c.fg};font:14px -apple-system,Segoe UI,sans-serif}
.note{background:#9e6a03;color:#fff;padding:6px 16px;font-size:12px}.note a{color:#fff}
.wrap{max-width:1280px;margin:24px auto;padding:0 24px;display:flex;gap:24px}
.side{width:296px;flex:none}.side img{width:296px;height:296px;border-radius:50%;border:1px solid ${c.bd}}
.side h1{margin:16px 0 0;font-size:24px;font-weight:600}.side .h{font-size:20px;color:${c.dim};font-weight:300}
.side p{font-size:16px;margin:16px 0}.side a{color:${c.a};text-decoration:none}
.main{flex:1;min-width:0}.card{border:1px solid ${c.bd};border-radius:6px;padding:24px}
.card .t{font-size:12px;color:${c.dim};font-family:monospace;margin-bottom:16px}.markdown-body{background:transparent}
@media(max-width:900px){.wrap{flex-direction:column}.side img{width:120px;height:120px}}</style></head><body>
<div class=note>LOCAL PREVIEW (${mode}) · <a href="preview-${mode === 'dark' ? 'light' : 'dark'}.html">switch to ${mode === 'dark' ? 'light' : 'dark'}</a> · README rendered by GitHub's markdown API, page chrome approximate</div>
<div class=wrap><div class=side><img src="${avatar}"><h1>Greg Johnson</h1><div class=h>DoAnAileronRoll</div>
<p>Full-stack dev. I build the tools I want to use, then keep using them. Mission log below.</p><div>🔗 <a href="https://gregrjohnson.dev">gregrjohnson.dev</a></div></div>
<div class=main><div class=card><div class=t>DoAnAileronRoll / README.md</div><article class=markdown-body>${b}</article></div></div></div></body></html>`);
}
console.log('wrote preview-dark.html, preview-light.html');
