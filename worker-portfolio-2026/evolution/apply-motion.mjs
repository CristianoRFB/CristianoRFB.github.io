import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve} from 'node:path';

export function applyWorkerPatch(source,assets){
  const tag="rfb-motion-20261128-v1";
  if(source.includes(tag))throw Error("Patch already applied");
  const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error("Expected unique anchor: "+a.slice(0,70));return s.replace(a,()=>b)};
  const rewrite=(s,name,fn)=>{const re=new RegExp("\\bconst "+name+"\\s*=\\s*(\"(?:\\\\.|[^\"\\\\])*\");");const m=s.match(re);if(!m)throw Error("Missing HTML literal "+name);const html=JSON.parse(m[1]);return one(s,m[0],"const "+name+"="+JSON.stringify(fn(html))+";")};
  const shared=`:root{--rfb-motion-fast:150ms;--rfb-motion-surface:250ms;--rfb-motion-enter:500ms;--rfb-motion-ease:cubic-bezier(.22,1,.36,1);--rfb-motion-offset:12px}
@keyframes rfb-entry{from{opacity:0;transform:translateY(var(--rfb-motion-offset))}to{opacity:1;transform:none}}
@keyframes rfb-modal-in{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
:where(a,button,input,textarea,select):focus-visible{outline:2px solid var(--accent);outline-offset:4px}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}.hero h1,.hero-desc,.hero-actions,.project,.project .visual img,.case,.case img,dialog[open],.btn,.filter{animation:none!important;transition:none!important;transform:none!important;opacity:1!important}}`;
  const homeCSS=`${shared}
@media(prefers-reduced-motion:no-preference){.hero h1{animation:rfb-entry var(--rfb-motion-enter) var(--rfb-motion-ease) both}.hero-desc{animation:rfb-entry var(--rfb-motion-enter) var(--rfb-motion-ease) 80ms both}.hero-actions{animation:rfb-entry var(--rfb-motion-enter) var(--rfb-motion-ease) 160ms both}dialog[open]{animation:rfb-modal-in var(--rfb-motion-surface) var(--rfb-motion-ease) both}}
.btn,.filter{transition:transform var(--rfb-motion-fast) var(--rfb-motion-ease),background-color var(--rfb-motion-fast),border-color var(--rfb-motion-fast),color var(--rfb-motion-fast)}.btn:active,.filter:active{transform:scale(.98)}
.project{transition:transform var(--rfb-motion-surface) var(--rfb-motion-ease),border-color var(--rfb-motion-fast)}
.project .visual img{filter:none;transition:transform var(--rfb-motion-surface) var(--rfb-motion-ease)}
@media(hover:hover) and (pointer:fine){.project:hover{transform:translateY(-2px)}.project:hover .visual img{transform:scale(1.025)}}
@media(hover:none){.project:hover,.btn:hover{transform:none}.project:hover .visual img{transform:none}}`;
  const reviewCSS=`${shared}
.case{min-width:0;transition:border-color var(--rfb-motion-fast),transform var(--rfb-motion-surface) var(--rfb-motion-ease)}
.case .rfb-project-preview{width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:16px;border:1px solid var(--line);margin:0 0 18px;background:var(--bg)}
.case .rfb-project-preview img{display:block;width:100%;height:100%;margin:0;object-fit:cover;object-position:top;border-radius:0;transition:transform var(--rfb-motion-surface) var(--rfb-motion-ease)}
.case .btn{min-height:44px;transition:transform var(--rfb-motion-fast) var(--rfb-motion-ease),background-color var(--rfb-motion-fast)}.case .btn:active{transform:scale(.98)}
@media(hover:hover) and (pointer:fine){.case:hover{transform:translateY(-2px)}.case:hover .rfb-project-preview img{transform:scale(1.025)}}
@media(prefers-reduced-motion:no-preference){.hero h1{animation:rfb-entry var(--rfb-motion-enter) var(--rfb-motion-ease) both}}
@media(max-width:480px){.case{padding:16px}.case h2{overflow-wrap:anywhere}}`;
  const media={};const lookup={};
  for(const [id,a] of Object.entries(assets)){if(!/^[a-z0-9-]+$/.test(id)||!a.base64.startsWith("/9j/")||!/^[A-Za-z0-9+/]+={0,2}$/.test(a.base64)||a.base64.length>220000)throw Error("Invalid bounded JPEG: "+id);const path="/media/portfolio/"+id+"-20261128.jpg";media[path]=a.base64;lookup[a.title]={src:path,alt:a.alt};}
  if(!lookup["Caravana 77"]||!lookup["Clínica de estética — landing page"])throw Error("Two inspected assets required");
  let out=rewrite(source,"html",html=>{
    if(!html.includes('class="project"')||!html.includes('class="hero-desc"'))throw Error("Homepage selectors not found");
    let next=one(html,"</head>",'<style id="'+tag+'">'+homeCSS+"</style></head>");
    const old="https://raw.githubusercontent.com/CristianoRFB/Caravana/main/referencias/caravana77_referencias/01_landing_publica.png";
    next=one(next,'<img src="'+old+'" loading="lazy" alt="Referência visual da landing pública da plataforma Caravana 77">','<img src="'+lookup["Caravana 77"].src+'" loading="lazy" decoding="async" alt="'+lookup["Caravana 77"].alt+'">');
    return one(next,'alt="'+lookup["Caravana 77"].alt+'"><div class="visual-overlay"></div><span class="screen-note">Referência visual do projeto</span>','alt="'+lookup["Caravana 77"].alt+'"><div class="visual-overlay"></div><span class="screen-note">Captura versionada · outubro/2026</span>');
  });
  out=rewrite(out,"reviewsPage",html=>{
    let next=one(html,"</head>",'<style id="'+tag+'">'+reviewCSS+"</style></head>");
    const anchor="const c=el('article','','card case');c.append(";
    const injection="const c=el('article','','card case');const preview=("+JSON.stringify(lookup)+")[title];if(preview){const frame=el('div','','rfb-project-preview');const img=document.createElement('img');img.alt=preview.alt;img.width=640;img.height=360;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>frame.remove(),{once:true});img.src=preview.src;frame.append(img);c.append(frame)}c.append(";
    return one(next,anchor,injection);
  });
  const handler="export default {async fetch(req,env){const u=new URL(req.url),p=u.pathname.replace(/\\/+$/,'')||'/';";
  const route="const rfbMedia="+JSON.stringify(media)+";\n"+handler+"if(p.startsWith('/media/portfolio/')){if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});if(!Object.hasOwn(rfbMedia,p))return new Response(null,{status:404});const bytes=req.method==='HEAD'?null:Uint8Array.from(atob(rfbMedia[p]),c=>c.charCodeAt(0));return new Response(bytes,{headers:{'content-type':'image/jpeg','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}})}";
  return one(out,handler,route);
}

export async function loadAssets(){const here=dirname(fileURLToPath(import.meta.url));const manifest=JSON.parse(await readFile(resolve(here,'assets.json'),'utf8'));const assets={};for(const item of manifest){assets[item.id]={...item,base64:(await readFile(resolve(here,'media',item.id+'.jpg'))).toString('base64')}}return assets}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const [input,output]=process.argv.slice(2);if(!input||!output||resolve(input)===resolve(output))throw Error('Usage: node apply-motion.mjs <private-live-worker-export.mjs> <new-candidate.mjs>');const source=await readFile(input,'utf8');await writeFile(output,applyWorkerPatch(source,await loadAssets()),{flag:'wx'});console.log('Candidate generated; NOT deployed. Run syntax, runtime and visual tests before promotion.')}
