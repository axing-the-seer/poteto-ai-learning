import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(new URL('../src/data/'+p+'.json',import.meta.url)));
const lessons=load('lessons'),sources=load('sources'),candidates=load('candidates');
assert.equal(new Set(sources.map(a=>a.id)).size,sources.length);
assert.equal(new Set(sources.map(a=>a.url)).size,sources.length);
assert.equal(new Set(lessons.map(a=>a.id)).size,5);
for(const s of sources){
 assert.match(s.date,/^\d{4}-\d{2}-\d{2}$/);
 assert.equal(new Date(s.date+'T00:00:00Z').toISOString().slice(0,10),s.date);
 assert.ok(lessons.some(l=>l.id===s.module));
 for(const u of [s.url,s.evidence]){const url=new URL(u);assert.equal(url.protocol,'https:');assert.ok(!url.username&&!url.password);}
 assert.ok(s.quoteBy&&s.quote.length<=185&&s.summary&&s.zh);
 if(s.video){assert.match(s.video,/^[\w-]{11}$/);assert.equal(new URL(s.url).searchParams.get('v'),s.video);}
 for(const [n,label] of s.cues)assert.ok(Number.isInteger(n)&&n>=0&&label);
}
for(const l of lessons){assert.ok(sources.some(s=>s.id===l.source));assert.equal(l.checks.length,3);assert.ok(l.template);}
for(const c of candidates)assert.match(c.id,/^\d{10,23}$/);
console.log('Verified source IDs, dates, links, labels, video identity and lesson relationships.');
