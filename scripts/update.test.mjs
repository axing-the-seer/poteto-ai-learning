import {test} from 'node:test';import assert from 'node:assert/strict';
import {canonical,windowed,parseFeed} from './feeds.mjs';
import {mkdtemp,cp,readFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
test('uses source identifiers and rejects untrusted hosts / lookalikes',()=>{
 assert.deepEqual(canonical('https://youtu.be/O_zcc6Xl12g?t=40'),canonical('https://www.youtube.com/watch?v=O_zcc6Xl12g'));
 assert.equal(canonical('https://x.com/Poteto/status/2102050467505430555/video/1').id,'x:2102050467505430555');
 assert.equal(canonical('https://notyoutube.com/watch?v=O_zcc6Xl12g'),undefined);
});
test('timestamps are bounded to last 48 hours',()=>{
 const now=Date.parse('2026-12-08T00:00:00Z'), x={title:'Lauren Tan',url:'https://youtu.be/O_zcc6Xl12g'};
 assert.equal(windowed([{...x,date:'2026-12-05T23:59:59Z'}],[],now).length,0);
 assert.equal(windowed([{...x,date:'2026-12-08T00:00:01Z'}],[],now).length,0);
});
test('invalid feed does not look like no new content',()=>assert.throws(()=>parseFeed('not a feed','source','访谈')));
test('production ingestion code called twice, new once and changelog stable',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'poteto-'));
 try{
  await cp('src/data',dir+'/src/data',{recursive:true});
  const go=()=>JSON.parse(execFileSync(process.execPath,['scripts/update.mjs','--fixture','--apply','--root='+dir],{encoding:'utf8'}));
  assert.equal(go().added.length,1);
  const a=await readFile(dir+'/src/data/release.json','utf8');assert.match(a,/新增 1 条/);
  assert.equal(go().added.length,0);
  assert.equal(await readFile(dir+'/src/data/release.json','utf8'),a);
 }finally{await rm(dir,{recursive:true,force:true});}
});
