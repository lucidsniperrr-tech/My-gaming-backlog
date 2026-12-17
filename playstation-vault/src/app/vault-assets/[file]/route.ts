import { ImageResponse } from 'next/og';
import { createElement as h } from 'react';

const worker = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.mode !== 'navigate' || req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req).catch(() => new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vault offline</title><style>body{color:#f4f8ff;background:radial-gradient(ellipse at top,#143774,#060a18);min-height:100vh;display:grid;place-items:center;font:16px system-ui;margin:0}main{padding:30px;text-align:center}b{color:#80e3ff;letter-spacing:3px}a{background:#e5f6ff;color:#071530;padding:12px 22px;border-radius:32px;display:inline-block;margin-top:16px;text-decoration:none}</style><main><b>PLAYSTATION VAULT</b><h1>You’re offline</h1><p>Reconnect to access your library and save changes.</p><a href="/">Return to Vault</a></main></html>', {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});`;

export async function GET(_request:Request, {params}:{params:Promise<{file:string}>}) {
 const {file}=await params;
 if(file==='sw.js') return new Response(worker,{headers:{'Content-Type':'application/javascript; charset=utf-8','Service-Worker-Allowed':'/','Cache-Control':'no-cache'}});
 if(file==='manifest.webmanifest') return Response.json({
   id:'/',name:'PlayStation Vault',short_name:'Vault',description:'Your personal game library and play history.',
   start_url:'/#library',scope:'/',display:'standalone',background_color:'#060c1b',theme_color:'#0b1731',
   icons:[192,512].map(n=>({src:'/vault-assets/'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any'})),
   shortcuts:[{name:'Tonight',url:'/#tonight'},{name:'Stats',url:'/#stats'},{name:'Discover',url:'/#discover'}]
 },{headers:{'Content-Type':'application/manifest+json','Cache-Control':'public, max-age=3600'}});
 if(!['180.png','192.png','512.png'].includes(file))return new Response(null,{status:404});
 const size=parseInt(file,10);
 const bar=(left:number,top:number,angle:number,color:string)=>h('div',{style:{display:'flex',position:'absolute',left:size*left,top:size*top,width:size*.115,height:size*.51,borderRadius:size*.06,background:color,transform:'rotate('+angle+'deg)'}});
 return new ImageResponse(h('div',{style:{display:'flex',width:'100%',height:'100%',background:'linear-gradient(140deg,#143e99,#0b1742 55%,#301b6a)'}},bar(.345,.235,-26,'#8eefff'),bar(.54,.235,26,'#ffffff'),h('div',{style:{position:'absolute',top:size*.245,left:size*.455,display:'flex',width:size*.09,height:size*.09,borderRadius:size*.05,background:'#b399ff'}})),{width:size,height:size});
}
