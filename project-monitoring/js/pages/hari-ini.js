'use strict';
/* ========== HARI INI ========== */
function pgToday(){
 const T=today(),X=ix(),tom=addD(T,1);
 const okTask=t=>{if(!inArea(taskArea(t)))return false;if(t.type==='project'){const p=X.proj.get(t.projectId);if(!p||!isActive(p))return false}return true};
 const tasks=S.data.Tasks.filter(okTask),st=t=>calc.taskStatus(t);
 const open=tasks.filter(t=>st(t)!=='done');
 const late=open.filter(t=>t.due&&t.due<T);
 const fms=open.filter(t=>t.type==='fm');
 const dow=(pd(T).getDay()+6)%7,wk=addD(T,-dow);
 const doneWk=tasks.filter(t=>st(t)==='done'&&t.doneAt&&t.doneAt.slice(0,10)>=wk&&t.doneAt.slice(0,10)<=T).length;
 const daySet=tasks.filter(t=>(st(t)!=='done'&&t.due&&t.due<=T)||(st(t)==='done'&&(t.doneAt||'').slice(0,10)===T));
 const dayDone=daySet.filter(t=>st(t)==='done').length;
 const pids=S.data.Projects.filter(p=>isActive(p)&&inArea(projArea(p))).map(p=>p.id),cb=calc.combined(pids);
 const prOf=t=>t.priority||(t.projectId&&(X.proj.get(t.projectId)||{}).priority)||'';
 const score=t=>{let v=0;if(t.type==='fm')v+=200;if(t.due){const n=diff(T,t.due);if(n<0)v+=100+2*-n;else if(n===0)v+=80;else if(n<=3)v+=60-5*n}const p=prOf(t);if(p==='1')v+=30;else if(p==='2')v+=15;if(st(t)==='doing')v+=25;return v};
 const top=open.map(t=>[score(t),t]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);
 const kind=t=>{if(t.type==='fm')return ['red','Force majeure'];if(t.due&&t.due<T)return ['red','Telat '+diff(t.due,T)+' hari'];if(t.due===T)return ['amber','Hari ini'+(prOf(t)==='1'?' · prioritas tinggi':'')];if(st(t)==='doing')return ['green','Lagi dikerjain'];return ['gray',t.due?relDay(t.due):'Tanpa deadline']};
 const lst=open.filter(t=>t.type!=='fm');const grp=[['Telat',lst.filter(t=>t.due&&t.due<T),'red'],['Hari ini',lst.filter(t=>t.due===T)],['Besok',lst.filter(t=>t.due===tom)],['Minggu ini',lst.filter(t=>t.due>tom&&t.due<=addD(T,7))],['Nanti',lst.filter(t=>t.due>addD(T,7)),'',true],['Tanpa deadline',lst.filter(t=>!t.due),'',true]];
 const doneToday=tasks.filter(t=>st(t)==='done'&&(t.doneAt||'').slice(0,10)===T);
 const sortT=a=>a.sort((x,y)=>(x.due||'9').localeCompare(y.due||'9')||score(y)-score(x));
 const band=`<div class="band"><div class="dayp"><div class="row"><span><b style="font-weight:600">Progres hari ini</b><span style="color:var(--onDark)">  ·  ${dayDone} dari ${daySet.length} task selesai</span></span><b style="font-weight:600">${daySet.length?pct(dayDone/daySet.length):'—'}</b></div><div class="track" role="progressbar" aria-label="Progres hari ini" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${daySet.length?Math.round(dayDone/daySet.length*100):0}"><b style="width:${daySet.length?(dayDone/daySet.length*100).toFixed(1):0}%"></b></div></div>
 <div class="stats"><div class="stat acc"><div class="l">Task terbuka</div><div class="v">${open.length}</div></div><div class="stat bad"><div class="l">Telat</div><div class="v red">${late.length}</div></div><div class="stat bad"><div class="l">Force majeure</div><div class="v red">${fms.length}</div></div><div class="stat"><div class="l">Selesai minggu ini</div><div class="v">${doneWk}</div></div><div class="stat"><div class="l">Progres total</div><div class="v">${pct(cb.actual)}</div><div class="s">rencana ${pct(cb.plan)}</div></div></div></div>`;
 const q=S.ui.qa||'';
 const main=`<div class="cols"><div class="main">
 <div class="spread">${areaPills()}<button class="btn sm" data-act="fm-new">+ Force majeure</button></div>
 ${fms.map(t=>`<div class="fm"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18h.01"/></svg><div class="fmx"><div class="k">FORCE MAJEURE${t.happenedAt?' · masuk '+esc(fTime(t.happenedAt)||fD(t.happenedAt)):''}${t.urgency==='penting'?' · penting':''}</div><div class="t">${esc(t.title)}</div><div class="p">${esc([X.area.get(taskArea(t))&&X.area.get(taskArea(t)).name,t.projectId&&X.proj.get(t.projectId)&&X.proj.get(t.projectId).name,t.location].filter(Boolean).join(' · '))}</div></div><button class="btn" data-act="fm-done" data-id="${esc(t.id)}">Tandai beres</button><button class="btn" style="background:transparent;color:#fff;border-color:#FFB3A8" data-act="fm-edit" data-id="${esc(t.id)}">Ubah</button></div>`).join('')}
 <form class="qa" data-form="qa" autocomplete="off"><div class="row"><label for="qa" class="sr">Task baru</label><input id="qa" class="in" value="${esc(q)}" placeholder="Ketik task lalu Enter… contoh: Kirim BoQ besok p1 #MMR" style="flex:1 1 280px" data-in="qa"><button class="btn dark">Tambah</button>${tip('qa')}</div><div class="chips" id="qaChips">${qaChips(q)}</div></form>
 <section><h2 class="h2" style="margin-bottom:12px">Kerjain ini dulu</h2>${top.length?`<div class="focus3">${top.map((t,i)=>{const [c,l]=kind(t);const doing=st(t)==='doing';return `<div class="fcard ${i===0?'first':''}"><span class="k ${c}">${esc(l)}</span><div class="t">${esc(t.title)}</div><div class="p">${pathTask(t)}</div>${t.type==='fm'?`<button class="btn ${i===0?'acc':''}" data-act="fm-done" data-id="${esc(t.id)}">Tandai beres</button>`:doing?(t.type==='project'?`<button class="btn ${i===0?'acc':''}" data-act="update" data-id="${esc(t.id)}">Update progres</button>`:`<button class="btn ${i===0?'acc':''}" data-act="check" data-id="${esc(t.id)}">Tandai selesai</button>`):`<button class="btn ${i===0?'acc':''}" data-act="start" data-id="${esc(t.id)}">Mulai kerjain</button>`}</div>`}).join('')}</div>`:'<div class="empty">Belum ada yang mendesak. Tambah task di atas.</div>'}</section>
 <section class="list">${grp.map(([l,a,c,fold])=>{if(!a.length)return '';sortT(a);const body=a.map(taskRow).join('');return fold?`<details class="grp"><summary>${l} · ${a.length}</summary>${body}</details>`:`<h3 class="h3" style="${c==='red'?'color:var(--red2)':''}">${l} · ${a.length}</h3>${body}`}).join('')}
 ${doneToday.length?`<details class="grp"><summary>Selesai hari ini · ${doneToday.length}</summary>${doneToday.map(taskRow).join('')}</details>`:''}
 ${!open.length&&!doneToday.length?'<div class="empty">Belum ada task. Ketik di kolom quick add di atas.</div>':''}</section>
 </div>
 <aside class="side"><h2 class="h2">Proyek aktif</h2>${pids.length?pids.map(id=>calc.project(id)).sort((a,b)=>a.dev-b.dev).map(r=>`<a class="pcard" href="#proyek/${encodeURIComponent(r.pid)}"><div class="spread" style="gap:8px"><b style="font-weight:600">${esc(r.p.name)}</b>${stChip(r)}</div><div class="mute" style="font-size:12px;margin:2px 0 8px">${esc(pathOf(r.p))}</div>${pbar(r.actual,r.plan)}<div class="mute" style="font-size:12px;margin-top:6px">Realisasi ${pct(r.actual)} · Rencana ${pct(r.plan)}</div></a>`).join(''):'<div class="empty">Belum ada proyek aktif.</div>'}
 <button class="btn" data-act="wizard">Proyek baru</button></aside></div>`;
 return {band,main};
}
function qaChips(q){
 if(!q.trim())return '<span class="mute">Kebaca otomatis akan muncul di sini.</span>';
 const r=parseQuick(q),X=ix(),c=['<span class="mute">Kebaca otomatis:</span>'];
 c.push(r.type==='fm'?'<span class="chip red">Force majeure</span>':r.projectId?'<span class="chip dark">Pekerjaan proyek</span>':'<span class="chip f">Quick task</span>');
 if(r.due){const rd=relDay(r.due),yr=pd(r.due).getFullYear()!==pd(today()).getFullYear()?' '+pd(r.due).getFullYear():'';c.push(`<span class="chip ${r.due<today()?'red':''}"><span class="${r.due<today()?'':'mute'}">Deadline</span> <b style="font-weight:600">${esc((rd==='hari ini'||rd==='besok'?rd[0].toUpperCase()+rd.slice(1)+', ':'')+fD(r.due)+yr+(r.due<today()?' (sudah lewat)':''))}</b></span>`)}
 if(r.priority)c.push(`<span class="chip ${r.priority==='1'?'red':'gray'}">Prioritas P${r.priority}</span>`);
 if(r.ambig)c.push(`<span class="chip red">#${esc(r.projectToken)} cocok ${r.ambig.length} proyek: ${esc(r.ambig.slice(0,3).join(', '))}${r.ambig.length>3?', …':''} — ketik lebih spesifik</span>`);
 else if(r.projectToken)c.push(r.projectId?`<span class="chip"><span class="mute">Proyek</span> <b style="font-weight:600">${esc(X.proj.get(r.projectId).name)}</b></span>`:`<span class="chip red">#${esc(r.projectToken)} nggak ketemu</span>`);
 if(!r.title)c.push('<span class="err">Judulnya belum ada</span>');
 return c.join(' ');
}
