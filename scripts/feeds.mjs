import { XMLParser } from 'fast-xml-parser';
const p=new XMLParser({ignoreAttributes:false,processEntities:false});
export const feeds=[
 ['AI Engineer','https://www.youtube.com/feeds/videos.xml?channel_id=UCLKPca3kwwd-B59HNr-_lvA','演讲'],
 ['Lightcone / Y Combinator','https://www.youtube.com/feeds/videos.xml?channel_id=UCcefcZRL2oaA_uBNeo5UOWg','访谈'],
 ['Latent Space','https://podcast.latent.space/feed.xml','播客'],
 ['Peter Yang','https://creatoreconomy.so/feed','文章'],
 ['pstack / Cursor','https://github.com/cursor/plugins/commits/main/pstack.atom','开源']
];
export const unpack=x=>Array.isArray(x)?x:x?[x]:[];
const t=(x)=>typeof x==='string'?x:typeof x==='number'?String(x):String(x?.['#text']??'');
const clean=x=>t(x).replace(/\s+/g,' ').trim();
export function canonical(value){
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password)return;
  let id;
  if(['youtube.com','www.youtube.com','youtu.be'].includes(u.hostname)){
   id=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v');
   if(!/^[\w-]{11}$/.test(id||''))return;
   return {id:'youtube:'+id,url:'https://www.youtube.com/watch?v='+id,video:id};
  }
  if(['x.com','twitter.com','www.x.com','www.twitter.com'].includes(u.hostname)){
   const parsed=u.pathname.match(/^\/poteto\/status\/(\d{10,23})/i);if(!parsed)return;
   return {id:'x:'+parsed[1],url:'https://x.com/poteto/status/'+parsed[1]};
  }
  if(!['github.com','latent.space','podcast.latent.space','creatoreconomy.so','www.creatoreconomy.so'].includes(u.hostname))return;
  return {id:u.hostname+':'+u.pathname.replace(/\/$/,''),url:u.origin+u.pathname};
 }catch{}
}
export function parseFeed(raw,label,type){
 const wanted=/\blauren\s+(?:elizabeth\s+)?tan\b|\bpoteto\b/i;
 const j=p.parse(raw);
 if(!j.feed&&!j.rss)throw new Error('Feed format');
 return unpack(j.feed?.entry||j.rss?.channel?.item).flatMap(x=>{
  const title=clean(x.title),desc=clean(x['media:group']?.['media:description']||x.description||x.summary);
  if(type!=='开源'&&!wanted.test(title)&&!wanted.test(desc))return [];
  const link=unpack(x.link).find(l=>l?.['@_rel']==='alternate')||unpack(x.link)[0];
  return [{title,date:x.published||x.pubDate||x.updated,url:link?.['@_href']||t(link),label,type,
    note:type==='开源'?'pstack 上游提交；作者与关联仍待核。':'发布方正式条目；题材或发言待核。',ready:type!=='开源'&&wanted.test(title)}];
 });
}
export function windowed(items,known,now){
 const seen=new Set(known.flatMap(s=>[s.id,canonical(s.url)?.id]).filter(Boolean));
 const valid=[];
 for(const row of items){
  const link=canonical(row.url),d=Date.parse(row.date);
  if(!link||!Number.isFinite(d)||d>now||d<now-172800000||!row.title||seen.has(link.id))continue;
  seen.add(link.id);valid.push({...row,...link,date:new Date(d).toISOString(),title:row.title.slice(0,180)});
 }
 return valid;
}
export function entry(row){
 return {
 id:row.id,type:row.type,module:'timeline',date:row.date.slice(0,10),
 title:row.title,zh:row.label+' · 近期来源',summary:'发布方标题中出现 Lauren Tan 或 @poteto。此条只记录原始资料，不从标题推断她的观点。',
 author:row.label,quote:row.title.slice(0,120),quoteBy:'发布方原始标题（不是发言逐字稿）',
 url:row.url,evidence:row.url,...(row.video?{video:row.video}:{}),cues:[]
 };
}
