'use strict';
/* ========== calc (rumus SPEC §3) ========== */
const calc={
 items(pid){return ix().tasksBy.get(pid)||[]},
 dur(t){if(!isD(t.start)||!isD(t.due))return 1;return Math.max(1,diff(t.start,t.due)+1)},
 nilai(t){return t.nilai===''||t.nilai==null?5:Math.max(0,num(t.nilai))},
 ratio(pid){const p=ix().proj.get(pid);return p&&p.ratioTime!==''?Math.min(100,Math.max(0,num(p.ratioTime))):60},
 weights(rows,ratio){
  const r=(ratio==null?60:ratio)/100,durs=rows.map(calc.dur),nil=rows.map(calc.nilai);
  const sd=durs.reduce((a,b)=>a+b,0)||1,sn=nil.reduce((a,b)=>a+b,0);
  return rows.map((t,i)=>{const bw=durs[i]/sd,bn=sn?nil[i]/sn:0;return {dur:durs[i],bw,bn,ba:sn?r*bw+(1-r)*bn:bw}});
 },
 volAt(taskId,d){const L=ix().logsBy.get(taskId);if(!L)return 0;let v=0;for(const l of L){if(d&&l.date>d)break;v=num(l.vol)}return v},
 prog(t,d){const V=num(t.volume)||1;return Math.min(1,Math.max(0,calc.volAt(t.id,d)/V))},
 planAt(rows,W,d){let s=0;rows.forEach((t,i)=>{let st=t.start;if(!isD(st)){const p=ix().proj.get(t.projectId);st=isD(t.due)?t.due:p&&isD(p.end)?p.end:'';if(!st)return}const f=(diff(st,d)+1)/W[i].dur;s+=W[i].ba*Math.min(1,Math.max(0,f))});return s},
 actAt(rows,W,d){let s=0;rows.forEach((t,i)=>{s+=W[i].ba*calc.prog(t,d)});return s},
 status(dev){const p=Math.round(dev*1000)/10;if(p>=5)return {k:'ahead',l:'Lebih cepat',c:'green'};if(p>-5)return {k:'ok',l:'On track',c:'gray'};if(p>=-15)return {k:'warn',l:'Agak telat',c:'amber'};return {k:'late',l:'Telat',c:'red'}},
 project(pid,d){
  const X=ix(),key=pid+'|'+(d||'');if(X.pc.has(key))return X.pc.get(key);
  d=d||today();const p=X.proj.get(pid),rows=calc.items(pid),W=calc.weights(rows,calc.ratio(pid));
  const plan=calc.planAt(rows,W,d),actual=calc.actAt(rows,W,d),dev=actual-plan;
  const items=rows.map((t,i)=>{const vol=calc.volAt(t.id),prog=calc.prog(t);return {t,w:W[i],vol,prog,contrib:prog*W[i].ba}});
  const starts=rows.map(t=>t.start).filter(isD).sort(),ends=rows.map(t=>t.due).filter(isD).sort();
  const nx=items.find(x=>x.prog<1);
  const r={pid,p,rows,W,items,plan,actual,dev,st:rows.length?calc.status(dev):{k:'none',l:'Belum ada pekerjaan',c:'gray'},done:items.filter(x=>x.prog>=1).length,total:rows.length,next:nx&&nx.t,start:(p&&isD(p.start)?p.start:starts[0])||'',end:(p&&isD(p.end)?p.end:ends[ends.length-1])||''};
  X.pc.set(key,r);return r;
 },
 combined(pids,d){const ps=pids.map(id=>calc.project(id,d)).filter(x=>x.total);if(!ps.length)return {plan:0,actual:0,dev:0,n:0,st:calc.status(0)};const plan=ps.reduce((s,x)=>s+x.plan,0)/ps.length,actual=ps.reduce((s,x)=>s+x.actual,0)/ps.length;return {plan,actual,dev:actual-plan,n:ps.length,st:calc.status(actual-plan)}},
 range(pids){const T=today();let a='',b='';pids.forEach(pid=>{calc.items(pid).forEach(t=>{if(isD(t.start)&&(!a||t.start<a))a=t.start;if(isD(t.due)&&(!b||t.due>b))b=t.due});const p=ix().proj.get(pid);if(p){if(isD(p.start)&&(!a||p.start<a))a=p.start;if(isD(p.end)&&(!b||p.end>b))b=p.end}});if(!a)a=addD(T,-14);if(!b)b=addD(T,14);if(T<a)a=T;if(T>b)b=T;if(a===b)b=addD(a,1);return [a,b]},
 series(pids,from,to){
  const T=today(),n=diff(from,to),step=Math.max(1,Math.ceil(n/160)),dates=[];
  for(let k=0;k<=n;k+=step)dates.push(addD(from,k));
  if(dates[dates.length-1]!==to)dates.push(to);
  if(T>from&&T<to&&!dates.includes(T)){dates.push(T);dates.sort()}
  const P=pids.map(pid=>{const rows=calc.items(pid);return {rows,W:calc.weights(rows,calc.ratio(pid))}}).filter(x=>x.rows.length),k=P.length||1;
  return {dates,T,plan:dates.map(d=>P.reduce((s,x)=>s+calc.planAt(x.rows,x.W,d),0)/k),actual:dates.map(d=>d<=T?P.reduce((s,x)=>s+calc.actAt(x.rows,x.W,d),0)/k:null)};
 },
 taskStatus(t){if(t.type==='project'){const pr=calc.prog(t);if(pr>=1)return 'done';if(pr>0)return 'doing';return t.status==='doing'?'doing':'todo'}return t.status||'todo'}
};
