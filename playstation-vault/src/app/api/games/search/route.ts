import { NextResponse } from 'next/server';
type Hit = {title:string; cover?:string; genres?:string; released?:string; source:string; url:string};
async function get(url:string){
 const r=await fetch(url,{headers:{'User-Agent':'PlayStationVault/1.0 (https://my-gaming-backlog-fm17.vercel.app/)'},signal:AbortSignal.timeout(4500),next:{revalidate:3600}});
 if(!r.ok) throw Error('Catalogue unavailable');
 return r.json();
}
export async function GET(request:Request){
 const q=new URL(request.url).searchParams.get('q')?.trim();
 if(!q||q.length>80)return NextResponse.json({results:[]});
 const term=encodeURIComponent(q);
 const sources:Promise<Hit[]>[]=[
 get('https://store.steampowered.com/api/storesearch/?l=english&cc=in&term='+term).then(d=>d.items.filter((g:any)=>g.type==='app'||!g.type).map((g:any)=>({title:g.name,cover:g.tiny_image,source:'Steam',url:'https://store.steampowered.com/app/'+g.id+'/'}))),
 get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrsearch='+encodeURIComponent(q+' video game')+'&gsrlimit=12&prop=pageimages%7Cpageterms&piprop=thumbnail&pithumbsize=400&pilicense=any&wbptterms=description').then(d=>(d.query?.pages||[]).sort((a:any,b:any)=>a.index-b.index).filter((g:any)=>{const s=g.terms?.description?.[0]||'';const norm=(v:string)=>v.toLowerCase().replace(/[^a-z0-9]+/g,'');const match=norm(q)?norm(g.title).includes(norm(q)):g.title.toLowerCase().includes(q.toLowerCase());return match&&/video game|platform game|role-playing game|racing game|action-adventure game/i.test(s)&&!/series|franchise|list of|character|company|designer|director|journalist|composer|video game developer|producer|artist|programmer/i.test(s)}).map((g:any)=>({title:g.title.split(' (')[0],genres:(g.terms.description[0].match(/action role-playing|action-adventure|survival horror|platformer|first-person shooter|racing|role-playing|strategy|puzzle/i)?.[0]||''),released:g.terms.description[0],cover:g.thumbnail?.source,source:'Wikipedia',url:'https://en.wikipedia.org/?curid='+g.pageid})))];
 const key=process.env.RAWG_API_KEY;
 if(key)sources.unshift(get('https://api.rawg.io/api/games?key='+encodeURIComponent(key)+'&search='+term+'&page_size=10').then(d=>d.results.map((g:any)=>({title:g.name,cover:g.background_image,released:g.released,genres:g.genres?.map((x:any)=>x.name).join(', '),source:'RAWG',url:'https://rawg.io/games/'+g.slug}))));
 const calls=await Promise.allSettled(sources);
 const hits=new Map<string,Hit>();
 for(const call of calls)if(call.status==='fulfilled')for(const g of call.value){
 if(!g.title)continue;
 const id=g.title.toLowerCase().replaceAll('™','').replaceAll('®','').trim();
 if(!hits.has(id)||!hits.get(id)?.cover)hits.set(id,g);
 }
 const results=[...hits.values()].sort((a,b)=>Number(b.title.toLowerCase().includes(q.toLowerCase()))-Number(a.title.toLowerCase().includes(q.toLowerCase()))).slice(0,14);
 return NextResponse.json({results,message:results.length?'':calls.every(c=>c.status==='rejected')?'Catalogue unavailable. Try again or add manually.':'No matches. Try a shorter title or add manually.'},{headers:{'Cache-Control':'public, s-maxage=600, stale-while-revalidate=3600'}});
}
