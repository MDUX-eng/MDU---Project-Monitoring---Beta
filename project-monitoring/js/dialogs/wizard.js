'use strict';
/* ========== wizard ========== */
function wizard(o={}){
 const T=today(),as=areas();
 S.wz={step:1,aMode:as.length?'pick':'new',aId:o.area||(S.area!=='all'?S.area:as[0]&&as[0].id)||'',aName:'',aColor:COLORS[0],dMode:'pick',dId:o.div||'',dName:'',name:'',client:'',start:T,end:addD(T,30),priority:'2',tpl:S.data.Templates[0]?S.data.Templates[0].id:'',teFor:null};
 if(o.area&&o.div)S.wz.step=3;
 wzRender();
}
const wzSteps=n=>`<ol class="steps">${['Area','Divisi','Proyek','Pekerjaan & bobot'].map((l,i)=>`<li class="${i+1<n?'done':i+1===n?'on':''}">${i+1} ${l}${i+1<n?' ✓':''}</li>`).join('')}</ol>`;
function wzAreaName(){const w=S.wz;return w.aMode==='new'?w.aName:(ix().area.get(w.aId)||{}).name||''}
function wzDivName(){const w=S.wz;return w.dMode==='new'?w.dName:(ix().div.get(w.dId)||{}).name||''}
function wzRender(){
 const w=S.wz;let body='',cls='';
 if(w.step===1){const as=areas();body=`${as.length?`<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px"><legend class="sr">Pilih area</legend>${as.map(a=>`<label class="opt"><input type="radio" name="wa" value="${esc(a.id)}" data-wz="area" ${w.aMode==='pick'&&w.aId===a.id?'checked':''}><span><b style="font-weight:600"><span class="dot" style="background:${esc(a.color)};margin-right:6px"></span>${esc(a.name)}</b><br><span class="mute" style="font-size:13px">${divsOf(a.id).length} divisi</span></span></label>`).join('')}<label class="opt"><input type="radio" name="wa" value="__new" data-wz="area" ${w.aMode==='new'?'checked':''}><span><b style="font-weight:600">Area baru</b></span></label></fieldset>`:''}
 ${w.aMode==='new'?`<label class="f">Nama area<input class="in" id="wAName" value="${esc(w.aName)}" placeholder="MDU" data-wzt="aName" autofocus></label><div class="f" style="font-size:14px;font-weight:600">Warna penanda${swHTML(w.aColor)}</div>`:''}`}
 if(w.step===2){const ds=w.aMode==='pick'?divsOf(w.aId):[];if(!ds.length)w.dMode='new';body=`<div class="row" style="font-size:14px"><span class="mute">Masuk ke area</span><span class="chip"><span class="dot" style="background:${esc(w.aMode==='new'?w.aColor:areaColor(w.aId))}"></span>${esc(wzAreaName())}</span></div>
 ${ds.length?`<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px"><legend class="sr">Pilih divisi</legend>${ds.map(d=>`<label class="opt"><input type="radio" name="wd" value="${esc(d.id)}" data-wz="div" ${w.dMode==='pick'&&w.dId===d.id?'checked':''}><span><b style="font-weight:600">${esc(d.name)}</b><br><span class="mute" style="font-size:13px">${projsOf(d.id).length} proyek</span></span></label>`).join('')}<label class="opt"><input type="radio" name="wd" value="__new" data-wz="div" ${w.dMode==='new'?'checked':''}><span><b style="font-weight:600">Divisi baru</b></span></label></fieldset>`:''}
 ${w.dMode==='new'?`<label class="f">Nama divisi<input class="in" id="wDName" value="${esc(w.dName)}" placeholder="Engineering" data-wzt="dName" autofocus></label>`:''}`}
 if(w.step===3){const tp=S.data.Templates;body=`<label class="f">Nama proyek<input class="in" id="wPName" value="${esc(w.name)}" data-wzt="name" placeholder="Genset CKG4 — kabel power & grounding" autofocus></label>
 <label class="f">Klien <small>boleh kosong</small><input class="in" value="${esc(w.client)}" data-wzt="client"></label>
 <div class="grid2"><label class="f">Mulai<input class="in" type="date" value="${esc(w.start)}" data-wzt="start"></label><label class="f">Target selesai<input class="in" type="date" value="${esc(w.end)}" data-wzt="end"></label></div>
 <div class="f" style="font-size:14px;font-weight:600">Prioritas ${segHTML('wprio',[['1','Tinggi'],['2','Sedang'],['3','Rendah']],w.priority,'Prioritas')}</div>
 <fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px"><legend style="font-size:14px;font-weight:600;padding:0;margin-bottom:8px">Isi pekerjaan dari</legend>${tp.map(t=>{const it=jparse(t.items,[]);return `<label class="opt"><input type="radio" name="wt" value="${esc(t.id)}" data-wz="tpl" ${w.tpl===t.id?'checked':''}><span><b style="font-weight:600">Template: ${esc(t.name)}</b><br><span class="mute" style="font-size:13px">${it.length} langkah: ${esc(it.slice(0,3).map(x=>x.title).join(' → '))}${it.length>3?' → …':''}</span></span></label>`}).join('')}<label class="opt"><input type="radio" name="wt" value="" data-wz="tpl" ${!w.tpl?'checked':''}><span><b style="font-weight:600">Mulai kosong</b><br><span class="mute" style="font-size:13px">Tulis pekerjaannya sendiri di langkah berikut</span></span></label></fieldset>`}
 if(w.step===4){cls='wide';if(w.teFor!==w.tpl+'|'+w.start+'|'+w.end||!S.te){const keep=S.te&&w.teFor&&w.teFor.split('|')[0]===w.tpl?S.te.rows:null;S.te={mode:'wiz',errId:'wzErr',rows:keep||(w.tpl?tplRows(w.tpl):[]),ratio:S.te?S.te.ratio:60,auto:S.te?S.te.auto:true,start:w.start,end:w.end};if(!S.te.rows.length)S.te.rows=[teNewRow('')];if(S.te.auto)teDistribute();w.teFor=w.tpl+'|'+w.start+'|'+w.end}body=`<div class="mute" style="font-size:13px">${esc(wzAreaName())} › ${esc(wzDivName())} › ${esc(w.name)} · ${esc(fD(w.start))} – ${esc(fDY(w.end))}</div><div id="te" style="display:flex;flex-direction:column;gap:12px">${teHTML()}</div>`}
 const title=['Area','Divisi','Proyek baru','Pekerjaan & bobot'][w.step-1];
 openDlg(`<form class="dlg" data-form="wz">${dh('Langkah '+w.step+' dari 4',esc(title))}${wzSteps(w.step)}${body}${errBox('wzErr')}<div class="df">${w.step>1?'<button type="button" class="btn" data-act="wz-back">Kembali</button>':'<button type="button" class="btn" data-act="dlg-close">Batal</button>'}<button class="btn ${w.step===4?'acc':'dark'}">${w.step===4?'Simpan proyek':w.step===1?'Lanjut ke divisi':w.step===2?'Lanjut ke proyek':'Lanjut ke pekerjaan'}</button></div></form>`,cls);
}
function wzNext(){
 const w=S.wz;
 if(w.step===1){if(w.aMode==='new'){w.aName=val('wAName');if(!w.aName)return setErr('wzErr','Isi nama area dulu');const c=segVal('color');if(c)w.aColor=c}else if(!w.aId)return setErr('wzErr','Pilih area dulu');w.step=2;if(w.aMode==='new')w.dMode='new';else if(!divsOf(w.aId).find(d=>d.id===w.dId)){w.dId=(divsOf(w.aId)[0]||{}).id||'';w.dMode=w.dId?'pick':'new'}return wzRender()}
 if(w.step===2){if(w.dMode==='new'){w.dName=val('wDName');if(!w.dName)return setErr('wzErr','Isi nama divisi dulu')}else if(!w.dId)return setErr('wzErr','Pilih divisi dulu');w.step=3;return wzRender()}
 if(w.step===3){w.priority=segVal('wprio')||w.priority;if(!w.name)return setErr('wzErr','Isi nama proyek dulu');if(!isD(w.start)||!isD(w.end))return setErr('wzErr','Isi tanggal mulai dan target');if(w.end<w.start)return setErr('wzErr','Target selesai tidak boleh sebelum mulai');w.step=4;return wzRender()}
 if(w.step===4){const e=teValidate();if(e)return setErr('wzErr',e);const rows=S.te.rows;if(!rows.length)return setErr('wzErr','Tambahkan minimal satu pekerjaan');
  const now=nowIso(),ops=[];let aId=w.aId,dId=w.dId;
  if(w.aMode==='new'){aId=uid('a');ops.push(up('Areas',{id:aId,name:w.aName,color:w.aColor,order:maxOrder('Areas')+1,created:now}))}
  if(w.dMode==='new'){dId=uid('d');ops.push(up('Divisi',{id:dId,areaId:aId,name:w.dName,order:maxOrder('Divisi')+1,created:now}))}
  const pid=uid('p');ops.push(up('Projects',{id:pid,divisiId:dId,name:w.name,client:w.client,desc:'',start:w.start,end:w.end,priority:w.priority,status:'jalan',ratioTime:S.te.ratio,created:now,updated:now}));
  rows.forEach((r,i)=>ops.push(up('Tasks',{id:uid('t'),projectId:pid,areaId:'',type:'project',title:r.title.trim(),order:i+1,volume:num(r.volume),unit:r.unit||'lot',start:r.start,due:r.due,nilai:num(r.nilai)||5,priority:'',status:'todo',created:now,updated:now})));
  closeDlg();API.commit(ops,'Proyek tersimpan');location.hash='#proyek/'+pid;
 }
}
