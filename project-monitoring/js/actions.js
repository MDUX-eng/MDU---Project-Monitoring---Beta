'use strict';
/* ========== aksi ========== */
function quickAdd(){
 const inp=$('#qa');if(!inp)return;const r=parseQuick(inp.value);
 if(!r.title)return toast('Judulnya belum ada',{err:true});
 if(r.ambig)return toast('#'+r.projectToken+' cocok '+r.ambig.length+' proyek. Ketik lebih spesifik.',{err:true});
 if(r.projectToken&&!r.projectId)return toast('Proyek #'+r.projectToken+' nggak ketemu',{err:true});
 const now=nowIso(),T=today(),X=ix();let row,msg;
 if(r.type==='fm'){row={id:uid('t'),type:'fm',title:r.title,projectId:r.projectId,areaId:r.projectId?projArea(X.proj.get(r.projectId)):(S.area!=='all'?S.area:''),happenedAt:now,urgency:'darurat',due:r.due||T,priority:'1',status:'todo',created:now,updated:now};msg='Force majeure dicatat'}
 else if(r.projectId){const p=X.proj.get(r.projectId),items=calc.items(p.id),due=r.due||(isD(p.end)&&p.end>=T?p.end:addD(T,7));row={id:uid('t'),type:'project',projectId:p.id,title:r.title,order:items.reduce((m,t)=>Math.max(m,num(t.order)),0)+1,volume:1,unit:'lot',start:T>due?due:T,due,nilai:5,priority:r.priority,status:'todo',created:now,updated:now};msg='Masuk ke '+p.name}
 else{row={id:uid('t'),type:'quick',title:r.title,areaId:S.area!=='all'?S.area:'',due:r.due,priority:r.priority||'2',status:'todo',created:now,updated:now};msg='Quick task ditambah'}
 S.ui.qa='';S.ui.refocus='qa';API.commit([up('Tasks',row)],msg);
}
function quickNote(){
 const inp=$('#dn');if(!inp)return;const raw=inp.value.trim();if(!raw)return toast('Catatannya masih kosong',{err:true});
 const r=parseQuick(raw),X=ix(),now=nowIso(),T=today();
 if(r.ambig)return toast('#'+r.projectToken+' cocok '+r.ambig.length+' proyek. Ketik lebih spesifik.',{err:true});
 if(r.projectToken&&!r.projectId)return toast('Proyek #'+r.projectToken+' nggak ketemu',{err:true});
 if(r.type==='fm'){
  if(!r.title)return toast('Judulnya belum ada',{err:true});
  const row={id:uid('t'),type:'fm',title:r.title,projectId:r.projectId,areaId:r.projectId?projArea(X.proj.get(r.projectId)):(S.area!=='all'?S.area:''),happenedAt:now,urgency:'darurat',due:r.due||T,priority:'1',status:'todo',created:now,updated:now};
  S.ui.dn='';S.ui.refocus='dn';return API.commit([up('Tasks',row)],'Force majeure dicatat');
 }
 let body=raw.replace(/(^|\s)!fm\b/i,' ');if(r.projectToken)body=body.replace('#'+r.projectToken,' ');body=body.replace(/\s+/g,' ').trim();
 if(!body)return toast('Catatannya masih kosong',{err:true});
 S.ui.dn='';S.ui.refocus='dn';
 noteSave({body,kind:'catatan',projectId:r.projectId||'',areaId:r.projectId?'':(S.area!=='all'?S.area:''),taskId:'',pinned:false});
}
function check(id){
 const t=ix().task.get(id);if(!t)return;const s=calc.taskStatus(t),prev=Object.assign({},t);
 if(t.type==='fm'){if(s==='done')API.commit([up('Tasks',Object.assign({},t,{status:'todo',doneAt:'',updated:nowIso()}))],'Dibuka lagi');else fmDoneDlg(id);return}
 if(t.type==='project'){if(s==='done')return openHistory(id);const V=num(t.volume)||1,log={id:uid('l'),taskId:id,projectId:t.projectId,date:today(),vol:V,note:'Ditandai selesai',history:'',created:nowIso()};const logs=S.data.Logs.concat([normRow('Logs',log)]);API.commit([up('Logs',log),up('Tasks',taskWithStatus(t,logs,V))]);toast('Selesai: '+t.title,{act:'Urungkan',fn:()=>API.commit([del('Logs',log.id),up('Tasks',prev)])});return}
 const done=s!=='done';API.commit([up('Tasks',Object.assign({},t,{status:done?'done':'todo',doneAt:done?today():'',updated:nowIso()}))]);
 if(done)toast('Selesai: '+t.title,{act:'Urungkan',fn:()=>API.commit([up('Tasks',prev)])});
}
function startTask(id){const t=ix().task.get(id);if(!t)return;API.commit([up('Tasks',Object.assign({},t,{status:'doing',updated:nowIso()}))],'Ditandai lagi dikerjain')}
function boardDrop(id,k){
 const t=ix().task.get(id);if(!t)return;const s=calc.taskStatus(t),v=calc.volAt(id);if(k===s)return;
 if(k==='done')return check(id);
 if(v>=(num(t.volume)||1))return toast('Volume sudah penuh. Turunkan lewat Riwayat › Revisi',{act:'Buka riwayat',fn:()=>openHistory(id)});
 if(k==='todo'&&v>0)return toast('Volume sudah tercatat. Pakai Revisi kalau salah',{act:'Buka riwayat',fn:()=>openHistory(id)});
 API.commit([up('Tasks',Object.assign({},t,{status:k,updated:nowIso()}))],k==='doing'?'Ditandai lagi dikerjain':'Dikembalikan ke Belum');
}
function teMove(i,d){const r=S.te.rows,j=i+d;if(j<0||j>=r.length)return;[r[i],r[j]]=[r[j],r[i]];if(S.te.auto)teDistribute();teRender()}
async function connTest(){
 const url=val('curl'),key=val('ckey'),e=$('#cerr');if(!/^https:\/\//.test(url)){e.style.color='';e.textContent='URL harus diawali https://';return}if(!key){e.style.color='';e.textContent='Isi kode rahasia';return}
 e.style.color='var(--mute)';e.textContent='Mengetes…';
 try{await API.get(url,key,'ping');e.style.color='var(--green)';e.textContent='Koneksi oke ✓'}catch(x){e.style.color='';e.textContent=x.net?'Tidak bisa menghubungi URL. Cek URL dan akses deploy "Anyone".':'Gagal: '+x.message}
}
async function connSave(){
 const url=val('curl'),key=val('ckey'),e=$('#cerr');if(!/^https:\/\//.test(url)){e.textContent='URL harus diawali https://';return}if(!key){e.textContent='Isi kode rahasia';return}
 e.style.color='var(--mute)';e.textContent='Menyambungkan…';
 try{await API.get(url,key,'ping')}catch(x){e.style.color='';e.textContent=x.net?'Tidak bisa menghubungi URL. Cek URL dan akses deploy "Anyone".':'Gagal: '+x.message;return}
 const changed=url!==API.url(),wasSheets=API.mode()==='sheets';
 if(changed){if(API.queue.length)toast(API.queue.length+' perubahan lama dibuang karena ganti URL Sheet',{err:true});API.queue=[];ls.del('pm-cache-v1')}
 if(changed||!wasSheets){setData(emptyData());S.loaded=false}
 ls.set('pm-url',url);ls.set('pm-key',key);ls.set('pm-mode','sheets');API.saveQ();API.paused='';keyBar(false);
 try{await API.load();toast('Tersambung ke Google Sheets');location.hash='#dashboard';render()}catch(x){setSync('err','Gagal memuat');render();toast('Gagal memuat: '+x.message,{err:true})}
}
function backup(){const b=new Blob([JSON.stringify({app:'project-monitoring',version:1,exported:nowIso(),data:S.data},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='project-monitoring-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}

const ACT={
 'dlg-close':()=>closeDlg(),
 tip:el=>openPop(el),
 area:el=>{S.area=el.dataset.id;render()},
 sort:el=>{S.ui.sort=el.dataset.k;render()},
 view:el=>{S.ui.view=el.dataset.k;render()},
 nfilter:el=>{S.ui.noteFilter=el.dataset.k;render()},
 seg:el=>{const g=el.closest('[data-seg]');$$('[aria-pressed]',g).forEach(b=>b.setAttribute('aria-pressed',String(b===el)));const n=g.dataset.seg;if(n==='ratio'&&S.te){S.te.ratio=+el.dataset.v;const ri=DLG.querySelector('[data-te-ratio]');if(ri)ri.value=S.te.ratio;teRefresh()}if(n==='color'&&S.wz)S.wz.aColor=el.dataset.v;if(n==='wprio'&&S.wz)S.wz.priority=el.dataset.v},
 wizard:el=>wizard({area:el.dataset.area,div:el.dataset.div}),
 'wz-back':()=>{S.wz.step--;wzRender()},
 'fm-new':el=>fmDialog(null,{project:el.dataset.project}),
 'fm-edit':el=>fmDialog(el.dataset.id),
 'fm-done':el=>fmDoneDlg(el.dataset.id),
 update:el=>openUpdate(el.dataset.id),
 history:el=>openHistory(el.dataset.id),
 'open-task':el=>openTask(el.dataset.id),
 check:el=>check(el.dataset.id),
 start:el=>startTask(el.dataset.id),
 'tasks-edit':el=>tasksEdit(el.dataset.id),
 'proj-edit':el=>projDialog(el.dataset.id),
 'tpl-from':el=>tplDialog(null,el.dataset.id),
 'tpl-new':()=>tplDialog(),'tpl-edit':el=>tplDialog(el.dataset.id),
 'area-new':()=>areaDialog(),'area-edit':el=>areaDialog(el.dataset.id),
 'div-new':el=>divDialog(null,el.dataset.id),'div-edit':el=>divDialog(el.dataset.id),
 'note-new':el=>noteDialog(null,{project:el.dataset.project}),'note-edit':el=>noteDialog(el.dataset.id),
 'del-ask':el=>delAsk(el.dataset.k,el.dataset.id),'del-do':el=>delDo(el.dataset.k,el.dataset.id),
 'up-step':el=>{const i=$('#upV',DLG);let v=num(i.value)+ +el.dataset.d;v=Math.max(0,Math.min(S.up.V,v));i.value=String(+v.toFixed(2));upRefresh()},
 'up-full':()=>{$('#upV',DLG).value=S.up.V;upRefresh()},
 'rev-open':el=>openHistory(S.hist.tid,el.dataset.id),'rev-cancel':()=>openHistory(S.hist.tid),'rev-save':el=>rvSave(el.dataset.id),
 'te-add':()=>{S.te.rows.push(teNewRow(''));if(S.te.auto)teDistribute();teRender();teWarn();const ins=$$('[data-te="title"]',DLG);ins.length&&ins[ins.length-1].focus()},
 'te-del':el=>{S.te.rows.splice(+el.dataset.i,1);if(S.te.auto)teDistribute();teRender();teWarn()},
 'te-up':el=>teMove(+el.dataset.i,-1),'te-down':el=>teMove(+el.dataset.i,1),
 'te-bulk':()=>{const lines=($('#teBulk',DLG).value||'').split('\n').map(s=>s.trim()).filter(Boolean);if(!lines.length)return;if(S.te.rows.length===1&&!S.te.rows[0].title.trim())S.te.rows=[];lines.forEach(l=>S.te.rows.push(teNewRow(l)));if(S.te.auto)teDistribute();teRender();teWarn()},
 'conn-test':()=>connTest(),
 'demo-on':()=>{ls.set('pm-mode','demo');API.load().then(()=>{location.hash='#dashboard';render();toast('Mode demo aktif')})},
 'demo-reset':()=>delAsk('demo'),
 reload:()=>{API.load().then(()=>{render();toast('Data dimuat ulang')}).catch(e=>toast('Gagal memuat: '+e.message,{err:true}))},
 backup:()=>backup(),
 retry:()=>{if(API.paused){location.hash='#atur';toast('Perbarui kode rahasia di Atur')}else API.retry()}
};
const FORMS={
 qa:()=>quickAdd(),
 dnote:()=>quickNote(),
 bulk:f=>{const lines=$('#bulk').value.split('\n').map(s=>s.trim()).filter(Boolean);if(!lines.length)return toast('Tulis dulu pekerjaannya',{err:true});tasksEdit(f.dataset.id,lines)},
 note:()=>{const e=noteSave({body:$('#nb').value.trim(),kind:segVal('nk'),projectId:$('#np').value,areaId:$('#na')?$('#na').value:'',taskId:$('#nt').value,pinned:$('#npin').checked});if(e)toast(e,{err:true})},
 'note-dlg':f=>{const o={id:f.dataset.id,body:val('dnB'),kind:segVal('dnk'),projectId:val('dnP'),areaId:val('dnA'),taskId:val('dnT'),pinned:$('#dnPin',DLG).checked};if(!o.body)return setErr('dnErr','Catatan masih kosong');closeDlg();noteSave(o)},
 conn:()=>connSave(),
 wz:()=>wzNext(),
 'te-save':()=>teSave(),
 up:()=>upSave(),
 fm:f=>fmSave(f),
 fmdone:f=>{const t=ix().task.get(f.dataset.id),res=val('fdR');if(!res)return setErr('fdErr','Isi penyelesaiannya dulu');closeDlg();API.commit([up('Tasks',Object.assign({},t,{status:'done',doneAt:today(),resolution:res,updated:nowIso()}))],'Force majeure beres')},
 task:f=>{const t=ix().task.get(f.dataset.id),title=val('qT');if(!title)return setErr('qErr','Judul masih kosong');const st=segVal('qs')||'todo';const row=Object.assign({},t,{title,due:val('qD'),areaId:val('qA'),priority:segVal('qp'),status:st,doneAt:st==='done'?(t.doneAt||today()):'',note:val('qN'),updated:nowIso()});closeDlg();API.commit([up('Tasks',row)],'Task tersimpan')},
 proj:f=>{const p=ix().proj.get(f.dataset.id),name=val('pN');if(!name)return setErr('pErr','Nama proyek masih kosong');const s=val('pS'),en=val('pE');if(s&&en&&en<s)return setErr('pErr','Target selesai tidak boleh sebelum mulai');const rr=val('pR')===''?60:Number(val('pR').replace(',','.'));if(!isFinite(rr)||rr<0||rr>100)return setErr('pErr','Porsi bobot waktu harus 0–100');const row=Object.assign({},p,{name,client:val('pC'),desc:val('pK'),divisiId:val('pD')||p.divisiId,start:s,end:en,priority:segVal('pp')||p.priority,status:segVal('ps')||p.status,ratioTime:rr,updated:nowIso()});closeDlg();API.commit([up('Projects',row)],'Proyek tersimpan')},
 area:f=>{const id=f.dataset.id,a=id&&ix().area.get(id),name=val('aN');if(!name)return setErr('aErr','Isi nama area');const color=segVal('color')||COLORS[0];const row=a?Object.assign({},a,{name,color}):{id:uid('a'),name,color,order:maxOrder('Areas')+1,created:nowIso()};closeDlg();API.commit([up('Areas',row)],'Area tersimpan')},
 div:f=>{const id=f.dataset.id,d=id&&ix().div.get(id),name=val('dN'),aid=val('dA');if(!name)return setErr('dErr','Isi nama divisi');if(!aid)return setErr('dErr','Pilih area (bikin area dulu kalau belum ada)');const row=d?Object.assign({},d,{name,areaId:aid}):{id:uid('d'),areaId:aid,name,order:maxOrder('Divisi')+1,created:nowIso()};closeDlg();API.commit([up('Divisi',row)],'Divisi tersimpan')},
 tpl:f=>{const name=val('tN');if(!name)return setErr('tErr','Isi nama template');const e=teValidate();if(e)return setErr('tErr',e);const items=S.te.rows.filter(r=>r.title.trim()).map(r=>({title:r.title.trim(),volume:num(r.volume),unit:r.unit||'lot',days:Math.max(1,Math.round(num(r.days))),nilai:num(r.nilai)||5}));if(!items.length)return setErr('tErr','Tambahkan minimal satu langkah');const id=f.dataset.id,old=id&&S.data.Templates.find(x=>x.id===id);const row=old?Object.assign({},old,{name,items:JSON.stringify(items)}):{id:uid('m'),name,items:JSON.stringify(items),created:nowIso()};closeDlg();API.commit([up('Templates',row)],'Template tersimpan')}
};

document.addEventListener('click',e=>{
 if(POP&&!e.target.closest('.pop,.tip'))closePop();
 const el=e.target.closest('[data-act]');if(!el)return;const fn=ACT[el.dataset.act];if(!fn)return;
 if(el.tagName==='A'||el.tagName==='BUTTON')e.preventDefault();fn(el,e);
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();const fn=FORMS[f.dataset.form];fn&&fn(f)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-te],[data-te-ratio],#rvV,#rvR')){e.preventDefault();if(e.target.matches('#rvV,#rvR')){const b=DLG.querySelector('[data-act="rev-save"]');b&&b.click()}}});
document.addEventListener('input',e=>{
 const el=e.target,d=el.dataset||{};
 if(el.tagName==='TEXTAREA'&&el.maxLength>0){let c=el.nextElementSibling;if(!c||!c.classList.contains('cnt')){c=document.createElement('small');c.className='cnt mute';c.style.cssText='display:block;text-align:right;font-size:12px;font-weight:400';el.after(c)}c.textContent=el.value.length>el.maxLength*0.85?el.value.length.toLocaleString('id-ID')+' / '+el.maxLength.toLocaleString('id-ID')+' karakter':''}
 if(d.in==='dn'){S.ui.dn=el.value;const c=$('#dnChips');if(c)c.innerHTML=dnChips(el.value);return}
 if(d.in==='nq'){S.ui.noteQ=el.value;const b=$('#tlbox');if(b)b.innerHTML=timelineHTML({filter:S.ui.noteFilter,q:S.ui.noteQ});return}
 if(d.in==='upV')return upRefresh();
 if(d.in==='rvV')return rvRefresh();
 if(d.wzt&&S.wz){S.wz[d.wzt]=el.value;return}
 if(d.te&&S.te){const i=+d.i;if(!S.te.rows[i])return;S.te.rows[i][d.te]=el.value;if((d.te==='start'||d.te==='due')&&S.te.auto){S.te.auto=false;const a=DLG.querySelector('[data-te-auto]');if(a)a.checked=false}teRefresh();return}
 if(el.hasAttribute&&el.hasAttribute('data-te-ratio')&&S.te){S.te.ratio=Math.max(0,Math.min(100,num(el.value)));$$('[data-seg="ratio"] button',DLG).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===S.te.ratio)));teRefresh()}
});
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset||{};
 if(d.wz&&S.wz){const w=S.wz,v=el.value;if(d.wz==='area'){if(v==='__new')w.aMode='new';else{w.aMode='pick';w.aId=v}wzRender()}else if(d.wz==='div'){if(v==='__new')w.dMode='new';else{w.dMode='pick';w.dId=v}wzRender()}else if(d.wz==='tpl')w.tpl=v;return}
 if(d.in==='curveP'){S.ui.curveP=el.value;render();return}
 if(d.in==='np'){const t=$('#nt');if(t)t.innerHTML=taskOptions(el.value,'');return}
 if(d.in==='dnP'){const t=$('#dnT',DLG);if(t)t.innerHTML=taskOptions(el.value,'');return}
 if(el.hasAttribute&&el.hasAttribute('data-te-auto')&&S.te){S.te.auto=el.checked;if(el.checked){teDistribute();teRender()}}
});
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-drag]');if(c){e.dataTransfer.setData('text/plain',c.dataset.drag);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(c){e.preventDefault();$$('.col.over').forEach(x=>x!==c&&x.classList.remove('over'));c.classList.add('over')}});
document.addEventListener('dragleave',e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(c&&!c.contains(e.relatedTarget))c.classList.remove('over')});
document.addEventListener('drop',e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(!c)return;e.preventDefault();c.classList.remove('over');boardDrop(e.dataTransfer.getData('text/plain'),c.dataset.drop)});
