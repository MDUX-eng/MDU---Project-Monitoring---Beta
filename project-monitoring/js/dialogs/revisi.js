'use strict';
/* ========== riwayat & revisi ========== */
function openHistory(tid,edit){
 const X=ix(),t=X.task.get(tid);if(!t)return;const p=X.proj.get(t.projectId),V=num(t.volume)||1;
 S.hist={tid,edit:edit||null};
 const L=(X.logsBy.get(tid)||[]).slice().reverse();
 const rx=calc.project(t.projectId).items.find(i=>i.t.id===tid),ba=rx?rx.w.ba:0;
 const item=l=>{const h=jparse(l.history,[]);if(edit===l.id){return `<div class="card" style="border:2px solid var(--ink);display:flex;flex-direction:column;gap:10px;margin:8px 0"><div class="spread" style="font-size:13px"><b style="font-weight:600">${esc(fD(l.date))} ${esc(fTime(l.created))} · sedang direvisi</b><span class="mute">tadinya ${fNum(num(l.vol))} ${esc(t.unit)} (${pct(Math.min(1,num(l.vol)/V))})</span></div><div class="grid2" style="grid-template-columns:140px minmax(0,1fr)"><label class="f" style="font-size:13px">Volume benar<input class="in" id="rvV" type="number" min="0" max="${V}" step="any" value="${fNum(num(l.vol)).replace(',','.')}" data-in="rvV" autofocus></label><label class="f" style="font-size:13px">Alasan revisi <small style="color:var(--red2)">wajib</small><input class="in" id="rvR" placeholder="Contoh: titik ke-3 belum lolos tes"></label></div><div class="mute" style="font-size:13px" id="rvP"></div>${errBox('rvErr')}<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="rev-cancel">Batal</button><button type="button" class="btn dark" data-act="rev-save" data-id="${esc(l.id)}">Simpan revisi</button></div></div>`}
  return `<div class="log"><div class="p" style="${num(l.vol)?'':'color:var(--mute)'}">${pct(Math.min(1,num(l.vol)/V))}</div><div><div class="spread" style="font-size:13px"><span class="mute">${esc(fD(l.date))} ${esc(fTime(l.created))} · ${fNum(num(l.vol))} dari ${fNum(V)} ${esc(t.unit)}</span><button type="button" class="btn sm ghost" data-act="rev-open" data-id="${esc(l.id)}">Revisi</button></div>${l.note?`<div style="font-size:15px;white-space:pre-wrap">${esc(l.note)}</div>`:''}${h.map(x=>`<div class="revnote">Direvisi ${esc(fD(x.at))}: ${fNum(x.from)} → ${fNum(x.to)} ${esc(t.unit)} · alasan: ${esc(x.reason)}</div>`).join('')}</div></div>`};
 openDlg(`<div class="dlg">${dh(esc(t.title)+' · '+esc(p?p.name:''),'Riwayat &amp; revisi',' '+tip('revisi'))}
 <div class="row" style="font-size:13px"><span class="chip">Sekarang ${fNum(calc.volAt(tid))} / ${fNum(V)} ${esc(t.unit)}</span><span class="chip dark">Bobot akhir ${pct(ba,2)}</span></div>
 <div>${L.length?L.map(item).join(''):'<div class="empty">Belum ada update progres.</div>'}</div>
 <div class="df"><button type="button" class="btn" data-act="dlg-close">Tutup</button><button type="button" class="btn dark" data-act="update" data-id="${esc(tid)}">Update progres</button></div></div>`);
 if(edit)rvRefresh();
}
function rvRefresh(){const h=S.hist;if(!h||!h.edit)return;const t=ix().task.get(h.tid),V=num(t.volume)||1,l=S.data.Logs.find(x=>x.id===h.edit),v=num($('#rvV',DLG).value);const ba=(calc.project(t.projectId).items.find(i=>i.t.id===h.tid)||{w:{ba:0}}).w.ba;const e=$('#rvP',DLG);if(e)e.textContent=`Jadi ${pct(Math.min(1,Math.max(0,v/V)))} · kontribusi entri ini ke proyek ${pct(Math.min(1,num(l.vol)/V)*ba,2)} → ${pct(Math.min(1,Math.max(0,v/V))*ba,2)}`}
function rvSave(lid){
 const h=S.hist,t=ix().task.get(h.tid),V=num(t.volume)||1,l=S.data.Logs.find(x=>x.id===lid),v=num($('#rvV',DLG).value),reason=val('rvR');
 if(v<0||v>V)return setErr('rvErr','Volume harus 0 sampai '+fNum(V));
 if(v===num(l.vol))return setErr('rvErr','Volumenya masih sama');
 if(!reason)return setErr('rvErr','Alasan revisi wajib diisi');
 const hist=jparse(l.history,[]);hist.push({at:nowIso(),from:num(l.vol),to:v,reason});
 const nl=Object.assign({},l,{vol:v,history:JSON.stringify(hist)});
 const logs=S.data.Logs.map(x=>x.id===lid?nl:x);
 API.commit([up('Logs',nl),up('Tasks',taskWithStatus(t,logs,V))],'Revisi tersimpan');openHistory(h.tid);
}
