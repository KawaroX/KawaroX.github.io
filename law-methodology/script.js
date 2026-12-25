{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const root=document.documentElement;
// the size of the text is shared by all pages, everything else belongs to one lecture
const at=k=>(k==='fs'?'fff-':KEY)+k;
const mem={get(k,d){try{const v=localStorage.getItem(at(k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(at(k),v)}catch(e){}}};
// size of the text
const sizes=[17,19,22];const size=i=>{root.style.setProperty('--fs',sizes[i]+'px');$$('[data-fs]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));mem.set('fs',i)};
$$('[data-fs]').forEach((b,i)=>b.onclick=()=>size(i));size(+mem.get('fs',innerWidth<560?0:1));
// cover the key words
const hide=on=>{if(on)root.dataset.hide='1';else delete root.dataset.hide;$$('[data-rec]').forEach(b=>{b.setAttribute('aria-pressed',on);b.textContent=on?'显示关键词':'遮住关键词'});$$('.k').forEach(k=>{k.classList.remove('on');if(on){k.tabIndex=0;k.setAttribute('role','button')}else{k.removeAttribute('tabindex');k.removeAttribute('role')}})};
$$('[data-rec]').forEach(b=>b.onclick=()=>hide(!root.dataset.hide));
const open=e=>{const k=e.target.closest&&e.target.closest('.k');if(k&&root.dataset.hide){k.classList.toggle('on');e.preventDefault()}};
document.addEventListener('click',open);document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('k'))open(e)});
// read a passage aloud
let cur=null;const stop=()=>{speechSynthesis.cancel();if(cur){cur.setAttribute('aria-pressed',false);cur=null}};
$$('.say').forEach(b=>{if(!('speechSynthesis' in window)){b.hidden=true;return}b.onclick=()=>{const same=cur===b;stop();if(same)return;const c=b.closest('.tx').cloneNode(true);$$('details,button:not(.law),.play',c).forEach(n=>n.remove());const u=new SpeechSynthesisUtterance([...c.children].map(n=>n.textContent.trim()).filter(Boolean).join('。 '));u.lang='zh-CN';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang));if(v)u.voice=v;u.onend=u.onerror=()=>{if(cur===b){b.setAttribute('aria-pressed',false);cur=null}};cur=b;b.setAttribute('aria-pressed',true);speechSynthesis.speak(u)}});
// where am I
const links=$$('.bar a');if('IntersectionObserver' in window){const seen=new Map();const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target.id,e.isIntersecting));const on=links.find(a=>seen.get(a.hash.slice(1)));links.forEach(a=>{const c=a===on;if(c&&a.getAttribute('aria-current')!=='true'){const w=a.parentNode;w.scrollTo({left:a.offsetLeft-w.clientWidth/2+a.offsetWidth/2})}a.setAttribute('aria-current',c)})},{rootMargin:'-25% 0px -65% 0px'});links.forEach(a=>{const s=$(a.hash);if(s)io.observe(s)})}
// choose first, then see
$$('.guess').forEach(g=>{const bs=$$('.opts button',g),fs=$$('.fb',g);fs.forEach(f=>f.hidden=true);bs.forEach((b,i)=>b.onclick=()=>{bs.forEach((x,j)=>x.setAttribute('aria-pressed',i===j));fs.forEach((f,j)=>f.hidden=i!==j)})});
// step by step
$$('.steps').forEach(s=>{const t=$$('.tabs button',s),p=$$('.pan',s);let i=0;const go=n=>{i=n;t.forEach((b,j)=>b.setAttribute('aria-pressed',j===n));p.forEach((x,j)=>x.hidden=j!==n);const a=$('.nx .a',s),z=$('.nx .z',s);if(a){a.disabled=!n;a.style.opacity=n?1:.35;z.disabled=n===p.length-1;z.style.opacity=n===p.length-1?.35:1}};t.forEach((b,j)=>b.onclick=()=>go(j));const a=$('.nx .a',s),z=$('.nx .z',s);if(a){a.onclick=()=>i&&go(i-1);z.onclick=()=>i<p.length-1&&go(i+1)}go(0)});
// sort one card at a time
$$('.sort').forEach(s=>{const d=JSON.parse($('script',s).textContent),box=$('.sb',s);let i=0,ok=0;const el=(t,c,h)=>{const n=document.createElement(t);if(c)n.className=c;if(h!==undefined)n.innerHTML=h;return n};
const show=()=>{box.replaceChildren();if(i>=d.items.length){const p=el('p','',`${d.items.length} 张都判断完了，第一次就判断对的有 ${ok} 张。`);const b=el('button','btn','再来一遍');b.onclick=()=>{i=ok=0;show()};box.append(p,b);const ul=el('ul','pl');d.items.forEach(x=>ul.append(el('li','',`${x.t}——<b>${d.opts[x.a]}</b>`)));box.append(ul);return}
const x=d.items[i];box.append(el('p','prog',`第 ${i+1} 张，共 ${d.items.length} 张`),el('p','item',x.t));const o=el('div','opts'),f=el('div');f.setAttribute('aria-live','polite');let done=false;d.opts.forEach((t,j)=>{const b=el('button','btn',t);b.onclick=()=>{if(done)return;const y=j===x.a;done=true;if(y)ok++;[...o.children].forEach((c,k)=>{if(k===x.a)c.classList.add('right');else if(k===j)c.classList.add('wrong')});f.className='fb';f.innerHTML=`<p><span class="v ${y?'y':'n'}">${y?'判断正确。':'应当是“'+d.opts[x.a]+'”。'}</span>${x.w}</p>`;const n=el('button','btn',i===d.items.length-1?'看结果':'下一张');n.style.marginTop='12px';n.onclick=()=>{i++;show()};f.append(n)};o.append(b)});box.append(o,f)};show()});
// self test
const qs=$$('.qa');const mark=(q,v)=>{if(v===null)delete q.dataset.m;else q.dataset.m=v;mem.set('q'+q.dataset.i,v===null?'':v);count()};const cnt=$('#qcount');const count=()=>{if(cnt)cnt.textContent=`共 ${qs.length} 题，已会 ${qs.filter(q=>q.dataset.m==='1').length} 题`};
qs.forEach(q=>{const v=mem.get('q'+q.dataset.i,'');if(v)q.dataset.m=v;const [a,b]=$$('.nx button',q);a.onclick=()=>{mark(q,'1');q.open=false};b.onclick=()=>{mark(q,'0');q.open=false}});count();
const rnd=$('#qrnd');if(rnd)rnd.onclick=()=>{let pool=qs.filter(q=>q.dataset.m!=='1'&&!q.hidden);if(!pool.length)pool=qs.filter(q=>!q.hidden);const q=pool[Math.floor(Math.random()*pool.length)];qs.forEach(x=>x.open=false);q.scrollIntoView({block:'center'});$('summary',q).focus({preventScroll:true})};
const kinds=$$('[data-kd]');kinds.forEach(b=>b.onclick=()=>{kinds.forEach(x=>x.setAttribute('aria-pressed',x===b));qs.forEach(q=>q.hidden=!(b.dataset.kd==='all'||(b.dataset.kd==='todo'?q.dataset.m!=='1':q.dataset.k===b.dataset.kd)))});
// open an article
const dl=$('#lawd');if(dl){const LAW=JSON.parse($('#lawj').textContent);let from=null;document.addEventListener('click',e=>{const b=e.target.closest('.law');if(!b)return;const x=LAW[b.dataset.l];from=b;$('#lawt').textContent=x.t;const t=$('.lt',dl);t.replaceChildren(...x.p.map(s=>{const p=document.createElement('p');p.textContent=s;return p}));if(x.s){const p=document.createElement('p');p.className='note';p.textContent='文本：'+x.s;t.append(p)}dl.showModal();t.scrollTop=0});$('#lawx').onclick=()=>dl.close();dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});dl.addEventListener('close',()=>from&&from.focus({preventScroll:true}))}
// picture cards and balance
const fa=$('#flall');if(fa)fa.onclick=()=>{const on=fa.getAttribute('aria-pressed')!=='true';fa.setAttribute('aria-pressed',on);fa.textContent=on?'全部合上':'全部点开';$$('.fl').forEach(d=>d.open=on)};
const tilt=(id,deg)=>{const s=$('#'+id),a=deg*Math.PI/180,c=120*Math.cos(a),n=120*Math.sin(a);$('.beam',s).style.transform='rotate('+deg+'deg)';const p=$$('.pan2',s);p[0].style.transform='translate('+(120-c)+'px,'+(-n)+'px)';p[1].style.transform='translate('+(c-120)+'px,'+n+'px)'};
window.$k={$,$$,mem,tilt}}
