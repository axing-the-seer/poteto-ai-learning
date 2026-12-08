import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {feeds,parseFeed,windowed,entry} from './feeds.mjs';
import process from 'node:process';
const params=process.argv.slice(2), fixture=params.includes('--fixture'), apply=params.includes('--apply'), output=params.find(a=>a.startsWith('--root='))?.slice(7)||'.';
const folder=output+'/src/data', out=output+'/.cache';
const read=async(name)=>JSON.parse(await readFile(folder+'/'+name+'.json','utf8'));
const write=(name,value)=>writeFile(folder+'/'+name+'.json',JSON.stringify(value,null,2)+'\n');
const seen=await read('sources');
const now=fixture?Date.parse('2026-12-08T00:00:00Z'):Date.now();
const status=[], found=[];
async function web(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(14000),headers:{'User-Agent':'poteto-ai-learning/0.1 (source catalog; contact via repository)'}});
 if(!r.ok)throw Error('HTTP '+r.status);
 const text=await r.text();if(!text||text.length>3500000)throw Error('Unexpected payload size');return text;
}
for(const [label,url,type] of feeds){
 try {
   if(fixture&&label!=='AI Engineer')continue;
   const raw=fixture?await readFile(new URL('./fixture.atom',import.meta.url),'utf8'):await web(url);
   const got=parseFeed(raw,label,type);found.push(...got);status.push({label,state:'ok'});
 }catch(e){status.push({label,state:'partial',reason:e.name==='TimeoutError'?'超时':String(e.message).slice(0,55)});}
}
if(!fixture){
 // The independent publisher archive is a metadata discovery fallback only; no claims inferred from it.
 if(status.some(x=>x.label==='Latent Space'&&x.state!=='ok')){
  try{
   const html=await web('https://latent.space/youtube/');
   const count=[...html.matchAll(/https?:\/\/(?:www\.)?youtube\.com\/watch\?v=[\w-]{11}/g)].length;
   status.push({label:'Latent Space 备用档案',state:'partial',reason:count?'可发现链接；日期和正文未自动配对':'无可安全定位的条目'});
  }catch{status.push({label:'Latent Space 备用档案',state:'partial',reason:'档案不可达'});}
 }
 status.push({label:'X',state:'partial',reason:'脚本不登录、不接收费 API；Dot 另做公开检索和原帖核对'});
}
const hits=windowed(found,seen,now);
const chosen=hits.filter(x=>x.ready).map(entry);
if(apply&&chosen.length){
 await write('sources',[...seen,...chosen]);
 const release=await read('release');
 await write('release',{...release,publishedAt:null,changelog:[{date:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',dateStyle:'short'}).format(new Date(now)),text:'新增 '+chosen.length+' 条已核对发布方标题的资料索引；未自动写为个人观点。'},...release.changelog].slice(0,20)});
}
await mkdir(out,{recursive:true});
const result={checkedAt:new Date(now).toISOString(),workflow:fixture?'fixture':'live',result:chosen.length?'new':status.some(s=>s.state==='partial')?'partial':'no-change',feeds:status,added:chosen.map(s=>({title:s.title,id:s.id,url:s.url})),needsReview:hits.filter(x=>!x.ready).map(x=>({url:x.url,label:x.label,reason:x.note})),contentMode:'metadata-only'};
await writeFile(out+'/scan.json',JSON.stringify(result,null,2)+'\n');
if(process.env.GITHUB_STEP_SUMMARY){
 const {appendFile}=await import('node:fs/promises');
 await appendFile(process.env.GITHUB_STEP_SUMMARY,'### 巡检 '+result.checkedAt+'\n\n'+status.map(v=>'- '+v.label+': '+v.state+(v.reason?' / '+v.reason:'')).join('\n')+'\n\n新增资料：'+chosen.length+'；此步不代表已部署。\n');
}
console.log(JSON.stringify(result,null,2));
