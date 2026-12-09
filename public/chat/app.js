const DATA = window.CHAT_DATA;
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const fmt=n=>n.toLocaleString('en-US');
/* 进度与导航 */
addEventListener('scroll',()=>{
  const h=document.documentElement; const p=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
  $('#prog').style.width=p+'%';
},{passive:true});
const secs=$$('section[id]'); const chips=$$('.chip');
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){chips.forEach(c=>c.classList.toggle('on',c.getAttribute('href')==='#'+e.target.id));}})},{rootMargin:'-45% 0px -50% 0px'});
secs.forEach(s=>io.observe(s));
/* 出现动画与计数 */
function animate(el){
  const target=+el.dataset.count; if(!target) return; const dur=1200, st=performance.now();
  function tick(t){const k=Math.min(1,(t-st)/dur); const e=1-Math.pow(1-k,3); el.textContent=fmt(Math.round(target*e)); if(k<1) requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}
/* 先把真实值写回，计数只是增强，观察器失效也不会出现 0 */
$$('[data-count]').forEach(el=>{el.textContent=fmt(+el.dataset.count)});
const rio=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in'); $$('[data-count]',e.target).forEach(animate); rio.unobserve(e.target);}})},{threshold:.25});
$$('.rv').forEach(el=>rio.observe(el));
$$('.hero [data-count]').forEach(animate);
/* 柱状图 */
function barChart(el,labels,values,opt={}){
  const w=720,h=opt.h||240,pl=6,pr=6,pt=26,pb=34;
  const iw=w-pl-pr, ih=h-pt-pb, max=Math.max(...values);
  const bw=iw/labels.length*.62, gap=iw/labels.length;
  let s=`<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block">`;
  s+=`<line x1="${pl}" y1="${h-pb}" x2="${w-pr}" y2="${h-pb}" stroke="#E4DACB"/>`;
  values.forEach((v,i)=>{
    const bh=v/max*ih, x=pl+gap*i+(gap-bw)/2, y=h-pb-bh;
    const isMax=v===max;
    s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="1.5" fill="${isMax?'#B4553F':'#C9B79C'}" opacity="${isMax?1:.85}"><title>${labels[i]}：${fmt(v)} 条</title></rect>`;
  });
  const step=Math.ceil(labels.length/8);
  labels.forEach((L,i)=>{
    if(i%step) return;
    const x=pl+gap*i+gap/2;
    s+=`<text x="${x}" y="${h-12}" font-size="10.5" fill="#8A8178" text-anchor="middle">${L.slice(2).replace('-','.')}</text>`;
  });
  const mi=values.indexOf(max);
  s+=`<text x="${pl+gap*mi+gap/2}" y="${h-pb-max/max*ih-8}" font-size="11" fill="#B4553F" text-anchor="middle">${fmt(max)}</text>`;
  el.innerHTML=s+'</svg>';
}
barChart($('#monthly'),DATA.monthly.labels,DATA.monthly.values,{h:250});
/* 热力 */
(function(){
  const box=$('#heat'); const wd=['一','二','三','四','五','六','日'];
  const max=Math.max(...DATA.heat);
  let html='<div></div>'+Array.from({length:24},(_,h)=>`<div class="hour">${h%3===0?h:''}</div>`).join('');
  wd.forEach((d,row)=>{
    html+=`<div class="lbl">周${d}</div>`;
    for(let h=0;h<24;h++){
      const v=DATA.heat[row*24+h], a=Math.pow(v/max,.7);
      html+=`<div class="cell" title="周${d} ${h}点：${v} 条" style="background:rgba(180,85,63,${0.06+a*0.94})"></div>`;
    }
  });
  box.innerHTML=html;
})();
/* 收线分布 */
(function(){
  const el=$('#lasthour'); const vals=DATA.lastHour; const labels=vals.map((_,i)=>String(i));
  const w=720,h=210,pl=6,pr=6,pt=18,pb=30,iw=w-pl-pr,ih=h-pt-pb,max=Math.max(...vals),gap=iw/24,bw=gap*.62;
  let s=`<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block"><line x1="${pl}" y1="${h-pb}" x2="${w-pr}" y2="${h-pb}" stroke="#E4DACB"/>`;
  vals.forEach((v,i)=>{
    const bh=v/max*ih,x=pl+gap*i+(gap-bw)/2,y=h-pb-bh;
    s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="1.5" fill="${v>=120?'#B4553F':'#C9B79C'}"><title>${i} 点：${v} 天</title></rect>`;
  });
  [0,2,4,6,8,10,12,14,16,18,20,22].forEach(i=>{s+=`<text x="${pl+gap*i+gap/2}" y="${h-10}" font-size="10" fill="#8A8178" text-anchor="middle">${i}</text>`});
  
  el.innerHTML=s+'</svg>';
})();
/* 月度占比线 */
(function(){
  const el=$('#late'); const d=DATA.late; const w=720,h=220,pl=42,pr=30,pt=18,pb=34,iw=w-pl-pr,ih=h-pt-pb;
  const max=100; let pts=[];
  d.values.forEach((v,i)=>{pts.push([pl+iw*i/(d.values.length-1), pt+ih-(v/max)*ih])});
  const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const area=path+` L${pts[pts.length-1][0]},${pt+ih} L${pts[0][0]},${pt+ih} Z`;
  let s=`<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4553F" stop-opacity=".22"/><stop offset="1" stop-color="#B4553F" stop-opacity="0"/></linearGradient></defs>`;
  [0,25,50,75,100].forEach(v=>{const y=pt+ih-v/100*ih;s+=`<line x1="${pl}" y1="${y}" x2="${w-pr}" y2="${y}" stroke="#EDE3D5"/><text x="${pl-8}" y="${y+3.5}" font-size="10" fill="#8A8178" text-anchor="end">${v}%</text>`});
  s+=`<path d="${area}" fill="url(#g1)"/><path d="${path}" fill="none" stroke="#B4553F" stroke-width="2" stroke-linejoin="round"/>`;
  d.labels.forEach((L,i)=>{if(i%3&&i!==d.labels.length-1)return;const x=pl+iw*i/(d.labels.length-1);const an=i===0?'start':(i===d.labels.length-1?'end':'middle');s+=`<text x="${x}" y="${h-10}" font-size="10" fill="#8A8178" text-anchor="${an}">${L.slice(2).replace('-','.')}</text>`});
  s+=`<text x="${pts[0][0]}" y="${pts[0][1]-8}" font-size="10.5" fill="#8A8178">15%</text>`;
  const mi=d.values.indexOf(Math.max(...d.values));
  s+=`<text x="${pts[mi][0]}" y="${pts[mi][1]-8}" font-size="10.5" fill="#B4553F" text-anchor="middle">${d.values[mi]}%</text>`;
  el.innerHTML=s+'</svg>';
})();
/* 人物切换 */
const P=DATA.persons;
function renderP(key){
  const p=P[key];
  $('#pstats').innerHTML=`
    <div class="card"><div class="n">${fmt(p.n)}</div><div class="k">条消息 · 占 ${p.share}%</div><div class="d">平均每条 ${p.avg} 个字</div></div>
    <div class="card"><div class="n">${(p.chars/10000).toFixed(1)}<em>万</em></div><div class="k">纯文字字数</div><div class="d">图片 ${fmt(p.img)} · 语音 ${fmt(p.voice)}</div></div>
    <div class="card"><div class="n">${p.emoji}<em>%</em></div><div class="k">动画表情占比</div><div class="d">一天里最先开口 ${p.first} 天</div></div>
    <div class="card"><div class="n">${p.last}<em>天</em></div><div class="k">说最后一句</div><div class="d">通话 ${p.call} 次</div></div>`;
  $$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.p===key));
  renderCmp(key);
  $$('#pstats .card').forEach((c,i)=>setTimeout(()=>c.classList.add('in'),i*60));
}
function renderCmp(key){
  const a=P.him,b=P.her;
  const rows=[
    ['条数',a.n,b.n,fmt],['字数',a.chars,b.chars,v=>(v/10000).toFixed(1)+'万'],
    ['表情率',a.emoji,b.emoji,v=>v+'%'],['先开口',a.first,b.first,v=>v+'天'],
    ['说最后',a.last,b.last,v=>v+'天'],
  ];
  $('#cmp').innerHTML=rows.map(([k,x,y,f])=>{
    const max=Math.max(x,y);
    const wl=(key==='him'?x:y)/max*100, wr=(key==='him'?y:x)/max*100;
    return `<div class="row"><div style="text-align:right">${f(key==='him'?x:y)}</div>
      <div><div class="bars"><div class="bl"><i class="fi" style="width:${wl}%"></i></div><div class="dot"></div><div class="br"><i class="fi fr" style="width:${wr}%"></i></div></div>
      <div style="text-align:center;color:#8A8178;font-size:10.5px;margin-top:4px;letter-spacing:.1em">${k}</div></div>
      <div>${f(key==='him'?y:x)}</div></div>`;
  }).join('');
}
$$('.tab').forEach(t=>t.onclick=()=>renderP(t.dataset.p));
renderP('him');
/* 词频 */
(function(){
  const items=[...DATA.words].sort((a,b)=>b[1]-a[1]).slice(0,12);
  const max=Math.max(...items.map(i=>i[1]));
  $('#words').innerHTML=items.map(([w,n])=>`<div class="hbar"><div class="t">${w}</div><div class="track"><div class="fill" data-w="${n/max*100}"></div></div><div class="v">${fmt(n)}</div></div>`).join('');
  const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$('.fill',$('#words')).forEach((f,i)=>setTimeout(()=>f.style.width=f.dataset.w+'%',i*60));io2.disconnect();}}),{threshold:.3});
  io2.observe($('#words'));
})();
/* CDF */
(function(){
  const w=720,h=250,pl=36,pr=14,pt=16,pb=32,iw=w-pl-pr,ih=h-pt-pb;
  const mk=pts=>pts.map((p,i)=>(i?'L':'M')+(pl+iw*p[0]/600).toFixed(1)+','+(pt+ih-p[1]/100*ih).toFixed(1)).join(' ');
  let s=`<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block">`;
  [0,25,50,75,100].forEach(v=>{const y=pt+ih-v/100*ih;s+=`<line x1="${pl}" y1="${y}" x2="${w-pr}" y2="${y}" stroke="#EDE3D5"/><text x="${pl-8}" y="${y+3.5}" font-size="10" fill="#8A8178" text-anchor="end">${v}%</text>`});
  [0,100,200,300,400,500,600].forEach(t=>{const x=pl+iw*t/600;s+=`<text x="${x}" y="${h-10}" font-size="10" fill="#8A8178" text-anchor="middle">${t}s</text>`});
  s+=`<path d="${mk(DATA.latency.cdf['轩轩'])}" fill="none" stroke="#B4553F" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+=`<path d="${mk(DATA.latency.cdf['咏'])}" fill="none" stroke="#4F6B45" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+='</svg>'; $('#cdf').innerHTML=s;
})();
/* 环形 */
(function(){
  const t=DATA.types, total=176225;
  const segs=[['文本',t.text,'#B4553F'],['动画表情',t.emoji,'#C9B79C'],['引用回复',t.quote,'#4F6B45'],['图片',t.image,'#D98F6F'],['语音',t.voice,'#9AA98F'],['视频/通话',t.video+t.call,'#E3D5C3'],['其他',1076+5+4,'#D8CEC0']];
  const R=68, C=2*Math.PI*R; let off=0;
  let s=`<svg viewBox="0 0 200 200" style="width:100%;max-width:300px;display:block;margin:0 auto">`;
  segs.forEach(([n,v,c])=>{
    const len=v/total*C;
    s+=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="${c}" stroke-width="34" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"><title>${n}：${fmt(v)} 条</title></circle>`;
    off+=len;
  });
  s+=`<text x="100" y="94" text-anchor="middle" font-size="20" font-family="Noto Serif SC" fill="#2E2A26">176,225</text><text x="100" y="114" text-anchor="middle" font-size="9" fill="#8A8178">条消息</text>`;
  s+='</svg>';
  const legend=segs.slice(0,5).map(([n,v,c])=>`<span style="display:flex;align-items:center;gap:6px;margin:4px 10px 4px 0"><i style="width:9px;height:9px;border-radius:2px;background:${c};display:inline-block"></i>${n} ${(v/total*100).toFixed(1)}%</span>`).join('');
  $('#donut').innerHTML=s+`<div style="display:flex;flex-wrap:wrap;justify-content:center;font-size:11px;color:#8A8178">${legend}</div>`;
})();
/* 时间线 */
(function(){
  const N=DATA.nodes;
  const items=[
    ['2025.06.16 19:44','这份记录的第一句','“我爸不知道从哪又找出我三年级照片来了[捂脸]” —— 542 天，从这里开始。'],
    ['2025.07.14 04:05','第一次说“喜欢你”','那天凌晨 4:05，这三个字第一次出现 —— 正好是恋爱两周年的零点之后。'],
    ['2025.07.19 12:20','第一次说“想你”','第一次出现“想你”，是在中午 12:20。'],
    ['2025.08.05 22:04','第一次叫“宝宝”','22:04，第一次叫“宝宝”。'],
    ['2025.06.24 23:11','记录里最早的“晚安”','23:11，记录里最早的一句“晚安”—— 一年半里少见的一次早睡。'],
    ['2026.09.14','最热闹的一天','1,518 条消息，是平常的 4.6 倍。'],
    ['2026.09.19 21:50','最长的一次连聊','到次日 00:47，整整 3 小时，552 条。'],
    ['2025.11.23 23:00','单小时最高纪录','一个小时 342 条。'],
    ['2025.07.01 19:13','最长的一次沉默','73.4 小时没有消息，到 7 月 4 日 20:35 才重新开口。']
  ];
  $('#timeline').innerHTML=items.map(([t,h,q])=>`<div class="it"><div class="t">${t}</div><div><div class="h">${h}</div><div class="q">${q}</div></div></div>`).join('');
})();
