import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist'), base=(process.env.SITE_BASE||'/poteto-ai-learning').replace(/\/$/,'');
let total=0;
const known=new Map();
function crawl(d){for(const item of readdirSync(d,{withFileTypes:true})){const p=join(d,item.name);if(item.isDirectory())crawl(p);else if(item.name.endsWith('.html'))known.set(p,readFileSync(p,'utf8'));}}
crawl(root);
for(const [name,html] of known) for(const [,raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)){
 if(!raw.startsWith(base+'/')&&!raw.startsWith('#'))continue;
 const [u,frag]=raw.split('#'), p=u?join(root, u.slice(base.length).split('?')[0]):name;
 const target=known.has(p)?p:join(p,'index.html');
 if(frag)assert.ok(known.get(target)?.includes('id="'+frag+'"'),name+': '+raw);
 else assert.ok(known.has(target)||(existsSync(p)&&!p.endsWith('/')),name+': '+raw);
 total++;
}
console.log('Checked '+total+' internal document, asset and anchor references across '+known.size+' pages.');
