'use strict';
/* ========== hapus (konfirmasi di dalam dialog) ========== */
function delAsk(k,id){
 const X=ix();let title='',msg='',ok=true;
 if(k==='project'){const p=X.proj.get(id);const ts=S.data.Tasks.filter(t=>t.projectId===id),ls_=S.data.Logs.filter(l=>l.projectId===id),ns=S.data.Notes.filter(n=>n.projectId===id);title='Hapus proyek?';msg=`<b style="font-weight:600">${esc(p.name)}</b> akan dihapus permanen. Ikut terhapus: ${ts.length} pekerjaan/task, ${ls_.length} update progres, ${ns.length} catatan.`}
 if(k==='area'){const a=X.area.get(id);const n=divsOf(id).length,nq=S.data.Tasks.filter(t=>t.areaId===id&&t.type==='quick').length,nf=S.data.Tasks.filter(t=>t.areaId===id&&t.type==='fm').length,nn=S.data.Notes.filter(x=>x.areaId===id).length;title='Hapus area?';const parts=[n&&n+' divisi',nq&&nq+' quick task',nf&&nf+' force majeure',nn&&nn+' catatan'].filter(Boolean);if(parts.length){ok=false;msg=`Area <b style="font-weight:600">${esc(a.name)}</b> masih punya ${parts.join(', ')}. Pindahkan atau hapus dulu.`}else msg=`Area <b style="font-weight:600">${esc(a.name)}</b> akan dihapus.`}
 if(k==='div'){const d=X.div.get(id);const n=projsOf(id).length;title='Hapus divisi?';if(n){ok=false;msg=`Divisi <b style="font-weight:600">${esc(d.name)}</b> masih punya ${n} proyek. Pindahkan atau hapus proyeknya dulu.`}else msg=`Divisi <b style="font-weight:600">${esc(d.name)}</b> akan dihapus.`}
 if(k==='task'){const t=X.task.get(id);title='Hapus task?';msg=`<b style="font-weight:600">${esc(t.title)}</b> akan dihapus.`}
 if(k==='note'){title='Hapus catatan?';msg='Catatan ini akan dihapus.'}
 if(k==='tpl'){const t=S.data.Templates.find(x=>x.id===id);title='Hapus template?';msg=`Template <b style="font-weight:600">${esc(t.name)}</b> akan dihapus. Proyek yang sudah dibuat tidak terpengaruh.`}
 if(k==='demo'){title='Reset data demo?';msg='Semua perubahan di mode demo hilang, data contoh dibuat ulang.'}
 openDlg(`<div class="dlg">${dh('',title)}<p style="margin:0;font-size:15px">${msg}</p><div class="df"><button type="button" class="btn" data-act="dlg-close">${ok?'Batal':'Oke'}</button>${ok?`<button type="button" class="btn redb" data-act="del-do" data-k="${k}" data-id="${esc(id||'')}">${k==='demo'?'Reset':'Hapus'}</button>`:''}</div></div>`);
}
function delDo(k,id){
 const ops=[];
 if(k==='project'){S.data.Logs.filter(l=>l.projectId===id).forEach(l=>ops.push(del('Logs',l.id)));S.data.Tasks.filter(t=>t.projectId===id).forEach(t=>ops.push(del('Tasks',t.id)));S.data.Notes.filter(n=>n.projectId===id).forEach(n=>ops.push(del('Notes',n.id)));ops.push(del('Projects',id));closeDlg();API.commit(ops,'Proyek dihapus');location.hash='#proyek';return}
 if(k==='area'){if(S.area===id)S.area='all';ops.push(del('Areas',id))}
 if(k==='div')ops.push(del('Divisi',id));
 if(k==='task'){S.data.Logs.filter(l=>l.taskId===id).forEach(l=>ops.push(del('Logs',l.id)));ops.push(del('Tasks',id))}
 if(k==='note')ops.push(del('Notes',id));
 if(k==='tpl')ops.push(del('Templates',id));
 if(k==='demo'){closeDlg();const d=seed();ls.set('pm-demo-v1',JSON.stringify(d));setData(d);render();toast('Data demo dibuat ulang');return}
 closeDlg();API.commit(ops,'Dihapus');
}
