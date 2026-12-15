'use strict';
/* ========== quick task ========== */
function openTask(id){
 const t=ix().task.get(id);if(!t)return;if(t.type==='project')return openUpdate(id);if(t.type==='fm')return fmDialog(id);
 openDlg(`<form class="dlg" data-form="task" data-id="${esc(id)}">${dh('Quick task','Ubah task')}
 <label class="f">Judul<input class="in" id="qT" value="${esc(t.title)}" autofocus></label>
 <div class="grid2"><label class="f">Deadline<input class="in" type="date" id="qD" value="${esc(t.due)}"></label><label class="f">Area<select class="in" id="qA">${areaOptions(t.areaId,'Tanpa area')}</select></label></div>
 <div class="f" style="font-size:14px;font-weight:600">Prioritas${segHTML('qp',[['1','P1'],['2','P2'],['3','P3'],['','—']],t.priority,'Prioritas')}</div>
 <div class="f" style="font-size:14px;font-weight:600">Status${segHTML('qs',[['todo','Belum'],['doing','Lagi jalan'],['done','Selesai']],t.status||'todo','Status')}</div>
 <label class="f">Catatan<textarea class="in" id="qN" maxlength="45000" rows="2">${esc(t.note)}</textarea></label>${errBox('qErr')}
 <div class="df"><button type="button" class="btn ghost" data-act="del-ask" data-k="task" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button><div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan</button></div></div></form>`);
}
