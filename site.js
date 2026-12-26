'use strict';
const {profile,projects}=window.PORTFOLIO;
const $=s=>document.querySelector(s), root=$('#root');
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
 play:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M9 7v10l8-5z"/>',
 grid:[3,14].map(x=>[3,14].map(y=>'<rect x="'+x+'" y="'+y+'" width="7" height="7" rx="1"/>').join('')).join(''),
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 file:'<path d="M6 2h8l5 5v15H5V2zM14 2v6h5M9 12h6M9 16h6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[k]+'</svg>';
const tags=items=>'<div class="tags">'+items.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const external=(href,t,cls='textlink')=>'<a class="'+cls+'" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>';
const download=f=>'<a class="simple" href="'+esc(f.src)+'" download="'+esc(f.name)+'">Download '+esc(f.ext.toUpperCase())+'</a>';
const contacts=[profile.email?'<a class="textlink" href="mailto:'+esc(profile.email)+'">'+ico('mail')+esc(profile.email)+'</a>':'',profile.linkedin?external(profile.linkedin,'LinkedIn'):'',profile.github?external(profile.github,'GitHub'):''].join('');
$('#credit').textContent='© '+new Date().getFullYear()+' '+profile.name;
$('#nav').innerHTML=[['home','Home'],['projects','Projects'],profile.bio&&['about','About Me'],profile.resume&&['resume','Resume']].filter(Boolean).map(([k,t])=>'<a href="#'+k+'">'+t+'</a>').join('');
$('#contactLink').innerHTML=ico('mail')+'Contact';$('#contactLink').hidden=!contacts;
const menu=$('#menu');
function toggleMenu(open){menu.setAttribute('aria-expanded',open);menu.innerHTML=ico(open?'close':'menu');$('#nav').classList.toggle('open',open)}
toggleMenu(false);
menu.onclick=()=>toggleMenu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleMenu(false);$('.panel.wide')?.querySelector('#expand')?.click()}});
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu))toggleMenu(false)});
let filter='All', view='grid', active='', generation=0, cleanup=()=>{};
function reset(){generation++;cleanup();cleanup=()=>{}}
function highlight(section){
 document.querySelectorAll('header a:not(.brand)').forEach(a=>{let yes=a.hash==='#'+section;a.classList.toggle('on',yes);if(yes)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
function gallery(){
 const keys=[...new Set(projects.flatMap(p=>p.tools))],known=['Power BI','Python','SQL','Excel'];
 const choices=['All',...known.filter(k=>keys.includes(k)),...keys.filter(k=>!known.includes(k))];
 root.innerHTML='<section id="home" class="hero"><div class="wrap herocopy"><h1>'+esc(profile.name)+'</h1><p class="role">'+esc(profile.role)+'</p><a class="cta" href="#projects">View Projects</a></div></section>'+
 '<section class="wrap" id="projects"><h2>Selected Projects</h2><div class="toolbar"><div class="filters" role="group" aria-label="Filter by tool">'+choices.map(t=>'<button>'+esc(t)+'</button>').join('')+'</div><div class="views" role="group" aria-label="Project layout">'+['grid','list'].map(k=>'<button data-view="'+k+'" title="'+(k==='grid'?'Grid view':'List view')+'" aria-label="'+(k==='grid'?'Grid view':'List view')+'">'+ico(k)+'</button>').join('')+'</div></div><div id="cards" class="grid" aria-live="polite"></div></section>'+
 (profile.bio?'<section id="about"><div class="wrap split"><h2>About Me</h2><p>'+esc(profile.bio)+'</p></div></section>':'')+
 (contacts?'<section id="contact"><div class="wrap split"><h2>Contact</h2><div class="linkset">'+contacts+'</div></div></section>':'');
 for(let b of document.querySelectorAll('.filters button'))b.onclick=()=>{filter=b.textContent;cards()};
 for(let b of document.querySelectorAll('.views button'))b.onclick=()=>{view=b.dataset.view;cards()};
 cards()
}
function cards(){
 for(const b of document.querySelectorAll('.filters button,.views button'))b.setAttribute('aria-pressed',String(b.dataset.view?b.dataset.view===view:b.textContent===filter));
 const grid=$('#cards');grid.classList.toggle('list',view==='list');
 grid.classList.toggle('pair',projects.length===2);
 grid.innerHTML=projects.filter(p=>filter==='All'||p.tools.includes(filter)).map(p=>'<a class="card" href="#project/'+esc(p.id)+'"><div class="cover"><img alt="" src="'+esc(p.cover||'assets/trend.svg')+'">'+(p.files.some(f=>f.live)?'<span class="pill">'+ico('play')+'Live Demo</span>':'')+(p.demo?'<span class="pill demo">Demo</span>':'')+'</div><div class="copy"><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p>'+tags(p.tools)+'</div></a>').join('')
}
function section(f){return ({html:'Dashboards',powerbi:'Dashboards',pdf:'Reports',xlsx:'Datasets',csv:'Datasets',mp4:'Gallery',png:'Gallery',jpg:'Gallery',jpeg:'Gallery',webp:'Gallery',pbix:'Downloads',link:'Links'})[f.ext]||'Source Code'}
const stage='<div class="panel"><div class="tools" hidden></div><div class="viewerbar"><div id="fileinfo"></div><div class="row" id="actions"></div></div><div class="stage"></div></div>';
function project(p){
 const tabs=['Dashboards','Reports','Source Code','Datasets','Gallery','Links','Downloads'].filter(s=>p.files.some(f=>section(f)===s));
 const overview=[['problem','The question'],['method','Approach'],['finding','Key finding'],['decision','What to do next']].filter(([k])=>p[k]);
 root.innerHTML='<article class="wrap detail"><a class="textlink" href="#projects">All projects</a><h1>'+esc(p.title)+'</h1><p class="lead">'+esc(p.summary)+'</p>'+tags(p.demo?['Demo · Synthetic data',...p.tools]:p.tools)+(overview.length?'<div class="overview">'+overview.map(([k,t])=>'<div><h3>'+t+'</h3><p>'+esc(p[k])+'</p></div>').join('')+'</div>':'')+'<div class="tabs" role="group" aria-label="File type">'+tabs.map(t=>'<button>'+t+'</button>').join('')+'</div>'+stage+'</article>';
 function select(f){
  const files=p.files.filter(g=>section(g)===section(f));
  for(let b of document.querySelectorAll('.tabs button')){
   b.setAttribute('aria-pressed',b.textContent===section(f));
   b.onclick=()=>select(p.files.find(g=>section(g)===b.textContent))
  }
  const bar=$('.tools');bar.replaceChildren();bar.hidden=files.length<2;
  for(let g of files){let b=document.createElement('button');b.textContent=g.title;b.setAttribute('aria-pressed',g===f);b.onclick=()=>select(g);bar.append(b)}
  renderFile(f)
 }
 select(p.files.find(f=>f.id===p.main)||p.files[0])
}
async function renderFile(f){
 reset();const token=generation, s=$('.stage'),panel=$('.panel');
 $('#fileinfo').innerHTML='<h3>'+esc(f.title)+'</h3>'+(f.description?'<p>'+esc(f.description)+'</p>':'');
 $('#actions').innerHTML=(f.download?download(f):'')+(f.ext==='powerbi'?external(f.url,'Open report','simple'):'')+(['pbix','link'].includes(f.ext)&&!panel.classList.contains('wide')?'':'<button id="expand" class="simple"></button>');
 const expand=$('#expand');
 function expanded(){if(expand)expand.innerHTML=panel.classList.contains('wide')?ico('close')+'Exit full screen':ico('expand')+'Full screen'}
 if(expand) expand.onclick=()=>{panel.classList.toggle('wide');expanded();window.dispatchEvent(new Event('resize'))};
 expanded();s.innerHTML='<p role="status">Loading…</p>';s.scrollTop=0;s.scrollLeft=0;
 try{
  let data;
  if(f.preview){let res=await fetch(f.preview);if(!res.ok)throw Error();data=await res.json()}
  if(token!==generation)return;
  s.replaceChildren();
  if(f.ext==='html'||f.ext==='powerbi'){
   let frame=document.createElement('iframe');frame.title=f.title;frame.referrerPolicy='no-referrer';
   if(f.ext==='html'){
    frame.setAttribute('sandbox','allow-scripts');
    const policy="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'";
    frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="'+policy+'">'+data.replace(/^\s*<!doctype[^>]*>/i,'')
   }else{frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');frame.src=f.url}
   s.append(frame)
  }else if(f.ext==='link')s.innerHTML=external(f.url,'Open '+f.title,'fileLink');
  else if(f.ext==='pbix')s.innerHTML='<p>Open the downloaded report in Power BI Desktop.</p>';
  else if(f.ext==='pdf')await pdfViewer(s,f,token);
  else if(f.ext==='mp4'){let v=document.createElement('video');v.src=f.src;v.controls=true;v.playsInline=true;v.preload='metadata';s.append(v)}
  else if(['png','jpg','jpeg','webp'].includes(f.ext)){let i=new Image();i.alt=f.title;i.src=f.src;s.append(i)}
  else if(['xlsx','csv'].includes(f.ext))tableViewer(s,data);
  else if(f.ext==='ipynb'){
   s.classList.add('notebook');cleanup=()=>s.classList.remove('notebook');
   for(let c of data){
    if(c.kind==='code')codeBlock(s,c.source);else{let p=document.createElement('p');p.textContent=c.source;s.append(p)}
    for(let o of c.outputs){if(o.png){let i=new Image();i.src='data:image/png;base64,'+o.png;i.alt='Notebook output';s.append(i)}else{let pre=document.createElement('pre');pre.className='output';pre.textContent=o.text;s.append(pre)}}
   }
  }else codeBlock(s,data)
 }catch(e){if(token===generation)s.innerHTML='<p>Preview unavailable. Please reload this page.</p>'+(f.ext==='pdf'?external(f.src,'Open PDF','fileLink'):'')}
}
function codeBlock(el,text){
 let bar=document.createElement('div'),b=document.createElement('button');bar.className='pdfControls';b.innerHTML=ico('copy')+'Copy code';bar.append(b);
 b.onclick=async()=>{try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);b.textContent='Selected · Copy manually'}setTimeout(()=>b.innerHTML=ico('copy')+'Copy code',2400)};
 const pre=document.createElement('pre');
 const re=/(#[^\n]*|--[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(let|in|if|else|each|then|return|import|from|def|print|select|as|where|with|and|or|count|group|by|order|desc|case|when|end|measure|evaluate|calculate|sum|divide|var|true|false|for|not|define|row|type|join|on|is|having|table|int|text)\b/gi;
 let last=0;
 for(const m of text.matchAll(re)){let span=document.createElement('span');span.className=m[1]?'comment':m[2]?'str':'kw';span.textContent=m[0];pre.append(text.slice(last,m.index),span);last=m.index+m[0].length}
 pre.append(text.slice(last));el.append(bar,pre)
}
function tableViewer(s,data){
 let sheet=0,page=0;
 function draw(){
  const rows=data[sheet].rows, last=Math.max(0,Math.ceil((rows.length-1)/50)-1);
  let bar=document.createElement('div');bar.className='pdfControls';s.replaceChildren(bar);
  if(data.length>1){let sel=document.createElement('select');sel.setAttribute('aria-label','Worksheet');data.forEach((v,i)=>sel.add(new Option(v.name,i)));sel.selectedIndex=sheet;sel.onchange=()=>{sheet=sel.selectedIndex;page=0;draw()};bar.append(sel)}
  if(last){let a=document.createElement('button'),b=document.createElement('button');a.textContent='Previous';b.textContent='Next';a.disabled=page===0;b.disabled=page===last;a.onclick=()=>{page--;draw()};b.onclick=()=>{page++;draw()};bar.append(a,'Page '+(page+1)+' of '+(last+1),b)}
  bar.hidden=!bar.childElementCount;
  const table=document.createElement('table');
  for(const [i,row] of [rows[0],...rows.slice(1+50*page,51+50*page)].entries()){const tr=table.insertRow();for(const cell of row){let c=document.createElement(i?'td':'th');c.textContent=cell;tr.append(c)}}
  s.append(table);s.scrollTop=0
 }
 draw()
}
async function pdfViewer(s,f,token){
 const lib=await import('./assets/pdf.min.mjs');
 if(token!==generation)return;
 lib.GlobalWorkerOptions.workerSrc=new URL('assets/pdf.worker.min.mjs',document.baseURI).href;
 const task=lib.getDocument({url:f.src,isEvalSupported:false,useSystemFonts:true});
 let page=1,scale=1,serial=0,resize;
 cleanup=()=>{task.destroy();clearTimeout(resize);window.removeEventListener('resize',fit)};
 const pdf=await task.promise;
 if(token!==generation)return;
 s.innerHTML='<div class="pdfControls"><button id="prev">Previous</button><input id="pagenum" aria-label="Page number" type="number" min="1" max="'+pdf.numPages+'" value="1"><span>of '+pdf.numPages+'</span><button id="next">Next</button><button id="minus" aria-label="Zoom out">−</button><span id="zoom"></span><button id="plus" aria-label="Zoom in">+</button>'+external(f.src,'Open PDF','simple')+'</div><div id="paper"></div>';
 const render=async()=>{
  if(generation!==token)return;
  let n=++serial;
  $('#pagenum').value=page;$('#prev').disabled=page===1;$('#next').disabled=page===pdf.numPages;$('#zoom').textContent=Math.round(100*scale)+'%';$('#minus').disabled=scale<=.5;$('#plus').disabled=scale>=3;
  const p=await pdf.getPage(page);if(n!==serial||generation!==token)return;
  const width=Math.min(930,s.clientWidth-18)*scale;
  const ratio=Math.min(2,Math.max(1,window.devicePixelRatio),4096/width);
  const viewport=p.getViewport({scale:ratio*width/p.getViewport({scale:1}).width});
  const c=document.createElement('canvas');c.className='pdf';c.setAttribute('aria-label','Page '+page);c.width=viewport.width;c.height=viewport.height;c.style.width=width+'px';
  await p.render({canvasContext:c.getContext('2d'),viewport}).promise;
  if(generation===token&&n===serial){$('#paper').replaceChildren(c);s.scrollTop=0}
 };
 function draw(){render().catch(()=>{if(generation===token)$('#paper').innerHTML='<p>This page could not be displayed. Use Open PDF.</p>'})}
 function fit(){clearTimeout(resize);resize=setTimeout(draw,120)}
 window.addEventListener('resize',fit);
 $('#pagenum').onchange=e=>{page=Math.max(1,Math.min(pdf.numPages,parseInt(e.target.value)||1));draw()};
 $('#prev').onclick=()=>{page--;draw()};$('#next').onclick=()=>{page++;draw()};$('#minus').onclick=()=>{scale-=.25;draw()};$('#plus').onclick=()=>{scale+=.25;draw()};
 await render()
}
function route(){
 const id=location.hash.slice(1)||'home';let p=projects.find(p=>'project/'+p.id===id);
 reset();highlight(p?'projects':id);
 document.title=(p?p.title+' | ':id==='resume'?'Resume | ':'')+profile.name+' | '+profile.role;
 if(p){project(p);active='project'}
 else if(id==='resume'&&profile.resume){
  active='resume';root.innerHTML='<article class="wrap detail"><a class="textlink" href="#home">Home</a><h1>Resume</h1>'+stage+'</article>';renderFile({...profile.resume,title:profile.name,description:profile.role,download:true})
 }else if(['home','projects','about','contact'].includes(id)){
  if(active!=='gallery')gallery();
  active='gallery';
  if(id!=='home'&&document.getElementById(id)){document.getElementById(id).scrollIntoView({behavior:'instant'});return}
 }else{active='missing';root.innerHTML='<div class="wrap detail"><h1>Project unavailable</h1><a class="textlink" href="#projects">View projects</a></div>'}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);
window.addEventListener('scroll',()=>{if(active==='gallery'){
 let current='home';for(let id of ['projects','about','contact']){let el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=100)current=id}
 if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-4&&scrollY>0){
   if(location.hash==='#about'||location.hash==='#projects'&&document.getElementById('projects').getBoundingClientRect().top>=58)current=location.hash.slice(1);
   else if(contacts)current='contact'
 }
 highlight(current)
}},{passive:true});
route()
