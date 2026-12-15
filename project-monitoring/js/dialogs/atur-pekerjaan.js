'use strict';
/* ========== atur pekerjaan & bobot (proyek yang ada) ========== */
function tasksEdit(pid,extra=[]){
 const p=ix().proj.get(pid);if(!p)return;
 S.te={mode:'edit',errId:'teErr',pid,rows:calc.items(pid).map(t=>({id:t.id,title:t.title,volume:t.volume||'1',unit:t.unit,start:t.start,due:t.due,nilai:t.nilai===''?'5':t.nilai,days:String(calc.dur(t))})),ratio:calc.ratio(pid),auto:false,start:p.start,end:p.end};
 extra.forEach(l=>S.te.rows.push(teNewRow(l)));
 openDlg(`<form class="dlg" data-form="te-save">${dh(esc(pathOf(p))+' › '+esc(p.name),'Pekerjaan &amp; bobot')}<div id="te" style="display:flex;flex-direction:column;gap:12px">${teHTML()}</div>${errBox('teErr')}<div class="df"><span class="mute" style="font-size:13px" id="teWarn"></span><div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan</button></div></div></form>`,'wide');
 teWarn();
}
function teWarn(){const te=S.te;if(!te||te.mode!=='edit')return;const keep=new Set(te.rows.map(r=>r.id).filter(Boolean));const gone=calc.items(te.pid).filter(t=>!keep.has(t.id));const nl=gone.reduce((s,t)=>s+(ix().logsBy.get(t.id)||[]).length,0);const e=$('#teWarn',DLG);if(e)e.innerHTML=gone.length?`<span style="color:var(--red2);font-weight:600">${gone.length} pekerjaan dihapus${nl?' beserta '+nl+' update progres':''} saat disimpan: ${esc(gone.map(t=>t.title).slice(0,3).join(', '))}${gone.length>3?', …':''}</span>`:''}
function teSave(){
 const te=S.te,e=teValidate();if(e)return setErr('teErr',e);
 const X=ix(),p=X.proj.get(te.pid),now=nowIso(),ops=[],rows=te.rows;
 const keep=new Set(rows.map(r=>r.id).filter(Boolean));
 calc.items(te.pid).filter(t=>!keep.has(t.id)).forEach(t=>{(X.logsBy.get(t.id)||[]).forEach(l=>ops.push(del('Logs',l.id)));ops.push(del('Tasks',t.id))});
 rows.forEach((r,i)=>{const old=r.id&&X.task.get(r.id);const base=old?Object.assign({},old):{id:uid('t'),projectId:te.pid,areaId:'',type:'project',priority:'',status:'todo',created:now};Object.assign(base,{title:r.title.trim(),order:i+1,volume:num(r.volume),unit:r.unit||'lot',start:r.start,due:r.due,nilai:num(r.nilai)||5,updated:now});const fin=old?taskWithStatus(base,S.data.Logs,num(r.volume)):base;if(old&&fin.status==='done'&&old.doneAt)fin.doneAt=old.doneAt;ops.push(up('Tasks',fin))});
 if(String(te.ratio)!==String(calc.ratio(te.pid)))ops.push(up('Projects',Object.assign({},p,{ratioTime:te.ratio,updated:now})));
 closeDlg();API.commit(ops,'Pekerjaan tersimpan');
}
