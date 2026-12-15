'use strict';
/* ========== force majeure ========== */
function fmDialog(id,o={}){
 const X=ix(),t=id&&X.task.get(id),now=new Date(),dt=ymd(now)+'T'+pad(now.getHours())+':'+pad(now.getMinutes());
 const f=t||{title:o.title||'',areaId:o.project?projArea(X.proj.get(o.project)):(S.area!=='all'?S.area:''),projectId:o.project||'',location:'',happenedAt:dt,urgency:'darurat',note:''};
 const areaV=t?(t.projectId?projArea(X.proj.get(t.projectId)||{}):t.areaId):f.areaId;
 openDlg(`<form data-form="fm" data-id="${esc(id||'')}"><div class="fmhead"><div><div style="font-size:13px;color:#FFD9D4">Kerjaan darurat di luar rencana</div><h2>${t?'Ubah force majeure':'Force majeure baru'}</h2></div><button type="button" class="x" data-act="dlg-close" aria-label="Tutup">×</button></div><div class="dlg">
 ${t?'':`<div class="soft" style="font-size:13px">Cara cepat: ketik <b style="font-weight:600">!fm</b> di kolom quick add.</div>`}
 <label class="f">Apa yang terjadi<input class="in" id="fT" value="${esc(f.title)}" autofocus></label>
 <div class="grid2"><label class="f">Area<select class="in" id="fA">${areaOptions(areaV,'Tanpa area')}</select></label><label class="f">Proyek terkait <small>boleh kosong</small><select class="in" id="fP">${projOptions(f.projectId)}</select></label></div>
 <div class="grid2"><label class="f">Lokasi<input class="in" id="fL" value="${esc(f.location)}"></label><label class="f">Waktu kejadian<input class="in" id="fW" type="datetime-local" value="${esc(f.happenedAt||dt)}"></label></div>
 <div class="f" style="font-size:14px;font-weight:600">Seberapa mendesak${segHTML('furg',[['darurat','Darurat · hari ini'],['penting','Penting · 1–2 hari']],f.urgency||'darurat','Tingkat')}</div>
 <label class="f">Catatan awal<textarea class="in" id="fN" maxlength="45000" rows="2">${esc(f.note)}</textarea></label>
 ${t&&t.status==='done'?`<label class="f">Penyelesaian<textarea class="in" id="fR" maxlength="45000" rows="2">${esc(t.resolution)}</textarea></label>`:''}
 ${errBox('fErr')}<div class="df">${t?`<button type="button" class="btn ghost" data-act="del-ask" data-k="task" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button>`:'<span></span>'}<div class="row">${t&&t.status!=='done'?`<button type="button" class="btn" data-act="fm-done" data-id="${esc(id)}">Tandai beres</button>`:''}<button class="btn redb">${t?'Simpan':'Tandai force majeure'}</button></div></div></div></form>`);
}
function fmSave(form){
 const id=form.dataset.id,X=ix(),old=id&&X.task.get(id),title=val('fT');if(!title)return setErr('fErr','Isi apa yang terjadi');
 const w=val('fW'),urg=segVal('furg')||'darurat',d=(w||today()).slice(0,10),now=nowIso();
 const row=Object.assign({},old||{id:uid('t'),type:'fm',status:'todo',created:now,priority:'1',order:''},{title,areaId:val('fA'),projectId:val('fP'),location:val('fL'),happenedAt:w,urgency:urg,due:urg==='penting'?addD(d,2):d,note:val('fN'),updated:now});
 if(old&&old.status==='done'&&$('#fR',DLG))row.resolution=val('fR');
 closeDlg();API.commit([up('Tasks',row)],old?'Force majeure diperbarui':'Force majeure dicatat');
}
function fmDoneDlg(id){const t=ix().task.get(id);if(!t)return;openDlg(`<form class="dlg" data-form="fmdone" data-id="${esc(id)}">${dh('Force majeure','Tandai beres')}<div style="font-size:16px;font-weight:600">${esc(t.title)}</div><label class="f">Penyelesaian <small>wajib, apa yang dilakukan</small><textarea class="in" id="fdR" rows="3" maxlength="45000" autofocus>${esc(t.resolution)}</textarea></label>${errBox('fdErr')}<div class="df"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Tandai beres</button></div></form>`)}
