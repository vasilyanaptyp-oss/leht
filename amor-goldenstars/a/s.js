(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)');
/* меню и поиск; без скриптов кнопка меню = обычная ссылка #menuu */
function nupp(a){const b=document.createElement('button');b.type='button';for(const t of a.attributes)if(t.name!=='href'&&t.name!=='role')b.setAttribute(t.name,t.value);b.innerHTML=a.innerHTML;a.replaceWith(b);return b}
const menu=$('#menuu'),find=$('#otsing'),bm=nupp($('.menuunupp')),bf=$('.luup'),main=$('main'),q=$('#q'),out=$('.vastus');let open=null;
const layer={m:[menu,bm],f:[find,bf]};
function close(back=true){if(!open)return;const[l,b]=layer[open];open=null;l.classList.remove('on');b.setAttribute('aria-expanded','false');if(l===menu)b.setAttribute('aria-label',b.dataset.ava);else setTimeout(()=>{if(open!=='f')find.hidden=true},300);main.inert=false;root.classList.remove('lukus');if(back)b.focus({preventScroll:true})}
function show(k){const was=open;close(false);if(was===k){layer[k][1].focus();return}open=k;const[l,b]=layer[k];if(k==='f'){find.hidden=false;find.offsetWidth}l.classList.add('on');b.setAttribute('aria-expanded','true');main.inert=true;root.classList.add('lukus');if(k==='f'){q.focus();list()}else b.setAttribute('aria-label',b.dataset.kinni)}
bm.addEventListener('click',()=>show('m'));bf.addEventListener('click',()=>show('f'));
[menu,find].forEach(l=>l.addEventListener('click',e=>{if(!e.target.closest('a,input,.vastus'))close();else if(e.target.closest('a'))close(false)}));
addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape'){e.preventDefault();close();return}
 if(e.key==='Tab'){const f=[...$$('.riba a,.riba button'),...$$('a,input',layer[open][0])].filter(x=>x.offsetParent!==null||x.getClientRects().length),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?(i<0?0:-1):1)+f.length)%f.length].focus()}
 if(open==='m'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){const f=$$('li a',menu),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+f.length)%f.length].focus()}});
const data=JSON.parse($('#nimekiri').textContent),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();data.forEach(d=>d.x=' '+norm(d.n+' '+d.a+' '+(d.r||'')));let sel=-1;
function list(){const w=norm(q.value).split(' ').filter(Boolean),hit=data.filter(d=>w.every(t=>d.x.includes(t)));sel=-1;out.textContent='';
 for(const[k,h]of[['d',out.dataset.d],['s',out.dataset.s]]){const g=hit.filter(d=>d.k===k);if(!g.length)continue;const H=document.createElement('h2');H.textContent=h;const u=document.createElement('ul');for(const d of g){const li=document.createElement('li'),a=document.createElement('a');a.href=d.u;if(d.p){const i=new Image(64,64);i.src=d.p;i.alt='';a.append(i)}const s=document.createElement('span');s.textContent=d.n;if(d.r){const m=document.createElement('small');m.textContent=d.r;s.append(m)}a.append(s);li.append(a);u.append(li)}out.append(H,u)}
 if(!hit.length){const p=document.createElement('p');p.textContent=out.dataset.tyhi;out.append(p)}}
q.addEventListener('input',list);q.addEventListener('keydown',e=>{const a=$$('a',out);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=Math.max(-1,Math.min(a.length-1,sel+(e.key==='ArrowDown'?1:-1)));a.forEach((x,i)=>x.classList.toggle('sel',i===sel));a[sel]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&a.length&&(q.value||sel>=0)){e.preventDefault();a[Math.max(0,sel)].click()}});
/* сцена: слои идут за мышью и прокруткой */
const lay=$$('.lava [data-s]');let tx=0,ty=0,x=0,y=0,raf=0;
function step(){x+=(tx-x)*.07;y+=(ty-y)*.07;const s=Math.min(scrollY,600);for(const l of lay){const k=+l.dataset.s;l.style.transform=`translate3d(${(x*k).toFixed(2)}px,${(y*k*.45+s*k*.006).toFixed(2)}px,0)`}raf=Math.abs(tx-x)+Math.abs(ty-y)>.002?requestAnimationFrame(step):0}
const go=()=>{if(!raf&&!calm.matches)raf=requestAnimationFrame(step)};
if(lay.length){if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;go()},{passive:true});addEventListener('scroll',go,{passive:true})}
/* лента розетки: тот же снимок, строки чуть сдвигаются волной */
const lint=$('img.lint');
if(lint){const c=document.createElement('canvas'),g=c.getContext('2d');let w,h,dpr,run=0,last=0,vis=true;const pad=.16;
 const size=()=>{const r=lint.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);w=r.width;h=r.height;c.width=Math.round(w*(1+2*pad)*dpr);c.height=Math.round(h*dpr);c.style.cssText=`left:${lint.offsetLeft-w*pad}px;top:${lint.offsetTop}px;width:${w*(1+2*pad)}px;height:${h}px`};
 const draw=t=>{run=0;if(calm.matches||!vis||document.hidden)return;run=requestAnimationFrame(draw);if(t-last<30)return;last=t;t/=1000;const n=130,W=lint.naturalWidth,H=lint.naturalHeight,sh=H/n,dh=c.height/n,gust=.62+.38*Math.sin(t*.31)*Math.sin(t*.17+1);g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<n;i++){const p=i/n,a=Math.pow(p,1.5)*w*.034*gust,f=p*5.4-t*1.25,d=a*Math.sin(f)*dpr;g.globalCompositeOperation='source-over';g.drawImage(lint,0,i*sh,W,sh,w*pad*dpr+d,i*dh,w*dpr,dh+1)}
  g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(0,0,0,c.height);for(let i=0;i<=12;i++){const p=i/12,s=Math.cos(p*5.4-t*1.25)*Math.pow(p,1.1)*gust*.15;G.addColorStop(p,s>0?`rgba(255,255,255,${s.toFixed(3)})`:`rgba(0,0,0,${(-s).toFixed(3)})`)}g.fillStyle=G;g.fillRect(0,0,c.width,c.height)};
 const on=()=>{if(calm.matches){lint.style.visibility='';c.remove();return}if(!c.isConnected)lint.after(c);lint.style.visibility='hidden';size();if(!run)run=requestAnimationFrame(draw)};
 const ready=()=>{on();addEventListener('resize',on);document.addEventListener('visibilitychange',on);calm.addEventListener('change',on);new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)on()}).observe(lint.parentNode)};lint.complete&&lint.naturalWidth?ready():lint.addEventListener('load',ready,{once:true})}
/* просмотр фото */
const fotos=$$('.foto,.suurelt'),nimi=a=>a.dataset.alt||$('img',a).alt;
if(fotos.length&&window.HTMLDialogElement){const ET=root.lang==='et',d=document.createElement('dialog');d.className='vaade';d.setAttribute('aria-label',ET?'Pilt':'Photo');const L=ET?['Sulge','Eelmine pilt','Järgmine pilt']:['Close','Previous photo','Next photo'];
 d.innerHTML=`<img alt=""><button class="vx" type="button" aria-label="${L[0]}"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button><button class="ve" type="button" aria-label="${L[1]}"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><button class="vj" type="button" aria-label="${L[2]}"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button><p></p>`;document.body.append(d);
 let set=[],i=0,sx=null;const I=$('img',d),set1=n=>{i=(n+set.length)%set.length;I.src=set[i].href;I.alt=nimi(set[i]);$('p',d).textContent=I.alt+(set.length>1?`  ·  ${i+1} / ${set.length}`:'')};
 fotos.forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();set=$$('.foto,.suurelt',a.closest('.koer,.lava'));$$('.ve,.vj',d).forEach(b=>b.hidden=set.length<2);set1(set.indexOf(a));d.showModal();root.classList.add('lukus')}));
 $('.vx',d).onclick=()=>d.close();I.onclick=()=>d.close();$('.ve',d).onclick=()=>set1(i-1);$('.vj',d).onclick=()=>set1(i+1);d.addEventListener('close',()=>{root.classList.remove('lukus');I.removeAttribute('src');set[i]?.focus()});
 d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')set1(i-1);if(e.key==='ArrowRight')set1(i+1)});d.addEventListener('pointerdown',e=>{sx=e.clientX});d.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50){set1(i+(e.clientX<sx?1:-1));I.onclick=()=>{I.onclick=()=>d.close()}}sx=null})}
})();
