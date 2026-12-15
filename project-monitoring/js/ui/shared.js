'use strict';
/* ========== shared bits ========== */
const PRI={1:'P1',2:'P2',3:'P3'};
const PSTAT={rencana:'Rencana',jalan:'Jalan',ditahan:'Ditahan',selesai:'Selesai'};
const stChip=(r,withDev=true)=>{const p=r.p;if(p&&p.status==='selesai')return '<span class="chip green">Selesai</span>';if(p&&p.status==='ditahan')return '<span class="chip gray">Ditahan</span>';if(!r.total)return '<span class="chip f">Belum ada pekerjaan</span>';return `<span class="chip ${r.st.c}">${withDev?pctS(r.dev)+' ':''}${r.st.l}</span>`};
const pbar=(actual,plan,cls='')=>`<div class="pbar ${cls}"><b style="width:${(Math.min(1,actual)*100).toFixed(1)}%"></b>${plan!=null?`<i style="left:calc(${(Math.min(1,plan)*100).toFixed(1)}% - 1px)"></i>`:''}</div>`;
function areaPills(){
 const as=areas();if(!as.length)return '';
 return `<div class="pills" role="group" aria-label="Saring area"><button class="pill" data-act="area" data-id="all" aria-pressed="${S.area==='all'}">Semua area</button>${as.map(a=>`<button class="pill" data-act="area" data-id="${esc(a.id)}" aria-pressed="${S.area===a.id}"><span class="dot" style="background:${esc(a.color||'#8A857F')}"></span> ${esc(a.name)}</button>`).join('')}</div>`;
}
const CH={};let chId=0;
function curveSvg(pids,label){const id='c'+(++chId);CH[id]={pids};return `<svg class="curve" id="${id}" role="img" aria-label="${esc(label||'Kurva S rencana dan realisasi')}"></svg>`}
const legend=`<div class="legend"><span><i class="lp"></i>Rencana</span><span><i class="la"></i>Realisasi</span></div>`;
function drawCurve(svg){
 const spec=CH[svg.id];if(!spec)return;
 const W=Math.max(280,svg.clientWidth),H=svg.clientHeight||240,ml=44,mr=14,mt=16,mb=28;
 const pids=spec.pids;
 if(!pids.length||!pids.some(id=>calc.items(id).length)){svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="14" fill="#5F5C58">Belum ada pekerjaan untuk digambar</text>`;return}
 const [a,b]=calc.range(pids),sr=calc.series(pids,a,b),n=diff(a,b)||1;
 const X=d=>ml+(W-ml-mr)*diff(a,d)/n,Y=v=>mt+(H-mt-mb)*(1-Math.min(1,Math.max(0,v)));
 let g='';
 [0,.5,1].forEach(v=>{g+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===0?'#D9D5CF':'#EEEBE7'}"/><text x="${ml-8}" y="${Y(v)+4}" font-size="12" fill="#5F5C58" text-anchor="end">${v*100}%</text>`});
 const pl=sr.dates.map((d,i)=>X(d).toFixed(1)+','+Y(sr.plan[i]).toFixed(1)).join(' ');
 const ac=sr.dates.map((d,i)=>sr.actual[i]==null?null:X(d).toFixed(1)+','+Y(sr.actual[i]).toFixed(1)).filter(Boolean).join(' ');
 g+=`<polyline points="${pl}" fill="none" stroke="#8A857F" stroke-width="2" stroke-dasharray="6 5"/>`;
 g+=`<polyline points="${ac}" fill="none" stroke="#FF4A1C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
 const T=sr.T;
 if(T>=a&&T<=b){const i=sr.dates.indexOf(T),tx=X(T);const av=i>=0?sr.actual[i]:null;
  g+=`<line x1="${tx}" x2="${tx}" y1="${mt-6}" y2="${H-mb}" stroke="#111" stroke-dasharray="2 4"/>`;
  if(av!=null)g+=`<circle cx="${tx}" cy="${Y(av)}" r="6" fill="#FF4A1C"/>`;
  const right=tx<W-110;g+=`<text x="${right?tx+8:tx-8}" y="${mt+6}" font-size="12" font-weight="600" fill="#111" text-anchor="${right?'start':'end'}">Hari ini</text>`;}
 const lab=[[a,'start'],[b,'end']];const mid=addD(a,Math.round(n/2));if(W>420)lab.push([mid,'middle']);
 lab.forEach(([d,anc])=>{const x=anc==='start'?ml:anc==='end'?W-mr:X(d);g+=`<text x="${x}" y="${H-8}" font-size="12" fill="#5F5C58" text-anchor="${anc}">${fD(d)}</text>`});
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
}
const RO=new ResizeObserver(es=>es.forEach(e=>drawCurve(e.target)));
function drawCharts(){$$('svg.curve').forEach(s=>{RO.observe(s);drawCurve(s)})}

function taskMeta(t){
 const X=ix(),bits=[];
 if(t.type==='project'){const p=X.proj.get(t.projectId);bits.push(esc(p?p.name:'Proyek'));const V=num(t.volume)||1;bits.push(fNum(calc.volAt(t.id))+'/'+fNum(V)+' '+esc(t.unit||''))}
 else if(t.type==='fm'){bits.push('Force majeure')}
 else{const a=X.area.get(t.areaId);bits.push('Quick task'+(a?' · '+esc(a.name):''))}
 if(t.due){const late=t.due<today()&&calc.taskStatus(t)!=='done';bits.push(late?`<span style="color:var(--red2);font-weight:600">${relDay(t.due)}</span>`:(t.type==='project'?'s.d. ':'')+relDay(t.due))}
 return bits.join(' · ');
}
function taskRow(t){
 const s=calc.taskStatus(t),done=s==='done',pr=t.priority;
 return `<div class="trow ${done?'done':''}"><button class="ck ${done?'on':''}" data-act="check" data-id="${esc(t.id)}" aria-label="${done?'Batal selesai':'Tandai selesai'}: ${esc(t.title)}"></button><button class="tt" data-act="open-task" data-id="${esc(t.id)}"><div class="n">${esc(t.title)}</div><div class="m">${taskMeta(t)}</div></button>${s==='doing'&&!done?'<span class="chip orange">Jalan</span>':''}${pr==='1'&&!done?'<span class="chip red">P1</span>':pr==='2'&&!done?'<span class="chip gray">P2</span>':''}</div>`;
}
function pathTask(t){const X=ix();if(t.type==='project'){const p=X.proj.get(t.projectId);return p?esc(pathOf(p)+' › '+p.name):''}const a=X.area.get(t.areaId);return (t.type==='fm'?'Force majeure':'Quick task')+(a?' · '+esc(a.name):'')}
