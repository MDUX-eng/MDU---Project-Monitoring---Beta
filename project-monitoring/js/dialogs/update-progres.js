'use strict';
/* ========== update progres ========== */
function openUpdate(tid,pre){
 const X=ix(),t=X.task.get(tid);if(!t)return;if(t.type!=='project')return openTask(tid);
 const p=X.proj.get(t.projectId),r=calc.project(t.projectId),x=r.items.find(i=>i.t.id===tid),V=num(t.volume)||1,cur=calc.volAt(tid);
 S.up={tid,V,ba:x.w.ba,cur};
 const v0=pre!=null?pre:cur;
 openDlg(`<form class="dlg" data-form="up">${dh(esc(p.name)+' · pekerjaan '+(r.items.indexOf(x)+1),esc(t.title))}
 <div class="row" style="font-size:13px"><span class="chip">${esc(fD(t.start))}–${esc(fD(t.due))} · ${x.w.dur} hari</span><span class="chip">Vol ${fNum(V)} ${esc(t.unit)}</span><span class="chip dark">Bobot akhir ${pct(x.w.ba,2)}</span></div>
 <div style="display:flex;flex-direction:column;gap:10px"><div class="spread"><label for="upV" style="font-size:14px;font-weight:600">Volume selesai s.d. tanggal update</label><span class="mute" style="font-size:13px">sebelumnya ${fNum(cur)} ${esc(t.unit)}</span></div>
 <div class="vol"><button type="button" class="btn pm" data-act="up-step" data-d="-1" aria-label="Kurangi">−</button><input id="upV" class="in" type="number" min="0" max="${V}" step="any" inputmode="decimal" value="${fNum(v0).replace(',','.')}" data-in="upV" autofocus><button type="button" class="btn pm" data-act="up-step" data-d="1" aria-label="Tambah">+</button><span>dari <b style="font-weight:600">${fNum(V)} ${esc(t.unit)}</b></span><button type="button" class="btn sm ghost" data-act="up-full">Penuh</button></div></div>
 <div class="w2"><div class="wbox"><div class="l">Bobot 1 · progres pekerjaan ini</div><div class="v" id="upB1"></div><div class="pbar o"><b id="upB1b"></b></div><div class="l" style="margin-top:6px" id="upB1s"></div></div><div class="wbox k"><div class="l">Bobot 2 · kontribusi ke proyek</div><div class="v" id="upB2"></div><div class="pbar"><b id="upB2b"></b></div><div class="l" style="margin-top:6px" id="upB2s"></div></div></div>
 <div class="mute" style="font-size:13px" id="upSt"></div>
 <div class="grid2"><label class="f">Tanggal update<input class="in" type="date" id="upD" value="${today()}" max="${today()}" data-in="upV"></label><span></span></div>
 <label class="f">Catatan update <small>masuk ke catatan progres</small><textarea class="in" id="upN" maxlength="45000" rows="2"></textarea></label>
 <div class="soft" style="font-size:14px" id="upImp"></div>${errBox('upErr')}
 <div class="df"><button type="button" class="btn ghost" data-act="history" data-id="${esc(tid)}">Lihat riwayat progres</button><button class="btn dark">Simpan update</button></div></form>`);
 upRefresh();
}
function actualWith(pid,tid,vol,date){const rows=calc.items(pid),W=calc.weights(rows,calc.ratio(pid)),T=today();let s=0;rows.forEach((t,i)=>{const V=num(t.volume)||1;let pr;if(t.id===tid){const L=(ix().logsBy.get(tid)||[]).filter(l=>l.date<=T);const lastD=L.length?L[L.length-1].date:'';pr=(date<=T&&date>=lastD?vol:calc.volAt(tid,T))/V}else pr=calc.prog(t,T);s+=W[i].ba*Math.min(1,Math.max(0,pr))});return s}
function laterLogs(tid,d){return (ix().logsBy.get(tid)||[]).filter(l=>l.date>d)}
function upRefresh(){
 const u=S.up;if(!u)return;const t=ix().task.get(u.tid),vol=num($('#upV',DLG).value),b1=Math.min(1,Math.max(0,vol/u.V)),b2=b1*u.ba;
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
 set('upB1',pct(b1));set('upB1s',fNum(vol)+' ÷ '+fNum(u.V)+' '+t.unit);set('upB2',pct(b2,2));set('upB2s',pct(b1)+' × '+pct(u.ba,2)+' bobot akhir');
 $('#upB1b',DLG).style.width=(b1*100)+'%';$('#upB2b',DLG).style.width=(b1*100)+'%';
 set('upSt',vol>=u.V?'Status otomatis jadi Selesai.':vol>0?'Status otomatis jadi Lagi dikerjain. Kalau volume penuh, jadi Selesai.':'Status: Belum.');
 const r=calc.project(t.projectId),na=actualWith(t.projectId,u.tid,Math.min(vol,u.V),val('upD')||today()),nd=na-r.plan,ns=calc.status(nd);
 $('#upImp',DLG).innerHTML=`<div style="font-weight:600">Dampak ke proyek</div><div>Realisasi <b style="font-weight:600">${pct(r.actual,1)} → ${pct(na,1)}</b> · rencana s.d. hari ini ${pct(r.plan,1)}</div><div>Deviasi <b style="font-weight:600">${pctS(r.dev)} → ${pctS(nd)}</b> · jadi ${esc(ns.l)}</div>`;
 const later=laterLogs(u.tid,val('upD')||today()),bad=later.find(l=>num(l.vol)<vol),last=later[later.length-1];
 setErr('upErr',vol<0?'Volume tidak boleh minus':vol>u.V?'Maksimal '+fNum(u.V)+' '+t.unit:bad?`Ada update lebih baru (${fD(bad.date)}, ${fNum(num(bad.vol))} ${t.unit}). Revisi entri itu atau pakai tanggal setelahnya.`:last?`Catatan: ada update lebih baru (${fD(last.date)}), volume efektif tetap ${fNum(num(last.vol))} ${t.unit}.`:'');
}
function upSave(){
 const u=S.up,t=ix().task.get(u.tid),vol=num($('#upV',DLG).value),d=val('upD'),note=val('upN');
 if(vol<0||vol>u.V)return setErr('upErr','Volume harus 0 sampai '+fNum(u.V));
 if(!isD(d))return setErr('upErr','Isi tanggal update');if(d>today())return setErr('upErr','Tanggal tidak boleh setelah hari ini');
 const bad=laterLogs(u.tid,d).find(l=>num(l.vol)<vol);if(bad)return setErr('upErr',`Ada update lebih baru (${fD(bad.date)}, ${fNum(num(bad.vol))} ${t.unit}). Revisi entri itu atau pakai tanggal setelahnya.`);
 if(vol===u.cur&&!note)return setErr('upErr','Belum ada perubahan volume atau catatan');
 const log={id:uid('l'),taskId:u.tid,projectId:t.projectId,date:d,vol,note,history:'',created:nowIso()};
 const logs=S.data.Logs.concat([normRow('Logs',log)]);
 closeDlg();API.commit([up('Logs',log),up('Tasks',taskWithStatus(t,logs,u.V))],'Progres tersimpan');
}
