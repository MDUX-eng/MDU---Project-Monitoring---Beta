'use strict';
/* ========== catatan ========== */
function noteDialog(id,o={}){
 const n=id&&S.data.Notes.find(x=>x.id===id),f=n||{body:'',kind:'catatan',projectId:o.project||'',taskId:'',pinned:'false'};
 openDlg(`<form class="dlg" data-form="note-dlg" data-id="${esc(id||'')}">${dh(n?esc(fDY((n.created||'').slice(0,10))):'',n?'Ubah catatan':'Catatan baru')}
 <label class="f" for="dnB">Isi catatan</label><textarea class="in" id="dnB" rows="4" maxlength="45000" autofocus style="margin-top:-10px">${esc(f.body)}</textarea>
 <div class="f" style="font-size:14px;font-weight:600">Jenis${segHTML('dnk',Object.entries(NKIND),f.kind,'Jenis catatan')}</div>
 <label class="f">Area <small>dipakai kalau tanpa proyek</small><select class="in" id="dnA">${areaOptions(n?n.areaId:(S.area!=='all'?S.area:''),'Tanpa area')}</select></label><div class="grid2"><label class="f">Proyek<select class="in" id="dnP" data-in="dnP">${projOptions(f.projectId,'Tanpa proyek')}</select></label><label class="f">Pekerjaan<select class="in" id="dnT">${taskOptions(f.projectId,f.taskId)}</select></label></div>
 <label class="row" style="font-size:14px;min-height:40px"><input type="checkbox" id="dnPin" ${f.pinned==='true'?'checked':''} style="width:18px;height:18px;accent-color:#111"> Sematkan di atas</label>${errBox('dnErr')}
 <div class="df">${n?`<button type="button" class="btn ghost" data-act="del-ask" data-k="note" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button>`:'<span></span>'}<div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan catatan</button></div></div></form>`);
}
function noteSave(o){if(!o.body)return 'Catatan masih kosong';const old=o.id&&S.data.Notes.find(x=>x.id===o.id),now=nowIso();const row=Object.assign({},old||{id:uid('n'),created:now},{projectId:o.projectId,areaId:o.projectId?'':(o.areaId||''),taskId:o.taskId,kind:o.kind||'catatan',body:o.body,pinned:o.pinned?'true':'false',updated:now});API.commit([up('Notes',row)],old?'Catatan diperbarui':'Catatan tersimpan');return ''}
